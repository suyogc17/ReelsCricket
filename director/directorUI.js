import {createDirectorPrompt} from './directorPrompt.js';
import {capabilityCatalog} from './capabilityCatalog.js';
import {parsePacket,createHandoff} from './productionPlanner.js';
import {defaultBrief,packetBrief,reconcileBrief,saveDraft,loadDraft} from './directorDraft.js';
import {supportedTestPacket} from './testPacket.js';
import {createGapRequirements} from './gapRequirements.js';
import {readRegistry,writeRegistry,upsertReport} from '../capabilities/registry.js';
import {STORAGE_KEY} from '../production/productionSchema.js';
const $=id=>document.getElementById(id);
const readBrief=()=>({topic:$('topic').value.trim(),duration:Number($('duration').value),language:$('language').value});
const status=$('report'),detail=$('detail'),review=$('review');
let result=null,conflictingPacket=null;
function writeBrief(b){$('topic').value=b.topic;$('duration').value=b.duration??'';$('language').value=b.language;$('prompt').value='';}
function persist(){let ok=false;try{ok=saveDraft(localStorage,readBrief(),$('packet').value);}catch{}$('draftStatus').textContent=ok?'Draft saved on this browser. Approval is not saved.':'Draft could not be saved; download a valid packet to keep it.';}
function sync(){
 const ready=!!(result?.renderable&&!result.unverified.length&&review.checked);
 $('handoff').disabled=!ready;$('saveSpec').disabled=!ready;$('savePacket').disabled=!result?.ok;
 $('saveGaps').disabled=!(result?.ok&&result.gaps.length);$('addRegistry').disabled=$('saveGaps').disabled;$('usePacketBrief').hidden=!conflictingPacket;review.disabled=!(result?.renderable&&!result.unverified.length);
}
function invalidate(){$('registryStatus').textContent='';result=null;conflictingPacket=null;review.checked=false;status.textContent='Analyze the current packet before handoff.';detail.replaceChildren();sync();}
function append(tag,text,parent=detail){const node=document.createElement(tag);node.textContent=text;parent.append(node);return node;}
function analyze(){
 review.checked=false;detail.replaceChildren();conflictingPacket=null;
 result=parsePacket($('packet').value);
 let notice='';
 if(result.ok){
  const reconciliation=reconcileBrief(readBrief(),result.packet);
  if(reconciliation.adopted){writeBrief(reconciliation.brief);notice='Brief populated from packet.';}
  if(reconciliation.conflicts.length){
   conflictingPacket=result.packet;
   notice='Brief conflict: '+reconciliation.conflicts.map(k=>k+' (current: '+readBrief()[k]+'; packet: '+result.packet[k]+')').join('; ')+'. Use packet brief to accept these changes or edit the brief manually.';
   result=null;status.textContent=notice;sync();persist();return;
  }
 }
 status.textContent=[notice,result.ok?'PACKET STRUCTURE VALID':'PACKET NEEDS CORRECTION',result.renderable?'All scenes supported.': 'Production blocked: resolve errors or capability gaps.',...result.errors.map(e=>e.path+': '+e.message),...result.gaps.map(g=>'Beat '+g.beat+' · '+g.kind+' '+g.id+' — '+g.reason),...result.unverified.map(id=>'Unverified claim: '+id),...result.warnings].join('\n');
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
 sync();persist();
}
function download(name,text){const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
for(const id of ['topic','duration','language'])$(id).addEventListener('input',()=>{$('prompt').value='';invalidate();persist();});
$('packet').addEventListener('input',e=>{invalidate();if(e.inputType==='insertFromPaste')analyze();else persist();});review.onchange=sync;
$('usePacketBrief').onclick=()=>{if(!conflictingPacket)return;writeBrief(packetBrief(conflictingPacket));analyze();};
$('loadTestPacket').onclick=()=>{
 if((readBrief().topic||$('packet').value.trim())&&!window.confirm('Replace the current brief and packet with the engineering test fixture?'))return;
 const packet=supportedTestPacket();writeBrief(packetBrief(packet));$('packet').value=JSON.stringify(packet,null,2);analyze();
};
$('clearDraft').onclick=()=>{
 if(!window.confirm('Clear the current director brief and packet?'))return;
 writeBrief(defaultBrief());$('packet').value='';invalidate();persist();
};
$('saveGaps').onclick=()=>{try{download('third-man-talks-capability-requirements.json',JSON.stringify(createGapRequirements(result),null,2));}catch(e){status.textContent=e.message;}};

$('addRegistry').onclick=()=>{
 try{
  const report=createGapRequirements(result),registry=readRegistry(localStorage);
  let update=upsertReport(registry,report);
  if(update.status==='conflict'){
   if(!confirm('Replace the existing capability report for this production?'))return;
   update=upsertReport(registry,report,{replace:true});
  }
  if(update.status!=='duplicate')writeRegistry(localStorage,update.registry);
  $('registryStatus').textContent='Registry: '+update.status+'. Open Capability Registry to view demand.';
 }catch(e){$('registryStatus').textContent='Registry update failed: '+e.message;}
};
$('generate').onclick=()=>{try{$('prompt').value=createDirectorPrompt(readBrief());$('copyStatus').textContent='Prompt ready.';}catch(e){$('copyStatus').textContent=e.message;}};
$('copy').onclick=async()=>{if(!$('prompt').value)return;try{await navigator.clipboard.writeText($('prompt').value);$('copyStatus').textContent='Copied.';}catch{$('prompt').focus();$('prompt').select();$('copyStatus').textContent='Clipboard unavailable. Press Ctrl+C to copy selected text.';}};
$('catalog').onclick=()=>download('third-man-talks-capabilities.json',JSON.stringify(capabilityCatalog(),null,2));
$('analyze').onclick=analyze;
$('importPacket').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>100000)throw Error('File exceeds 100 KB');$('packet').value=await file.text();analyze();}catch(err){invalidate();status.textContent=err.message;}finally{e.target.value='';}};
$('savePacket').onclick=()=>{if(result?.ok)download('third-man-talks-director-packet.json',JSON.stringify(result.packet,null,2));};
function handoff(){return createHandoff(result,{reviewed:review.checked});}
$('saveSpec').onclick=()=>{try{download('third-man-talks-storyboard.json',handoff());}catch(e){status.textContent=e.message;}};
$('handoff').onclick=()=>{try{const json=handoff();sessionStorage.setItem(STORAGE_KEY,json);location.assign('./studio.html');}catch(e){status.textContent=e.message;}};
let restored;
try{restored=loadDraft(localStorage);}catch{restored={ok:false,brief:defaultBrief(),packetText:''};}
writeBrief(restored.brief);$('packet').value=restored.packetText;invalidate();
$('draftStatus').textContent=restored.ok?'Draft restored if available. Analyze again and review before handoff.':'Draft could not be restored; storage may be unavailable or corrupted.';
