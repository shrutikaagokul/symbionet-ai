"""Curated demonstration use rules, never industrial certifications or legal thresholds."""
import re
APPLICATION_RULES = {
    'biomass energy': {'categories':['rice_husk','bagasse','coconut_shell','biomass_fuel'], 'requirements':{'moisture':{'max':20}}, 'aliases':['biomass fuel','bioenergy','biomass energy generation']},
    'bio-based products': {'categories':['rice_husk','bagasse','coconut_shell'], 'requirements':{}, 'aliases':['biobased products']},
    'fibre products': {'categories':['bagasse'], 'requirements':{}, 'aliases':['fiber products','fibre panels','fiber panels']},
    'construction products': {'categories':['recycled_aggregate','steel_slag','fly_ash'], 'requirements':{}, 'aliases':['construction materials']},
    'cementitious materials': {'categories':['fly_ash'], 'requirements':{}, 'aliases':['cementitious products']},
    'recycled construction materials': {'categories':['recycled_aggregate'], 'requirements':{}, 'aliases':['secondary aggregates']},
}
PROVENANCE = 'DEMO-APPLICATION-001: conceptual uses from project proposal; categories and 20% moisture ceiling are unverified demonstration rules, requiring engineering review.'
def normalize(value):
    return re.sub(r'[^a-z0-9]+',' ',value.lower()).strip()
def application_rule(application):
    normalized=normalize(application)
    for name,rule in APPLICATION_RULES.items():
        if normalized in [normalize(x) for x in [name,*rule['aliases']]]:
            return name,rule
    return None,None

def screen_application(category,application,properties):
    result={'canonical':None,'status':'requires_information','passed':[],'failed':[],'unknown':[],'review_reasons':[],'requirements':{},'provenance':PROVENANCE}
    if not isinstance(application,str) or not application.strip():
        result['unknown'].append('Intended application');return result
    name,rule=application_rule(application)
    if rule is None:
        result['status']='requires_expert_review'
        result['review_reasons'].append('Intended application has no curated demonstration rule; independent expert review is required')
        return result
    result['canonical']=name;result['requirements']=rule['requirements']
    if category not in rule['categories']:
        result['status']='incompatible'
        result['failed'].append(f'{category} is not supported for {name} by the curated demonstration rule')
        return result
    result['passed'].append('Intended use is supported by a curated demonstration rule (not certification)')
    for prop,limits in rule['requirements'].items():
        value=properties.get(prop)
        if value is None: result['unknown'].append(f'{prop} required by intended-use screening')
        elif (limits.get('min') is not None and value<limits['min']) or (limits.get('max') is not None and value>limits['max']): result['failed'].append(f'{prop} outside intended-use demonstration range')
        else: result['passed'].append(f'{prop} satisfies intended-use demonstration range')
    result['status']='incompatible' if result['failed'] else 'requires_information' if result['unknown'] else 'screened'
    return result
