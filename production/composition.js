// Composition uses native scene units, not real-world measurements.
// Objects use their existing asset origins. Pitch is a stationary environment.
export const compositionLimits=Object.freeze({minObjects:2,maxObjects:4,positionMin:[-5,0,-8],positionMax:[5,5,8],yawMin:-180,yawMax:180,turnsMin:-2,turnsMax:2});
export const compositionParams={objects:{minItems:2,maxItems:4,fields:{asset:'Supported asset ID; first object must match scene.asset; at most one pitch',position:'Optional [x,y,z] in scene units; defaults [0,0,0]; x -5..5, y 0..5, z -8..8',yaw:'Optional initial Y rotation in degrees, -180..180, default 0',turns:'Optional Y-axis revolutions over shot, -2..2, default 0'},constraints:['Pitch must stay at origin with zero yaw and turns','Use native asset origins: ball center; wicket/bat base approximately ground level','Use objectReveal for normalized close-ups; composition preserves authored relative native scale'],example:[{asset:'ball',position:[0,.22,0],turns:1},{asset:'wicket',position:[0,0,-2.2]},{asset:'pitch'}]}};
export function compositionPose(object,t,duration){
 const p=Math.max(0,Math.min(1,t/duration));
 return {position:[...object.position],yaw:(object.yaw/180+2*object.turns*p)*Math.PI};
}
export function evaluateComposition(shot,objects,t){
 shot.params.objects.forEach((spec,i)=>{
  const pose=compositionPose(spec,t,shot.duration);
  objects[i].position.set(...pose.position);
  objects[i].rotation.set(0,pose.yaw,0);
 });
}
// Conservative sphere framing in both portrait axes; 15% breathing room.
export function framingDistance(radius,fov=38,aspect=9/16){
 const half=fov*Math.PI/360;
 const narrow=Math.min(half,Math.atan(Math.tan(half)*aspect));
 return Math.max(.8,1.18*Math.max(radius,.15)/Math.sin(narrow));
}
