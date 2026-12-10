from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict, model_validator
def validate_numeric_properties(properties):
    import math
    if not isinstance(properties,dict): raise ValueError('Properties must be a name-value object')
    for key,value in properties.items():
        if value is not None:
            if isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value): raise ValueError('Properties must be finite numbers or null')
            if key in ['moisture','silica','purity'] and not 0<=value<=100: raise ValueError(f'{key} must be 0–100 percent')

class Strict(BaseModel):
    model_config=ConfigDict(extra='forbid', allow_inf_nan=False)
class Credentials(Strict):
    email: str=Field(min_length=5,max_length=254,pattern=r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
    password: str=Field(min_length=10,max_length=128)
class Registration(Credentials):
    organisation: str=Field(min_length=2,max_length=160)
    sector: str=Field(min_length=2,max_length=80)
    role: Literal['generator','consumer','processor']='generator'
class OrganisationIn(Strict):
    name: str=Field(min_length=2,max_length=160)
    sector: str=Field(min_length=2,max_length=80)
    roles: list[Literal['generator','consumer','processor']]=Field(default_factory=list)
    details: dict=Field(default_factory=dict)
class FacilityIn(Strict):
    organisation_id: int
    name: str=Field(min_length=2,max_length=160)
    latitude: float=Field(ge=-90,le=90)
    longitude: float=Field(ge=-180,le=180)
    details: dict=Field(default_factory=dict)
class ResourceIn(Strict):
    facility_id: int
    name: str=Field(min_length=2,max_length=160)
    category: str=Field(min_length=2,max_length=80)
    quantity: float=Field(gt=0,le=1e9)
    unit: Literal['tonnes','kg']='tonnes'
    start_date: date
    end_date: date
    details: dict=Field(default_factory=dict)
    @model_validator(mode='after')
    def validate_properties(self):
        if self.end_date<self.start_date: raise ValueError('End date must follow start date')
        validate_numeric_properties(self.details.get('properties',{}))
        if not isinstance(self.details.get('requirements',{}),dict): raise ValueError('Requirements must be a property-range object')
        if not isinstance(self.details.get('alternatives',[]),list) or any(not isinstance(v,str) for v in self.details.get('alternatives',[])): raise ValueError('Alternatives must be category names')
        if 'application' in self.details and not isinstance(self.details['application'],str): raise ValueError('Intended application must be text')
        for key,limits in self.details.get('requirements',{}).items():
            if not isinstance(limits,dict): raise ValueError('Property requirements must be range objects')
            lo,hi=limits.get('min'),limits.get('max')
            if any(v is not None and (not isinstance(v,(int,float)) or not __import__('math').isfinite(v)) for v in [lo,hi]): raise ValueError('Ranges must be finite numbers')
            if key in ['moisture','silica','purity'] and any(v is not None and not 0<=v<=100 for v in [lo,hi]): raise ValueError('Percentage requirements must be 0–100')
            if lo is not None and hi is not None and lo>hi: raise ValueError('Minimum exceeds maximum')
        for key in ['price','disposal_cost','virgin_cost','max_cost','max_distance','substitution_ratio']:
            v=self.details.get(key)
            if v is not None and (not isinstance(v,(float,int)) or not __import__('math').isfinite(v) or v<0): raise ValueError(f'{key} must be a nonnegative finite number')
        if self.details.get('frequency','one-time') not in ['one-time','monthly']: raise ValueError('Invalid frequency')
        if self.details.get('frequency')=='monthly' and (self.start_date.year,self.start_date.month)!=(self.end_date.year,self.end_date.month): raise ValueError('Monthly quantities must represent one explicit calendar month; create a new record for each period')
        return self
class HubIn(Strict):
    facility_id: int
    name: str=Field(min_length=2,max_length=160)
    input_category: str
    output_category: str
    capacity: float=Field(gt=0)
    yield_ratio: float=Field(gt=0,le=1)
    cost: float=Field(ge=0)
    emissions: float=Field(ge=0)
    details: dict=Field(default_factory=dict)
    @model_validator(mode='after')
    def validate_output(self):
        validate_numeric_properties(self.details.get('output_properties',{}))
        if self.details.get('start_date') and self.details.get('end_date') and date.fromisoformat(self.details['end_date'])<date.fromisoformat(self.details['start_date']): raise ValueError('Hub availability dates are reversed')
        return self
class ProfileIn(Strict):
    text: str=Field(min_length=3,max_length=50000)
class Scenario(Strict):
    name: str=Field(default='Tamil Nadu circularity scenario',max_length=160)
    description: str=Field(default='',max_length=2000)
    mode: Literal['balanced','recovery','cost','emissions']='balanced'
    weights: dict[str,float]=Field(default_factory=lambda:{'recovery':.4,'economic':.3,'emissions':.3})
    supply_ids: list[int] | None=None
    demand_ids: list[int] | None=None
    forecast_category: str | None=Field(default=None,min_length=2,max_length=80)
    forecast_month: str | None=Field(default=None,pattern=r'^\d{4}-(0[1-9]|1[0-2])$')
    supply_scale: float=Field(default=1,gt=0,le=1)
    demand_scale: float=Field(default=1,gt=0,le=2)
    budget: float | None=Field(default=None,ge=0)
    minimum_delivery: float=Field(default=0,ge=0)
    transport_rate: float=Field(default=4,ge=0,le=100)
    transport_emissions: float=Field(default=.09,ge=0,le=10)
    distance_multiplier: float=Field(default=1,ge=1,le=3)
    time_limit_ms: int=Field(default=5000,ge=100,le=30000)
    @model_validator(mode='after')
    def weights_valid(self):
        import math
        if (self.forecast_category is None)!=(self.forecast_month is None): raise ValueError('Forecast category and month must be supplied together')
        if set(self.weights)!={'recovery','economic','emissions'} or any(not math.isfinite(v) or v<0 for v in self.weights.values()) or sum(self.weights.values())<=0: raise ValueError('Three nonnegative weights with positive sum required')
        return self
class ExchangeIn(Strict):
    material_id: int
    demand_id: int
    hub_id: int | None=None
    input_quantity: float=Field(gt=0,le=1e9)
class Transition(Strict):
    status: Literal['counterparty_accepted','technical_review','information_requested','approved','in_progress','completed','cancelled','rejected']
    comment: str=Field(default='',max_length=4000)
