import { travelFraction } from '../engine/physics.js';
export function positionComparison(balls,{seconds,distance=18,speeds=[120,160],start=3,end=-3,lanes=[-.65,.65],height=.35}) {
 balls.forEach((ball,i)=>{const p=travelFraction(seconds,distance,speeds[i]);ball.position.set(lanes[i],height,start+(end-start)*p);ball.rotation.set(p*8,0,0);});
}
