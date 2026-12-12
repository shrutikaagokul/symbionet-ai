import pytest
from sqlalchemy import select
from backend.app.db import Session, Material, Demand, Hub, Historical, OptimizationRun
from backend.app.engines.optimization import solve
from backend.tests.test_engines import edge

P='/api/v1'

def test_forecast_caps_apply_to_both_plans_with_transformations():
    edges=[edge('a',1,1,y=.8),edge('b',2,1),edge('c',2,2)]
    planning={'supply_ids':[1,2],'demand_ids':[1], 'supply_cap':15,'demand_cap':4}
    result=solve({1:100,2:100},{1:100,2:100},{},edges,{'mode':'recovery'},planning)
    for plan in ['optimized','baseline']:
        allocations=result[plan]['allocations']
        assert sum(a['input_quantity'] for a in allocations)<=15+1e-6
        assert sum(a['output_quantity'] for a in allocations if a['demand_id']==1)<=4+1e-6
    assert result['optimized']['delivered_tonnes']==pytest.approx(15)
    zero=solve({1:100},{1:100},{},edges[:1],{},dict(planning,supply_cap=0))
    assert zero['optimized']['allocations']==[] and zero['baseline']['allocations']==[]

def test_planning_preserves_inventory_and_snapshots_forecast(admin):
    with Session() as db:
        before={m.__tablename__:[(x.id,x.reserved,x.completed) for x in db.scalars(select(m))] for m in [Material,Demand,Hub]}
    response=admin.post(P+'/optimization',json={'forecast_category':'rice_husk','forecast_month':'2026-12','mode':'recovery'})
    assert response.status_code==200
    result=response.json(); planning=result['planning']
    assert result['status']=='OPTIMAL' and result['optimized']['allocations']
    for plan in ['optimized','baseline']:
        allocations=result[plan]['allocations']
        assert sum(a['input_quantity'] for a in allocations if a['material_id'] in planning['supply_ids'])<=planning['supply_cap']+1e-6
        assert sum(a['output_quantity'] for a in allocations if a['demand_id'] in planning['demand_ids'])<=planning['demand_cap']+1e-6
        assert all(a['planning_only'] and a['forecast_month']=='2026-12' for a in allocations)
    with Session() as db:
        assert before=={m.__tablename__:[(x.id,x.reserved,x.completed) for x in db.scalars(select(m))] for m in [Material,Demand,Hub]}
        run=db.get(OptimizationRun,result['run_id'])
        assert len(run.inputs['planning']['projection']['history'])==24
        old=run.inputs['planning']['selected_forecast']
        db.scalars(select(Historical)).first().supply=9000; db.commit(); db.refresh(run)
        assert run.inputs['planning']['selected_forecast']==old
    csv=admin.get(P+'/reports/allocations?run_id='+str(result['run_id']))
    assert 'planning_only' in csv.text and 'forecast_month' in csv.text

def test_planning_respects_month_and_does_not_create_future_inventory(admin):
    result=admin.post(P+'/optimization',json={'forecast_category':'rice_husk','forecast_month':'2027-01'}).json()
    assert result['status']=='OPTIMAL' and result['optimized']['allocations']==[]
    with Session() as db:
        run=db.get(OptimizationRun,result['run_id'])
        assert run.inputs['supplies']==[] and run.inputs['demands']==[] and run.inputs['hubs']==[]

@pytest.mark.parametrize('config',[
    {'forecast_category':'rice_husk'}, {'forecast_month':'2026-12'},
    {'forecast_category':'rice_husk','forecast_month':'2026-13'},
    {'forecast_category':'rice_husk','forecast_month':'2020-12'},
    {'forecast_category':'biomass_fuel','forecast_month':'2026-12'},
])
def test_planning_rejects_missing_or_invalid_forecasts(admin,config):
    assert admin.post(P+'/optimization',json=config).status_code==422
    assert admin.get(P+'/optimization').json()==[]

def test_dashboard_skips_empty_forecast_run_and_preserves_valid_latest(admin):
    # Empty forecast run alone leaves dashboard latest as None rather than 0-allocation estimates.
    empty_run=admin.post(P+'/optimization',json={'forecast_category':'rice_husk','forecast_month':'2027-01'}).json()
    assert empty_run['optimized']['allocations']==[]
    assert admin.get(P+'/dashboard').json()['latest'] is None

    # Valid run followed by another empty 2027-01 run preserves the valid run on Dashboard while saving both.
    valid_run=admin.post(P+'/optimization',json={'forecast_category':'rice_husk','forecast_month':'2026-12'}).json()
    assert valid_run['optimized']['delivered_tonnes']>0
    empty_after=admin.post(P+'/optimization',json={'forecast_category':'rice_husk','forecast_month':'2027-01'}).json()
    assert empty_after['run_id']>valid_run['run_id']
    dash=admin.get(P+'/dashboard').json()
    assert dash['latest'] is not None
    assert dash['latest']['optimized']['delivered_tonnes']==pytest.approx(valid_run['optimized']['delivered_tonnes'])
    assert dash['latest']['planning']['month']=='2026-12'

@pytest.mark.parametrize('config',[
    {'supply_ids':[]},
    {'demand_ids':[]},
    {'supply_ids':[999999]},
    {'demand_ids':[999999]},
    {'supply_ids':[19],'demand_ids':[1]},
])
def test_optimization_rejects_invalid_empty_or_ineligible_scenarios(admin,config):
    # Material 19 in seed is contaminated/hazardous, so supply_ids=[19] has zero eligible pathways.
    assert admin.post(P+'/optimization',json=config).status_code==422
    assert admin.get(P+'/optimization').json()==[]
