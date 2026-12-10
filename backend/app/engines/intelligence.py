"""Offline material profiling. No text is ever executed or sent to an LLM."""
import re, os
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
@lru_cache(maxsize=1)
def corpus():
    texts=[' '.join([k['name'],*k['synonyms'],*k['applications']]) for k in KB]
    vectorizer=TfidfVectorizer(ngram_range=(1,2))
    return vectorizer,vectorizer.fit_transform(texts)
@lru_cache(maxsize=512)
def classify(text):
    v,m=corpus()
    scores=cosine_similarity(v.transform([text]),m)[0]
    method='TF-IDF offline similarity'
    # Opt-in local models only: never trigger an implicit network/model download.
    model_path=os.getenv('SENTENCE_MODEL_PATH')
    if model_path:
        try:
            model,embeddings=semantic_model(model_path)
            scores=cosine_similarity(model.encode([text]),embeddings)[0]
            method='Local Sentence Transformers similarity'
        except (ImportError,OSError,ValueError): pass
    ranked=sorted(zip(KB,scores),key=lambda x:float(x[1]),reverse=True)
    explicit=[k for k in KB if any(re.search(r'\b'+re.escape(n)+r'\b',text.lower()) for n in [k['name'].lower(),*k['synonyms']])]
    return {'category':explicit[0]['category'] if explicit else (ranked[0][0]['category'] if ranked[0][1]>.15 else 'unknown'),'method':method,'suggestions':[{'category':k['category'],'similarity':round(float(score),4)} for k,score in ranked[:3]]}
@lru_cache(maxsize=1)
def semantic_model(path):
    from sentence_transformers import SentenceTransformer
    m=SentenceTransformer(path,local_files_only=True)
    return m,m.encode([' '.join([k['name'],*k['synonyms'],*k['applications']]) for k in KB])
def profile(text,source='description'):
    result=dict(classify(text)); props=[]
    patterns={'moisture':r'moisture(?:\s+content)?\s*[:=]?\s*(-?\d+(?:\.\d+)?)\s*%', 'silica':r'(?:silica|sio2)\s*[:=]?\s*(-?\d+(?:\.\d+)?)\s*%', 'purity':r'purity\s*[:=]?\s*(-?\d+(?:\.\d+)?)\s*%','quantity':r'(-?\d+(?:\.\d+)?)\s*(tonnes?|tons?|kg)\b'}
    for key,pattern in patterns.items():
        for match in re.finditer(pattern,text,re.I):
            unit=match.group(2).lower() if key=='quantity' else '%'
            value=float(match.group(1))
            if key=='quantity' and unit=='kg': value/=1000
            props.append({'property':key,'value':value,'unit':'tonnes' if key=='quantity' else unit,'source':source,'source_text':match.group(0),'page':(re.findall(r'\[Page (\d+)\]',text[:match.start()]) or [None])[-1],'method':'explicit regex extraction','review_status':'unconfirmed'})
    result.update(original_text=text,properties=props,missing=[x for x in ['moisture','silica','purity'] if not any(p['property']==x for p in props)],applications=CATEGORIES.get(result['category'],{}).get('applications',[]),warning='Similarity is not suitability or safety probability. Confirm extracted values before saving.')
    return result
