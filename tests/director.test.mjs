import {test} from 'node:test';
import assert from 'node:assert/strict';
import {capabilityCatalog} from '../director/capabilityCatalog.js';
import {createDirectorPrompt,validateBrief} from '../director/directorPrompt.js';
import {analyzePacket,parsePacket,createHandoff} from '../director/productionPlanner.js';
import {parseProduction} from '../production/productionValidator.js';
const brief={topic:'Equipment capability test',duration:30,language:'Hinglish'};
const packet=()=>({version:1,...brief,title:'Capability test',claims:[],beats:[{duration:15,narration:'Ball ko dekho.',visualIntent:'Rotate ball.',claimIds:[],scene:{asset:'ball',animation:'objectReveal',camera:'orbit',caption:'Ball reveal'},gaps:[]},{duration:15,narration:'Ab bat ko dekho.',visualIntent:'Rotate bat.',claimIds:[],scene:{asset:'bat',animation:'objectReveal'},gaps:[]}]});
test('director catalog uses runtime compatibility',()=>{
 const c=capabilityCatalog();assert.equal(c.productionVersion,1);assert.deepEqual(c.animations.find(a=>a.id==='speedComparison').assets,['ball']);assert.ok(c.legacyAssets.includes('electronics'));
});
test('prompt contains exact brief and live catalog',()=>{
 const p=createDirectorPrompt(brief);assert.ok(p.includes(JSON.stringify(brief)));assert.ok(p.includes('LIVE CAPABILITY CATALOG'));assert.ok(p.includes('speedComparison'));assert.ok(validateBrief({...brief,duration:5}).length);assert.throws(()=>createDirectorPrompt({...brief,topic:''}));
});
test('director packet compiles into valid production with no source edits',()=>{
 const p=packet(),r=analyzePacket(p,brief);assert.equal(r.ok,true);assert.equal(r.renderable,true);assert.equal(r.spec.duration,30);assert.deepEqual(r.spec.scenes.map(s=>s.duration),[15,15]);assert.equal(parseProduction(createHandoff(r,{reviewed:true})).ok,true);
});
test('approval is required for handoff',()=>{assert.throws(()=>createHandoff(analyzePacket(packet(),brief)));});
test('explicit gaps block handoff without substituting visuals',()=>{
 const p=packet();p.beats[0].scene=null;p.beats[0].gaps=[{kind:'scene',id:'impact',reason:'Needed for intended impact'}];const r=analyzePacket(p,brief);assert.equal(r.ok,true);assert.equal(r.renderable,false);assert.equal(r.gaps[0].id,'impact');assert.equal(r.spec,null);assert.throws(()=>createHandoff(r,{reviewed:true}));
});
test('unsupported scene is discovered through existing validator',()=>{
 const p=packet();p.beats[0].scene.animation='impact';const r=analyzePacket(p,brief);assert.equal(r.renderable,false);assert.ok(r.gaps.some(g=>g.id==='impact'));
});
test('unverified claims block otherwise renderable handoff',()=>{
 const p=packet();p.claims=[{id:'c1',text:'Needs evidence',status:'unverified',sources:[]}];p.beats[0].claimIds=['c1'];const r=analyzePacket(p,brief);assert.equal(r.renderable,true);assert.deepEqual(r.unverified,['c1']);assert.throws(()=>createHandoff(r,{reviewed:true}));
});
test('source syntax and claim references are validated',()=>{
 const p=packet();p.claims=[{id:'c1',text:'Test claim',status:'sourced',sources:[{title:'Bad URL',url:'javascript:alert(1)'}]}];p.beats[0].claimIds=['unknown'];assert.equal(analyzePacket(p,brief).ok,false);
 p.claims[0].sources=[{title:'Example placeholder evidence',url:'https://example.com'}];p.beats[0].claimIds=['c1'];assert.equal(analyzePacket(p,brief).ok,true);
});
test('invalid input, duration mismatch and unsafe caption are rejected',()=>{
 assert.equal(parsePacket('{',brief).ok,false);let p=packet();p.beats[0].duration=14;assert.equal(analyzePacket(p,brief).ok,false);p=packet();p.beats[0].scene.caption='<img src=x>';assert.equal(analyzePacket(p,brief).ok,false);assert.equal(analyzePacket(packet(),{...brief,topic:'Different'}).ok,false);
});
test('packet schema round trips and warnings do not claim factual verification',()=>{
 const p=packet();p.beats[0].narration=Array(100).fill('word').join(' ');const r=parsePacket(JSON.stringify(p),brief);assert.equal(r.ok,true);assert.ok(r.warnings.length);assert.deepEqual(r.packet,p);
});
