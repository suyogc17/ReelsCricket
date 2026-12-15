import * as THREE from 'three';
// Stylized willow blade with rounded edges, a raised spine and wrapped grip.
// Scene units are illustrative; origin at the toe.
export function createCricketBat({scale=1}={}) {
 const group=new THREE.Group();
 const shape=new THREE.Shape();
 shape.moveTo(-.16,.02); shape.quadraticCurveTo(-.20,.02,-.20,.09); shape.lineTo(-.20,.77);
 shape.quadraticCurveTo(-.20,.88,-.065,.96); shape.lineTo(.065,.96); shape.quadraticCurveTo(.20,.88,.20,.77); shape.lineTo(.20,.09); shape.quadraticCurveTo(.20,.02,.16,.02); shape.closePath();
 const canvas=document.createElement('canvas'); canvas.width=128; canvas.height=512; const c=canvas.getContext('2d'); c.fillStyle='#d8b783'; c.fillRect(0,0,128,512);
 let seed=41; const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<85;i++){const x=rand()*128;c.strokeStyle='rgba(104,63,27,'+(.04+rand()*.12)+')';c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+2,170,x-2,340,x+1,512);c.stroke();}
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 const wood=new THREE.MeshStandardMaterial({color:'#e6c794',map:tex,roughness:.7});
 const geo=new THREE.ExtrudeGeometry(shape,{depth:.055,bevelEnabled:true,bevelSize:.018,bevelThickness:.018,bevelSegments:3,steps:1});geo.translate(0,0,-.0275);
 const blade=new THREE.Mesh(geo,wood);group.add(blade);
 const spine=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),wood);spine.scale.set(.115,.39,.055);spine.position.set(0,.43,-.035);group.add(spine);
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.049,.052,.40,24),new THREE.MeshStandardMaterial({color:'#232b32',roughness:.9}));grip.position.y=1.13;group.add(grip);
 const ribMat=new THREE.MeshStandardMaterial({color:'#454c53',roughness:.85});
 for(let i=0;i<15;i++){const rib=new THREE.Mesh(new THREE.TorusGeometry(.05,.003,6,24),ribMat);rib.rotation.x=Math.PI/2;rib.position.y=.95+i*.025;group.add(rib);}
 group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.scale.setScalar(scale);return group;
}
