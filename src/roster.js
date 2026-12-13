export const cast = {
  kael:  { name: 'Kael',  scale: 0.94, speed: 5.4, force: 1.00, color: '#ff4736', move: 'Redline',    style: 'rush' },
  bruno: { name: 'Bruno', scale: 1.05, speed: 4.3, force: 1.16, color: '#ff9327', move: 'Aftershock', style: 'quake' },
  ika:   { name: 'Ika',   scale: 0.9,  speed: 5.9, force: 0.95, color: '#ff389a', move: 'Rose Flash', style: 'rush' },
  sora:  { name: 'Sora',  scale: 0.92, speed: 5.7, force: 0.97, color: '#38fff3', move: 'Sky Arc',    style: 'arc' },
  dash:  { name: 'Dash',  scale: 0.91, speed: 6.3, force: 0.92, color: '#baff3a', move: 'Slipstream', style: 'arc' },
  ren:   { name: 'Ren',   scale: 0.96, speed: 4.9, force: 1.06, color: '#639aff', move: 'Blue Comet', style: 'wave' }
};

export const roster = Object.keys(cast);
export const WIDTH = 1280;
export const ROUND = 60 * 60;
export const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
