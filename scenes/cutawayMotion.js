// Pure, reusable time-based cutaway motion. No Three.js dependency.
export const smooth01 = (x) => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};
export function explodedAmount(t) {
  return smooth01((t - 0.25) / 1.65) * (1 - smooth01((t - 4.1) / 1.65));
}
// Illustrative sequential dislodging: left end lifts around the right end,
// then the entire bail rises. Time is cinematic, not real sensor latency.
export function contactPose(t, halfSpan = 0.98) {
  const angle =
    -0.18 * smooth01((t - 0.55) / 1.15) + 0.06 * smooth01((t - 3) / 0.85);
  const lift = 0.34 * smooth01((t - 3) / 0.85);
  return {
    angle,
    x: halfSpan * (1 - Math.cos(angle)),
    y: -halfSpan * Math.sin(angle) + lift,
    leftClear: t > 0.55,
    rightClear: t > 3,
    flash: t > 3,
  };
}
