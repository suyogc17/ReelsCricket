import * as THREE from 'three';
import { createAsset } from '../engine/assetRegistry.js';
import { createTimeline } from '../engine/timeline.js';
import { positionComparison } from '../scenes/speedComparison.js';
import { objectReveal } from '../scenes/objectReveal.js';
import { travelTime } from '../engine/physics.js';
export const bowlingSpeed={id:'bowling-speed',title:'120 vs 160 km/h',create({scene,camera,renderer}){
 scene.background=new THREE.Color('#101722');renderer.toneMappingExposure=1.05;
 scene.add(new THREE.HemisphereLight('#e3edff','#45403a',1.5));
 const key=new THREE.DirectionalLight('#fff1dc',3);key.position.set(4,8,3);scene.add(key);
 const rim=new THREE.DirectionalLight('#84adff',2);rim.position.set(-4,3,-5);scene.add(rim);
 const balls=[createAsset('ball',{radius:.20}),createAsset('ball',{radius:.20,color:'#a52b32'})];scene.add(...balls);
 const bat=createAsset('bat');bat.position.set(0,.05,-3.45);scene.add(bat);
 const floor=new THREE.Mesh(new THREE.BoxGeometry(3,.12,7.5),new THREE.MeshStandardMaterial({color:'#816a49',roughness:.95}));floor.position.y=-.07;scene.add(floor);
 for(const x of [-.65,.65]){const line=new THREE.Mesh(new THREE.BoxGeometry(.025,.012,6),new THREE.MeshBasicMaterial({color:x<0?'#b7dfff':'#ffcf57'}));line.position.set(x,.007,0);scene.add(line);}
 const finish=new THREE.Mesh(new THREE.BoxGeometry(2.6,.013,.045),new THREE.MeshBasicMaterial({color:'#ffffff'}));finish.position.set(0,.009,-3);scene.add(finish);
 function view(t){camera.position.set(0,5.8+Math.sin(t*.3)*.2,8.2);camera.lookAt(0,.15,0);}
 const timeline=createTimeline({duration:12,reset(){bat.rotation.set(0,0,0);},shots:[
 {id:'reveal',start:0,end:3,update(t){positionComparison(balls,{seconds:0});view(t);objectReveal(bat,t,3);}},
 {id:'race',start:3,end:9,update(t){positionComparison(balls,{seconds:t*.1});view(t);}},
 {id:'result',start:9,end:12,update(t){positionComparison(balls,{seconds:.54});view(t);}}
 ]});
 const slow=Math.round(travelTime(18,120)*1000),fast=Math.round(travelTime(18,160)*1000);
 const captions=[{start:0,end:3,text:'Same distance. <em>Different speed.</em>'},{start:3,end:9,text:'120 km/h vs <em>160 km/h</em> — 10× slow motion'},{start:9,end:12,text:'<em>'+(slow-fast)+' ms</em> ka difference. Constant speed model.'}];
 return {timeline,captions,headingAt:t=>t<3?'18 METRES · CONSTANT SPEED':t<9?'LEFT 120  |  RIGHT 160 km/h':slow+' ms  |  '+fast+' ms',updateEnvironment(){}};
}};
