import math
from .intelligence import CATEGORIES
from .applications import screen_application, _format_range
from ..db import available

def distance(a,b):
    p1,p2=math.radians(a.latitude),math.radians(b.latitude)
    dp=p2-p1; dl=math.radians(b.longitude-a.longitude)
    v=math.sin(dp/2)**2+math.cos(p1)*math.cos(p2)*math.sin(dl/2)**2
    return 6371*2*math.asin(min(1,math.sqrt(v)))
FACTORS={'disposal':20.,'virgin':150.,'transport':.09,'source':'ILLUSTRATIVE-DEMO-001','unit':'kg CO2e per tonne (transport: per tonne-km)','geography':'Synthetic Tamil Nadu cluster','review_status':'Unverified illustrative assumptions','baseline':'Separate avoided disposal (input less residues) and virgin production; transport and processing incremental.'}

def _norm_text(value):
    return ' '.join(str(value).strip().lower().split()) if isinstance(value,str) else None

def evaluate(s,d,facilities,hub=None,settings=None):
    settings=settings or {}; sd,dd=s.details,d.details
    failed=[]; unknown=[]; passed=[]
    tech_failed=[]; tech_unknown=[]; tech_passed=[]
    econ_failed=[]; econ_unknown=[]; econ_passed=[]
    checks=[]; missing_properties=[]

    def record(domain,outcome,key,message,actual=None,required=None,unknown_label=None):
        checks.append({'key':key,'domain':domain,'status':outcome,'message':message,'actual':actual,'required':required})
        target_lists={'technical':(tech_passed,tech_failed,tech_unknown),'economic':(econ_passed,econ_failed,econ_unknown)}[domain]
        if outcome=='passed':
            passed.append(message); target_lists[0].append(message)
        elif outcome=='failed':
            failed.append(message); target_lists[1].append(message)
        elif outcome=='unknown':
            label=unknown_label or message
            unknown.append(label); target_lists[2].append(label)

    output_category=hub.output_category if hub else s.category
    accepted=[d.category,*dd.get('alternatives',[])]
    if output_category not in accepted:
        record('technical','failed','category',f'Material category is not an accepted alternative (actual {output_category}; required {", ".join(accepted)})',output_category,accepted)
    else:
        record('technical','passed','category',f'Accepted material category (actual {output_category}; accepted {", ".join(accepted)})',output_category,accepted)
    if s.category not in CATEGORIES or d.category not in CATEGORIES or output_category not in CATEGORIES:
        record('technical','failed','known_category',f'Unidentified or unsupported material (supply {s.category}, output {output_category}, demand {d.category})',{'supply':s.category,'output':output_category,'demand':d.category},'curated KB category')

    haz=bool(sd.get('hazardous'))
    raw_contam=sd.get('contamination')
    contam=_norm_text(raw_contam) if isinstance(raw_contam,str) else raw_contam
    if haz:
        record('technical','failed','safety','Hazardous or contaminated material blocked (hazardous=True; required non-hazardous)',True,False)
    elif contam in ['none','tested-clear']:
        record('technical','passed','safety',f'Contamination status cleared (actual {contam}; required none or tested-clear)',contam,['none','tested-clear'])
    elif contam in [None,'','unknown']:
        record('technical','unknown','safety',f'Contamination evidence missing (actual {raw_contam or "unknown"}; required none or tested-clear)',raw_contam,['none','tested-clear'],'Contamination evidence')
    else:
        record('technical','failed','safety',f'Hazardous or contaminated material blocked (actual {raw_contam}; required none or tested-clear)',raw_contam,['none','tested-clear'])

    if max(s.start_date,d.start_date)>min(s.end_date,d.end_date):
        record('technical','failed','availability',f'Availability periods do not overlap (supply {s.start_date}..{s.end_date}; demand {d.start_date}..{d.end_date})',f'{s.start_date}..{s.end_date}',f'{d.start_date}..{d.end_date}')
    else:
        record('technical','passed','availability',f'Availability overlaps ({max(s.start_date,d.start_date)}..{min(s.end_date,d.end_date)})',f'{s.start_date}..{s.end_date}',f'{d.start_date}..{d.end_date}')

    y=hub.yield_ratio if hub else 1.
    if hub:
        if s.category!=hub.input_category:
            record('technical','failed','hub_input_category',f'Hub input category mismatch (actual {s.category}; required {hub.input_category})',s.category,hub.input_category)
        else:
            record('technical','passed','hub_input_category',f'Hub input category matches ({s.category})',s.category,hub.input_category)
        if hub.archived or hub.details.get('available') is False:
            record('technical','failed','hub_available','Hub unavailable',False,True)
        else:
            record('technical','passed','hub_available','Hub available',True,True)
        h_start,h_end=hub.details.get('start_date','0000'),hub.details.get('end_date','9999')
        if h_start>min(s.end_date,d.end_date) or h_end<max(s.start_date,d.start_date):
            record('technical','failed','hub_availability',f'Hub availability does not overlap (hub {h_start}..{h_end}; required overlap within {max(s.start_date,d.start_date)}..{min(s.end_date,d.end_date)})',f'{h_start}..{h_end}',f'{max(s.start_date,d.start_date)}..{min(s.end_date,d.end_date)}')
        else:
            record('technical','passed','hub_availability',f'Hub availability overlaps ({h_start}..{h_end})',f'{h_start}..{h_end}',f'{max(s.start_date,d.start_date)}..{min(s.end_date,d.end_date)}')
        properties=hub.details.get('output_properties',{})
    else:
        properties=sd.get('properties',{})

    for key,limits in dd.get('requirements',{}).items():
        v=properties.get(key)
        req_str=_format_range(limits)
        if v is None:
            missing_properties.append(key)
            record('technical','unknown',f'property:{key}',f'{key} is missing (required {req_str})',None,dict(limits),key)
        elif (limits.get('min') is not None and v<limits['min']) or (limits.get('max') is not None and v>limits['max']):
            record('technical','failed',f'property:{key}',f'{key} outside mandatory range (actual {v}; required {req_str})',v,dict(limits))
        else:
            record('technical','passed',f'property:{key}',f'{key} within mandatory range (actual {v}; required {req_str})',v,dict(limits))

    for field in ['physical_form','quality']:
        raw_req=dd.get(field)
        req_val=_norm_text(raw_req)
        if req_val:
            raw_actual=(hub.details if hub else sd).get(field)
            actual_val=_norm_text(raw_actual)
            if not actual_val:
                missing_properties.append(field)
                record('technical','unknown',field,f'{field} is missing (required {raw_req.strip()})',None,raw_req.strip(),field)
            elif actual_val!=req_val:
                record('technical','failed',field,f'{field} does not match requirement (actual {raw_actual.strip()}; required {raw_req.strip()})',raw_actual.strip(),raw_req.strip())
            else:
                record('technical','passed',field,f'{field} matches requirement (actual {raw_actual.strip()}; required {raw_req.strip()})',raw_actual.strip(),raw_req.strip())

    raw_proc=dd.get('required_processing')
    req_proc=_norm_text(raw_proc)
    if req_proc:
        raw_actual_proc=(hub.details.get('capability') if hub else sd.get('processing_status'))
        actual_proc=_norm_text(raw_actual_proc)
        if not actual_proc:
            missing_properties.append('required_processing')
            record('technical','unknown','required_processing',f'Processing status or capability is missing (required {raw_proc.strip()})',None,raw_proc.strip(),'required_processing')
        elif actual_proc!=req_proc:
            record('technical','failed','required_processing',f'Required processing is not provided by this pathway (actual {raw_actual_proc.strip()}; required {raw_proc.strip()})',raw_actual_proc.strip(),raw_proc.strip())
        else:
            record('technical','passed','required_processing',f'Required processing satisfied (actual {raw_actual_proc.strip()}; required {raw_proc.strip()})',raw_actual_proc.strip(),raw_proc.strip())

    application=screen_application(output_category,dd.get('application'),properties)
    failed.extend(application['failed']); unknown.extend(application['unknown']); passed.extend(application['passed'])
    tech_failed.extend(application['failed']); tech_unknown.extend(application['unknown']); tech_passed.extend(application['passed'])
    for mp in application.get('missing_properties',[]):
        if mp not in missing_properties: missing_properties.append(mp)
    for cd in application.get('check_details',[]):
        checks.append({'domain':'technical',**cd})

    if dd.get('verification_required'):
        ver_status=sd.get('verification_status')
        if ver_status!='simulated_reviewed':
            record('technical','unknown','verification',f'Batch verification required (actual {ver_status or "unverified"}; required simulated_reviewed)',ver_status,'simulated_reviewed','Batch verification')
        else:
            record('technical','passed','verification','Batch verification satisfied (actual simulated_reviewed; required simulated_reviewed)',ver_status,'simulated_reviewed')

    rem_s,rem_d=available(s),available(d)
    if rem_s<=1e-8 or rem_d<=1e-8:
        record('technical','failed','remaining_quantity',f'No remaining supply or demand (supply {round(rem_s,3)} t; demand {round(rem_d,3)} t)',{'supply_t':rem_s,'demand_t':rem_d},'> 0 t')
    else:
        record('technical','passed','remaining_quantity',f'Remaining supply and demand available (supply {round(rem_s,3)} t; demand {round(rem_d,3)} t)',{'supply_t':rem_s,'demand_t':rem_d},'> 0 t')

    sf,df=facilities[s.facility_id],facilities[d.facility_id]
    legs=([{'km':distance(sf,facilities[hub.facility_id]),'quantity_ratio':1},{'km':distance(facilities[hub.facility_id],df),'quantity_ratio':y}] if hub else [{'km':distance(sf,df),'quantity_ratio':1}])
    multiplier=settings.get('distance_multiplier',1.)
    km=sum(l['km'] for l in legs)*multiplier
    tonne_km=sum(l['km']*l['quantity_ratio'] for l in legs)*multiplier
    rate=settings.get('transport_rate',4.)
    transport_cost=tonne_km*rate
    processing_cost=hub.cost if hub else 0

    price=sd.get('price')
    if price is None:
        record('economic','unknown','material_price','Material price is missing (required numeric price per input tonne)',None,'numeric price','Material price')
    else:
        record('economic','passed','material_price',f'Material price provided ({round(price,2)}/input t)',price,'numeric price')

    cost=(price or 0)+transport_cost+processing_cost
    max_dist=dd.get('max_distance')
    if max_dist is not None:
        if km>max_dist:
            record('economic','failed','max_distance',f'Transport distance exceeds demand limit (actual {round(km,2)} km; max {max_dist} km)',round(km,2),max_dist)
        else:
            record('economic','passed','max_distance',f'Transport distance within demand limit (actual {round(km,2)} km; max {max_dist} km)',round(km,2),max_dist)

    max_cost=dd.get('max_cost')
    if max_cost is not None:
        delivered=cost/y
        if price is None and delivered<=max_cost:
            econ_unknown.append('Delivered cost pending material price')
            checks.append({'key':'max_cost','domain':'economic','status':'unknown','message':f'Delivered cost cannot be fully verified without material price (partial {round(delivered,2)}; max {max_cost})','actual':None,'required':max_cost})
        elif delivered>max_cost:
            record('economic','failed','max_cost',f'Delivered cost exceeds demand budget (actual {round(delivered,2)}; max {max_cost})',round(delivered,2),max_cost)
        else:
            record('economic','passed','max_cost',f'Delivered cost within demand budget (actual {round(delivered,2)}; max {max_cost})',round(delivered,2),max_cost)

    if hub:
        hub_rem=hub.capacity-hub.reserved-hub.completed
        if hub_rem<=0:
            record('technical','failed','hub_capacity',f'Hub capacity exhausted (remaining {round(hub_rem,3)} t; required > 0 t)',hub_rem,'> 0 t')
        else:
            record('technical','passed','hub_capacity',f'Hub capacity available (remaining {round(hub_rem,3)} t)',hub_rem,'> 0 t')

    sub=1. if dd.get('substitution_ratio') is None else dd['substitution_ratio']
    virgin_val=dd.get('virgin_cost') or 0
    disposal_val=sd.get('disposal_cost') or 0
    # Residue disposal is retained in the baseline: only output mass is counted as diverted.
    net_emissions=y*FACTORS['disposal']+y*sub*FACTORS['virgin']-tonne_km*settings.get('transport_emissions',.09)-(hub.emissions if hub else 0)
    network_benefit=y*sub*virgin_val+y*disposal_val-transport_cost-processing_cost
    consumer_saving=y*sub*virgin_val-cost
    generator_benefit=(price or 0)+y*disposal_val

    cat_ok=(output_category in accepted) and (s.category in CATEGORIES) and (d.category in CATEGORIES) and (output_category in CATEGORIES)
    app_cat_failed=any(c['key']=='application_category' and c['status']=='failed' for c in checks)
    if not cat_ok or app_cat_failed:
        relevance_factor=0.0
        relevance_note='Category or intended-use category mismatch'
    elif not isinstance(dd.get('application'),str) or not dd.get('application','').strip():
        relevance_factor=0.5 if output_category==d.category else 0.4
        relevance_note='Category accepted, but intended application is missing'
    elif application['canonical'] is None:
        relevance_factor=0.75 if output_category==d.category else 0.6
        relevance_note='Category accepted, but intended application is unlisted and requires expert review'
    else:
        relevance_factor=1.0 if output_category==d.category else 0.8
        relevance_note='Exact category and supported application match' if output_category==d.category else 'Accepted alternative category and supported application match'

    if tech_failed:
        technical_factor=0.0
        technical_note=f'Failed {len(tech_failed)} technical or safety check(s)'
    elif tech_unknown:
        technical_factor=0.0
        technical_note=f'Missing {len(tech_unknown)} mandatory technical check(s)'
    else:
        technical_factor=1.0
        technical_note=f'All {len(tech_passed)} technical checks passed'

    if rem_s<=1e-8 or rem_d<=1e-8 or (hub and hub_rem<=1e-8):
        quantity_factor=0.0
        quantity_note='Insufficient remaining supply, demand, or hub capacity'
    else:
        deliverable_output=(min(rem_s,hub_rem) if hub else rem_s)*y
        quantity_factor=max(0.0,min(1.0,deliverable_output/rem_d))
        quantity_note=f'Covers {round(100*quantity_factor,1)}% of remaining demand ({round(deliverable_output,2)} t / {round(rem_d,2)} t)'

    proc_failed=any(c['key'] in ('hub_input_category','hub_available','hub_availability','hub_capacity','required_processing') and c['status']=='failed' for c in checks)
    proc_unknown=any(c['key']=='required_processing' and c['status']=='unknown' for c in checks)
    if proc_failed:
        processing_factor=0.0
        processing_note='Required processing or hub pathway check failed'
    elif proc_unknown:
        processing_factor=0.0
        processing_note='Required processing capability or status is missing'
    else:
        processing_factor=0.9 if hub else 1.0
        processing_note=f'Transformed via hub ({hub.name})' if hub else 'Direct pathway without hub transformation'

    if price is None:
        economic_factor=0.0
        economic_note='Material price is missing; economic score set to 0'
    elif econ_failed:
        economic_factor=0.0
        economic_note='Delivered cost or transport distance limit exceeded; economic score set to 0'
    elif max_cost is not None:
        economic_factor=(1.0 if cost/y<=0 else 0.0) if max_cost<=0 else max(0.0,min(1.0,1.0-(cost/y)/max_cost))
        economic_note=f'Delivered cost {round(cost/y,2)}/t vs max_cost {max_cost}/t'
    elif dd.get('virgin_cost') is not None and dd['virgin_cost']>0:
        virgin_cost=dd['virgin_cost']
        economic_factor=max(0.0,min(1.0,1.0-(cost/y)/virgin_cost))
        economic_note=f'Delivered cost {round(cost/y,2)}/t vs virgin_cost {virgin_cost}/t'
    else:
        economic_factor=0.0
        economic_note='No max_cost or virgin_cost baseline provided; economic score set to 0'

    factors={'relevance':round(relevance_factor,4),'technical':round(technical_factor,4),'quantity':round(quantity_factor,4),'processing':round(processing_factor,4),'economic':round(economic_factor,4)}
    notes={'relevance':relevance_note,'technical':technical_note,'quantity':quantity_note,'processing':processing_note,'economic':economic_note}
    weights={'relevance':.25,'technical':.35,'quantity':.15,'processing':.1,'economic':.15}
    score=round(min(100.0,max(0.0,100*sum(factors[k]*weights[k] for k in factors))),2)
    score_breakdown={k:{'value':factors[k],'weight':weights[k],'contribution':round(100*factors[k]*weights[k],2),'reason':notes[k]} for k in factors}
    # Explicit demonstration records can be planned, but never auto-approved operationally.
    demo=sd.get('synthetic') is True and dd.get('synthetic') is True and (not hub or hub.details.get('synthetic') is True)
    review=not demo or bool(application['review_reasons'])
    status='incompatible' if failed else 'requires_information' if unknown else 'requires_expert_review' if review else 'requires_processing' if hub else 'eligible'
    review_reasons=list(application['review_reasons'])
    if not demo:
        review_reasons.append('Non-synthetic or unverified record requires independent expert review')
    if status=='incompatible':
        status_reason='Incompatible: '+'; '.join(failed)
    elif status=='requires_information':
        status_reason='Requires more information: missing '+', '.join(unknown)
    elif status=='requires_expert_review':
        status_reason='Requires expert review: '+'; '.join(review_reasons)
    elif status=='requires_processing':
        status_reason=f'Compatible via transformation hub ({hub.name}); {len(passed)} checks passed'
    else:
        status_reason=f'Eligible direct match; {len(passed)} checks passed'
    technical_compatibility={
        'compatible':not tech_failed and not tech_unknown,
        'status':'incompatible' if tech_failed else 'requires_information' if tech_unknown else 'compatible',
        'passed':tech_passed,
        'failed':tech_failed,
        'unknown':tech_unknown,
        'missing_properties':missing_properties,
    }
    economic_considerations={
        'feasible':not econ_failed and not econ_unknown,
        'status':'infeasible' if econ_failed else 'requires_information' if econ_unknown else 'feasible',
        'passed':econ_passed,
        'failed':econ_failed,
        'unknown':econ_unknown,
        'price_per_input':price,
        'transport_cost_per_input':transport_cost,
        'processing_cost_per_input':processing_cost,
        'delivered_cost_per_output':cost/y if price is not None else None,
        'max_cost':max_cost,
        'distance_km':round(km,2),
        'max_distance':max_dist,
    }
    explanation={
        'summary':status_reason,
        'status':status,
        'passed':list(passed),
        'failed':list(failed),
        'unknown':list(unknown),
        'missing_properties':list(missing_properties),
        'review_reasons':review_reasons,
        'technical_compatibility':technical_compatibility,
        'economic_considerations':economic_considerations,
        'score_breakdown':score_breakdown,
        'checks':checks,
    }
    return {'id':f'{s.id}:{d.id}:{hub.id if hub else 0}','material_id':s.id,'demand_id':d.id,'source_facility_id':s.facility_id,'target_facility_id':d.facility_id,'hub_facility_id':hub.facility_id if hub else None,'hub_id':hub.id if hub else None,'material':s.name,'demand':d.name,'category':s.category,'yield_ratio':y,'score':score,'score_breakdown':score_breakdown,'status':status,'status_reason':status_reason,'eligible':not failed and not unknown and demo and not review,'passed':passed,'failed':failed,'unknown':unknown,'missing_properties':missing_properties,'checks':checks,'technical_compatibility':technical_compatibility,'economic_considerations':economic_considerations,'explanation':explanation,'application_screening':application,'review_reasons':application['review_reasons'],'material_properties':properties,'input_properties':sd.get('properties',{}),'demand_requirements':dd.get('requirements',{}),'intended_application':dd.get('application'),'required_verification':CATEGORIES.get(s.category,{}).get('checks',['Identify material']),'required_processing':hub.name if hub else None,'distance_km':km,'distance_type':'straight-line Haversine' if multiplier==1 else 'Haversine × approximate road multiplier','legs':legs,'cost_per_input':cost,'cost_per_output':cost/y,'transport_cost_per_input':transport_cost,'processing_cost_per_input':processing_cost,'transport_emissions_per_input':tonne_km*settings.get('transport_emissions',.09),'processing_emissions_per_input':hub.emissions if hub else 0,'net_emissions_per_input':net_emissions,'network_benefit_per_input':network_benefit,'consumer_saving_per_input':consumer_saving,'generator_benefit_per_input':generator_benefit,'substitution_ratio':sub,'max_input':min(available(s),available(d)/y),'warning':'Simulated screening only. Batch testing and independent expert/regulatory review required.'}

STATUS_RANK = {
    'eligible': 4,
    'requires_processing': 3,
    'requires_expert_review': 2,
    'requires_information': 1,
    'incompatible': 0,
}

def candidates(supplies,demands,hubs,facilities,settings=None):
    result=[]
    for s in supplies:
        for d in demands:
            result.append(evaluate(s,d,facilities,settings=settings))
            for h in hubs:
                if s.category==h.input_category and h.output_category in [d.category,*d.details.get('alternatives',[])]: result.append(evaluate(s,d,facilities,h,settings))
    return sorted(result,key=lambda e:(STATUS_RANK.get(e['status'],0),e['eligible'],e['score'],-e['distance_km']),reverse=True)
