import {supportedAssets,legacyAssets} from '../production/assetResolver.js';
import {supportedAnimations,cameras,resolveScene} from '../production/sceneResolver.js';
import {SCHEMA_VERSION,limits} from '../production/productionSchema.js';
import {compositionParams} from '../production/composition.js';
export function capabilityCatalog(){
 return {productionVersion:SCHEMA_VERSION,limits:{...limits},assets:[...supportedAssets],legacyAssets:[...legacyAssets],animations:supportedAnimations.map(id=>({id,assets:supportedAssets.filter(a=>resolveScene(id,a).ok),params:id==='speedComparison'?{distance:{unit:'m',min:1,max:30,default:18},speeds:{unit:'km/h',count:2,min:1,max:250,default:[120,160]}}:id==='multiAssetComposition'?compositionParams:null})),cameras:[...cameras],limitations:['Hard cuts; object reveals, constant-speed comparison and multi-asset staging with independent Y rotation only','No audio or narration synthesis','No automatic asset or animation generation','Native composition scale is illustrative, not regulation dimensions; no flight, bounce, impact, vector overlays or airflow adapters yet','Remaining legacy assets need storyboard adapters']};
}
