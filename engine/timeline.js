// Third Man Talks Studio — generic, time-driven shot timeline.
export function createTimeline({
  duration,
  shots,
  reset = () => {},
  finish = () => {},
}) {
  if (!Number.isFinite(duration) || duration <= 0 || !shots.length) {
    throw new Error('A positive duration and at least one shot are required.');
  }
  let next = 0;
  for (const shot of shots) {
    if (
      shot.start !== next ||
      !Number.isFinite(shot.end) ||
      shot.end <= shot.start ||
      typeof shot.update !== 'function'
    ) {
      throw new Error(`Invalid or non-contiguous shot: ${shot.id}`);
    }
    next = shot.end;
  }
  if (next !== duration) throw new Error('Shots must cover the full timeline.');
  function evaluate(seconds) {
    if (!Number.isFinite(seconds)) throw new Error('Invalid timeline time.');
    // The last shot is end-exclusive. Scrubbing to the end displays its final state.
    const t = Math.max(0, Math.min(seconds, duration - 0.000001));
    const shot = shots.find((s) => t >= s.start && t < s.end);
    reset(t);
    shot.update(t - shot.start, t);
    finish(t);
    return { time: t, shotId: shot.id };
  }
  return { duration, evaluate };
}

export function createPlaybackClock(duration) {
  if (!Number.isFinite(duration) || duration <= 0)
    throw new Error('Invalid duration.');
  let elapsed = 0;
  let lastTimestamp = null;
  let playing = true;
  return {
    get playing() {
      return playing;
    },
    get elapsed() {
      return elapsed;
    },
    tick(timestamp, loop = true) {
      if (playing && lastTimestamp !== null) {
        elapsed += Math.max(0, timestamp - lastTimestamp) / 1000;
      }
      lastTimestamp = timestamp;
      if (loop && playing) elapsed %= duration;
      return elapsed;
    },
    seek(seconds) {
      elapsed = Math.max(0, Math.min(seconds, duration));
      lastTimestamp = null;
    },
    pause() {
      playing = false;
      lastTimestamp = null;
    },
    play() {
      playing = true;
      lastTimestamp = null;
    },
    restart() {
      elapsed = 0;
      lastTimestamp = null;
      playing = true;
    },
  };
}
