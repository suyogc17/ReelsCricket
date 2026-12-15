import {test} from 'node:test';
import assert from 'node:assert/strict';
import {travelTime,travelFraction} from '../engine/physics.js';
import {createTimeline,createPlaybackClock} from '../engine/timeline.js';
import {positionComparison} from '../scenes/speedComparison.js';
import {objectReveal} from '../scenes/objectReveal.js';
test('constant speed reference values',()=>{
 assert.equal(Math.round(travelTime(18,120)*1000),540);
 assert.equal(Math.round(travelTime(18,160)*1000),405);
 assert.equal(travelFraction(.54,18,120),1);
 assert.throws(()=>travelTime(18,0));
});
test('timeline reset and backward seeking',()=>{
 let state;const timeline=createTimeline({duration:2,reset(){state=0;},shots:[{id:'a',start:0,end:1,update(t){state=t;}},{id:'b',start:1,end:2,update(t){state=10+t;}}]});
 assert.equal(timeline.evaluate(1.5).shotId,'b');assert.equal(state,10.5);
 assert.equal(timeline.evaluate(.25).shotId,'a');assert.equal(state,.25);
 assert.equal(timeline.evaluate(2).shotId,'b');
});
test('playback pause and resume',()=>{
 const clock=createPlaybackClock(12);clock.tick(0);assert.equal(clock.tick(1000),1);
 clock.pause();assert.equal(clock.tick(2000),1);clock.seek(.5);clock.play();clock.tick(3000);assert.equal(clock.tick(3500),1);
});
test('race poses are deterministic',()=>{
 const balls=[0,1].map(()=>({position:{set(...v){this.v=v;}},rotation:{set(...v){this.v=v;}}}));
 positionComparison(balls,{seconds:.405});assert.ok(Math.abs(balls[1].position.v[2]+3)<1e-9);assert.ok(balls[0].position.v[2]>-3);
 positionComparison(balls,{seconds:0});assert.equal(balls[1].position.v[2],3);
});
test('object reveal resets with absolute time',()=>{
 const object={rotation:{}};objectReveal(object,1);objectReveal(object,0);assert.equal(object.rotation.y,0);
});
