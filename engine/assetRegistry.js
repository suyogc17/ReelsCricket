import { createCricketBall } from '../assets/cricketBall.js';
import { createWicket } from '../assets/wicket.js';
import { createPitch } from '../assets/pitch.js';
import { createStadium } from '../assets/stadium.js';
import { createBailElectronics } from '../assets/electronics.js';
import { createCricketBat } from '../assets/cricketBat.js';
const factories = new Map(Object.entries({ball:createCricketBall,wicket:createWicket,pitch:createPitch,stadium:createStadium,electronics:createBailElectronics,bat:createCricketBat}));
export function createAsset(id, options) { const factory=factories.get(id); if(!factory) throw new Error('Unknown asset: '+id); return factory(options); }
export const assetIds = [...factories.keys()];
