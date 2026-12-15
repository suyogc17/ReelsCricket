import { ledBails } from '../reels/ledBails.js';
import { bowlingSpeed } from '../reels/bowlingSpeed.js';
export const reels=[ledBails,bowlingSpeed];
export function getReel(id){return reels.find(reel=>reel.id===id)??reels[0];}
