"""Offline material profiling. No text is ever executed or sent to an LLM."""
import copy, re, os
from functools import lru_cache
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
KB = [
    {'category':'rice_husk','name':'Rice husk','synonyms':['rice hull','paddy husk'],'sector':'Agriculture','applications':['biomass energy','bio-based products'],'pathways':['biomass_fuel'],'checks':['Moisture analysis','Contaminant screen','Application engineering review']},
    {'category':'bagasse','name':'Sugarcane bagasse','synonyms':['cane fibre','sugar residue'],'sector':'Agriculture','applications':['biomass energy','fibre products'],'pathways':['biomass_fuel'],'checks':['Moisture analysis','Storage assessment','Contaminant screen']},
    {'category':'coconut_shell','name':'Coconut shells','synonyms':['coconut shell'],'sector':'Agriculture','applications':['biomass energy','bio-based products'],'pathways':['biomass_fuel'],'checks':['Moisture analysis','Contaminant screen']},
    {'category':'concrete_debris','name':'Concrete debris','synonyms':['concrete rubble','demolition waste'],'sector':'Construction','applications':['recycled construction materials'],'pathways':['recycled_aggregate'],'checks':['Source separation','Contaminant screen','Aggregate testing']},
    {'category':'recycled_aggregate','name':'Recycled aggregate','synonyms':['secondary aggregate'],'sector':'Construction','applications':['construction products'],'pathways':[],'checks':['Grading assessment','Strength testing','Contaminant screen']},
    {'category':'steel_slag','name':'Steel slag','synonyms':['steelmaking slag'],'sector':'Manufacturing','applications':['construction products'],'pathways':['recycled_aggregate'],'checks':['Composition analysis','Stability testing','Leachability review']},
    {'category':'fly_ash','name':'Fly ash','synonyms':['coal ash'],'sector':'Manufacturing','applications':['cementitious materials'],'pathways':[],'checks':['Composition analysis','Application-specific quality testing','Leachability review']},
    {'category':'biomass_fuel','name':'Processed biomass','synonyms':['biomass briquette','biomass fuel'],'sector':'Agriculture','applications':['biomass energy'],'pathways':[],'checks':['Fuel characterization','Moisture analysis','Permitted end-use review']},
]
for item in KB:
    item.update(provenance='Project proposal conceptual applications; all screening thresholds and transformation capabilities are synthetic demonstration rules.',review_status='Unverified; expert review required',limitations='No safety certification. Suitability depends on batch-specific testing and intended use.')
CATEGORIES={x['category']:x for x in KB}

EXPLICIT_VARIANTS = {
    'rice_husk': ['rice husks', 'rice hulls', 'paddy husks', 'paddy hull', 'paddy hulls'],
    'bagasse': ['bagasse', 'cane fiber', 'sugarcane residue', 'sugar cane bagasse'],
    'coconut_shell': ['coconut shells'],
    'concrete_debris': ['crushed concrete', 'demolition concrete', 'concrete waste'],
    'recycled_aggregate': ['recycled aggregates', 'secondary aggregates'],
    'steel_slag': ['steel slags', 'steel making slag', 'steelmaking slags'],
    'fly_ash': ['flyash', 'coal ashes'],
    'biomass_fuel': ['biomass briquettes', 'biomass fuels', 'biomass pellets', 'biomass pellet'],
}
SIMILARITY_THRESHOLD = 0.15
AMBIGUITY_MARGIN = 0.05
CONFIDENCE_NOTE = 'Heuristic matching indicator only; not a statistically calibrated probability or suitability certification.'

def _expand_variants(term):
    t = re.sub(r'\s+', ' ', term.lower().strip())
    forms = {t}
    if 'fibre' in t: forms.add(t.replace('fibre', 'fiber'))
    if 'fiber' in t: forms.add(t.replace('fiber', 'fibre'))
    for f in list(forms):
        if not f.endswith(('s', 'sh', 'ch', 'x', 'z')):
            forms.add(f + 's')
        elif len(f) > 3 and not f.endswith(('ss', 'is', 'us')):
            forms.add(f[:-1])
    return sorted(forms)

@lru_cache(maxsize=1)
def _explicit_patterns():
    compiled = []
    for k in KB:
        seeds = [k['name'], k['category'].replace('_', ' '), *k['synonyms'], *EXPLICIT_VARIANTS.get(k['category'], [])]
        terms = {v for s in seeds for v in _expand_variants(s)}
        patterns = [re.compile(r'\b' + r'[\s_-]+'.join(re.escape(tok) for tok in re.split(r'[\s_-]+', term)) + r'\b') for term in sorted(terms) if term]
        compiled.append((k['category'], patterns))
    return compiled

@lru_cache(maxsize=1)
def corpus():
    texts=[' '.join([k['name'],*k['synonyms'],*k['applications']]) for k in KB]
    vectorizer=TfidfVectorizer(ngram_range=(1,2))
    return vectorizer,vectorizer.fit_transform(texts)

@lru_cache(maxsize=512)
def _classify_cached(text):
    normalized=(text or '').lower()
    v,m=corpus()
    scores=cosine_similarity(v.transform([text or '']),m)[0]
    method='TF-IDF offline similarity'
    # Opt-in local models only: never trigger an implicit network/model download.
    model_path=os.getenv('SENTENCE_MODEL_PATH')
    if model_path:
        try:
            model,embeddings=semantic_model(model_path)
            scores=cosine_similarity(model.encode([text or '']),embeddings)[0]
            method='Local Sentence Transformers similarity'
        except (ImportError,OSError,ValueError): pass
    ranked=sorted(zip(KB,scores),key=lambda x:float(x[1]),reverse=True)
    score_by_cat={k['category']:float(score) for k,score in ranked}
    explicit=[cat for cat,patterns in _explicit_patterns() if any(p.search(normalized) for p in patterns)]
    top1_cat,top1_raw=ranked[0][0]['category'],float(ranked[0][1])
    top2_raw=float(ranked[1][1]) if len(ranked)>1 else 0.0
    ambiguous=False
    if len(explicit)==1:
        category=explicit[0]
        basis='explicit_match'
        confidence='high'
        confidence_score=round(min(0.99,0.85+0.14*max(0.0,score_by_cat.get(category,0.0))),4)
    elif len(explicit)>1:
        category='unknown'
        basis='ambiguous'
        ambiguous=True
        confidence='low'
        confidence_score=round(min(0.49,max(0.0,top1_raw)/len(explicit)),4)
    elif top1_raw>SIMILARITY_THRESHOLD and (top1_raw-top2_raw)<AMBIGUITY_MARGIN:
        category='unknown'
        basis='ambiguous'
        ambiguous=True
        confidence='low'
        confidence_score=round(min(0.49,max(0.0,top1_raw)*0.5),4)
    elif top1_raw>SIMILARITY_THRESHOLD:
        category=top1_cat
        basis='similarity'
        confidence='medium' if top1_raw>=0.45 else 'low'
        confidence_score=round(min(0.84,max(0.0,top1_raw)),4)
    else:
        category='unknown'
        basis='unclassified'
        confidence='none'
        confidence_score=round(max(0.0,top1_raw),4)
    return {
        'category':category,
        'method':method,
        'classification_basis':basis,
        'confidence':confidence,
        'confidence_score':confidence_score,
        'ambiguous':ambiguous,
        'matched_categories':explicit,
        'confidence_note':CONFIDENCE_NOTE,
        'suggestions':[{'category':k['category'],'similarity':round(float(score),4)} for k,score in ranked[:3]],
    }

def classify(text):
    """Classify material text into a KB category with heuristic confidence metadata."""
    return copy.deepcopy(_classify_cached(text))
@lru_cache(maxsize=1)
def semantic_model(path):
    from sentence_transformers import SentenceTransformer
    m=SentenceTransformer(path,local_files_only=True)
    return m,m.encode([' '.join([k['name'],*k['synonyms'],*k['applications']]) for k in KB])
def profile(text,source='description'):
    """Extract explicitly stated material properties with provenance, validation, and conflict detection."""
    text=text or ''
    result=dict(classify(text)); props=[]; rejected=[]; seen_spans={}
    num=r'(?<![\d.])(?<!\d-)(?<!\d–)(?<!\d\s-\s)(?<!\d\s–\s)((?:(?<![\d.,])-|)(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)'
    pct=r'(?:wt\s*%|%\s*w/w|%)'
    specs=[
        ('moisture','pct',[rf'moisture(?:\s+content)?\s*[:=]?\s*{num}\s*{pct}',rf'{num}\s*{pct}\s*(?:of\s+)?moisture(?:\s+content)?\b']),
        ('silica','pct',[rf'(?:silica|sio2)(?:\s+content)?\s*[:=]?\s*{num}\s*{pct}',rf'{num}\s*{pct}\s*(?:of\s+)?(?:silica|sio2)\b']),
        ('purity','pct',[rf'purity\s*[:=]?\s*{num}\s*{pct}',rf'{num}\s*{pct}\s*(?:of\s+)?purity\b']),
        ('ash_content','pct',[rf'(?<!fly\s)(?<!coal\s)\bash(?:\s+content)?\s*[:=]?\s*{num}\s*{pct}',rf'{num}\s*{pct}\s*(?:of\s+)?(?<!fly\s)(?<!coal\s)ash(?:\s+content)?\b']),
        ('loss_on_ignition','pct',[rf'(?:loss\s+on\s+ignition(?:\s*\(loi\))?|loi)\s*[:=]?\s*{num}\s*{pct}',rf'{num}\s*{pct}\s*(?:of\s+)?(?:loss\s+on\s+ignition|loi)\b']),
        ('calorific_value','energy',[rf'(?:(?:gross|net)\s+)?(?:calorific\s+value(?:\s*\((?:gcv|ncv)\))?|gcv|ncv|heating\s+value)\s*[:=]?\s*{num}\s*(MJ/kg|kcal/kg|kJ/kg)\b',rf'{num}\s*(MJ/kg|kcal/kg|kJ/kg)\b(?:\s*(?:calorific\s+value|gcv|ncv))?']),
        ('particle_size','length',[rf'(?:particle\s+size|grain\s+size|d50)\s*[:=]?\s*{num}\s*(mm|cm|µm|μm|um|microns?)\b',rf'{num}\s*(mm|cm|µm|μm|um|microns?)\s*(?:particle\s+size|grain\s+size)\b']),
        ('quantity','mass',[rf'(?:quantity|qty|available(?:\s+quantity)?|mass|weight)\s*[:=]?\s*{num}\s*(tonnes?|tons?|mt|kg|t)\b',rf'{num}\s*(tonnes?|tons?|mt|kg|t)\b']),
    ]
    unit_conv={
        'pct':('%',{'%':1.0}),
        'energy':('MJ/kg',{'mj/kg':1.0,'kcal/kg':0.004184,'kj/kg':0.001}),
        'length':('mm',{'mm':1.0,'cm':10.0,'um':0.001,'µm':0.001,'μm':0.001,'micron':0.001,'microns':0.001}),
        'mass':('tonnes',{'tonne':1.0,'tonnes':1.0,'ton':1.0,'tons':1.0,'mt':1.0,'t':1.0,'kg':0.001}),
    }
    for key,kind,patterns in specs:
        canon_unit,factors=unit_conv[kind]
        spans=seen_spans.setdefault(key,[])
        for pattern in patterns:
            for match in re.finditer(pattern,text,re.I):
                s,e=match.span()
                if any(not (e<=a or s>=b) for a,b in spans): continue
                spans.append((s,e))
                raw_val=float(match.group(1).replace(',',''))
                raw_unit=match.group(2).lower() if match.lastindex and match.lastindex>=2 else '%'
                value=round(raw_val*factors.get(raw_unit,1.0),6)
                if value.is_integer(): value=float(int(value))
                page=(re.findall(r'\[Page (\d+)\]',text[:s]) or [None])[-1]
                entry={'property':key,'value':value,'unit':canon_unit,'source':source,'source_text':match.group(0),'page':page,'method':'explicit regex extraction','review_status':'unconfirmed'}
                reason=None
                if kind=='pct':
                    if value<0: reason='Negative value is physically invalid for percentage property'
                    elif value>100: reason='Percentage value exceeds 100%'
                elif value<=0:
                    reason='Negative value is physically invalid' if value<0 else 'Value must be greater than zero'
                if reason:
                    rejected.append({**entry,'review_status':'rejected','reason':reason})
                else:
                    props.append(entry)
    by_prop={}
    for p in props: by_prop.setdefault(p['property'],[]).append(p)
    conflicts=[]
    for prop,items in by_prop.items():
        vals=sorted({i['value'] for i in items})
        if len(vals)>1 and max(vals)-min(vals)>1e-6:
            conflicts.append({'property':prop,'unit':items[0]['unit'],'values':vals,'occurrences':items,'message':f'Conflicting values extracted for {prop} ({", ".join(str(v) for v in vals)} {items[0]["unit"]}); confirm before saving.'})
    tracked_map={
        'rice_husk':['moisture','silica','purity','ash_content','calorific_value'],
        'bagasse':['moisture','purity','ash_content','calorific_value'],
        'coconut_shell':['moisture','purity','ash_content','calorific_value'],
        'biomass_fuel':['moisture','purity','ash_content','calorific_value'],
        'fly_ash':['moisture','silica','purity','loss_on_ignition','particle_size'],
        'steel_slag':['moisture','silica','purity','particle_size'],
        'concrete_debris':['moisture','purity','particle_size'],
        'recycled_aggregate':['moisture','purity','particle_size'],
    }
    present={p['property'] for p in props}
    missing=[x for x in ['moisture','silica','purity'] if x not in present]
    missing_relevant=[x for x in tracked_map.get(result['category'],['moisture','silica','purity']) if x not in present]
    validation_warnings=[f'{r["property"]}: {r["reason"]} ({r["source_text"]})' for r in rejected]+[c['message'] for c in conflicts]
    result.update(
        original_text=text,
        properties=props,
        rejected_properties=rejected,
        conflicts=conflicts,
        missing=missing,
        missing_relevant=missing_relevant,
        validation_warnings=validation_warnings,
        applications=CATEGORIES.get(result['category'],{}).get('applications',[]),
        warning='Similarity is not suitability or safety probability. Confirm extracted values before saving.',
    )
    return result
