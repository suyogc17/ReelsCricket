import {SCHEMA_VERSION,limits} from './productionSchema.js';
import {resolveAsset} from './assetResolver.js';
import {resolveScene,cameras} from './sceneResolver.js';
import {compositionLimits as cl} from './composition.js';
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
const number=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const plain=(v,max,required=false)=>typeof v==='string'&&v.length<=max&&!/[<>&\u0000-\u001f]/.test(v)&&(!required||v.trim().length>0);
export function validateProduction(raw){
 const errors=[],missing=[];
 const error=(path,message)=>errors.push({path,message});
 const need=(path,kind,id,message)=>{missing.push({path,kind,id,message});error(path,message+': '+String(id));};
 const keys=(v,allowed,path)=>{for(const k of Object.keys(v))if(!allowed.includes(k))error(path+'.'+k,'Unknown field');};
 if(!object(raw))return {ok:false,errors:[{path:'$',message:'Expected a JSON object'}],missing};
 keys(raw,['version','title','duration','scenes'],'$');
 if(raw.version!==SCHEMA_VERSION)error('version','Expected schema version 1');
 if(!plain(raw.title,limits.title,true))error('title','Required plain text, 1–80 characters');
 if(!integer(raw.duration,1,limits.duration))error('duration','Expected integer seconds, 1–60');
 if(!Array.isArray(raw.scenes)||!raw.scenes.length||raw.scenes.length>limits.scenes){error('scenes','Expected 1–12 scenes');return {ok:false,errors,missing};}
 let total=0;const shots=[];
 raw.scenes.forEach((s,i)=>{
  const p='scenes['+i+']';
  if(!object(s)){error(p,'Expected object');return;}
  keys(s,['asset','animation','duration','camera','heading','caption','params'],p);
  if(!integer(s.duration,1,limits.sceneDuration))error(p+'.duration','Expected integer seconds, 1–20');
  else total+=s.duration;
  const asset=resolveAsset(s.asset);
  if(!asset.ok)need(p+'.asset','asset',s.asset,asset.reason);
  const scene=resolveScene(s.animation,s.asset);
  if(!scene.ok&& (asset.ok||scene.reason==='Missing animation adapter'))need(p+'.animation','scene',s.animation,scene.reason);
  const camera=s.camera===undefined?'fixed':s.camera;
  if(!cameras.includes(camera))need(p+'.camera','camera',camera,'Missing camera adapter');
  for(const [k,max] of [['heading',limits.heading],['caption',limits.caption]])if(s[k]!==undefined&&!plain(s[k],max))error(p+'.'+k,'Expected safe plain text, max '+max+' characters');
  let params={};
  if(s.animation==='speedComparison'){
   if(s.params!==undefined&&!object(s.params))error(p+'.params','Expected object');
   const v=object(s.params)?s.params:{};
   keys(v,['distance','speeds'],p+'.params');
   const distance=v.distance===undefined?18:v.distance,speeds=v.speeds===undefined?[120,160]:v.speeds;
   if(!number(distance,1,30))error(p+'.params.distance','Expected 1–30 metres');
   if(!Array.isArray(speeds)||speeds.length!==2||!speeds.every(n=>number(n,1,250)))error(p+'.params.speeds','Expected two speeds, 1–250 km/h');
   params={distance,speeds:Array.isArray(speeds)?[...speeds]:speeds};
  }else if(s.animation==='multiAssetComposition'){
   const v=s.params;
   if(!object(v))error(p+'.params','Expected composition parameters');
   else{
    keys(v,['objects'],p+'.params');
    if(!Array.isArray(v.objects)||!integer(v.objects.length,cl.minObjects,cl.maxObjects))error(p+'.params.objects','Expected 2–4 objects');
    else{
     let pitches=0;
     const objects=v.objects.map((o,j)=>{
      const q=p+'.params.objects['+j+']';
      if(!object(o)){error(q,'Expected object');return null;}
      keys(o,['asset','position','yaw','turns'],q);
      const a=resolveAsset(o.asset);
      if(!a.ok)need(q+'.asset','asset',o.asset,a.reason);
      if(j===0&&o.asset!==s.asset)error(q+'.asset','First object must match scene.asset');
      const position=o.position===undefined?[0,0,0]:o.position,yaw=o.yaw===undefined?0:o.yaw,turns=o.turns===undefined?0:o.turns;
      const positionOK=Array.isArray(position)&&position.length===3&&[0,1,2].every(k=>number(position[k],cl.positionMin[k],cl.positionMax[k]));
      if(!positionOK)error(q+'.position','Expected [x,y,z] within scene bounds');
      if(!number(yaw,cl.yawMin,cl.yawMax))error(q+'.yaw','Expected degrees -180 to 180');
      if(!number(turns,cl.turnsMin,cl.turnsMax))error(q+'.turns','Expected turns -2 to 2');
      if(o.asset==='pitch'){
       pitches++;
       if(!positionOK||position.some(n=>n!==0)||yaw!==0||turns!==0)error(q,'Pitch must be stationary at origin');
      }
      return {asset:o.asset,position,yaw,turns};
     });
     if(pitches>1)error(p+'.params.objects','Only one pitch is allowed');
     params={objects};
    }
   }
  }else if(s.params!==undefined&&(!object(s.params)||Object.keys(s.params).length))error(p+'.params','This animation accepts no parameters');
  shots.push({asset:s.asset,animation:s.animation,duration:s.duration,camera,heading:s.heading??'',caption:s.caption??'',params});
 });
 if(total!==raw.duration)error('duration','Must equal sum of scene durations ('+total+'s)');
 if(errors.length)return {ok:false,errors,missing};
 return {ok:true,errors,missing,spec:{version:1,title:raw.title.trim(),duration:total,scenes:shots}};
}
export function parseProduction(text){
 if(typeof text!=='string'||text.length>limits.bytes)return {ok:false,errors:[{path:'$',message:'JSON exceeds size limit'}],missing:[]};
 try{return validateProduction(JSON.parse(text));}catch(e){return {ok:false,errors:[{path:'$',message:'Invalid JSON: '+e.message}],missing:[]};}
}
