import * as THREE from 'three';
import {createAsset} from '../engine/assetRegistry.js';
import {createTimeline} from '../engine/timeline.js';
import {validateProduction} from './productionValidator.js';
import {evaluateMotion} from './sceneResolver.js';
import {framingDistance} from './composition.js';
export function compileStoryboard(raw){
 const result=validateProduction(raw);
 if(!result.ok)throw new Error(result.errors.map(e=>e.path+': '+e.message).join('\n'));
 let start=0;
 const shots=result.spec.scenes.map((s,i)=>{
  const shot={...s,id:'scene-'+(i+1),start,end:start+s.duration};
  start=shot.end;return shot;
 });
 return {title:result.spec.title,duration:start,shots,captions:shots.filter(s=>s.caption).map(s=>({start:s.start,end:s.end,text:s.caption}))};
}
function centeredAsset(id){
 const asset=createAsset(id);
 const root=asset.group??asset;
 const bounds=new THREE.Box3().setFromObject(root);
 const size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
 const scale=2/Math.max(size.x,size.y,size.z);
 root.scale.multiplyScalar(scale);
 root.position.sub(center.multiplyScalar(scale));
 const group=new THREE.Group();group.add(root);return group;
}
// Frame non-environment objects, not the 200-unit grass plane. Bound all yaw
// poses by the native asset's maximum horizontal radius around its pivot.
function compositionStage(shot,stage){
 const bounds=new THREE.Box3(),objects=[];
 for(const spec of shot.params.objects){
  const asset=createAsset(spec.asset),root=asset.group??asset;
  const pivot=new THREE.Group();pivot.add(root);stage.add(pivot);objects.push(pivot);
  pivot.position.set(...spec.position);
  if(spec.asset==='pitch')continue;
  const box=new THREE.Box3().setFromObject(root);
  const pos=pivot.position;
  const dx=Math.max(Math.abs(box.min.x-pos.x),Math.abs(box.max.x-pos.x));
  const dz=Math.max(Math.abs(box.min.z-pos.z),Math.abs(box.max.z-pos.z));
  const r=Math.hypot(dx,dz);
  bounds.expandByPoint(new THREE.Vector3(pos.x-r,box.min.y,pos.z-r));
  bounds.expandByPoint(new THREE.Vector3(pos.x+r,box.max.y,pos.z+r));
 }
 const sphere=bounds.getBoundingSphere(new THREE.Sphere());
 return {stage,objects,frame:{center:sphere.center,radius:sphere.radius}};
}
function stageShot(shot){
 const stage=new THREE.Group();
 if(shot.animation==='multiAssetComposition')return compositionStage(shot,stage);
 if(shot.animation==='objectReveal'){
  const object=centeredAsset(shot.asset);stage.add(object);
  return {stage,objects:[object]};
 }
 const balls=[createAsset('ball',{radius:.2}),createAsset('ball',{radius:.2,color:'#a52b32'})];
 stage.add(...balls);
 const floor=new THREE.Mesh(new THREE.BoxGeometry(3,.1,7.1),new THREE.MeshStandardMaterial({color:'#80684b',roughness:.9}));
 floor.position.y=-.06;stage.add(floor);
 for(const x of [-.65,.65]){
  const line=new THREE.Mesh(new THREE.BoxGeometry(.035,.012,6),new THREE.MeshBasicMaterial({color:x<0?'#9cd9ff':'#ffcf57'}));line.position.set(x,.007,0);stage.add(line);
 }
 for(const z of [-3,3]){
  const line=new THREE.Mesh(new THREE.BoxGeometry(2.5,.012,.045),new THREE.MeshBasicMaterial({color:'#e6edf4'}));line.position.set(0,.009,z);stage.add(line);
 }
 return {stage,objects:balls};
}
function frameCamera(camera,shot,t,frame){
 const p=t/shot.duration,angle=shot.camera==='orbit'?(p-.5)*.9:.18;
 camera.up.set(0,1,0);
 if(shot.camera==='overhead'){
  const center=frame?.center??new THREE.Vector3(0,0,0),radius=frame?.radius??(shot.animation==='speedComparison'?4:1.3);
  const d=framingDistance(radius,camera.fov,camera.aspect);
  camera.up.set(0,0,-1);camera.position.set(center.x,center.y+d,center.z);camera.lookAt(center);return;
 }
 if(frame){
  const center=frame.center,d=framingDistance(frame.radius,camera.fov,camera.aspect);
  const elevation=.35;
  camera.position.set(center.x+Math.sin(angle)*Math.cos(elevation)*d,center.y+Math.sin(elevation)*d,center.z+Math.cos(angle)*Math.cos(elevation)*d);camera.lookAt(center);return;
 }
 if(shot.animation==='speedComparison'){
  camera.position.set(Math.sin(angle)*8,9,Math.cos(angle)*10);camera.lookAt(0,.15,0);
 }else{
  camera.position.set(Math.sin(angle)*6,1.3,Math.cos(angle)*6);camera.lookAt(0,0,0);
 }
}
export function createStoryboardDefinition(raw){
 const plan=compileStoryboard(raw);
 return {id:'storyboard',title:'JSON storyboard',create({scene,camera,renderer}){
  scene.background=new THREE.Color('#101722');renderer.toneMappingExposure=1.05;
  scene.add(new THREE.HemisphereLight('#e3edff','#40362f',1.5));
  const key=new THREE.DirectionalLight('#fff1dc',3);key.position.set(4,8,5);scene.add(key);
  const rim=new THREE.DirectionalLight('#84adff',2);rim.position.set(-4,3,-5);scene.add(rim);
  const staged=plan.shots.map(shot=>{const runtime=stageShot(shot);runtime.stage.visible=false;scene.add(runtime.stage);return {shot,...runtime};});
  const timeline=createTimeline({duration:plan.duration,
   reset(){for(const runtime of staged)runtime.stage.visible=false;},
   shots:staged.map(({shot,stage,objects,frame})=>({id:shot.id,start:shot.start,end:shot.end,update(t){
    stage.visible=true;evaluateMotion(shot,objects,t);frameCamera(camera,shot,t,frame);
   }}))
  });
  return {timeline,captions:plan.captions,headingAt:t=>plan.shots.find(s=>t>=s.start&&t<s.end)?.heading??'',updateEnvironment(){}};
 }};
}
