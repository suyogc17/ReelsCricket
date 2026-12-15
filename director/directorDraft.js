import {validateBrief} from './directorPrompt.js';
export const DRAFT_KEY='third-man-talks.director.draft.v1';
export const defaultBrief=()=>({topic:'',duration:35,language:'Hinglish'});
export const packetBrief=packet=>({topic:packet.topic,duration:packet.duration,language:packet.language});

// An empty topic means no active brief. Defaults are placeholders in that case.
// A nonempty brief is never silently overwritten.
export function reconcileBrief(brief,packet){
 const incoming=packetBrief(packet);
 if(validateBrief(incoming).length)throw Error('Invalid packet brief');
 if(!brief.topic.trim())return {brief:incoming,adopted:true,conflicts:[]};
 const conflicts=['topic','duration','language'].filter(key=>brief[key]!==incoming[key]);
 return {brief:{...brief},adopted:false,conflicts};
}
export function saveDraft(storage,brief,packetText){
 try{
  if(typeof packetText!=='string'||packetText.length>100000)throw Error('Packet exceeds draft size limit');
  storage.setItem(DRAFT_KEY,JSON.stringify({version:1,brief,packetText}));
  return true;
 }catch{return false;}
}
export function loadDraft(storage){
 const empty=()=>({brief:defaultBrief(),packetText:''});
 try{
  const raw=storage.getItem(DRAFT_KEY);
  if(raw===null)return {ok:true,...empty()};
  const draft=JSON.parse(raw),b=draft?.brief;
  if(draft?.version!==1||typeof b?.topic!=='string'||b.topic.length>500||
    !(typeof b.duration==='number'&&Number.isFinite(b.duration)||b.duration===null)||
    !['Hinglish','English'].includes(b.language)||typeof draft.packetText!=='string'||draft.packetText.length>100000)throw Error('Invalid draft');
  return {ok:true,brief:{topic:b.topic,duration:b.duration,language:b.language},packetText:draft.packetText};
 }catch{return {ok:false,...empty()};}
}
