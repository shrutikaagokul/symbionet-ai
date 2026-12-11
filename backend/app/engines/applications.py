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

def _format_range(limits):
    lo,hi=limits.get('min'),limits.get('max')
    if lo is not None and hi is not None: return f'{lo}–{hi}'
    if lo is not None: return f'>= {lo}'
    if hi is not None: return f'<= {hi}'
    return 'unspecified'

def screen_application(category,application,properties):
    result={'canonical':None,'status':'requires_information','passed':[],'failed':[],'unknown':[],'review_reasons':[],'requirements':{},'missing_properties':[],'check_details':[],'provenance':PROVENANCE}
    if not isinstance(application,str) or not application.strip():
        result['unknown'].append('Intended application')
        result['check_details'].append({'key':'application','status':'unknown','message':'Intended application is missing','actual':None,'required':'non-empty intended application'})
        return result
    name,rule=application_rule(application)
    if rule is None:
        result['status']='requires_expert_review'
        msg='Intended application has no curated demonstration rule; independent expert review is required'
        result['review_reasons'].append(msg)
        result['check_details'].append({'key':'application','status':'review_required','message':msg,'actual':application.strip(),'required':'curated demonstration rule'})
        return result
    result['canonical']=name;result['requirements']=rule['requirements']
    if category not in rule['categories']:
        result['status']='incompatible'
        msg=f'{category} is not supported for {name} by the curated demonstration rule (allowed: {", ".join(rule["categories"])})'
        result['failed'].append(msg)
        result['check_details'].append({'key':'application_category','status':'failed','message':msg,'actual':category,'required':rule['categories']})
        return result
    pass_msg=f'Intended use is supported by a curated demonstration rule (not certification) ({category} for {name})'
    result['passed'].append(pass_msg)
    result['check_details'].append({'key':'application_category','status':'passed','message':pass_msg,'actual':category,'required':rule['categories']})
    for prop,limits in rule['requirements'].items():
        value=properties.get(prop)
        req_str=_format_range(limits)
        if value is None:
            msg=f'{prop} required by intended-use screening (required {req_str})'
            result['unknown'].append(f'{prop} required by intended-use screening')
            result['missing_properties'].append(prop)
            result['check_details'].append({'key':f'application_property:{prop}','status':'unknown','message':msg,'actual':None,'required':dict(limits)})
        elif (limits.get('min') is not None and value<limits['min']) or (limits.get('max') is not None and value>limits['max']):
            msg=f'{prop} outside intended-use demonstration range (actual {value}; required {req_str})'
            result['failed'].append(msg)
            result['check_details'].append({'key':f'application_property:{prop}','status':'failed','message':msg,'actual':value,'required':dict(limits)})
        else:
            msg=f'{prop} satisfies intended-use demonstration range (actual {value}; required {req_str})'
            result['passed'].append(msg)
            result['check_details'].append({'key':f'application_property:{prop}','status':'passed','message':msg,'actual':value,'required':dict(limits)})
    result['status']='incompatible' if result['failed'] else 'requires_information' if result['unknown'] else 'screened'
    return result
