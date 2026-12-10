import math
from .intelligence import CATEGORIES
from .applications import screen_application
from ..db import available

def distance(a,b):
    p1,p2=math.radians(a.latitude),math.radians(b.latitude)
    dp=p2-p1; dl=math.radians(b.longitude-a.longitude)
    v=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 6371*2*math.asin(min(1,math.sqrt(v)))
FACTORS={'disposal':20.,'virgin':150.,'transport':.09,'source':'ILLUSTRATIVE-DEMO-001','unit':'kg CO2e per tonne (transport: per tonne-km)','geography':'Synthetic Tamil Nadu cluster','review_status':'Unverified illustrative assumptions','baseline':'Separate avoided disposal (input less residues) and virgin production; transport and processing incremental.'}

def evaluate(s,d,facilities,hub=None,settings=None):
    settings=settings or {}; sd,dd=s.details,d.details
    failed=[]; unknown=[]; passed=[]
    output_category=hub.output_category if hub else s.category
    accepted=[d.category,*dd.get('alternatives',[])]
    if output_category not in accepted: failed.append('Material category is not an accepted alternative')
    else: passed.append('Accepted material category')
    if s.category not in CATEGORIES or d.category not in CATEGORIES: failed.append('Unidentified or unsupported material')
    if sd.get('hazardous') or sd.get('contamination') not in ['none','tested-clear']:
        if sd.get('hazardous') or sd.get('contamination') not in [None,'unknown']: failed.append('Hazardous or contaminated material blocked')
        else: unknown.append('Contamination evidence')
    if max(s.start_date,d.start_date)>min(s.end_date,d.end_date): failed.append('Availability periods do not overlap')
    else: passed.append('Availability overlaps')
    y=hub.yield_ratio if hub else 1.
    if hub:
        if s.category!=hub.input_category: failed.append('Hub input category mismatch')
        if hub.archived or hub.details.get('available') is False: failed.append('Hub unavailable')
        if hub.details.get('start_date','0000')>min(s.end_date,d.end_date) or hub.details.get('end_date','9999')<max(s.start_date,d.start_date): failed.append('Hub availability does not overlap')
        properties=hub.details.get('output_properties',{})
    else: properties=sd.get('properties',{})
    for key,limits in dd.get('requirements',{}).items():
        v=properties.get(key)
        if v is None: unknown.append(key)
        elif (limits.get('min') is not None and v<limits['min']) or (limits.get('max') is not None and v>limits['max']): failed.append(f'{key} outside mandatory range')
        else: passed.append(f'{key} within mandatory range')
    for field in ['physical_form','quality']:
        if dd.get(field):
            actual=(hub.details if hub else sd).get(field)
            if actual is None: unknown.append(field)
            elif actual!=dd[field]: failed.append(f'{field} does not match requirement')
    processing=dd.get('required_processing')
    if processing and processing!=(hub.details.get('capability') if hub else sd.get('processing_status')): failed.append('Required processing is not provided by this pathway')
    application=screen_application(output_category,dd.get('application'),properties)
    failed.extend(application['failed']); unknown.extend(application['unknown']); passed.extend(application['passed'])
    if dd.get('verification_required') and sd.get('verification_status')!='simulated_reviewed': unknown.append('Batch verification')
    if available(s)<=1e-8 or available(d)<=1e-8: failed.append('No remaining supply or demand')
    sf,df=facilities[s.facility_id],facilities[d.facility_id]
    legs=([{'km':distance(sf,facilities[hub.facility_id]),'quantity_ratio':1},{'km':distance(facilities[hub.facility_id],df),'quantity_ratio':y}] if hub else [{'km':distance(sf,df),'quantity_ratio':1}])
    multiplier=settings.get('distance_multiplier',1.)
    km=sum(l['km'] for l in legs)*multiplier
    tonne_km=sum(l['km']*l['quantity_ratio'] for l in legs)*multiplier
    rate=settings.get('transport_rate',4.)
    transport_cost=tonne_km*rate
    processing_cost=hub.cost if hub else 0
    price=sd.get('price')
    if price is None: unknown.append('Material price')
    cost=(price or 0)+transport_cost+processing_cost
    if dd.get('max_distance') is not None and km>dd['max_distance']: failed.append('Transport distance exceeds demand limit')
    if dd.get('max_cost') is not None and cost/y>dd['max_cost']: failed.append('Delivered cost exceeds demand budget')
    if hub and hub.capacity-hub.reserved-hub.completed<=0: failed.append('Hub capacity exhausted')
    sub=dd.get('substitution_ratio',1.)
    # Residue disposal is retained in the baseline: only output mass is counted as diverted.
    net_emissions=y*FACTORS['disposal']+y*sub*FACTORS['virgin']-tonne_km*settings.get('transport_emissions',.09)-(hub.emissions if hub else 0)
    network_benefit=y*sub*dd.get('virgin_cost',0)+y*sd.get('disposal_cost',0)-transport_cost-processing_cost
    consumer_saving=y*sub*dd.get('virgin_cost',0)-cost
    generator_benefit=(price or 0)+y*sd.get('disposal_cost',0)
    affordability_limit=dd.get('max_cost')
    if affordability_limit is None: affordability_limit=dd.get('virgin_cost')
    if affordability_limit is None: affordability_limit=1
    factors={'relevance':1. if output_category==d.category else .8,'technical':1. if not unknown and not failed else 0.,'quantity':min(1,available(s)*y/max(available(d),1e-9)),'processing':.9 if hub else 1.,'economic':max(0,min(1,1-cost/y/max(affordability_limit,1)))}
    weights={'relevance':.25,'technical':.35,'quantity':.15,'processing':.1,'economic':.15}
    # Explicit demonstration records can be planned, but never auto-approved operationally.
    demo=sd.get('synthetic') is True and dd.get('synthetic') is True and (not hub or hub.details.get('synthetic') is True)
    review=not demo or bool(application['review_reasons'])
    status='incompatible' if failed else 'requires_information' if unknown else 'requires_expert_review' if review else 'requires_processing' if hub else 'eligible'
    return {'id':f'{s.id}:{d.id}:{hub.id if hub else 0}','material_id':s.id,'demand_id':d.id,'source_facility_id':s.facility_id,'target_facility_id':d.facility_id,'hub_facility_id':hub.facility_id if hub else None,'hub_id':hub.id if hub else None,'material':s.name,'demand':d.name,'category':s.category,'yield_ratio':y,'score':round(100*sum(factors[k]*weights[k] for k in factors),2),'score_breakdown':{k:{'value':v,'weight':weights[k]} for k,v in factors.items()},'status':status,'eligible':not failed and not unknown and demo and not review,'passed':passed,'failed':failed,'unknown':unknown,'application_screening':application,'review_reasons':application['review_reasons'],'material_properties':properties,'input_properties':sd.get('properties',{}),'demand_requirements':dd.get('requirements',{}),'intended_application':dd.get('application'),'required_verification':CATEGORIES.get(s.category,{}).get('checks',['Identify material']),'required_processing':hub.name if hub else None,'distance_km':km,'distance_type':'straight-line Haversine' if multiplier==1 else 'Haversine × approximate road multiplier','legs':legs,'cost_per_input':cost,'cost_per_output':cost/y,'transport_cost_per_input':transport_cost,'processing_cost_per_input':processing_cost,'transport_emissions_per_input':tonne_km*settings.get('transport_emissions',.09),'processing_emissions_per_input':hub.emissions if hub else 0,'net_emissions_per_input':net_emissions,'network_benefit_per_input':network_benefit,'consumer_saving_per_input':consumer_saving,'generator_benefit_per_input':generator_benefit,'substitution_ratio':sub,'max_input':min(available(s),available(d)/y),'warning':'Simulated screening only. Batch testing and independent expert/regulatory review required.'}
def candidates(supplies,demands,hubs,facilities,settings=None):
    result=[]
    for s in supplies:
        for d in demands:
            result.append(evaluate(s,d,facilities,settings=settings))
            for h in hubs:
                if s.category==h.input_category and h.output_category in [d.category,*d.details.get('alternatives',[])]: result.append(evaluate(s,d,facilities,h,settings))
    return sorted(result,key=lambda e:(e['eligible'],e['score']),reverse=True)
