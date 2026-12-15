import {capabilityCatalog} from '../director/capabilityCatalog.js';
import {aggregate,developmentBrief,emptyRegistry,normalizeRegistry,productionKey,readRegistry,removeReport,upsertReport,writeRegistry,MAX_REGISTRY_CHARS,REGISTRY_KEY} from './registry.js';
const $=id=>document.getElementById(id);
let registry=emptyRegistry(),storageOK=true;
const status=message=>$('status').textContent=message;
function element(tag,text,parent){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;}
function button(label,parent,action){const node=element('button',label,parent);node.onclick=action;return node;}
function save(next){if(!storageOK)throw Error('Registry storage is unavailable or corrupt. Export a backup before resetting.');registry=writeRegistry(localStorage,next);render();}
function download(name,data){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function render(){
 const groups=aggregate(registry,capabilityCatalog()),root=$('groups'),reports=$('reports');
 root.replaceChildren();reports.replaceChildren();
 $('summary').textContent=registry.reports.length+' productions · '+groups.length+' unique capabilities · '+groups.reduce((n,g)=>n+g.occurrenceCount,0)+' gap occurrences';
 $('export').disabled=!registry.reports.length;
 for(const r of registry.reports){
  const row=element('div','',reports);row.className='entry';
  element('strong',r.production.topic+' · '+r.production.title,row);
  element('p',r.production.duration+'s · '+r.production.language+' · '+r.requirements.length+' capabilities',row);
  button('Download report',row,()=>download('capability-report.json',r));
  button('Remove report',row,()=>{if(confirm('Remove this production report?'))try{save(removeReport(registry,productionKey(r.production)));status('Report removed.');}catch(e){status(e.message);}});
 }
 if(!groups.length)element('p','No reports yet. Import gap JSON or add a blocked packet from AI Director.',root);
 groups.forEach((g,i)=>{
  const row=element('article','',root);row.className='entry';
  element('h3',(i+1)+'. '+g.id+' · '+g.kind,row);
  element('p',g.classification+' | '+g.topicCount+' distinct topics · '+g.productionCount+' productions · '+g.occurrenceCount+' occurrences',row);
  const details=element('details','',row);element('summary','Show demand evidence',details);
  for(const p of g.productions){
   element('h4',p.production.topic+' · '+p.production.title,details);
   for(const o of p.occurrences)element('p','Beat '+o.beat+' ('+o.duration+'s): '+o.reason+' | '+o.visualIntent,details);
  }
  button('Download development brief',row,()=>download('development-brief.json',developmentBrief(g)));
 });
}
async function importFile(file){
 if(file.size>MAX_REGISTRY_CHARS)throw Error('File exceeds registry size limit.');
 const raw=JSON.parse(await file.text());
 const incoming=raw?.type==='capability-registry'?normalizeRegistry(raw).reports:[raw];
 let next=registry;const counts={added:0,replaced:0,duplicate:0,skipped:0};
 for(const r of incoming){
  let res=upsertReport(next,r);
  if(res.status==='conflict'){
   if(!confirm('Replace existing report for '+r.production.topic+' / '+r.production.title+'?')){counts.skipped++;continue;}
   res=upsertReport(next,r,{replace:true});
  }
  counts[res.status]++;next=res.registry;
 }
 save(next);status('Import: '+Object.entries(counts).map(([k,v])=>v+' '+k).join(', ')+'.');
}
$('import').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{await importFile(file);}catch(err){status('Import failed: '+err.message);}finally{e.target.value='';}};
$('export').onclick=()=>download('third-man-talks-capability-registry.json',registry);
$('reset').onclick=()=>{if(!confirm('Clear all saved capability reports? This cannot be undone without a backup.'))return;try{localStorage.removeItem(REGISTRY_KEY);registry=emptyRegistry();storageOK=true;render();status('Registry cleared.');}catch(e){status(e.message);}};
try{registry=readRegistry(localStorage);status('Local registry loaded.');}catch(e){storageOK=false;status('Registry could not be loaded: '+e.message+'. Existing storage has not been overwritten. Reset explicitly if needed.');}
render();
