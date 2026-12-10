"""Idempotent fictional ecosystem. December 2026 is one explicit planning period."""
import math, os
from sqlalchemy import select
from .db import *
from .auth import hash_password
from .engines.intelligence import KB

def seed(db):
    if db.scalar(select(Organisation.id).limit(1)): return
    names=['Kaveri Circular Rice Mill','Vaigai Fibre Works','Marudham Coconut Collective','Palar Resource Builders','Kurunji Steel Works','Thendral Ash Recovery','Nila Bioenergy','Aram Construction Products','Vetri Cement Lab','Mullai Materials','Porunai Eco Panels','Semmai Infrastructure','Aathi Biomass Hub','Pudhumai Aggregate Hub','Vaanam Slag Hub']
    sectors=['Agriculture']*3+['Construction','Manufacturing','Manufacturing','Agriculture','Construction','Manufacturing','Construction','Agriculture','Construction','Agriculture','Construction','Manufacturing']
    for i,name in enumerate(names):
        role='processor' if i>=12 else 'generator' if i<6 else 'consumer'
        org=Organisation(name=name,sector=sectors[i],roles=[role],details={'synthetic':True,'verification_status':'simulated','industry_type':sectors[i],'country':'India','state':'Tamil Nadu'})
        db.add(org); db.flush()
        db.add(Facility(organisation_id=org.id,name=name+' · Plant 1',latitude=12.8+(i%5)*.08,longitude=79.8+(i//5)*.14,details={'city':'Synthetic Tamil Nadu cluster','address':'Fictional facility; no real industrial affiliation','operating_status':'simulated active','synthetic':True}))
    db.flush()
    password=os.getenv('DEMO_PASSWORD','Demo-Resolute-2026!')
    for role,org_id in [('admin',1),('generator',1),('consumer',7),('processor',13),('expert',15)]: db.add(User(email=role+'@symbionet.demo',password_hash=hash_password(password),role=role,organisation_id=org_id))
    cats=['rice_husk','bagasse','coconut_shell','concrete_debris','steel_slag','fly_ash','rice_husk','recycled_aggregate']
    for i in range(20):
        cat=cats[i%8]; props={'moisture':8.+i%5,'purity':96.,'silica':65.}
        if i==17: props.pop('moisture')
        details={'description':f'Synthetic {cat.replace("_"," ")} batch for December 2026. All properties are invented demonstration inputs.','properties':props,'synthetic':True,'frequency':'monthly' if i==0 else 'one-time','price':450.+i*35,'disposal_cost':200.,'contamination':'contaminated' if i==18 else 'none','hazardous':i==18,'verification_status':'simulated_reviewed','physical_form':'solid','quality':'demo','processing_status':'unprocessed','storage':'Dry covered storage; illustrative only'}
        db.add(Material(facility_id=i%6+1,name=('Rice husk · 500 t/month' if i==0 else cat.replace('_',' ').title()+f' · batch {i+1:02}'),category=cat,quantity=500 if i==0 else 80+i*12,start_date='2026-12-01',end_date='2026-12-31',details=details))
    dcats=['rice_husk','bagasse','coconut_shell','recycled_aggregate','steel_slag','fly_ash','biomass_fuel']
    for i in range(15):
        cat=dcats[i%7]
        details={'application':('biomass energy' if cat in ['rice_husk','bagasse','coconut_shell','biomass_fuel'] else 'construction products'),'requirements':{'moisture':{'max':15}},'alternatives':['bagasse','coconut_shell'] if i==0 else [],'virgin_cost':2200.+100*i,'max_cost':40 if i==13 else 5000.,'max_distance':1 if i==14 else 200.,'substitution_ratio':1.,'synthetic':True,'verification_required':True,'priority':1}
        db.add(Demand(facility_id=7+i%6,name=cat.replace('_',' ').title()+f' requirement {i+1:02}',category=cat,quantity=200.+i*25,start_date='2026-12-01',end_date='2026-12-31',details=details))
    for i,(inc,out,y,cost) in enumerate([('bagasse','biomass_fuel',.8,300),('concrete_debris','recycled_aggregate',.85,250),('steel_slag','recycled_aggregate',.9,400)]):
        db.add(Hub(facility_id=13+i,name=names[12+i],input_category=inc,output_category=out,capacity=400,yield_ratio=y,cost=cost,emissions=25,details={'synthetic':True,'output_properties':{'moisture':5,'purity':98},'capability':'screened transformation','available':True,'start_date':'2026-12-01','end_date':'2026-12-31','validation':'Simulated yield and properties; engineering validation required'}))
    for j,cat in enumerate(cats[:6]):
        for i in range(24):
            year=2024+(11+i)//12; month=(11+i)%12+1
            db.add(Historical(category=cat,month=f'{year}-{month:02}',supply=350+j*50+i*4+60*math.sin(i*math.pi/6)+((i*17)%13),demand=370+j*40+i*5+45*math.cos(i*math.pi/6)+((i*11)%17)))
    db.commit()
if __name__=='__main__':
    with Session() as db: seed(db)
    print('Synthetic ecosystem seeded (idempotent).')
