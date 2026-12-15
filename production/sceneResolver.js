import {scenes} from '../engine/sceneRegistry.js';
import {travelTime} from '../engine/physics.js';
import {supportedAssets} from './assetResolver.js';
import {evaluateComposition} from './composition.js';
export const supportedAnimations=Object.freeze(['objectReveal','speedComparison','multiAssetComposition']);
export const cameras=Object.freeze(['fixed','orbit','overhead']);
export function resolveScene(animation,asset){
 if(!supportedAnimations.includes(animation))return {ok:false,reason:'Missing animation adapter'};
 if(!supportedAssets.includes(asset)||(animation==='speedComparison'&&asset!=='ball')||(animation==='objectReveal'&&asset==='pitch'))return {ok:false,reason:'Unsupported asset/animation combination'};
 return {ok:true,animation,asset};
}
// Runtime adapters accept dependency-injected object groups and camera positioning.
export function evaluateMotion(shot,objects,t){
 if(shot.animation==='multiAssetComposition')return evaluateComposition(shot,objects,t);
 if(shot.animation==='objectReveal')return scenes.objectReveal(objects[0],t,shot.duration);
 const {distance,speeds}=shot.params;
 const slowest=Math.max(...speeds.map(s=>travelTime(distance,s)));
 return scenes.positionComparison(objects,{distance,speeds,seconds:t/shot.duration*slowest*1.25});
}
