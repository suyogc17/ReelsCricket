import {validateBrief} from './directorPrompt.js';
import {validateProduction} from '../production/productionValidator.js';
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const str=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const plain=(x,max)=>str(x,max)&&!/[<>&\u0000-\u001f]/.test(x);
const id=x=>typeof x==='string'&&/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(x);
const http=x=>{try{if(typeof x!=='string'||x.length>2048)return false;const u=new URL(x);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password;}catch{return false;}};
export function analyzePacket(packet,brief){
 const errors=[],gaps=[],unverified=[],warnings=[];
 const fail=(path,message)=>errors.push({path,message});
 const keys=(v,allowed,path)=>Object.keys(v).forEach(k=>{if(!allowed.includes(k))fail(path+'.'+k,'Unexpected field');});
 const result=(spec=null)=>({ok:errors.length===0,renderable:errors.length===0&&gaps.length===0&&spec!==null,errors,gaps,unverified,warnings,spec:errors.length===0&&gaps.length===0?spec:null});
 if(!obj(packet)){fail('$','Expected a director packet object');return result();}
 keys(packet,['version','topic','title','duration','language','claims','beats'],'$');
 if(packet.version!==1)fail('version','Expected director packet version 1');
 for(const e of validateBrief(packet))fail('brief',e);
 if(brief&&['topic','duration','language'].some(k=>packet[k]!==brief[k]))fail('brief','Packet must match the current topic, duration and language');
 if(!plain(packet.title,80))fail('title','Expected plain text title (1–80 characters)');
 const claims=new Map();
 if(!Array.isArray(packet.claims)||packet.claims.length>40)fail('claims','Expected up to 40 claims');
 else packet.claims.forEach((c,i)=>{
  const p='claims['+i+']';
  if(!obj(c)){fail(p,'Expected object');return;}
  keys(c,['id','text','status','sources'],p);
  if(!id(c.id)||claims.has(c.id))fail(p+'.id','Expected a unique claim ID');else claims.set(c.id,c);
  if(!str(c.text,1000))fail(p+'.text','Expected claim text');
  if(!['sourced','unverified'].includes(c.status))fail(p+'.status','Expected sourced or unverified');
  if(c.status==='unverified')unverified.push(c.id);
  if(!Array.isArray(c.sources)||c.sources.length>8)fail(p+'.sources','Expected up to 8 sources');
  else {
   if(c.status==='sourced'&&!c.sources.length)fail(p+'.sources','Sourced claims require evidence links');
   c.sources.forEach((s,j)=>{if(!obj(s)||!str(s.title,300)||!http(s.url))fail(p+'.sources['+j+']','Expected source title and HTTP(S) URL');else keys(s,['title','url'],p+'.sources['+j+']');});
  }
 });
 if(!Array.isArray(packet.beats)||!packet.beats.length||packet.beats.length>12){fail('beats','Expected 1–12 beats');return result();}
 let total=0,words=0;const scenes=[];
 packet.beats.forEach((b,i)=>{
  const p='beats['+i+']';
  if(!obj(b)){fail(p,'Expected object');return;}
  keys(b,['duration','narration','visualIntent','claimIds','scene','gaps'],p);
  if(!Number.isInteger(b.duration)||b.duration<1||b.duration>20)fail(p+'.duration','Expected integer seconds 1–20');else total+=b.duration;
  if(!str(b.narration,1500))fail(p+'.narration','Expected narration');else {const count=b.narration.trim().split(/\s+/).length;words+=count;if(Number.isInteger(b.duration)&&count/b.duration>3)warnings.push(p+': narration may exceed allotted time');}
  if(!str(b.visualIntent,1500))fail(p+'.visualIntent','Expected intended visual');
  if(!Array.isArray(b.claimIds)||b.claimIds.some(k=>!claims.has(k)))fail(p+'.claimIds','References must match known claim IDs');
  if(!Array.isArray(b.gaps)||b.gaps.length>10)fail(p+'.gaps','Expected up to 10 gaps');
  else {
   if(b.scene===null&&!b.gaps.length)fail(p+'.gaps','A missing scene must declare gaps');
   if(b.scene!==null&&b.gaps.length)fail(p+'.gaps','A supported scene must not declare gaps');
   b.gaps.forEach((g,j)=>{
    const path=p+'.gaps['+j+']';
    if(!obj(g)||!['asset','scene','camera','other'].includes(g.kind)||!id(g.id)||!str(g.reason,500))fail(path,'Expected gap kind, identifier and reason');
    else {keys(g,['kind','id','reason'],path);gaps.push({beat:i+1,...g});}
   });
  }
  if(b.scene!==null){
   if(!obj(b.scene)){fail(p+'.scene','Expected scene object or null');return;}
   keys(b.scene,['asset','animation','camera','heading','caption','params'],p+'.scene');
   const scene={...b.scene,duration:b.duration};scenes.push(scene);
   if(Number.isInteger(b.duration)&&b.duration>=1&&b.duration<=20){
    const r=validateProduction({version:1,title:'Shot validation',duration:b.duration,scenes:[scene]});
    const missingPaths=new Set(r.missing.map(m=>m.path));
    r.errors.filter(e=>!missingPaths.has(e.path)).forEach(e=>fail(p+'.scene'+e.path.replace(/^scenes\[0\]/,''),e.message));
    r.missing.forEach(m=>gaps.push({beat:i+1,kind:m.kind,id:String(m.id),reason:m.message}));
   }
  }
 });
 if(total!==packet.duration)fail('duration','Beat durations must sum to requested duration ('+total+'s)');
 if(words>packet.duration*2.5)warnings.push('Narration may be long: '+words+' words for '+packet.duration+' seconds');
 if(errors.length||gaps.length)return result();
 const r=validateProduction({version:1,title:packet.title,duration:packet.duration,scenes});
 if(!r.ok){r.errors.forEach(e=>fail(e.path,e.message));return result();}
 return result(r.spec);
}
export function parsePacket(text,brief){
 if(typeof text!=='string'||text.length>100000)return {ok:false,renderable:false,errors:[{path:'$',message:'Packet exceeds 100,000 characters'}],gaps:[],unverified:[],warnings:[],spec:null};
 let packet;try{packet=JSON.parse(text);}catch{return {ok:false,renderable:false,errors:[{path:'$',message:'Invalid JSON. Paste only the JSON object.'}],gaps:[],unverified:[],warnings:[],spec:null};}
 try{return {...analyzePacket(packet,brief),packet};}catch{return {ok:false,renderable:false,errors:[{path:'
}
export function createHandoff(result,{reviewed=false}={}){
 if(!result?.renderable||!result.spec)throw new Error('Resolve all specification errors and capability gaps first.');
 if(result.unverified.length)throw new Error('Resolve unverified claims before production handoff.');
 if(!reviewed)throw new Error('Human research and visual-plan review is required.');
 return JSON.stringify(result.spec,null,2);
}
,message:'Malformed packet values. Check field types and identifiers.'}],gaps:[],unverified:[],warnings:[],spec:null};}
}
export function createHandoff(result,{reviewed=false}={}){
 if(!result?.renderable||!result.spec)throw new Error('Resolve all specification errors and capability gaps first.');
 if(result.unverified.length)throw new Error('Resolve unverified claims before production handoff.');
 if(!reviewed)throw new Error('Human research and visual-plan review is required.');
 return JSON.stringify(result.spec,null,2);
}
