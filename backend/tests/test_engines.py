import pytest, math
from types import SimpleNamespace as O
from backend.app.engines.intelligence import classify, profile
from backend.app.engines.matching import candidates, evaluate, distance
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
def test_unknown_category():
    r=profile('unidentified xyz material')
    assert r['category']=='unknown' and r['classification_basis']=='unclassified' and r['confidence']=='none'
    assert 0<=r['confidence_score']<=0.15 and 'heuristic' in r['confidence_note'].lower()
def test_explicit_variants_plurals_and_confidence():
    for text,expected in [
        ('bagasse, moisture 10%','bagasse'),
        ('cane fiber 10 tonnes','bagasse'),
        ('rice husks and paddy hulls','rice_husk'),
        ('steel-slag 5 tonnes','steel_slag'),
        ('rice_husk batch','rice_husk'),
        ('biomass briquettes 20 tonnes','biomass_fuel'),
        ('secondary aggregates','recycled_aggregate'),
    ]:
        r=classify(text)
        assert r['category']==expected and r['classification_basis']=='explicit_match'
        assert r['confidence']=='high' and 0.85<=r['confidence_score']<1.0 and not r['ambiguous']
def test_ambiguous_classification_is_flagged():
    multi=profile('rice husk mixed with fly ash')
    assert multi['category']=='unknown' and multi['ambiguous'] and multi['classification_basis']=='ambiguous'
    assert multi['confidence']=='low' and multi['confidence_score']<0.5
    assert set(multi['matched_categories'])=={'rice_husk','fly_ash'}
    tied=classify('construction products')
    assert tied['category']=='unknown' and tied['ambiguous'] and tied['classification_basis']=='ambiguous'
    assert tied['confidence']=='low'
def test_similarity_only_classification_confidence():
    r=classify('cementitious materials')
    assert r['category']=='fly_ash' and r['classification_basis']=='similarity'
    assert r['confidence'] in ('low','medium') and 0.15<r['confidence_score']<=0.84 and not r['ambiguous']
def test_classify_cache_is_isolated_from_mutation():
    first=classify('Rice husk')
    first['category']='tampered'
    first['suggestions'].append({'category':'fake','similarity':1.0})
    first['matched_categories'].append('fly_ash')
    second=classify('Rice husk')
    assert second['category']=='rice_husk' and second['matched_categories']==['rice_husk']
    assert all(s['category']!='fake' for s in second['suggestions'])
def test_inverted_comma_units_and_extended_properties():
    p=profile('[Page 2]\nRice husk batch: 8% moisture, 65% SiO2, 95% purity, 14.5% ash content. Gross calorific value (GCV): 3,500 kcal/kg. Particle size: 250 um. Quantity: 1,250.5 MT; alt 5,000 kg; 10 t.',source='lab.pdf')
    vals={x['property']:[y['value'] for y in p['properties'] if y['property']==x['property']] for x in p['properties']}
    assert vals['moisture']==[8] and vals['silica']==[65] and vals['purity']==[95] and vals['ash_content']==[14.5]
    assert vals['calorific_value'][0]==pytest.approx(14.644,rel=1e-4)
    assert vals['particle_size']==[0.25]
    assert vals['quantity']==[1250.5,5,10]
    assert all(x['source']=='lab.pdf' and x['page']=='2' and x['source_text'] and x['review_status']=='unconfirmed' for x in p['properties'])
    assert p['missing']==[] and 'calorific_value' not in p['missing_relevant']
    fa=profile('Fly ash, 10% moisture. Loss on ignition (LOI): 4.5%.')
    assert fa['category']=='fly_ash'
    assert not any(x['property']=='ash_content' for x in fa['properties'])
    assert next(x['value'] for x in fa['properties'] if x['property']=='loss_on_ignition')==4.5
    assert set(fa['missing_relevant'])=={'silica','purity','particle_size'}
def test_rejects_invalid_and_negative_extracted_values():
    p=profile('[Page 1]\nRice husk. Moisture: -5%. Purity: 120%. Quantity: -10 tonnes. Calorific value: 0 MJ/kg. Range note: Moisture 8-12%.')
    assert p['properties']==[]
    assert len(p['rejected_properties'])==4
    assert {r['property'] for r in p['rejected_properties']}=={'moisture','purity','quantity','calorific_value'}
    assert all(r['review_status']=='rejected' and r['reason'] and r['page']=='1' and r['source_text'] for r in p['rejected_properties'])
    assert 'moisture' in p['missing'] and 'purity' in p['missing']
    assert len(p['validation_warnings'])==4
def test_detects_conflicting_values_with_provenance():
    p=profile('[Page 1]\nBagasse 5,000 kg. Moisture: 8%.\n[Page 3]\nBagasse 5 t. Moisture: 14%.',source='multi.pdf')
    assert len([x for x in p['properties'] if x['property']=='moisture'])==2
    assert len(p['conflicts'])==1
    c=p['conflicts'][0]
    assert c['property']=='moisture' and c['values']==[8,14]
    assert [o['page'] for o in c['occurrences']]==['1','3']
    assert all(o['source']=='multi.pdf' for o in c['occurrences'])
    assert not any(x['property']=='quantity' for x in p['conflicts'])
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
    if reason=='processing':
        s.details['processing_status']='unprocessed'
        d.details['required_processing']='washed'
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

def test_compatibility_explanations_show_actual_vs_required():
    s,d,f=pair()
    d.details.update(max_distance=200,max_cost=500)
    e=evaluate(s,d,f)
    assert e['eligible'] and e['status']=='eligible'
    assert 'Eligible direct match' in e['status_reason']
    assert e['missing_properties']==[]
    assert e['technical_compatibility']['compatible'] and e['economic_considerations']['feasible']
    assert any(c['key']=='property:moisture' and c['actual']==8 and c['required']=={'max':15} and c['status']=='passed' for c in e['checks'])
    assert 'actual 8' in ' '.join(e['passed']) and '<= 15' in ' '.join(e['passed'])

    s.details['properties']['moisture']=25
    bad=evaluate(s,d,f)
    assert bad['status']=='incompatible' and not bad['eligible'] and bad['score']>0
    assert 'actual 25' in ' '.join(bad['failed']) and '<= 15' in ' '.join(bad['failed'])
    assert any(c['key']=='property:moisture' and c['status']=='failed' and c['actual']==25 for c in bad['checks'])

def test_normalization_and_missing_vs_failed_fields():
    s,d,f=pair()
    s.details.update(physical_form='  Coarse  Granules ',quality='Grade  A',processing_status=' Washed  and  Dried ',contamination=' Tested-Clear ')
    d.details.update(physical_form='coarse granules',quality='grade a',required_processing='washed and dried')
    ok=evaluate(s,d,f)
    assert ok['eligible'] and ok['status']=='eligible'
    assert all(any(c['key']==k and c['status']=='passed' for c in ok['checks']) for k in ['physical_form','quality','required_processing','safety'])

    s.details['processing_status']='   '
    s.details['physical_form']=None
    missing=evaluate(s,d,f)
    assert missing['status']=='requires_information' and not missing['eligible']
    assert not missing['failed']
    assert 'required_processing' in missing['unknown'] and 'physical_form' in missing['unknown']
    assert 'required_processing' in missing['missing_properties'] and 'physical_form' in missing['missing_properties']

def test_technical_compatibility_separate_from_economics():
    s,d,f=pair()
    s.details['price']=None
    e_no_price=evaluate(s,d,f)
    assert e_no_price['status']=='requires_information' and not e_no_price['eligible']
    assert 'Material price' in e_no_price['unknown']
    assert e_no_price['technical_compatibility']['compatible'] is True
    assert e_no_price['economic_considerations']['feasible'] is False
    assert e_no_price['score_breakdown']['technical']['value']==1.0

    s.details['price']=5000
    d.details['max_cost']=100
    e_over_budget=evaluate(s,d,f)
    assert e_over_budget['status']=='incompatible' and not e_over_budget['eligible']
    assert e_over_budget['technical_compatibility']['compatible'] is True
    assert e_over_budget['economic_considerations']['feasible'] is False
    assert 'exceeds demand budget' in ' '.join(e_over_budget['economic_considerations']['failed'])
    assert e_over_budget['score_breakdown']['technical']['value']==1.0

def test_score_boundaries_breakdown_and_zero_quantity():
    s,d,f=pair()
    e=evaluate(s,d,f)
    assert 0<=e['score']<=100
    assert abs(sum(v['contribution'] for v in e['score_breakdown'].values())-e['score'])<=0.05
    for comp in e['score_breakdown'].values():
        assert 0<=comp['value']<=1 and comp['reason']

    s.quantity=0
    zero_q=evaluate(s,d,f)
    assert zero_q['status']=='incompatible' and not zero_q['eligible']
    assert zero_q['score_breakdown']['quantity']['value']==0.0

    d_zero=resource(id=3,facility_id=2,quantity=0)
    zero_d=evaluate(resource(),d_zero,f)
    assert zero_d['status']=='incompatible' and zero_d['score_breakdown']['quantity']['value']==0.0

def test_missing_data_does_not_inflate_score():
    s,d,f=pair()
    baseline=evaluate(s,d,f)

    s_np=resource(details={**s.details,'price':None})
    no_price=evaluate(s_np,d,f)
    assert no_price['score_breakdown']['economic']['value']==0.0
    assert no_price['score']<baseline['score']

    d_nb=resource(id=2,facility_id=2,details={**d.details,'max_cost':None,'virgin_cost':None})
    no_budget=evaluate(s,d_nb,f)
    assert no_budget['score_breakdown']['economic']['value']==0.0

    d_na=resource(id=2,facility_id=2,details={**d.details,'application':''})
    no_app=evaluate(s,d_na,f)
    assert no_app['score_breakdown']['relevance']['value']<baseline['score_breakdown']['relevance']['value']
    assert no_app['score_breakdown']['technical']['value']==0.0

    s_nprop=resource(details={**s.details,'properties':{}})
    no_prop=evaluate(s_nprop,d,f)
    assert no_prop['score_breakdown']['technical']['value']==0.0
    assert no_prop['score']<baseline['score']

    d_proc=resource(id=2,facility_id=2,details={**d.details,'required_processing':'washed'})
    no_proc=evaluate(s,d_proc,f)
    assert no_proc['score_breakdown']['processing']['value']==0.0

def test_candidate_ranking_tiers_and_hard_constraint_precedence():
    s_elig,d,f=pair()
    s_elig.id=1; s_elig.name='Eligible direct'
    s_rev=resource(id=2,name='Needs review',details={**s_elig.details,'synthetic':False})
    s_info=resource(id=3,name='Needs info',details={**s_elig.details,'properties':{}})
    s_haz=resource(id=4,name='Hazardous',details={**s_elig.details,'hazardous':True})
    s_bag=resource(id=5,name='Bagasse via hub',category='bagasse',details={**s_elig.details,'properties':{'moisture':30}})
    d.category='rice_husk'; d.details['alternatives']=['biomass_fuel']
    hub=O(id=1,facility_id=1,input_category='bagasse',output_category='biomass_fuel',yield_ratio=.8,capacity=100,reserved=0,completed=0,cost=20,emissions=5,name='Biomass hub',archived=False,details={'synthetic':True,'output_properties':{'moisture':5}})

    ranked=candidates([s_haz,s_info,s_rev,s_bag,s_elig],[d],[hub],f)
    statuses=[r['status'] for r in ranked]
    assert statuses.index('eligible')<statuses.index('requires_processing')
    assert statuses.index('requires_processing')<statuses.index('requires_expert_review')
    assert statuses.index('requires_expert_review')<statuses.index('requires_information')
    assert statuses.index('requires_information')<statuses.index('incompatible')
    haz_row=next(r for r in ranked if r['material_id']==4)
    assert haz_row['status']=='incompatible' and not haz_row['eligible'] and haz_row['score']>0
    assert ranked[-1]['status']=='incompatible'
