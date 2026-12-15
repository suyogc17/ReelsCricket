import {createDirectorPrompt,validateBrief} from './directorPrompt.js';
import {capabilityCatalog} from './capabilityCatalog.js';
import {parsePacket,createHandoff} from './productionPlanner.js';
import {STORAGE_KEY} from '../production/productionSchema.js';
const $=id=>document.getElementById(id);
const readBrief=()=>({topic:$('topic').value.trim(),duration:Number($('duration').value),language:$('language').value});
const status=$('report'),detail=$('detail'),review=$('review');
let result=null;
function sync(){
 const ready=!!(result?.renderable&&!result.unverified.length&&review.checked);
 $('handoff').disabled=!ready;$('saveSpec').disabled=!ready;$('savePacket').disabled=!result?.ok;
}
function invalidate(){result=null;review.checked=false;status.textContent='Analyze the current packet before handoff.';detail.replaceChildren();sync();}
function append(tag,text,parent=detail){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;}
function analyze(){
 review.checked=false;detail.replaceChildren();
 const brief=readBrief(),errors=validateBrief(brief);
 if(errors.length){invalidate();status.textContent=errors.join('\n');return;}
 result=parsePacket($('packet').value,brief);
 status.textContent=[result.ok?'PACKET STRUCTURE VALID':'PACKET NEEDS CORRECTION',result.renderable?'All scenes supported.': 'Production blocked: resolve errors or capability gaps.',...result.errors.map(e=>e.path+': '+e.message),...result.gaps.map(g=>'Beat '+g.beat+' · '+g.kind+' '+g.id+' — '+g.reason),...result.unverified.map(id=>'Unverified claim: '+id),...result.warnings].join('\n');
 if(result.ok){
  append('h3','Research claims and evidence');
  for(const c of result.packet.claims){
   append('p',c.id+' · '+c.status+' · '+c.text);
   for(const s of c.sources){const a=append('a',s.title+' — '+s.url);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';append('br','');}
  }
  append('h3','Script and visual storyboard');
  let t=0;
  for(const b of result.packet.beats){append('h4',t+'–'+(t+b.duration)+'s · '+(b.scene?b.scene.animation:'Capability required'));append('p','Narration: '+b.narration);append('p','Visual: '+b.visualIntent+' · Claims: '+b.claimIds.join(', '));t+=b.duration;}
 }
 sync();
}
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
for(const id of ['topic','duration','language'])$(id).addEventListener('input',()=>{$('prompt').value='';invalidate();});
$('packet').addEventListener('input',invalidate);review.onchange=sync;
$('generate').onclick=()=>{try{$('prompt').value=createDirectorPrompt(readBrief());$('copyStatus').textContent='Prompt ready.';}catch(e){$('copyStatus').textContent=e.message;}};
$('copy').onclick=async()=>{if(!$('prompt').value)return;try{await navigator.clipboard.writeText($('prompt').value);$('copyStatus').textContent='Copied.';}catch{$('prompt').focus();$('prompt').select();$('copyStatus').textContent='Clipboard unavailable. Press Ctrl+C to copy selected text.';}};
$('catalog').onclick=()=>download('third-man-talks-capabilities.json',JSON.stringify(capabilityCatalog(),null,2));
$('analyze').onclick=analyze;
$('importPacket').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>100000)throw Error('File exceeds 100 KB');$('packet').value=await file.text();analyze();}catch(err){invalidate();status.textContent=err.message;}finally{e.target.value='';}};
$('savePacket').onclick=()=>{if(result?.ok)download('third-man-talks-director-packet.json',JSON.stringify(result.packet,null,2));};
function handoff(){return createHandoff(result,{reviewed:review.checked});}
$('saveSpec').onclick=()=>{try{download('third-man-talks-storyboard.json',handoff());}catch(e){status.textContent=e.message;}};
$('handoff').onclick=()=>{try{const json=handoff();sessionStorage.setItem(STORAGE_KEY,json);location.assign('./studio.html');}catch(e){status.textContent=e.message;}};
invalidate();
