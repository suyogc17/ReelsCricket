import {capabilityCatalog} from './capabilityCatalog.js';

// Portable requirements, not an implementation queue or a claim of support.
// Preserve every occurrence while grouping identical capability requests.
export function createGapRequirements(result){
 if(!result?.ok||!result.packet||!result.gaps.length)throw Error('Analyze a structurally valid packet with capability gaps first.');
 const catalog=capabilityCatalog(),p=result.packet,groups=new Map();
 for(const gap of result.gaps){
  const key=JSON.stringify([gap.kind,gap.id]);
  if(!groups.has(key)){
   const classification=gap.kind==='asset'&&catalog.legacyAssets.includes(gap.id)?'legacy-asset-adapter':'needs-investigation';
   groups.set(key,{kind:gap.kind,id:gap.id,classification,occurrences:[]});
  }
  const beat=p.beats[gap.beat-1];
  groups.get(key).occurrences.push({beat:gap.beat,duration:beat.duration,reason:gap.reason,visualIntent:beat.visualIntent});
 }
 return {version:1,type:'director-capability-requirements',production:{topic:p.topic,title:p.title,duration:p.duration,language:p.language},requirements:[...groups.values()]};
}
