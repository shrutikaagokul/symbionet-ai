import pytest, math
from types import SimpleNamespace as O
from backend.app.engines.intelligence import profile
from backend.app.engines.matching import evaluate, distance
from backend.app.engines.optimization import solve
from backend.app.engines.forecast import forecast
from backend.app.schemas import ResourceIn

def resource(**kw):
    d=dict(id=1,facility_id=1,name='Rice husk',category='rice_husk',quantity=100,reserved=0,completed=0,start_date='2026-12-01',end_date='2026-12-31',details={'synthetic':True,'contamination':'none','properties':{'moisture':8},'price':100,'application':'biomass energy','virgin_cost':1000,'requirements':{'moisture':{'max':15}}})
    d.update(kw);return O(**d)
def pair(): return resource(),resource(id=2,facility_id=2),{1:O(latitude=13.,longitude=80.),2:O(latitude=13.05,longitude=80.05)}
def test_explicit_extraction_and_unknowns():
    p=profile('Rice hull, 5000 kg. Moisture: 8%.')
    assert p['category']=='rice_husk'
    assert next(x['value'] for x in p['properties'] if x['property']=='quantity')==5
    assert 'silica' in p['missing']
    assert all(x['source_text'] and x['review_status']=='unconfirmed' for x in p['properties'])
def test_no_invented_properties(): assert profile('fly ash with unknown properties')['properties']==[]
def test_unknown_category(): assert profile('unidentified xyz material')['category']=='unknown'
def test_valid_match_and_score():
    s,d,f=pair(); e=evaluate(s,d,f)
    assert e['eligible'] and e['status']=='eligible'
    assert 0<e['score']<=100
    assert abs(sum(v['weight'] for v in e['score_breakdown'].values())-1)<1e-9
@pytest.mark.parametrize('reason',['moisture','hazard','timing','distance','cost','category','processing'])
def test_constraints_cannot_be_overridden(reason):
    s,d,f=pair()
    if reason=='moisture': s.details['properties']['moisture']=99
    if reason=='hazard': s.details['hazardous']=True
    if reason=='timing': d.start_date='2027-01-01';d.end_date='2027-01-31'
    if reason=='distance': d.details['max_distance']=.1
    if reason=='cost': d.details['max_cost']=1
    if reason=='category': d.category='steel_slag'
    if reason=='processing': d.details['required_processing']='washed'
    e=evaluate(s,d,f); assert not e['eligible'] and e['failed']
def test_missing_mandatory_property_requires_information():
    s,d,f=pair();s.details['properties']={};e=evaluate(s,d,f)
    assert e['status']=='requires_information' and not e['eligible'] and 'moisture' in e['unknown']
def test_real_data_not_automatically_eligible():
    s,d,f=pair();s.details['synthetic']=False
    assert evaluate(s,d,f)['status']=='requires_expert_review'
def test_haversine():
    assert distance(O(latitude=0,longitude=0),O(latitude=0,longitude=0))==0
    assert distance(O(latitude=0,longitude=0),O(latitude=0,longitude=1))==pytest.approx(111.195,rel=.001)
def test_impact_negative_and_internal_payments():
    s,d,f=pair();a=evaluate(s,d,f);s.details['price']=9999;b=evaluate(s,d,f)
    assert a['network_benefit_per_input']==b['network_benefit_per_input']
    e=evaluate(s,d,f,settings={'transport_rate':10000,'transport_emissions':10000})
    assert e['network_benefit_per_input']<0 and e['net_emissions_per_input']<0

def edge(id,s,d,y=1,hub=None,cost=1,benefit=1,score=90):
    return dict(id=id,material_id=s,demand_id=d,hub_id=hub,eligible=True,yield_ratio=y,cost_per_input=cost,network_benefit_per_input=benefit,net_emissions_per_input=benefit,score=score)
def test_known_solution_beats_greedy():
    # S1 can serve D1 or D2; S2 can only serve D1. Greedy tie-break steals D1.
    edges=[edge('a',1,1,score=100),edge('b',1,2,score=90),edge('c',2,1,score=80)]
    result=solve({1:10,2:10},{1:10,2:10},{},edges,{'mode':'recovery'})
    assert result['status']=='OPTIMAL'
    assert result['baseline']['delivered_tonnes']==10
    assert result['optimized']['delivered_tonnes']==20
    assert result['objective_delta']==10
    assert {e['id'] for e in result['optimized']['allocations']}=={'b','c'}
def test_hub_capacity_yield_and_mass_balance():
    r=solve({1:100},{1:100},{1:50},[edge('h',1,1,.8,1)],{'mode':'recovery'})
    a=r['optimized']['allocations'][0]
    assert a['input_quantity']==50 and a['output_quantity']==40 and a['residue_quantity']==pytest.approx(10)
def test_supply_demand_nonnegative_and_exclusions():
    es=[edge('a',1,1),dict(edge('b',1,2),eligible=False,failed=['incompatible'],unknown=[],status='incompatible')]
    r=solve({1:20},{1:5,2:100},{},es,{'mode':'recovery'})
    assert r['optimized']['delivered_tonnes']==5 and len(r['optimized']['allocations'])==1
@pytest.mark.parametrize('mode',['balanced','recovery','cost','emissions'])
def test_all_objectives_and_fair_baseline(mode):
    r=solve({1:10,2:10},{1:10,2:10},{},[edge('a',1,1),edge('b',1,2,cost=3),edge('c',2,1,cost=2)],{'mode':mode})
    assert r['status']=='OPTIMAL'
    if r['baseline']['feasible']: assert r['objective_delta']>=-1e-5
    if mode=='cost': assert r['optimized']['delivered_tonnes']==pytest.approx(20,abs=1e-5)
def test_empty_and_infeasible():
    assert solve({}, {}, {}, [], {})['optimized']['allocations']==[]
    assert solve({1:1},{1:1},{},[edge('a',1,1)],{'minimum_delivery':2})['status']=='INFEASIBLE'
    assert solve({}, {}, {}, [], {'minimum_delivery':1})['status']=='INFEASIBLE'
def test_budget_constraint():
    r=solve({1:100},{1:100},{},[edge('a',1,1,cost=10)],{'mode':'recovery','budget':50})
    assert r['optimized']['delivered_tonnes']==5

def test_forecast_chronology_metrics_and_no_leakage():
    rows=[{'month':f'{2024+i//12}-{i%12+1:02}','supply':100+i*3,'demand':150+i*2} for i in range(24)]
    r=forecast(rows,6)
    assert r['split']==18 and len(r['future'])==6 and r['test_months'][0]=='2025-07'
    assert r['series']['supply']['metrics']['seasonal_regression']['mae']<1e-8
    assert r['series']['supply']['forecast'][0]==pytest.approx(172)
    changed=[dict(x) for x in rows]; changed[-1]['supply']=999999
    c=forecast(changed,6)
    assert c['series']['supply']['metrics']['seasonal_regression']['mae']>10000
    assert forecast(rows[:8])['status']=='insufficient_data'
    assert forecast(rows[1:8]+rows[9:])['status']=='insufficient_data'

def test_unknown_use_requires_review_and_cannot_be_optimized():
    s,d,f=pair();d.details['application']='Experimental unknown process'
    e=evaluate(s,d,f)
    assert e['status']=='requires_expert_review' and not e['eligible']
    assert e['review_reasons']
    result=solve({s.id:100},{d.id:100},{},[e],{'mode':'recovery'})
    assert not result['optimized']['allocations'] and result['excluded'][0]['reasons']

def test_known_application_cannot_use_an_incompatible_category():
    s,d,f=pair();s.category=d.category='fly_ash'
    e=evaluate(s,d,f)
    assert e['status']=='incompatible' and not e['eligible']
    assert 'not supported for biomass energy' in ' '.join(e['failed'])

def test_application_requirements_cannot_be_relaxed_by_demand():
    s,d,f=pair();d.details['requirements']={};s.details['properties']['moisture']=25
    e=evaluate(s,d,f)
    assert not e['eligible'] and 'intended-use demonstration range' in ' '.join(e['failed'])
    s.details['properties']={}
    e=evaluate(s,d,f);assert not e['eligible'] and e['unknown']

def test_application_alias_and_stricter_demand():
    s,d,f=pair();d.details['application']=' BioEnergy '
    assert evaluate(s,d,f)['eligible']
    d.details['requirements']['moisture']['max']=5
    assert not evaluate(s,d,f)['eligible']

def test_optional_budget_does_not_crash_ranking():
    s,d,f=pair();d.details['max_cost']=None;d.details['max_distance']=None
    assert evaluate(s,d,f)['eligible']

def test_hub_application_uses_output_category_and_properties():
    s,d,f=pair();s.category='bagasse';d.category='biomass_fuel'
    s.details['properties']['moisture']=80
    h=O(id=1,facility_id=1,input_category='bagasse',output_category='biomass_fuel',yield_ratio=.8,capacity=100,reserved=0,completed=0,cost=20,emissions=5,name='Synthetic hub',archived=False,details={'synthetic':True,'output_properties':{'moisture':5}})
    assert evaluate(s,d,f,h)['eligible']
    h.details['output_properties']={}
    assert not evaluate(s,d,f,h)['eligible']
