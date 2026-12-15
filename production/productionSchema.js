// Versioned, JSON-only public contract. Durations are integer seconds.
export const SCHEMA_VERSION=1;
export const STORAGE_KEY='third-man-talks.storyboard.v1';
export const limits=Object.freeze({scenes:12,duration:60,sceneDuration:20,title:80,heading:48,caption:120,bytes:30000});
export const example={version:1,title:'Studio capability test',duration:6,scenes:[
 {asset:'ball',animation:'objectReveal',duration:3,camera:'orbit',heading:'CRICKET BALL',caption:'Inspect the seam.'},
 {asset:'bat',animation:'objectReveal',duration:3,camera:'fixed',heading:'CRICKET BAT',caption:'Same engine, different asset.'}
]};

export const compositionExample={version:1,title:'Composition capability test',duration:12,scenes:[
 {asset:'ball',animation:'multiAssetComposition',duration:4,camera:'orbit',heading:'MULTI-OBJECT STAGING',caption:'Independent object transforms',params:{objects:[{asset:'ball',position:[-.4,.22,.5],turns:1},{asset:'ball',position:[.4,.22,.5],turns:-1},{asset:'wicket',position:[0,0,-1.5]},{asset:'pitch'}]}},
 {asset:'pitch',animation:'multiAssetComposition',duration:4,camera:'overhead',heading:'OVERHEAD VIEW',caption:'Textured pitch and equipment',params:{objects:[{asset:'pitch'},{asset:'ball',position:[0,.22,2],turns:.5},{asset:'wicket',position:[0,0,-2]}]}},
 {asset:'ball',animation:'objectReveal',duration:4,camera:'fixed',heading:'CLOSE-UP',caption:'Return to the existing reveal'}
]};
