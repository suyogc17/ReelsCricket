// Versioned, JSON-only public contract. Durations are integer seconds.
export const SCHEMA_VERSION=1;
export const STORAGE_KEY='third-man-talks.storyboard.v1';
export const limits=Object.freeze({scenes:12,duration:60,sceneDuration:20,title:80,heading:48,caption:120,bytes:30000});
export const example={version:1,title:'Studio capability test',duration:6,scenes:[
 {asset:'ball',animation:'objectReveal',duration:3,camera:'orbit',heading:'CRICKET BALL',caption:'Inspect the seam.'},
 {asset:'bat',animation:'objectReveal',duration:3,camera:'fixed',heading:'CRICKET BAT',caption:'Same engine, different asset.'}
]};
