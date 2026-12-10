"""Continuous mass allocation LP. Every variable is tonnes of INPUT to a path."""
import time
from ortools.linear_solver import pywraplp

def solve(supply,demand,hubs,edges,config,planning=None):
    start=time.perf_counter()
    eligible=[dict(e) for e in edges if e['eligible']]
    max_econ=max([abs(e['network_benefit_per_input']) for e in eligible]+[1.])
    max_carbon=max([abs(e['net_emissions_per_input']) for e in eligible]+[1.])
    weights=config.get('weights',{'recovery':.4,'economic':.3,'emissions':.3}); total=sum(weights.values()); weights={k:v/total for k,v in weights.items()}
    mode=config.get('mode','balanced')
    for e in eligible:
        if mode=='recovery': coef=e['yield_ratio']
        elif mode=='emissions': coef=e['net_emissions_per_input']/max_carbon
        elif mode=='cost': coef=-e['cost_per_input']
        else: coef=weights['recovery']*e['yield_ratio']+weights['economic']*e['network_benefit_per_input']/max_econ+weights['emissions']*e['net_emissions_per_input']/max_carbon
        e['coefficient']=coef
    solver=pywraplp.Solver.CreateSolver('GLOP')
    solver.SetTimeLimit(config.get('time_limit_ms',5000))
    xs=[solver.NumVar(0,solver.infinity(),e['id']) for e in eligible]
    constraints=[]
    for sid,cap in supply.items(): constraints.append(solver.Add(sum(x for e,x in zip(eligible,xs) if e['material_id']==sid)<=cap,f'supply_{sid}'))
    for did,cap in demand.items(): constraints.append(solver.Add(sum(x*e['yield_ratio'] for e,x in zip(eligible,xs) if e['demand_id']==did)<=cap,f'demand_{did}'))
    for hid,cap in hubs.items(): constraints.append(solver.Add(sum(x for e,x in zip(eligible,xs) if e['hub_id']==hid)<=cap,f'hub_{hid}'))
    if planning:
        constraints.append(solver.Add(sum(x for e,x in zip(eligible,xs) if e['material_id'] in planning['supply_ids'])<=planning['supply_cap'],'forecast_supply'))
        constraints.append(solver.Add(sum(x*e['yield_ratio'] for e,x in zip(eligible,xs) if e['demand_id'] in planning['demand_ids'])<=planning['demand_cap'],'forecast_demand'))
    if config.get('budget') is not None: constraints.append(solver.Add(sum(x*e['cost_per_input'] for e,x in zip(eligible,xs))<=config['budget'],'budget'))
    delivery=sum(x*e['yield_ratio'] for e,x in zip(eligible,xs))
    minimum=config.get('minimum_delivery',0)
    if minimum: solver.Add(delivery>=minimum,'minimum_delivery')
    target=minimum
    if mode=='cost' and eligible:
        solver.Maximize(delivery)
        stage=solver.Solve()
        if stage==pywraplp.Solver.OPTIMAL:
            target=solver.Objective().Value()
            solver.Add(delivery>=max(0,target-1e-6),'maximum_service_first')
    solver.Maximize(sum(x*e['coefficient'] for e,x in zip(eligible,xs)))
    status=solver.Solve() if eligible else (pywraplp.Solver.INFEASIBLE if minimum>0 else pywraplp.Solver.OPTIMAL)
    label={0:'OPTIMAL',1:'FEASIBLE',2:'INFEASIBLE',3:'UNBOUNDED',4:'ABNORMAL',6:'NOT_SOLVED'}.get(status,'UNKNOWN')
    quantities=[x.solution_value() for x in xs] if status in [0,1] else [0.]*len(xs)
    def summarize(qs):
        allocations=[dict(e,input_quantity=q,output_quantity=q*e['yield_ratio'],residue_quantity=q*(1-e['yield_ratio']),cost=q*e['cost_per_input'],net_emissions=q*e['net_emissions_per_input'],network_benefit=q*e['network_benefit_per_input']) for e,q in zip(eligible,qs) if q>1e-6]
        return {'allocations':allocations,'objective':sum(q*e['coefficient'] for q,e in zip(qs,eligible)),'input_tonnes':sum(a['input_quantity'] for a in allocations),'delivered_tonnes':sum(a['output_quantity'] for a in allocations),'residue_tonnes':sum(a['residue_quantity'] for a in allocations),'cost':sum(a['cost'] for a in allocations),'net_emissions_kg':sum(a['net_emissions'] for a in allocations),'network_benefit':sum(a['network_benefit'] for a in allocations),'unallocated_supply':[{'id':i,'tonnes':max(0,c-sum(a['input_quantity'] for a in allocations if a['material_id']==i))} for i,c in supply.items()],'unfulfilled_demand':[{'id':i,'tonnes':max(0,c-sum(a['output_quantity'] for a in allocations if a['demand_id']==i))} for i,c in demand.items()],'hub_utilization':[{'id':i,'input_tonnes':sum(a['input_quantity'] for a in allocations if a['hub_id']==i),'capacity':c} for i,c in hubs.items()]}
    # Baseline receives exactly the same graph, limits, budget and coefficients.
    remaining_s=dict(supply); remaining_d=dict(demand); remaining_h=dict(hubs); budget=config.get('budget'); greedy=[0.]*len(eligible)
    forecast_supply=planning['supply_cap'] if planning else float('inf'); forecast_demand=planning['demand_cap'] if planning else float('inf')
    order=sorted(range(len(eligible)),key=lambda i:(eligible[i]['coefficient'],eligible[i]['score']),reverse=True)
    for i in order:
        e=eligible[i]
        if e['coefficient']<=0 and mode!='cost' and minimum==0: continue
        q=min(remaining_s[e['material_id']],remaining_d[e['demand_id']]/e['yield_ratio'],remaining_h.get(e['hub_id'],float('inf')))
        if planning and e['material_id'] in planning['supply_ids']: q=min(q,max(0,forecast_supply))
        if planning and e['demand_id'] in planning['demand_ids']: q=min(q,max(0,forecast_demand)/e['yield_ratio'])
        if budget is not None and e['cost_per_input']>0: q=min(q,max(0,budget)/e['cost_per_input'])
        greedy[i]=q; remaining_s[e['material_id']]-=q; remaining_d[e['demand_id']]-=q*e['yield_ratio']
        if e['hub_id']: remaining_h[e['hub_id']]-=q
        if budget is not None: budget-=q*e['cost_per_input']
        if planning and e['material_id'] in planning['supply_ids']: forecast_supply-=q
        if planning and e['demand_id'] in planning['demand_ids']: forecast_demand-=q*e['yield_ratio']
    opt=summarize(quantities); base=summarize(greedy)
    feasible=base['delivered_tonnes']+1e-5>=target
    base['feasible']=feasible
    base['status']='FEASIBLE' if feasible else 'GREEDY_FAILED_FULFILLMENT_TARGET'
    return {'status':label,'mode':mode,'runtime_ms':(time.perf_counter()-start)*1000,'optimized':opt,'baseline':base,'objective_delta':opt['objective']-base['objective'] if feasible and status in [0,1] else None,'delivery_delta':opt['delivered_tonnes']-base['delivered_tonnes'],'fulfillment_target':target,'binding_constraints':[c.name() for c in constraints if status in [0,1] and abs(c.dual_value())>1e-8],'excluded':[{'id':e['id'],'status':e['status'],'reasons':e['failed']+e['unknown']+e.get('review_reasons',[])} for e in edges if not e['eligible']],'normalization':{'economic_scale':max_econ,'emissions_scale':max_carbon,'weights':weights},'warnings':['Synthetic scenario, not operational approval.','Continuous quantities; no vehicle scheduling.','Cost mode first maximizes delivery, then minimizes cost at that delivery. A greedy plan missing that target is marked non-comparable.','Illustrative impact factors, not verified environmental outcomes.']}
