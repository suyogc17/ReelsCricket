import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DRAFT_KEY,defaultBrief,packetBrief,reconcileBrief,saveDraft,loadDraft} from '../director/directorDraft.js';
import {supportedTestPacket} from '../director/testPacket.js';
import {parsePacket,createHandoff} from '../director/productionPlanner.js';
import {createGapRequirements} from '../director/gapRequirements.js';
import {parseProduction} from '../production/productionValidator.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const analyze=p=>parsePacket(JSON.stringify(p));
test('empty brief adopts all packet fields',()=>{
 const p=supportedTestPacket(),r=reconcileBrief(defaultBrief(),p);assert.deepEqual(r.brief,packetBrief(p));assert.equal(r.adopted,true);assert.deepEqual(r.conflicts,[]);
});
test('active brief conflicts are explicit and do not mutate the brief',()=>{
 const b={topic:'Different',duration:35,language:'Hinglish'},r=reconcileBrief(b,supportedTestPacket());assert.deepEqual(r.conflicts,['topic','duration','language']);assert.deepEqual(r.brief,b);assert.equal(r.adopted,false);assert.equal(parsePacket(JSON.stringify(supportedTestPacket()),b).ok,false);
});
test('matching brief is left unchanged',()=>{
 const p=supportedTestPacket(),b=packetBrief(p);assert.deepEqual(reconcileBrief(b,p),{brief:b,adopted:false,conflicts:[]});
});
test('draft round trip retains invalid raw text and never stores approval',()=>{
 const s=storage(),b={...defaultBrief(),topic:'Draft'};assert.equal(saveDraft(s,b,'{'),true);assert.deepEqual(loadDraft(s),{ok:true,brief:b,packetText:'{'});assert.equal(JSON.parse(s.getItem(DRAFT_KEY)).reviewed,undefined);
});
test('missing, corrupt, oversized and unavailable storage handled',()=>{
 const s=storage();assert.equal(loadDraft(s).ok,true);s.setItem(DRAFT_KEY,'{');assert.equal(loadDraft(s).ok,false);assert.equal(saveDraft(s,defaultBrief(),'x'.repeat(100001)),false);const bad={getItem(){throw Error('Denied');},setItem(){throw Error('Denied');}};assert.equal(loadDraft(bad).ok,false);assert.equal(saveDraft(bad,defaultBrief(),''),false);
});
test('supported test fixture compiles into the production schema and still requires review',()=>{
 const p=supportedTestPacket(),r=analyze(p);assert.equal(r.ok,true);assert.equal(r.renderable,true);assert.equal(r.unverified.length,0);assert.throws(()=>createHandoff(r));const spec=parseProduction(createHandoff(r,{reviewed:true}));assert.equal(spec.ok,true);assert.equal(spec.spec.duration,25);assert.deepEqual(spec.spec.scenes.map(x=>x.asset),['ball','bat','wicket']);
});
test('gap report groups repeated capabilities and retains individual contexts',()=>{
 const p=supportedTestPacket();for(const b of p.beats.slice(0,2)){b.scene=null;b.gaps=[{kind:'asset',id:'pitch',reason:b.visualIntent},{kind:'scene',id:'impact',reason:'Show impact'}];}
 const r=analyze(p),g=createGapRequirements(r);assert.equal(g.version,1);assert.equal(g.requirements.length,2);assert.equal(g.requirements[0].classification,'legacy-asset-adapter');assert.deepEqual(g.requirements[0].occurrences.map(x=>x.beat),[1,2]);assert.equal(g.requirements[0].occurrences[1].visualIntent,p.beats[1].visualIntent);assert.throws(()=>createHandoff(r,{reviewed:true}));
});
test('gap report also captures resolver-discovered missing capabilities',()=>{
 const p=supportedTestPacket();p.beats[0].scene.camera='macro';const g=createGapRequirements(analyze(p));assert.equal(g.requirements[0].kind,'camera');assert.equal(g.requirements[0].id,'macro');
});
test('gap report refuses malformed and fully supported packets',()=>{
 assert.throws(()=>createGapRequirements(parsePacket('{')));assert.throws(()=>createGapRequirements(analyze(supportedTestPacket())));
});
