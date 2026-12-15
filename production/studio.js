import {example,compositionExample,STORAGE_KEY,limits} from './productionSchema.js';
import {parseProduction} from './productionValidator.js';
import {supportedAssets,legacyAssets} from './assetResolver.js';
import {supportedAnimations,cameras} from './sceneResolver.js';
const $=id=>document.getElementById(id);
const source=$('source'),report=$('report'),preview=$('preview');
const pretty=v=>JSON.stringify(v,null,2);
$('capabilities').textContent='Supported assets: '+supportedAssets.join(', ')+' | Animations: '+supportedAnimations.join(', ')+' | Cameras: '+cameras.join(', ')+'. Existing assets requiring adapters: '+legacyAssets.join(', ')+'.';
function check(){
 const result=parseProduction(source.value);
 preview.disabled=!result.ok;
 report.style.color=result.ok?'#9de7b7':'#ffb0a9';
 report.textContent=result.ok?'VALID · '+result.spec.scenes.length+' scenes · '+result.spec.duration+' seconds\nAll requested capabilities are available.':result.errors.map(e=>e.path+' — '+e.message).join('\n')+(result.missing.length?'\n\nMissing capabilities:\n'+result.missing.map(m=>m.kind+': '+String(m.id)).join('\n'):'');
 return result;
}
function persist(){try{sessionStorage.setItem(STORAGE_KEY,source.value);return true;}catch(e){report.textContent+='\nBrowser storage unavailable: '+e.message;return false;}}
try{source.value=sessionStorage.getItem(STORAGE_KEY)??pretty(example);}catch{source.value=pretty(example);}
source.addEventListener('input',()=>{check();persist();});
$('example').onclick=()=>{source.value=pretty(example);check();persist();};
$('compositionExample').onclick=()=>{if(source.value.trim()&&!confirm('Replace the current specification with the composition engineering fixture?'))return;source.value=pretty(compositionExample);check();persist();};
$('validate').onclick=()=>{check();persist();};
preview.onclick=()=>{if(check().ok&&persist())location.assign('./index.html?reel=storyboard');};
$('save').onclick=()=>{if(!check().ok)return;const url=URL.createObjectURL(new Blob([source.value],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='third-man-talks-storyboard.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('file').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>limits.bytes)throw new Error('File exceeds 30 KB');source.value=await file.text();check();persist();}catch(err){report.textContent=err.message;}finally{e.target.value='';}};
check();
