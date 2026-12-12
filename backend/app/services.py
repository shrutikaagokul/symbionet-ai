from sqlalchemy import select, update
from fastapi import HTTPException
from .db import *
from .auth import require
from .engines.matching import candidates, evaluate
from .engines.optimization import solve
from .engines.forecast import forecast
from calendar import monthrange

def network(db,settings=None):
    s=list(db.scalars(select(Material).where(Material.archived==False))); d=list(db.scalars(select(Demand).where(Demand.archived==False))); h=list(db.scalars(select(Hub).where(Hub.archived==False))); f={x.id:x for x in db.scalars(select(Facility).where(Facility.archived==False))}
    s=[x for x in s if x.facility_id in f]; d=[x for x in d if x.facility_id in f]; h=[x for x in h if x.facility_id in f]
    return s,d,h,f,candidates(s,d,h,f,settings)
def run_scenario(db,config,user):
    s,d,h,f,e=network(db,config)
    if config.get('supply_ids') is not None:
        s=[x for x in s if x.id in config['supply_ids']]
        if not s: raise HTTPException(422,'At least one active supply is required to run optimization')
    if config.get('demand_ids') is not None:
        d=[x for x in d if x.id in config['demand_ids']]
        if not d: raise HTTPException(422,'At least one active demand is required to run optimization')
    planning=None
    if config.get('forecast_category'):
        category=config['forecast_category']; month=config['forecast_month']
        projection=forecast([serialize(r) for r in db.scalars(select(Historical).where(Historical.category==category))],24)
        if projection['status']!='ok': raise HTTPException(422,'Forecast planning requires at least 18 contiguous monthly observations')
        predicted=next((r for r in projection['future'] if r['month']==month),None)
        if predicted is None: raise HTTPException(422,'Planning month must be within the next 24 forecast months')
        year,number=map(int,month.split('-')); first=month+'-01'; last=f'{month}-{monthrange(year,number)[1]:02d}'
        s=[x for x in s if x.start_date<=last and x.end_date>=first]
        d=[x for x in d if x.start_date<=last and x.end_date>=first]
        h=[x for x in h if x.details.get('start_date','0000')<=last and x.details.get('end_date','9999')>=first]
        planning={'category':category,'month':month,'projection':projection,'selected_forecast':predicted,
                  'supply_ids':[x.id for x in s if x.category==category], 'demand_ids':[x.id for x in d if x.category==category],
                  'supply_cap':predicted['supply']*config.get('supply_scale',1),
                  'demand_cap':predicted['demand']*config.get('demand_scale',1),
                  'warning':'Forecast planning only. Synthetic ecosystem totals cap the selected category; other categories retain registered limits. Only records overlapping the chosen month participate. Inventory, dates and reservations remain unchanged; this run cannot approve an exchange.'}
    sm={x.id:available(x)*config.get('supply_scale',1) for x in s}; dm={x.id:available(x)*config.get('demand_scale',1) for x in d}; hm={x.id:max(0,x.capacity-x.reserved-x.completed) for x in h}
    e=[x for x in e if x['material_id'] in sm and x['demand_id'] in dm and (x['hub_id'] is None or x['hub_id'] in hm)]
    if not planning and (sum(sm.values())<=1e-8 or sum(dm.values())<=1e-8 or not any(x['eligible'] for x in e)):
        raise HTTPException(422,'Optimization requires active supplies, demands, and at least one eligible pathway')
    result=solve(sm,dm,hm,e,config,planning)
    if planning:
        result['planning']=planning
        result['warnings'].append(planning['warning'])
        for plan in ['optimized','baseline']:
            for allocation in result[plan]['allocations']: allocation.update(planning_only=True,forecast_month=planning['month'])
    snapshot={'config':config,'planning':planning,'supplies':[serialize(x) for x in s],'demands':[serialize(x) for x in d],'hubs':[serialize(x) for x in h],'facilities':[serialize(x) for x in f.values()],'edges':e}
    run=OptimizationRun(user_id=user.id,name=config['name'],inputs=snapshot,result=result); db.add(run); db.commit()
    return dict(result,run_id=run.id,name=run.name)
def exchange_visible(db,user,e):
    if user.role in ['admin','expert']: return True
    s=db.get(Material,e.material_id); d=db.get(Demand,e.demand_id)
    orgs=[db.get(Facility,s.facility_id).organisation_id,db.get(Facility,d.facility_id).organisation_id]
    if e.hub_id: orgs.append(db.get(Facility,db.get(Hub,e.hub_id).facility_id).organisation_id)
    return user.organisation_id in orgs

def change_exchange(db,user,e,target,comment):
    transitions={'requested':['counterparty_accepted','rejected','cancelled'],'counterparty_accepted':['technical_review','cancelled'],'technical_review':['approved','information_requested','rejected','cancelled'],'information_requested':['technical_review','cancelled'],'approved':['in_progress','cancelled'],'in_progress':['completed','cancelled']}
    if target not in transitions.get(e.status,[]): raise HTTPException(409,'Invalid exchange transition')
    if not exchange_visible(db,user,e): raise HTTPException(403,'Exchange belongs to other organisations')
    if target in ['approved','information_requested','rejected']:
        require(user,'expert')
        if not comment.strip(): raise HTTPException(422,'Reviewer comment required')
    elif target=='counterparty_accepted':
        s=db.get(Material,e.material_id); supplier=db.get(Facility,s.facility_id).organisation_id
        if user.role!='admin' and user.organisation_id!=supplier: raise HTTPException(403,'Only the supply counterparty can accept')
    elif user.role=='expert': raise HTTPException(403,'Participant action required')
    resources=[(Material,e.material_id,e.input_quantity),(Demand,e.demand_id,e.output_quantity)]
    if e.hub_id: resources.append((Hub,e.hub_id,e.input_quantity))
    if target=='approved':
        s=db.get(Material,e.material_id); d=db.get(Demand,e.demand_id); hub=db.get(Hub,e.hub_id) if e.hub_id else None
        facilities={f.id:f for f in db.scalars(select(Facility).where(Facility.archived==False))}
        if s.archived or d.archived or s.facility_id not in facilities or d.facility_id not in facilities or (hub and (hub.archived or hub.facility_id not in facilities)): raise HTTPException(409,'Archived resource or facility')
        fresh=evaluate(s,d,facilities,hub)
        if not fresh['eligible']: raise HTTPException(409,'Unresolved constraints prevent approval')
        if abs(e.input_quantity*fresh['yield_ratio']-e.output_quantity)>1e-6: raise HTTPException(409,'Hub yield changed; create a new request')
        for model,ident,q in resources:
            capacity=model.capacity if model==Hub else model.quantity
            updated=db.execute(update(model).where(model.id==ident,capacity-model.reserved-model.completed>=q-1e-8).values(reserved=model.reserved+q))
            if updated.rowcount!=1: raise HTTPException(409,'Quantity changed; insufficient remaining capacity')
        e.snapshot=fresh
    if target in ['completed','cancelled'] and e.status in ['approved','in_progress']:
        for model,ident,q in resources:
            values={'reserved':model.reserved-q}
            if target=='completed': values['completed']=model.completed+q
            changed=db.execute(update(model).where(model.id==ident,model.reserved>=q-1e-8).values(**values))
            if changed.rowcount!=1: raise HTTPException(409,'Reservation accounting conflict')
    if target in ['approved','information_requested','rejected']: db.add(Review(exchange_id=e.id,reviewer_id=user.id,decision=target,comment=comment))
    e.status=target
    db.add(History(exchange_id=e.id,user_id=user.id,status=target,comment=comment))
    db.add(Audit(user_id=user.id,action='exchange.'+target,entity='exchange',entity_id=e.id))
    notify_exchange(db,e,user)
    db.commit()
    return serialize(e)


def notify_exchange(db,exchange,actor):
    for recipient in db.scalars(select(User).where(User.active==True)):
        if recipient.id!=actor.id and exchange_visible(db,recipient,exchange):
            db.add(Notification(user_id=recipient.id,exchange_id=exchange.id,message=f'Exchange #{exchange.id}: {exchange.status.replace("_"," ")}'))
