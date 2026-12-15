// Catalog of assets with storyboard-compatible adapters; not every legacy asset is ready.
export const supportedAssets=Object.freeze(['ball','bat','wicket']);
export const legacyAssets=Object.freeze(['pitch','stadium','electronics']);
export function resolveAsset(id){
 if(supportedAssets.includes(id))return {ok:true,id};
 return {ok:false,id,reason:legacyAssets.includes(id)?'Asset exists but needs a storyboard adapter':'Missing asset'};
}
