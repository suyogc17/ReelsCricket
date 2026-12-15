// Pure capability-demand registry. A gap is evidence of demand, never proof of support.
export const MAX_REPORTS=40;
export const MAX_REGISTRY_CHARS=1500000;
export const REGISTRY_KEY='third-man-talks.capability-registry.v1';
const kinds=['asset','scene','camera','other'];
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const normalized=x=>x.trim().replace(/\s+/g,' ').toLowerCase();
export const capabilityKey=(kind,id)=>JSON.stringify([kind,id]);
export const productionKey=p=>JSON.stringify([normalized(p.topic),normalized(p.title),p.duration,p.language]);
export const emptyRegistry=()=>({version:1,type:'capability-registry',reports:[]});
const fail=message=>{throw Error(message);};
export function normalizeReport(raw){
 if(!object(raw)||raw.version!==1||raw.type!=='director-capability-requirements')fail('Expected director capability requirements version 1.');
 const p=raw.production;
 if(!object(p)||!text(p.topic,500)||!text(p.title,80)||!integer(p.duration,25,45)||!['English','Hinglish'].includes(p.language))fail('Invalid production metadata.');
 if(!Array.isArray(raw.requirements)||!integer(raw.requirements.length,1,120))fail('Expected 1–120 requirements.');
 const seen=new Set();let total=0;
 const requirements=raw.requirements.map(r=>{
  if(!object(r)||!kinds.includes(r.kind)||!text(r.id,80)||!['legacy-asset-adapter','needs-investigation'].includes(r.classification))fail('Invalid capability requirement.');
  const key=capabilityKey(r.kind,r.id);if(seen.has(key))fail('Duplicate capability group in report: '+r.id);seen.add(key);
  if(!Array.isArray(r.occurrences)||!integer(r.occurrences.length,1,120))fail('Invalid occurrences for '+r.id);
  total+=r.occurrences.length;if(total>120)fail('Too many gap occurrences.');
  const occurrences=r.occurrences.map(o=>{
   if(!object(o)||!integer(o.beat,1,12)||!integer(o.duration,1,20)||o.duration>p.duration||!text(o.reason,500)||!text(o.visualIntent,1500))fail('Invalid occurrence for '+r.id);
   return {beat:o.beat,duration:o.duration,reason:o.reason,visualIntent:o.visualIntent};
  });
  return {kind:r.kind,id:r.id,classification:r.classification,occurrences};
 });
 return {version:1,type:'director-capability-requirements',production:{topic:p.topic,title:p.title,duration:p.duration,language:p.language},requirements};
}
export function normalizeRegistry(raw){
 if(!object(raw)||raw.version!==1||raw.type!=='capability-registry'||!Array.isArray(raw.reports)||raw.reports.length>MAX_REPORTS)fail('Invalid registry snapshot.');
 const reports=raw.reports.map(normalizeReport),keys=new Set();
 for(const r of reports){const k=productionKey(r.production);if(keys.has(k))fail('Duplicate production in registry.');keys.add(k);}
 const next={...emptyRegistry(),reports};if(JSON.stringify(next).length>MAX_REGISTRY_CHARS)fail('Registry storage limit exceeded.');
 return next;
}
// A changed report for the same brief is not counted as a new production.
export function upsertReport(registry,raw,{replace=false}={}){
 const report=normalizeReport(raw),key=productionKey(report.production),index=registry.reports.findIndex(r=>productionKey(r.production)===key);
 if(index>=0&&JSON.stringify(registry.reports[index])===JSON.stringify(report))return {status:'duplicate',registry};
 if(index>=0&&!replace)return {status:'conflict',registry};
 const reports=[...registry.reports];
 if(index>=0)reports[index]=report;else reports.push(report);
 return {status:index>=0?'replaced':'added',registry:normalizeRegistry({...emptyRegistry(),reports})};
}
export function removeReport(registry,key){return {...emptyRegistry(),reports:registry.reports.filter(r=>productionKey(r.production)!==key)};}
function classification(kind,id,catalog){
 const registered=kind==='asset'?catalog.assets.includes(id):kind==='scene'?catalog.animations.some(a=>a.id===id):kind==='camera'?catalog.cameras.includes(id):false;
 if(registered)return 'registered-review-required';
 if(kind==='asset'&&catalog.legacyAssets.includes(id))return 'legacy-asset-adapter';
 return 'needs-investigation';
}
export function aggregate(registry,catalog){
 const groups=new Map();
 for(const report of registry.reports){
  const p=report.production;
  for(const r of report.requirements){
   const key=capabilityKey(r.kind,r.id);
   if(!groups.has(key))groups.set(key,{key,kind:r.kind,id:r.id,classification:classification(r.kind,r.id,catalog),topics:new Set(),productions:[]});
   const g=groups.get(key);g.topics.add(normalized(p.topic));g.productions.push({production:{...p},occurrences:r.occurrences.map(o=>({...o}))});
  }
 }
 return [...groups.values()].map(g=>({key:g.key,kind:g.kind,id:g.id,classification:g.classification,topicCount:g.topics.size,productionCount:g.productions.length,occurrenceCount:g.productions.reduce((n,p)=>n+p.occurrences.length,0),productions:g.productions})).sort((a,b)=>b.topicCount-a.topicCount||b.productionCount-a.productionCount||b.occurrenceCount-a.occurrenceCount||(a.key<b.key?-1:a.key>b.key?1:0));
}
export function developmentBrief(group){
 if(!group)fail('Select a capability first.');
 return {version:1,type:'capability-development-brief',capability:{kind:group.kind,id:group.id,classification:group.classification},demand:{distinctTopics:group.topicCount,productions:group.productionCount,occurrences:group.occurrenceCount},evidence:group.productions,dependencies:[],dependencyStatus:'requires-engineering-review',acceptanceCriteria:[
  'Implement or investigate a reusable capability rather than a topic-specific reel.',
  'Inspect actual runtime adapters, compatibility and prerequisites before selecting an implementation.',
  'Define supported parameters, deterministic seeking, and actionable validation errors.',
  'Update runtime resolver, catalog and documentation together if support is added.',
  'Add regression tests and verify browser preview and video export where applicable.',
  'Re-analyze affected director packets; never treat registration alone as proof that a shot is renderable.'
 ],limitations:'Demand ranking is a heuristic, not an effort estimate or automatic development authorization. Dependencies and visual accuracy require human review.'};
}
export function readRegistry(storage){
 const raw=storage.getItem(REGISTRY_KEY);if(raw===null)return emptyRegistry();
 if(raw.length>MAX_REGISTRY_CHARS)fail('Stored registry exceeds size limit.');
 return normalizeRegistry(JSON.parse(raw));
}
export function writeRegistry(storage,registry){
 const normalized=normalizeRegistry(registry);storage.setItem(REGISTRY_KEY,JSON.stringify(normalized));return normalized;
}
