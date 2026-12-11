export async function api(path:string,options:RequestInit={}) {
  const response=await fetch('/api/v1'+path,{credentials:'include',...options,headers:options.body instanceof FormData?options.headers:{'Content-Type':'application/json',...options.headers}});
  if(!response.ok){const error=await response.json().catch(()=>({detail:'Server unavailable'})); throw new Error(typeof error.detail==='string'?error.detail:JSON.stringify(error.detail));}
  return response.json();
}
export const post=(path:string,data:unknown)=>api(path,{method:'POST',body:JSON.stringify(data)});
export const num=(n:number|undefined,d=1)=>Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:d});
export const money=(n:number)=>'₹'+num(n,0);
export function resourcePayload(kind:string,values:Record<string,any>,previous:Record<string,any>={}) {
 const d={...previous.details,...(typeof values.synthetic==='boolean'?{synthetic:values.synthetic}: {})};
 if(kind==='organisations')return {name:values.name,sector:values.sector,roles:[values.role],details:{...d,contact:values.contact,industry_type:values.industry_type}};
 if(kind==='facilities')return {name:values.name,organisation_id:+values.organisation_id,latitude:+values.latitude,longitude:+values.longitude,details:{...d,city:values.city,state:'Tamil Nadu',country:'India',address:values.address,operating_status:values.operating_status}};
 const outputProperties={...d.output_properties};
 for(const k of ['moisture','silica','purity'])if(('out_'+k) in values)outputProperties[k]=values['out_'+k]===''||values['out_'+k]==null?null:+values['out_'+k];
 if(kind==='hubs')return {name:values.name,facility_id:+values.facility_id,input_category:values.input_category,output_category:values.output_category,capacity:+values.capacity,yield_ratio:+values.yield_ratio,cost:+values.cost,emissions:+values.emissions,details:{...d,capability:values.capability,available:true,output_properties:outputProperties}};
 const props={...d.properties}; for(const k of ['moisture','silica','purity'])props[k]=values[k]===''||values[k]==null?null:+values[k];
 const requirements={...d.requirements};
 for(const k of ['moisture','silica','purity']){
  if(!('min_'+k in values)&&!('max_'+k in values))continue;
  const range:Record<string,number>={};
  for(const bound of ['min','max']){const v=values[bound+'_'+k];if(v!==''&&v!=null)range[bound]=+v;}
  if(Object.keys(range).length)requirements[k]=range;else delete requirements[k];
 }
 const details=kind==='materials'?{...d,description:values.description,properties:props,price:values.price===''||values.price==null?null:+values.price,disposal_cost:+values.disposal_cost,frequency:values.frequency,contamination:values.contamination,physical_form:values.physical_form,storage:values.storage,processing_status:values.processing_status,restrictions:values.restrictions,verification_status:values.verification_status||d.verification_status||'unverified'}:{...d,application:values.application,alternatives:(values.alternatives||'').split(',').map((s:string)=>s.trim()).filter(Boolean),requirements,virgin_cost:+values.virgin_cost,max_cost:values.max_cost===''||values.max_cost==null?null:+values.max_cost,max_distance:values.max_distance===''||values.max_distance==null?null:+values.max_distance,required_processing:values.required_processing||undefined,priority:+values.priority,verification_required:true};
 return {name:values.name,facility_id:+values.facility_id,category:values.category,quantity:+values.quantity,unit:values.unit,start_date:values.start_date,end_date:values.end_date,details};
}

export function escapeCsvCell(value:unknown):string {
  if(value===null||value===undefined)return '';
  const raw=typeof value==='object'?JSON.stringify(value):String(value);
  const safe=/^[=+\-@\t\r]/.test(raw)?"'"+raw:raw;
  if(/[",\n\r]/.test(safe))return `"${safe.replaceAll('"','""')}"`;
  return safe;
}

export function buildCsv(rows:Record<string,unknown>[],columns?:string[]):string {
  const headers=columns&&columns.length?columns:Array.from(new Set(rows.flatMap(row=>Object.keys(row))));
  if(!headers.length)return '';
  const headerLine=headers.map(h=>escapeCsvCell(h)).join(',');
  const dataLines=rows.map(row=>headers.map(h=>escapeCsvCell(row[h])).join(','));
  return [headerLine,...dataLines].join('\r\n');
}

export function parseCsvFilename(header:string|null,fallback='symbionet-export.csv'):string {
  if(!header)return fallback;
  const utf8Match=/filename\*\s*=\s*UTF-8''([^;]+)/i.exec(header);
  const plainMatch=/filename\s*=\s*"([^"]+)"|filename\s*=\s*([^;]+)/i.exec(header);
  const raw=utf8Match?.[1]?decodeURIComponent(utf8Match[1]):(plainMatch?.[1]||plainMatch?.[2]||'').trim();
  const base=raw.split(/[/\\]/).pop()?.trim();
  if(!base)return fallback;
  return base.toLowerCase().endsWith('.csv')?base:base+'.csv';
}

export interface DownloadCsvOptions {
  filename?:string;
  columns?:string[];
  headers?:HeadersInit;
}

function triggerBlobDownload(blob:Blob,filename:string) {
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;
  link.download=filename;
  link.style.display='none';
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    document.body.removeChild(link);
    setTimeout(()=>URL.revokeObjectURL(url),0);
  }
}

export async function downloadCsv(source:string|Record<string,unknown>[],options:DownloadCsvOptions={}):Promise<string> {
  const fallback=options.filename||'symbionet-export.csv';
  if(Array.isArray(source)) {
    const csv=buildCsv(source,options.columns);
    const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
    triggerBlobDownload(blob,fallback);
    return fallback;
  }
  const target=source.startsWith('/api/')||/^https?:\/\//i.test(source)?source:'/api/v1'+(source.startsWith('/')?source:'/'+source);
  const response=await fetch(target,{credentials:'include',headers:options.headers});
  if(!response.ok) {
    const err=await response.json().catch(()=>({detail:`Export failed (${response.status})`}));
    throw new Error(typeof err.detail==='string'?err.detail:JSON.stringify(err.detail));
  }
  const resolvedName=parseCsvFilename(response.headers.get('content-disposition'),fallback);
  const blob=await response.blob();
  triggerBlobDownload(blob,resolvedName);
  return resolvedName;
}
