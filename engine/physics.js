export function kmhToMps(kmh){if(!Number.isFinite(kmh)||kmh<=0)throw new RangeError('Positive speed required');return kmh/3.6;}
export function travelTime(distance,kmh){if(!Number.isFinite(distance)||distance<0)throw new RangeError('Nonnegative distance required');return distance/kmhToMps(kmh);}
export function travelFraction(seconds,distance,kmh){if(!Number.isFinite(seconds)||distance<=0)throw new RangeError('Invalid travel inputs');return Math.max(0,Math.min(1,seconds/travelTime(distance,kmh)));}
