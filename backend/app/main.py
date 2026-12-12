import csv, io, os, json, hashlib
from pathlib import Path
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, Request, Response, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from sqlalchemy import select, func, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm.exc import StaleDataError
from pydantic import ValidationError
import networkx as nx
from pypdf import PdfReader
from .db import *
from .auth import *
from .schemas import *
from .services import *
from .engines.intelligence import profile, KB, CATEGORIES
from .engines.matching import FACTORS
from .engines.forecast import forecast
from .engines.applications import APPLICATION_RULES, PROVENANCE as APPLICATION_PROVENANCE

app=FastAPI(title='SymbioNet AI',version='0.1.0',description='Synthetic industrial symbiosis decision support; no industrial certification.')
origins=os.getenv('CORS_ORIGINS','http://localhost:5173,http://127.0.0.1:5173,http://localhost:8000,http://127.0.0.1:8000').split(',')
app.add_middleware(CORSMiddleware,allow_origins=origins,allow_credentials=True,allow_methods=['GET','POST','PUT','DELETE'],allow_headers=['Content-Type','Authorization'])
@app.middleware('http')
async def guards(request,call_next):
    if request.method in ['POST','PUT','DELETE'] and request.headers.get('origin') and request.headers['origin'] not in origins: return JSONResponse({'detail':'Untrusted request origin'},403)
    try:
        if int(request.headers.get('content-length','0'))>6*1024*1024: return JSONResponse({'detail':'Request too large (6 MB maximum)'},413)
    except ValueError: return JSONResponse({'detail':'Invalid Content-Length'},400)
    if request.method in ['POST','PUT'] and len(await request.body())>6*1024*1024: return JSONResponse({'detail':'Request too large (6 MB maximum)'},413)
    response=await call_next(request)
    response.headers['X-Content-Type-Options']='nosniff'; response.headers['X-Frame-Options']='DENY'; response.headers['Referrer-Policy']='same-origin'
    return response
@app.exception_handler(IntegrityError)
async def integrity_error(request,exc): return JSONResponse({'detail':'Conflicting record or quantity constraint'},409)
@app.exception_handler(StaleDataError)
async def stale_error(request,exc): return JSONResponse({'detail':'Record changed concurrently; refresh and retry'},409)
P='/api/v1'
@app.get('/health')
def health(): return {'status':'ok','demo':True}
@app.get('/ready')
def ready(db=Depends(get_db)):
    db.execute(text('SELECT 1')); return {'status':'ready'}
@app.post(P+'/auth/login')
def login(data:Credentials,response:Response,db=Depends(get_db)):
    u=db.scalar(select(User).where(User.email==data.email.lower()))
    if not u or not u.active or not verify_password(data.password,u.password_hash): raise HTTPException(401,'Invalid credentials')
    token=create_session(db,u)
    response.set_cookie('symbionet_session',token,httponly=True,samesite='strict',secure=os.getenv('COOKIE_SECURE')=='true',max_age=28800)
    return {'user':serialize(u)}
@app.post(P+'/auth/register',status_code=201)
def register(data:Registration,response:Response,db=Depends(get_db)):
    org=Organisation(name=data.organisation,sector=data.sector,roles=[data.role],details={'synthetic':False,'verification_status':'unverified'})
    db.add(org); db.flush()
    u=User(email=data.email.lower(),password_hash=hash_password(data.password),role=data.role,organisation_id=org.id)
    db.add(u); db.flush()
    token=create_session(db,u); response.set_cookie('symbionet_session',token,httponly=True,samesite='strict',secure=os.getenv('COOKIE_SECURE')=='true',max_age=28800)
    return {'user':serialize(u)}
@app.get(P+'/auth/me')
def me(user=Depends(current_user)): return serialize(user)
@app.post(P+'/auth/logout')
def logout(request:Request,response:Response,db=Depends(get_db),user=Depends(current_user)):
    token=request.cookies.get('symbionet_session') or request.headers.get('Authorization','').removeprefix('Bearer ')
    session=db.scalar(select(AuthSession).where(AuthSession.token_hash==hashlib.sha256(token.encode()).hexdigest()))
    if session: db.delete(session); db.commit()
    response.delete_cookie('symbionet_session'); return {'ok':True}
MODELS={'organisations':Organisation,'facilities':Facility,'materials':Material,'demands':Demand,'hubs':Hub}
SCHEMAS={'organisations':OrganisationIn,'facilities':FacilityIn,'materials':ResourceIn,'demands':ResourceIn,'hubs':HubIn}
def get_model(kind):
    if kind not in MODELS: raise HTTPException(404,'Unknown resource')
    return MODELS[kind]
def owner_id(db,obj):
    if isinstance(obj,Organisation): return obj.id
    if isinstance(obj,Facility): return obj.organisation_id
    f=db.get(Facility,obj.facility_id)
    if not f: raise HTTPException(422,'Facility not found')
    return f.organisation_id

def prepare_resource(db,user,kind,payload,obj=None):
    try: parsed=SCHEMAS[kind].model_validate(payload)
    except ValidationError as e: raise HTTPException(422,json.loads(e.json(include_url=False,include_context=False)))
    data=parsed.model_dump(mode='json')
    if kind=='organisations':
        if obj: owns(user,obj.id)
        else: require(user,'admin')
    elif kind=='facilities':
        owns(user,data['organisation_id'])
        if not db.get(Organisation,data['organisation_id']): raise HTTPException(422,'Organisation not found')
    else:
        require(user,*({'materials':['generator','processor'],'demands':['consumer','processor'],'hubs':['processor']}[kind]))
        facility=db.get(Facility,data['facility_id'])
        if not facility or facility.archived: raise HTTPException(422,'Active facility required')
        owns(user,facility.organisation_id)
        if kind in ['materials','demands']:
            data['quantity']/=1000 if data.pop('unit')=='kg' else 1
            if obj and data['quantity']+1e-8<obj.reserved+obj.completed: raise HTTPException(409,'Quantity cannot fall below committed amount')
        elif obj and data['capacity']+1e-8<obj.reserved+obj.completed: raise HTTPException(409,'Capacity cannot fall below committed amount')
    if obj:
        owns(user,owner_id(db,obj))
        if kind in ['materials','demands','hubs']:
            active=db.scalar(select(Exchange.id).where((Exchange.material_id==obj.id if kind=='materials' else Exchange.demand_id==obj.id if kind=='demands' else Exchange.hub_id==obj.id),Exchange.status.in_(['approved','in_progress'])).limit(1))
            if active: raise HTTPException(409,'Cancel or complete reserved exchanges before editing resource')
    # Only administrators can designate synthetic records or verification status.
    doc_id=data['details'].get('document_id')
    if doc_id is not None:
        doc=db.get(Document,doc_id)
        if not doc or (user.role!='admin' and doc.user_id!=user.id): raise HTTPException(403,'Document belongs to another user')
    if user.role!='admin':
        data['details'].pop('synthetic',None); data['details'].pop('verification_status',None)
        data['details']['synthetic']=obj.details.get('synthetic',False) if obj else False
        data['details']['verification_status']='unverified'
    return data
@app.get(P+'/resources/{kind}')
def list_resources(kind:str,q:str='',category:str='',offset:int=Query(0,ge=0),limit:int=Query(100,ge=1,le=200),mine:bool=False,db=Depends(get_db),user=Depends(current_user)):
    model=get_model(kind); stmt=select(model).where(model.archived==False)
    if q: stmt=stmt.where(model.name.ilike('%'+q+'%'))
    if category and hasattr(model,'category'): stmt=stmt.where(model.category==category)
    if mine and user.role!='admin':
        if kind=='organisations': stmt=stmt.where(model.id==user.organisation_id)
        elif kind=='facilities': stmt=stmt.where(model.organisation_id==user.organisation_id)
        else: stmt=stmt.join(Facility,model.facility_id==Facility.id).where(Facility.organisation_id==user.organisation_id)
    count=db.scalar(select(func.count()).select_from(stmt.subquery()))
    records=[serialize(x) for x in db.scalars(stmt.order_by(model.id).offset(offset).limit(limit))]
    # Discovery data is network-visible; private contacts/documents are not.
    for r in records:
        record=db.get(model,r['id'])
        if user.role not in ['admin','expert'] and owner_id(db,record)!=user.organisation_id:
            r['details']={k:v for k,v in r['details'].items() if k not in ['contact','email','phone','documents','contact_information','document_id','extraction']}
    return {'items':records,'total':count,'offset':offset,'limit':limit}
@app.post(P+'/resources/{kind}',status_code=201)
def create_resource(kind:str,payload:dict,db=Depends(get_db),user=Depends(current_user)):
    model=get_model(kind); data=prepare_resource(db,user,kind,payload)
    obj=model(**data); db.add(obj); db.flush(); db.add(Audit(user_id=user.id,action='create',entity=kind,entity_id=obj.id)); db.commit(); return serialize(obj)
@app.put(P+'/resources/{kind}/{ident}')
def update_resource(kind:str,ident:int,payload:dict,db=Depends(get_db),user=Depends(current_user)):
    model=get_model(kind); obj=db.get(model,ident)
    if not obj or obj.archived: raise HTTPException(404,'Record not found')
    data=prepare_resource(db,user,kind,payload,obj)
    for k,v in data.items(): setattr(obj,k,v)
    db.add(Audit(user_id=user.id,action='update',entity=kind,entity_id=obj.id)); db.commit(); return serialize(obj)
@app.delete(P+'/resources/{kind}/{ident}')
def archive_resource(kind:str,ident:int,db=Depends(get_db),user=Depends(current_user)):
    model=get_model(kind); obj=db.get(model,ident)
    if not obj: raise HTTPException(404,'Record not found')
    owns(user,owner_id(db,obj))
    if getattr(obj,'reserved',0)>0: raise HTTPException(409,'Active reservations must be released first')
    if kind in ['organisations','facilities']:
        child=Facility if kind=='organisations' else Material
        if kind=='organisations' and db.scalar(select(Facility.id).where(Facility.organisation_id==obj.id,Facility.archived==False).limit(1)): raise HTTPException(409,'Archive facilities first')
        if kind=='facilities' and any(db.scalar(select(m.id).where(m.facility_id==obj.id,m.archived==False).limit(1)) for m in [Material,Demand,Hub]): raise HTTPException(409,'Archive facility resources first')
    obj.archived=True; db.add(Audit(user_id=user.id,action='archive',entity=kind,entity_id=obj.id)); db.commit(); return {'ok':True}
@app.get(P+'/knowledge')
def knowledge(user=Depends(current_user)): return {'materials':KB,'applications':APPLICATION_RULES,'application_provenance':APPLICATION_PROVENANCE,'impact_factors':FACTORS,'regulatory_note':'Applicability and statutory thresholds are unverified. Obtain a jurisdiction-specific review. No compliance certification is supplied.'}
@app.post(P+'/intelligence/profile')
def intelligence(data:ProfileIn,user=Depends(current_user)): return profile(data.text)
@app.post(P+'/intelligence/document')
async def document(file:UploadFile=File(...),db=Depends(get_db),user=Depends(current_user)):
    raw=await file.read(5*1024*1024+1)
    if len(raw)>5*1024*1024: raise HTTPException(413,'File exceeds 5 MB')
    filename=Path(file.filename or 'document').name[:200]
    if not filename.lower().endswith('.pdf') or not raw.startswith(b'%PDF-'): raise HTTPException(415,'Text-based PDF required')
    try:
        reader=PdfReader(io.BytesIO(raw))
        if len(reader.pages)>50: raise HTTPException(413,'Maximum 50 PDF pages')
        extracted='\n'.join(f'[Page {i+1}]\n{page.extract_text() or ""}' for i,page in enumerate(reader.pages))[:50000]
    except HTTPException: raise
    except Exception: raise HTTPException(422,'PDF cannot be read; use manual entry')
    if len(''.join(p.extract_text() or '' for p in reader.pages).strip())<10: raise HTTPException(422,'Scanned PDF text unavailable; enter properties manually')
    result=profile(extracted,filename)
    doc=Document(user_id=user.id,name=filename,text=extracted,profile=result); db.add(doc); db.commit()
    return dict(result,document_id=doc.id)
@app.post(P+'/materials/import')
async def import_materials(file:UploadFile=File(...),db=Depends(get_db),user=Depends(current_user)):
    require(user,'generator','processor')
    if not (file.filename or '').lower().endswith('.csv'): raise HTTPException(415,'CSV required')
    raw=await file.read(1024*1024+1)
    if len(raw)>1024*1024: raise HTTPException(413,'CSV exceeds 1 MB')
    try:
        rows=list(csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))))
        if len(rows)>500 or not rows: raise ValueError('CSV must contain 1–500 rows')
        prepared=[]
        for row in rows:
            row['details']=json.loads(row.get('details') or '{}'); prepared.append(prepare_resource(db,user,'materials',row))
        for row in prepared: db.add(Material(**row))
        db.commit(); return {'imported':len(prepared)}
    except (ValueError,UnicodeDecodeError) as exc: raise HTTPException(422,str(exc))
@app.get(P+'/matching')
def matching(status:str='',limit:int=Query(200,ge=1,le=2000),offset:int=Query(0,ge=0),db=Depends(get_db),user=Depends(current_user)):
    es=network(db)[4]
    if status: es=[e for e in es if e['status']==status]
    return {'items':es[offset:offset+limit],'total':len(es)}
@app.post(P+'/optimization')
def optimize(data:Scenario,db=Depends(get_db),user=Depends(current_user)): return run_scenario(db,data.model_dump(),user)
@app.get(P+'/optimization')
def runs(db=Depends(get_db),user=Depends(current_user)):
    stmt=select(OptimizationRun).order_by(OptimizationRun.id.desc()).limit(50)
    if user.role!='admin': stmt=stmt.where(OptimizationRun.user_id==user.id)
    return [{'id':r.id,'name':r.name,'created_at':r.created_at.isoformat(),'result':r.result} for r in db.scalars(stmt)]
@app.get(P+'/forecast')
def forecasts(category:str='rice_husk',horizon:int=Query(6,ge=1,le=24),db=Depends(get_db),user=Depends(current_user)):
    return forecast([serialize(r) for r in db.scalars(select(Historical).where(Historical.category==category))],horizon)
@app.get(P+'/exchanges')
def exchanges(db=Depends(get_db),user=Depends(current_user)):
    return [dict(serialize(e),history=[serialize(h) for h in db.scalars(select(History).where(History.exchange_id==e.id).order_by(History.id))],reviews=[serialize(r) for r in db.scalars(select(Review).where(Review.exchange_id==e.id))]) for e in db.scalars(select(Exchange).order_by(Exchange.id.desc())) if exchange_visible(db,user,e)]
@app.post(P+'/exchanges',status_code=201)
def request_exchange(data:ExchangeIn,db=Depends(get_db),user=Depends(current_user)):
    require(user,'consumer','processor')
    s=db.get(Material,data.material_id); d=db.get(Demand,data.demand_id); hub=db.get(Hub,data.hub_id) if data.hub_id else None
    if not s or not d or s.archived or d.archived or (data.hub_id and not hub): raise HTTPException(404,'Resource not found')
    owns(user,db.get(Facility,d.facility_id).organisation_id)
    f={f.id:f for f in db.scalars(select(Facility).where(Facility.archived==False))}
    if any(i not in f for i in [s.facility_id,d.facility_id]+([hub.facility_id] if hub else [])): raise HTTPException(409,'Inactive facility')
    evaluation=evaluate(s,d,f,hub)
    if evaluation['failed']: raise HTTPException(409,'Incompatible pathway: '+', '.join(evaluation['failed']))
    if data.input_quantity>evaluation['max_input']+1e-8: raise HTTPException(409,'Request exceeds remaining quantity')
    e=Exchange(**data.model_dump(),requested_by=user.id,output_quantity=data.input_quantity*evaluation['yield_ratio'],snapshot=evaluation)
    db.add(e); db.flush(); db.add(History(exchange_id=e.id,user_id=user.id,status='requested',comment='Simulated exchange request')); notify_exchange(db,e,user); db.commit(); return serialize(e)
@app.post(P+'/exchanges/{ident}/transition')
def transition(ident:int,data:Transition,db=Depends(get_db),user=Depends(current_user)):
    e=db.get(Exchange,ident)
    if not e: raise HTTPException(404,'Exchange not found')
    return change_exchange(db,user,e,data.status,data.comment)
def _is_valid_dashboard_run(run):
    inputs=run.inputs if isinstance(run.inputs,dict) else {}
    result=run.result if isinstance(run.result,dict) else {}
    allocations=(result.get('optimized') or {}).get('allocations') or []
    return bool(inputs.get('supplies')) and bool(inputs.get('demands')) and bool(allocations) and result.get('status') in ('OPTIMAL','FEASIBLE')
@app.get(P+'/dashboard')
def dashboard(db=Depends(get_db),user=Depends(current_user)):
    s,d,h,f,e=network(db)
    exchanges=list(db.scalars(select(Exchange)))
    latest=next((r for r in db.scalars(select(OptimizationRun).where(OptimizationRun.user_id==user.id).order_by(OptimizationRun.id.desc())) if _is_valid_dashboard_run(r)),None)
    return {'participants':db.scalar(select(func.count()).select_from(Organisation).where(Organisation.archived==False)),'supply_tonnes':sum(available(x) for x in s),'demand_tonnes':sum(available(x) for x in d),'candidates':sum(x['eligible'] for x in e),'pending_reviews':sum(x.status=='technical_review' for x in exchanges),'active_exchanges':sum(x.status not in ['completed','cancelled','rejected'] for x in exchanges),'completed_tonnes':sum(x.output_quantity for x in exchanges if x.status=='completed'),'latest':latest.result if latest else None,'distribution':[{'category':cat,'supply':sum(available(x) for x in s if x.category==cat),'demand':sum(available(x) for x in d if x.category==cat)} for cat in sorted({x.category for x in s+d})],'opportunities':[x for x in e if x['eligible']][:5],'activity':[serialize(a) for a in db.scalars(select(Audit).where(Audit.user_id==user.id).order_by(Audit.id.desc()).limit(10))]}
@app.get(P+'/impact')
def impact(db=Depends(get_db),user=Depends(current_user)):
    es=[x for x in db.scalars(select(Exchange).where(Exchange.status=='completed')) if exchange_visible(db,user,x)]
    return {'completed_simulated':{'diverted_tonnes':sum(x.output_quantity for x in es),'virgin_substituted_tonnes':sum(x.output_quantity*x.snapshot.get('substitution_ratio',1) for x in es),'net_emissions_kg':sum(x.input_quantity*x.snapshot['net_emissions_per_input'] for x in es),'network_benefit':sum(x.input_quantity*x.snapshot['network_benefit_per_input'] for x in es)},'factors':FACTORS,'warning':'Completed within a simulated workflow, not measured industrial outcomes.'}
@app.get(P+'/graph')
def graph(run_id:int|None=None,db=Depends(get_db),user=Depends(current_user)):
    s,d,h,f,edges=network(db); g=nx.MultiDiGraph(); org_sectors={o.id:o.sector for o in db.scalars(select(Organisation))}
    def node(id,label,type,details):
        details=dict(details)
        if 'details' in details:
            details['details']={k:v for k,v in details['details'].items() if k not in ['contact','email','phone','documents','contact_information','document_id','extraction']}
        facility=f.get(details.get('facility_id')) if isinstance(details,dict) else None
        if type=='facility': facility=f.get(int(id[1:]))
        sector=details.get('sector') if type=='organisation' else org_sectors.get(facility.organisation_id,'') if facility else ''
        g.add_node(id,label=label,type=type,sector=sector,details=details)
    def edge(a,b,kind,**extra): g.add_edge(a,b,kind=kind,**extra)
    for o in db.scalars(select(Organisation).where(Organisation.archived==False)): node(f'o{o.id}',o.name,'organisation',{'sector':o.sector})
    for x in f.values(): node(f'f{x.id}',x.name,'facility',{'latitude':x.latitude,'longitude':x.longitude}); edge(f'o{x.organisation_id}',f'f{x.id}','OPERATES')
    for x in s: node(f'm{x.id}',x.name,'material',serialize(x)); edge(f'f{x.facility_id}',f'm{x.id}','GENERATES')
    for x in d:
        node(f'd{x.id}',x.name,'demand',serialize(x)); edge(f'f{x.facility_id}',f'd{x.id}','REQUIRES')
        app_id='a:'+x.details.get('application','Unspecified'); node(app_id,x.details.get('application','Unspecified'),'application',{}); edge(f'd{x.id}',app_id,'INTENDED_FOR')
    for x in h:
        node(f'h{x.id}',x.name,'hub',serialize(x)); edge(f'f{x.facility_id}',f'h{x.id}','CAN_PROCESS')
        for m in s:
            if m.category==x.input_category: edge(f'm{m.id}',f'h{x.id}','CAN_PROCESS')
        for dem in d:
            if dem.category==x.output_category: edge(f'h{x.id}',f'd{dem.id}','CAN_TRANSFORM_TO')
    for e in edges:
        if e['eligible'] and not e['hub_id']: edge(f'm{e["material_id"]}',f'd{e["demand_id"]}','POTENTIALLY_COMPATIBLE_WITH',score=e['score'])
    if run_id:
        run=db.get(OptimizationRun,run_id)
        if not run or (user.role!='admin' and run.user_id!=user.id): raise HTTPException(404,'Run not found')
        for a in run.result['optimized']['allocations']:
            if a['hub_id']: edge(f'm{a["material_id"]}',f'h{a["hub_id"]}','ALLOCATED_TO',quantity=a['input_quantity'])
            edge(f'h{a["hub_id"]}' if a['hub_id'] else f'm{a["material_id"]}',f'd{a["demand_id"]}','ALLOCATED_TO',quantity=a['output_quantity'])
    for ex in db.scalars(select(Exchange).where(Exchange.status=='completed')): edge(f'm{ex.material_id}',f'd{ex.demand_id}','EXCHANGED_WITH',quantity=ex.output_quantity)
    return {'nodes':[{'id':id,**data} for id,data in g.nodes(data=True)],'edges':[{'id':str(i),'source':a,'target':b,**data} for i,(a,b,data) in enumerate(g.edges(data=True))],'metrics':{'nodes':len(g),'edges':g.number_of_edges(),'components':nx.number_weakly_connected_components(g),'potential_exchanges':sum(e['eligible'] for e in edges)}}
@app.get(P+'/logistics')
def logistics(db=Depends(get_db),user=Depends(current_user)):
    s,d,h,f,edges=network(db)
    return {'facilities':[serialize(x) for x in f.values()],'routes':[x for x in edges if x['eligible']],'assumptions':{'distance':'Haversine straight-line, not verified road route','cost_per_tonne_km':4,'kg_co2e_per_tonne_km':.09,'source':'Illustrative demonstration assumptions'}}
@app.get(P+'/admin')
def admin(db=Depends(get_db),user=Depends(current_user)):
    require(user,'admin')
    return {'users':[serialize(x) for x in db.scalars(select(User))],'audit':[serialize(x) for x in db.scalars(select(Audit).order_by(Audit.id.desc()).limit(100))]}
@app.post(P+'/admin/users/{ident}/active')
def active_user(ident:int,active:bool,db=Depends(get_db),user=Depends(current_user)):
    require(user,'admin'); target=db.get(User,ident)
    if not target: raise HTTPException(404,'User not found')
    if target.id==user.id: raise HTTPException(409,'Cannot deactivate current account')
    target.active=active; db.add(Audit(user_id=user.id,action='user.active',entity='user',entity_id=ident)); db.commit(); return serialize(target)
@app.get(P+'/reports/{kind}')
def report(kind:str,run_id:int|None=None,db=Depends(get_db),user=Depends(current_user)):
    if kind in ['materials','demands']: rows=list_resources(kind,limit=200,offset=0,mine=True,db=db,user=user)['items']
    elif kind=='matching': rows=network(db)[4]
    elif kind=='exchanges': rows=exchanges(db,user)
    elif kind=='impact': rows=[impact(db,user)['completed_simulated']]
    elif kind in ['allocations','comparison','economic']:
        run=db.get(OptimizationRun,run_id) if run_id else db.scalar(select(OptimizationRun).where(OptimizationRun.user_id==user.id).order_by(OptimizationRun.id.desc()))
        if not run or (user.role!='admin' and run.user_id!=user.id): raise HTTPException(404,'Run an optimization first')
        rows=run.result['optimized']['allocations'] if kind=='allocations' else [{'scenario':run.id,'plan':p,**{k:v for k,v in run.result[p].items() if not isinstance(v,(dict,list))}} for p in ['baseline','optimized']]
    else: raise HTTPException(404,'Report type not found')
    for row in rows: row.update(generated_at=now().isoformat(),provenance='SYNTHETIC DEMO; tonnes, INR, kg CO2e; unverified assumptions; expert review required',scenario_id=run_id or '',organisation_id=user.organisation_id)
    buf=io.StringIO(); fields=list(dict.fromkeys(k for r in rows for k in r)) or ['generated_at','provenance']
    w=csv.DictWriter(buf,fieldnames=fields); w.writeheader()
    for row in rows:
        clean={}
        for k,v in row.items():
            v=json.dumps(v,ensure_ascii=False) if isinstance(v,(dict,list)) else str(v if v is not None else '')
            clean[k]="'"+v if v.startswith(('=','+','-','@','\t','\r')) else v
        w.writerow(clean)
    return Response(buf.getvalue(),media_type='text/csv',headers={'Content-Disposition':f'attachment; filename="symbionet-{kind}.csv"'})

@app.get(P+'/benchmark')
def benchmark(user=Depends(current_user)):
    edges=[{'id':name,'material_id':s,'demand_id':d,'hub_id':None,'eligible':True,'yield_ratio':1.,'cost_per_input':1.,'network_benefit_per_input':1.,'net_emissions_per_input':1.,'score':score} for name,s,d,score in [('S1-D1',1,1,100),('S1-D2',1,2,90),('S2-D1',2,1,80)]]
    result=solve({1:10.,2:10.},{1:10.,2:10.},{},edges,{'mode':'recovery'})
    return dict(result,explanation='Abstract synthetic benchmark, separate from the industrial inventory. S1 serves either demand; S2 only serves D1. Greedy takes S1-D1 first. The LP preserves S1 for D2 and allocates S2 to D1.',inputs={'supply':{'S1':10,'S2':10},'demand':{'D1':10,'D2':10},'edges':['S1-D1','S1-D2','S2-D1']})
@app.get(P+'/settings')
def settings(db=Depends(get_db),user=Depends(current_user)):
    pref=db.scalar(select(Preference).where(Preference.user_id==user.id))
    return {'user':serialize(user),'language':pref.language if pref else 'en'}
@app.put(P+'/settings')
def save_settings(language:Literal['en','ta'],db=Depends(get_db),user=Depends(current_user)):
    pref=db.scalar(select(Preference).where(Preference.user_id==user.id))
    if pref: pref.language=language
    else: db.add(Preference(user_id=user.id,language=language))
    db.commit(); return {'language':language}
@app.get(P+'/notifications')
def notifications(db=Depends(get_db),user=Depends(current_user)):
    return [serialize(n) for n in db.scalars(select(Notification).where(Notification.user_id==user.id).order_by(Notification.id.desc()).limit(100))]
@app.post(P+'/notifications/{ident}/read')
def read_notification(ident:int,db=Depends(get_db),user=Depends(current_user)):
    n=db.get(Notification,ident)
    if not n or n.user_id!=user.id: raise HTTPException(404,'Notification not found')
    n.read=True;db.commit();return serialize(n)
@app.get(P+'/documents/{ident}')
def get_document(ident:int,db=Depends(get_db),user=Depends(current_user)):
    doc=db.get(Document,ident)
    if not doc: raise HTTPException(404,'Document not found')
    link=db.scalar(select(EvidenceLink).where(EvidenceLink.document_id==ident))
    allowed=user.role=='admin' or doc.user_id==user.id or (link and exchange_visible(db,user,db.get(Exchange,link.exchange_id)))
    if not allowed: raise HTTPException(403,'Private document')
    return serialize(doc)
@app.get(P+'/exchanges/{ident}/evidence')
def exchange_evidence(ident:int,db=Depends(get_db),user=Depends(current_user)):
    ex=db.get(Exchange,ident)
    if not ex or not exchange_visible(db,user,ex): raise HTTPException(404,'Exchange not found')
    return [serialize(db.get(Document,link.document_id)) for link in db.scalars(select(EvidenceLink).where(EvidenceLink.exchange_id==ident))]
@app.post(P+'/exchanges/{ident}/evidence')
def attach_evidence(ident:int,document_id:int,db=Depends(get_db),user=Depends(current_user)):
    ex=db.get(Exchange,ident);doc=db.get(Document,document_id)
    if not ex or not exchange_visible(db,user,ex): raise HTTPException(404,'Exchange not found')
    if not doc or (doc.user_id!=user.id and user.role!='admin'): raise HTTPException(403,'Private document')
    if ex.status in ['completed','cancelled','rejected']: raise HTTPException(409,'Closed exchange evidence cannot be changed')
    db.add(EvidenceLink(exchange_id=ident,document_id=document_id));db.add(History(exchange_id=ident,user_id=user.id,status=ex.status,comment='Supporting PDF evidence attached: '+doc.name));notify_exchange(db,ex,user);db.commit()
    return {'document_id':document_id,'exchange_id':ident}

# The production build is optional during backend development.
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
DIST=Path(__file__).resolve().parents[2]/'frontend'/'dist'
if DIST.exists():
    app.mount('/assets',StaticFiles(directory=DIST/'assets'),name='assets')
    @app.get('/{path:path}',include_in_schema=False)
    def spa(path:str):
        if path.startswith('api/'): raise HTTPException(404,'Unknown API endpoint')
        return FileResponse(DIST/'index.html')
