import io,json
from sqlalchemy import select
from backend.app.db import Session,Material,Demand,Hub,Exchange
from backend.app.services import network
from reportlab.pdfgen import canvas
P='/api/v1'
def login(c,role): return c.post(P+'/auth/login',json={'email':role+'@symbionet.demo','password':'Demo-Resolute-2026!'})
def payload(**kw):
    d={'name':'Test rice husk','facility_id':1,'category':'rice_husk','quantity':100,'unit':'tonnes','start_date':'2026-12-01','end_date':'2026-12-31','details':{'properties':{'moisture':8},'price':100,'contamination':'none'}}
    d.update(kw);return d

def test_authentication_and_logout(client):
    assert client.get(P+'/dashboard').status_code==401
    assert client.post(P+'/auth/login',json={'email':'admin@symbionet.demo','password':'wrong-password'}).status_code==401
    assert login(client,'admin').status_code==200
    assert client.get(P+'/auth/me').json()['role']=='admin'
    assert client.post(P+'/auth/logout').status_code==200
    assert client.get(P+'/auth/me').status_code==401

def test_role_and_cross_organisation(client):
    login(client,'generator')
    assert client.get(P+'/admin').status_code==403
    assert client.post(P+'/resources/demands',json=payload()).status_code==403
    assert client.post(P+'/resources/materials',json=payload(facility_id=2)).status_code==403
    r=client.get(P+'/resources/materials?mine=true').json()
    assert all(x['facility_id']==1 for x in r['items'])
    assert client.put(P+'/resources/materials/2',json=payload()).status_code==403

def test_registration_blocks_privilege_escalation(client):
    data={'email':'new@example.test','password':'Long-password!','organisation':'New test organisation','sector':'Agriculture','role':'admin'}
    assert client.post(P+'/auth/register',json=data).status_code==422
    data['role']='generator'
    assert client.post(P+'/auth/register',json=data).status_code==201
    assert client.get(P+'/auth/me').json()['role']=='generator'

def test_registration_units_unknowns_and_invalid_values(admin):
    r=admin.post(P+'/resources/materials',json=payload(quantity=5000,unit='kg'))
    assert r.status_code==201 and r.json()['quantity']==5
    assert 'silica' not in r.json()['details']['properties']
    for data in [payload(quantity=-1),payload(unit='litres'),payload(end_date='2020-01-01'),payload(details={'properties':{'moisture':101}}),payload(details={'requirements':{'moisture':{'min':20,'max':10}}}),payload(start_date='2026-12-01',end_date='2027-01-31',details={'frequency':'monthly'})]:
        assert admin.post(P+'/resources/materials',json=data).status_code==422

def test_client_cannot_self_verify(client):
    login(client,'generator')
    r=client.post(P+'/resources/materials',json=payload(details={'synthetic':True,'verification_status':'simulated_reviewed'}))
    assert r.status_code==201
    assert r.json()['details']['synthetic'] is False and r.json()['details']['verification_status']=='unverified'

def test_document_upload_and_csv(admin):
    pdf=io.BytesIO();c=canvas.Canvas(pdf);c.drawString(40,700,'Rice husk. Moisture: 8%. Quantity 500 tonnes.');c.save()
    r=admin.post(P+'/intelligence/document',files={'file':('report.pdf',pdf.getvalue(),'application/pdf')})
    assert r.status_code==200 and r.json()['category']=='rice_husk'
    assert r.json()['properties'][0]['source']=='report.pdf'
    assert admin.post(P+'/intelligence/document',files={'file':('evil.exe',b'not pdf')}).status_code==415
    empty=io.BytesIO();c=canvas.Canvas(empty);c.showPage();c.save()
    assert admin.post(P+'/intelligence/document',files={'file':('scan.pdf',empty.getvalue())}).status_code==422
    data='name,facility_id,category,quantity,unit,start_date,end_date\nCSV husk,1,rice_husk,100,kg,2026-12-01,2026-12-31\n'
    assert admin.post(P+'/materials/import',files={'file':('supply.csv',data)}).json()['imported']==1
    invalid=data+'Invalid,1,rice_husk,-10,kg,2026-12-01,2026-12-31\n'
    before=admin.get(P+'/resources/materials').json()['total']
    assert admin.post(P+'/materials/import',files={'file':('supply.csv',invalid)}).status_code==422
    assert admin.get(P+'/resources/materials').json()['total']==before

def test_seed_optimizer_constraints_and_snapshot(admin):
    r=admin.post(P+'/optimization',json={}).json();assert r['status']=='OPTIMAL'
    assert len(r['optimized']['allocations'])>=5
    assert any(a['hub_id'] for a in r['optimized']['allocations'])
    assert r['objective_delta']>=-1e-6
    with Session() as db:
        for model,key,col in [(Material,'material_id','input_quantity'),(Demand,'demand_id','output_quantity'),(Hub,'hub_id','input_quantity')]:
            for x in db.scalars(select(model)):
                cap=x.capacity if model==Hub else x.quantity
                assert sum(a[col] for a in r['optimized']['allocations'] if a[key]==x.id)<=cap+1e-6
    smaller=admin.post(P+'/optimization',json={'supply_scale':.2}).json()
    assert smaller['optimized']['delivered_tonnes']<r['optimized']['delivered_tonnes']
    assert admin.get(P+'/graph?run_id='+str(r['run_id'])).status_code==200
    csv=admin.get(P+'/reports/allocations?run_id='+str(r['run_id']))
    assert csv.status_code==200 and 'SYNTHETIC' in csv.text

def request(admin,q=10):
    return admin.post(P+'/exchanges',json={'material_id':1,'demand_id':1,'input_quantity':q}).json()
def advance(admin,id,status): return admin.post(P+f'/exchanges/{id}/transition',json={'status':status,'comment':'Synthetic batch review for testing'})
def approve(admin,id):
    for s in ['counterparty_accepted','technical_review','approved']: assert advance(admin,id,s).status_code==200

def test_exchange_lifecycle_reservation_release_and_completion(admin):
    e=request(admin); assert 'id' in e
    assert advance(admin,e['id'],'completed').status_code==409
    approve(admin,e['id'])
    with Session() as db: assert db.get(Material,1).reserved==10
    assert advance(admin,e['id'],'approved').status_code==409
    assert advance(admin,e['id'],'cancelled').status_code==200
    with Session() as db: assert db.get(Material,1).reserved==0
    e=request(admin);approve(admin,e['id']);assert advance(admin,e['id'],'in_progress').status_code==200;assert advance(admin,e['id'],'completed').status_code==200
    with Session() as db:
        s=db.get(Material,1);assert s.reserved==0 and s.completed==10
    impact=admin.get(P+'/impact').json()['completed_simulated'];assert impact['diverted_tonnes']==10

def test_reservations_prevent_overallocation_and_editing(admin):
    first=request(admin,150);second=request(admin,150)
    approve(admin,first['id'])
    for status in ['counterparty_accepted','technical_review']: assert advance(admin,second['id'],status).status_code==200
    assert advance(admin,second['id'],'approved').status_code==409
    with Session() as db: assert db.get(Material,1).reserved==150 and db.get(Demand,1).reserved==150
    assert admin.put(P+'/resources/materials/1',json=payload(quantity=1000)).status_code==409
    r=admin.post(P+'/optimization',json={}).json()
    assert sum(a['input_quantity'] for a in r['optimized']['allocations'] if a['material_id']==1)<=350+1e-6
    assert sum(a['output_quantity'] for a in r['optimized']['allocations'] if a['demand_id']==1)<=50+1e-6

def test_expert_review_role_and_missing_data(admin):
    e=request(admin);advance(admin,e['id'],'counterparty_accepted');advance(admin,e['id'],'technical_review')
    login(admin,'consumer');assert advance(admin,e['id'],'approved').status_code==403
    login(admin,'expert');assert advance(admin,e['id'],'approved').status_code==200
    assert advance(admin,e['id'],'completed').status_code==409

def test_archive_pagination_and_error_responses(admin):
    assert admin.get(P+'/resources/materials?limit=5&offset=5').json()['items'][0]['id']==6
    assert admin.delete(P+'/resources/materials/20').status_code==200
    assert admin.get(P+'/resources/materials').json()['total']==19
    assert admin.get(P+'/resources/nope').status_code==404
    assert admin.get(P+'/resources/materials?limit=-1').status_code==422

def test_origin_protection(admin):
    assert admin.post(P+'/optimization',json={},headers={'Origin':'https://untrusted.example'}).status_code==403

def test_settings_notifications_and_private_documents(client):
    login(client,'consumer')
    assert client.put(P+'/settings?language=ta').json()['language']=='ta'
    assert client.get(P+'/settings').json()['language']=='ta'
    e=client.post(P+'/exchanges',json={'material_id':1,'demand_id':1,'input_quantity':10}).json()
    pdf=io.BytesIO();cv=canvas.Canvas(pdf);cv.drawString(40,700,'Synthetic rice husk. Moisture: 8%.');cv.save()
    doc=client.post(P+'/intelligence/document',files={'file':('batch.pdf',pdf.getvalue())}).json()
    assert client.post(P+f'/exchanges/{e["id"]}/evidence?document_id={doc["document_id"]}').status_code==200
    login(client,'generator')
    notes=client.get(P+'/notifications').json();assert len(notes)>=1 and not notes[0]['read']
    assert client.post(P+f'/notifications/{notes[0]["id"]}/read').json()['read'] is True
    assert len(client.get(P+f'/exchanges/{e["id"]}/evidence').json())==1
    assert client.get(P+f'/documents/{doc["document_id"]}').status_code==200
    login(client,'processor')
    assert client.get(P+f'/documents/{doc["document_id"]}').status_code==403
    assert client.post(P+f'/notifications/{notes[0]["id"]}/read').status_code==404

def test_benchmark_endpoint(admin):
    result=admin.get(P+'/benchmark').json()
    assert result['optimized']['delivered_tonnes']==20 and result['baseline']['delivered_tonnes']==10

def test_concurrent_reservations_are_atomic(admin):
    from concurrent.futures import ThreadPoolExecutor
    from fastapi.testclient import TestClient
    from backend.app.main import app
    ex=[request(admin,150),request(admin,150)]
    for e in ex:
        advance(admin,e['id'],'counterparty_accepted');advance(admin,e['id'],'technical_review')
    def approve_once(e):
        with TestClient(app) as c:
            login(c,'expert')
            return advance(c,e['id'],'approved').status_code
    with ThreadPoolExecutor(max_workers=2) as pool: codes=list(pool.map(approve_once,ex))
    assert sorted(codes)==[200,409]
    with Session() as db:
        assert db.get(Material,1).reserved==150
        assert db.get(Demand,1).reserved==150

def test_hub_reservation_cancellation_and_information_cycle(admin):
    matches=admin.get(P+'/matching?status=requires_processing').json()['items'];m=matches[0]
    ex=admin.post(P+'/exchanges',json={'material_id':m['material_id'],'demand_id':m['demand_id'],'hub_id':m['hub_id'],'input_quantity':10}).json()
    advance(admin,ex['id'],'counterparty_accepted');advance(admin,ex['id'],'technical_review')
    assert advance(admin,ex['id'],'information_requested').status_code==200
    assert advance(admin,ex['id'],'technical_review').status_code==200
    assert advance(admin,ex['id'],'approved').status_code==200
    with Session() as db: assert db.get(Hub,m['hub_id']).reserved==10
    assert advance(admin,ex['id'],'cancelled').status_code==200
    with Session() as db: assert db.get(Hub,m['hub_id']).reserved==0

def test_approval_rechecks_changed_material(admin):
    ex=request(admin)
    advance(admin,ex['id'],'counterparty_accepted');advance(admin,ex['id'],'technical_review')
    with Session() as db:
        s=db.get(Material,1);s.details={**s.details,'hazardous':True};db.commit()
    assert advance(admin,ex['id'],'approved').status_code==409
    with Session() as db: assert db.get(Material,1).reserved==0

def test_application_review_cannot_be_bypassed_by_expert_approval(admin):
    with Session() as db:
        d=db.get(Demand,1);d.details={**d.details,'application':'Experimental unknown process'};db.commit()
    e=request(admin)
    assert 'id' in e
    advance(admin,e['id'],'counterparty_accepted');advance(admin,e['id'],'technical_review')
    assert advance(admin,e['id'],'approved').status_code==409

def test_invalid_nested_properties_and_hub_output(admin):
    for details in [{'properties':[]},{'requirements':[]},{'application':123},{'alternatives':'fly_ash'},{'requirements':{'silica':{'max':120}}}]:
        assert admin.post(P+'/resources/materials',json=payload(details=details)).status_code==422
    hub={'facility_id':13,'name':'Invalid test hub','input_category':'bagasse','output_category':'biomass_fuel','capacity':10,'yield_ratio':.8,'cost':2,'emissions':1,'details':{'output_properties':{'moisture':101}}}
    assert admin.post(P+'/resources/hubs',json=hub).status_code==422

def test_optional_budget_demand_round_trip_and_matching(admin):
    demand=payload(name='No budget ceiling',facility_id=7,details={'synthetic':True,'application':'biomass energy','requirements':{'silica':{'min':60,'max':80}},'virgin_cost':2000,'max_cost':None,'max_distance':None})
    r=admin.post(P+'/resources/demands',json=demand)
    assert r.status_code==201
    matches=admin.get(P+'/matching?limit=2000')
    assert matches.status_code==200
    assert any(e['demand_id']==r.json()['id'] and e['eligible'] for e in matches.json()['items'])
