import {test} from 'node:test';
import assert from 'node:assert/strict';
import {example} from '../production/productionSchema.js';
import {validateProduction,parseProduction} from '../production/productionValidator.js';
import {compileStoryboard} from '../production/storyboardEngine.js';
import {evaluateMotion} from '../production/sceneResolver.js';
const sample=()=>structuredClone(example);
test('valid specification compiles contiguous shots and captions',()=>{
 const x=sample(),plan=compileStoryboard(x);
 assert.equal(plan.duration,6);assert.deepEqual(plan.shots.map(s=>[s.start,s.end]),[[0,3],[3,6]]);
 assert.equal(plan.captions.length,2);
});
test('editing JSON changes the timeline without source edits',()=>{
 const x=sample();x.scenes.reverse();x.scenes[0].duration=5;x.duration=8;
 const plan=compileStoryboard(x);assert.equal(plan.shots[0].asset,'bat');assert.equal(plan.shots[1].start,5);assert.equal(plan.duration,8);
});
test('missing and incompatible capabilities are reported',()=>{
 const x=sample();x.scenes[0].asset='helmet';x.scenes[0].animation='impact';x.scenes[0].camera='tracking';
 const r=validateProduction(x);assert.equal(r.ok,false);assert.deepEqual(r.missing.map(m=>m.kind),['asset','scene','camera']);
 x.scenes[0]={asset:'bat',animation:'speedComparison',duration:3};
 assert.equal(validateProduction(x).ok,false);
});
test('legacy assets require explicit adapters',()=>{
 const x=sample();x.scenes[0].asset='electronics';const r=validateProduction(x);
 assert.equal(r.ok,false);assert.match(r.missing[0].message,/adapter/);
});
test('invalid JSON, schema, durations, unknown fields and unsafe markup rejected',()=>{
 assert.equal(parseProduction('{').ok,false);
 for(const mutate of [x=>x.version=2,x=>x.duration=7,x=>x.scenes[0].duration=1.5,x=>x.scenes[0].caption='<img src=x>',x=>x.scenes[0].extra=true]){
  const x=sample();mutate(x);assert.equal(validateProduction(x).ok,false);
 }
});
test('normalized specification round trips',()=>{
 const r=validateProduction(sample());assert.equal(r.ok,true);assert.deepEqual(validateProduction(r.spec).spec,r.spec);
});
test('scene motion supports absolute-time backward seeking',()=>{
 const x=sample(),shot=compileStoryboard(x).shots[0],obj={rotation:{}};
 evaluateMotion(shot,[obj],2);assert.ok(obj.rotation.y>0);evaluateMotion(shot,[obj],0);assert.equal(obj.rotation.y,0);
});
test('parameterized speed comparison resolves and rejects invalid speeds',()=>{
 const x=sample();x.scenes[0]={asset:'ball',animation:'speedComparison',duration:3,params:{distance:20,speeds:[100,150]}};
 const shot=compileStoryboard(x).shots[0];const balls=[0,1].map(()=>({position:{set(...v){this.v=v;}},rotation:{set(){}}}));
 evaluateMotion(shot,balls,1.2);assert.ok(balls[1].position.v[2]<balls[0].position.v[2]);evaluateMotion(shot,balls,0);assert.equal(balls[0].position.v[2],3);
 x.scenes[0].params.speeds=[0,150];assert.equal(validateProduction(x).ok,false);
});
