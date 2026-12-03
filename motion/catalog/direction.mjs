// Coordinates are on the 960 × 540 design plate. Each lens move targets the mechanism in that take.
const shots = {
  umbra: [[625,266,.27],[654,273,.29],[625,265,.17]],
  airmail: [[485,266,.12],[485,266,.10],[485,266,.13]],
  loom: [[618,264,.24],[628,270,.32],[805,275,.27]],
  prism: [[527,301,.18],[455,278,.26],[673,296,.22]],
  tea: [[637,238,.25],[610,266,.31],[630,248,.30]],
  'night-line': [[542,292,.18],[558,259,.21],[480,295,.06]],
  aperture: [[503,265,.31],[505,262,.30],[502,270,.26]],
  beacon: [[218,108,.22],[651,257,.28],[698,303,.32]],
  tempo: [[601,231,.24],[631,289,.20],[600,264,.23]],
  citrus: [[621,286,.25],[614,274,.26],[581,310,.22]],
  tidal: [[531,272,.22],[505,253,.21],[503,264,.23]],
  'after-hours': [[570,266,.23],[542,271,.28],[508,260,.21]],
  'alder-ridge': [[567,232,.25],[158,260,.06],[530,260,.23]],
  'form-matter': [[480,262,.03],[510,260,.035],[500,264,.025]]
};
export const fps = 60;
export const duration = 9;
function ease(t) {
  const u = Math.max(0,Math.min(1,t));
  return u*u*u*(u*(6*u-15)+10);
}
export function closeup(t) {
  return ease((t-.06)/.36) * (1-ease((t-.61)/.36));
}
export function frameCamera(ctx,study,index,t) {
  const [x,y,push] = shots[study][index];
  const level = closeup(t);
  const drift = Math.sin(t*Math.PI*2)*level;
  ctx.translate(x,y);
  ctx.scale(1+push*level,1+push*level);
  ctx.translate(-x+drift*4,-y+drift*2);
}
