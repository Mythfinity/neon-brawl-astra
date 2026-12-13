import { cast, roster, WIDTH, clamp } from './roster.js';
import { frames, airFrames, AIR_POSE, AIR_SCALE } from './frames.js';

export const art = {};
export async function loadArt() {
  await Promise.all(
    ['stage', 'aerial', ...roster].map(async (id) => {
      const img = new Image();
      img.src = window.bundledArt?.[id] || 'assets/' + id + '.webp';
      await img.decode();
      art[id] = img;
    }),
  );
}

const tau = Math.PI * 2;
const rand = (low, high) => low + Math.random() * (high - low);
function ellipse(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fill();
}
function polygon(c, points, color) {
  c.beginPath();
  for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function glow(c, x, y, r, color) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, r);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  c.fillStyle = gradient;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function sprite(c, id, pose, x, y, dir, scale, reflect = false) {
  const aerial = pose === AIR_POSE;
  if (aerial) scale *= AIR_SCALE;
  const [x0, y0, x1, y1, pivot] = aerial ? airFrames[id] : frames[id][pose];
  const padding = aerial ? 0 : 3;
  const w = x1 - x0 + 2 * padding,
    h = y1 - y0 + 2 * padding;
  c.save();
  c.imageSmoothingEnabled = scale < 1.15;
  c.translate(Math.round(x), Math.round(y));
  c.scale(dir * scale, (reflect ? -1 : 1) * scale);
  c.drawImage(
    art[aerial ? 'aerial' : id],
    x0 - padding,
    y0 - padding,
    w,
    h,
    x0 - padding - pivot,
    padding - h,
    w,
    h,
  );
  c.restore();
}

function character(c, floor, f, scale, menu = false) {
  const x = f.x,
    y = floor - f.y;
  const w = (f.pose === 14 ? 172 : 119) * scale;
  c.save();
  c.globalAlpha = 1 - clamp(f.y / 380, 0, 0.7);
  ellipse(c, x, floor, w, 14 * scale, '#04022180');
  ellipse(c, x, floor, w * 0.85, 8 * scale, '#06021bba');
  c.save();
  c.globalAlpha = 0.23;
  sprite(c, f.id, f.pose, x, floor + f.y + 3, f.dir, scale, true);
  c.restore();
  c.restore();
  if (f.dash || f.specialTime > 38) {
    c.save();
    c.globalAlpha = 0.3;
    sprite(c, f.id, f.pose, x - f.dir * 34, y, f.dir, scale);
    c.restore();
  }
  if (f.specialTime > 30) {
    glow(c, x, y - 135, 215, cast[f.id].color + 'bd');
    for (let i = 0; i < 10; i++) {
      const t = (f.specialTime * 7 + i * 47) % 270;
      const dx = 105 * Math.sin(i * 12.7);
      polygon(c, [x + dx, y - t, x + dx + 5, y - t, x + dx - 5, y - t - 68], cast[f.id].color);
    }
  }
  sprite(c, f.id, f.pose, x, y, f.dir, scale);
  if (f.flash > 4 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.58;
    sprite(c, f.id, f.pose, x, y, f.dir, scale);
    c.restore();
  }
  if (!menu && f.attack?.t > 4 && (f.pose === 10 || f.pose === 11) && !f.attack.contact) {
    c.save();
    c.translate(x, y);
    c.scale(f.dir * scale, scale);
    const low = f.pose === 11;
    const r = frames[f.id][f.pose][2] - frames[f.id][f.pose][4];
    c.translate(0, low ? -44 : -122);
    c.rotate(low ? 0.01 : -0.42);
    c.globalAlpha = 0.38;
    c.beginPath();
    c.arc(0, 0, r, 0, 0.86);
    c.quadraticCurveTo(r - 6, 64, r - 14, 0);
    c.fillStyle = '#fff6cf';
    c.fill();
    c.restore();
  }
}

function projectile(c, s, floor) {
  c.save();
  c.translate(s.x, floor - s.y);
  c.scale((s.dir * s.r) / 36, s.r / 36);
  c.globalCompositeOperation = 'lighter';
  glow(c, 0, 0, 94, s.color + 'aa');
  for (let i = 0; i < 13; i++) {
    const v = Math.sin(i * 4.2 + s.age * 0.3);
    const dy = v * 28;
    const length = 60 + ((i * 27 + s.age * 4) % 100);
    polygon(c, [18, dy / 2, -length, dy * 1.6, -40, dy - 9], s.color + '9c');
  }
  if (s.id === 'bruno') {
    // A ground wave with a jagged front.
    for (let j = 0; j < 6; j++) {
      const x = 34 - j * 17;
      polygon(
        c,
        [x, 31, x + 18, -58 + Math.sin(j * 3 + s.age * 0.6) * 21, x - 35, 31],
        j % 2 ? s.color : '#ffdf4a',
      );
    }
    ellipse(c, 0, 28, 66, 8, '#fffbd7');
  } else if (s.id === 'sora' || s.id === 'ika') {
    // Sky Arc spirals around its core. Rose Flash sheds pink petals.
    const petals = s.id === 'ika';
    c.rotate(s.age * (petals ? 0.23 : -0.2));
    const count = petals ? 6 : 3;
    for (let j = 0; j < count; j++) {
      c.rotate(tau / count);
      c.fillStyle = s.color;
      c.beginPath();
      c.moveTo(6, 5);
      if (petals) {
        c.bezierCurveTo(22, -36, 38, -27, 46, -7);
        c.quadraticCurveTo(28, 19, 6, 5);
      } else {
        c.quadraticCurveTo(73, -34, 3, -58);
        c.quadraticCurveTo(43, -39, -9, -8);
      }
      c.fill();
    }
    ellipse(c, 0, 0, 21, 21, '#fffef9');
  } else if (s.id === 'dash') {
    for (let j = 0; j < 3; j++) {
      c.strokeStyle = j === 1 ? '#ffffff' : s.color;
      c.lineWidth = 6;
      c.beginPath();
      c.ellipse(10 - j * 27, 0, 17, 35 + 8 * Math.sin(s.age * 0.4 + j), -0.23, 0, tau);
      c.stroke();
    }
    polygon(c, [-90, 0, 12, -22, 54, 0, 12, 22], '#f6ffe6');
  } else {
    c.rotate(s.age * 0.2);
    const count = s.id === 'ren' ? 4 : 9;
    for (let i = 0; i < count; i++) {
      c.rotate(tau / count);
      polygon(c, s.id === 'ren' ? [0, -19, 56, 0, 0, 19] : [0, 0, 12, -32, 46, -24, 34, -8, 29, 5], s.color);
    }
    ellipse(c, 0, 0, 26, 26, '#fffada');
  }
  c.restore();
}

export class Scene {
  constructor(canvas, reduced) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.reduced = reduced;
    this.particles = [];
    this.shake = 0;
    this.clock = 0;
    this.embers = Array.from({ length: 75 }, () => ({
      x: Math.random(),
      y: Math.random(),
      speed: rand(0.00028, 0.0013),
      size: rand(1, 3),
      seed: rand(0, 6),
    }));
    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
  }

  resize() {
    this.invalidated = true;
    this.w = this.canvas.clientWidth;
    this.h = this.canvas.clientHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, 2, 2560 / this.w);
    this.canvas.width = Math.round(this.w * this.pixelRatio);
    this.canvas.height = Math.round(this.h * this.pixelRatio);
  }

  effect(type, data) {
    if (type === 'round') {
      this.particles.length = 0;
      this.shake = 0;
    }
    if (this.reduced) return;
    if (type === 'ko') this.shake = 13;
    if (!data) return;
    if (type === 'jump' || type === 'dust') {
      for (let i = 0; i < 9; i++) {
        this.particles.push({
          kind: 'dust',
          x: data.x + rand(-65, 65),
          y: 0,
          dx: rand(-4, 4),
          dy: rand(0, 3),
          life: 13,
          ttl: 13,
        });
      }
    }
    if (['clash', 'hit', 'block'].includes(type)) {
      const guard = type === 'block';
      const size = data.superHit ? 1.65 : guard ? 0.7 : 1;
      this.shake = size * 7;
      this.particles.push({ kind: 'impact', guard, size, x: data.x, y: data.y, life: 11, ttl: 11 });
      for (let i = 0; i < 20 * size; i++) {
        const a = rand(0, tau),
          speed = rand(4, 17) * size;
        const life = rand(10, 26);
        this.particles.push({
          kind: 'spark',
          x: data.x,
          y: data.y,
          dx: Math.cos(a) * speed,
          dy: Math.sin(a) * speed,
          color: guard ? '#74faff' : ['#ffe334', '#ff4b27', '#fffceb'][i % 3],
          life,
          ttl: life,
        });
      }
    }
  }

  drawEffect(c, p, floor) {
    c.save();
    c.translate(p.x, floor - p.y);
    const t = p.life / p.ttl;
    c.globalAlpha = Math.min(t * 1.8, 1);
    if (p.kind === 'impact') {
      const r = p.size * (1.15 - t * 0.5);
      c.scale(r, r);
      glow(c, 0, 0, 125, p.guard ? '#39dbffac' : '#ff6114da');
      if (p.guard) {
        c.strokeStyle = '#eaffff';
        c.lineWidth = 6 * t;
        c.beginPath();
        c.arc(0, 0, 56, 0, tau);
        c.stroke();
      } else {
        for (let j = 0; j < 2; j++) {
          const points = [];
          for (let i = 0; i < 24; i++) {
            const a = (i / 24) * tau,
              d = i % 2 ? 22 : i % 6 ? 65 : 123;
            points.push(d * Math.cos(a + 0.32), d * Math.sin(a + 0.32));
          }
          polygon(c, points, j ? '#fffce0' : '#ffb300');
          c.scale(0.72, 0.72);
        }
      }
    } else if (p.kind === 'spark') {
      c.rotate(Math.atan2(-p.dy, p.dx));
      polygon(c, [-33 * t, 1, 7, 0, 0, 4], p.color);
    } else {
      ellipse(c, 0, 0, 17 * (1 - t), 9 * (1 - t), '#d0d5f483');
    }
    c.restore();
  }

  background(c, w, h, menu, portrait) {
    const t = this.clock;
    const img = art.stage;

    const sw = Math.max(w, Math.min(w * (portrait ? 1.95 : menu ? 1.13 : 1.42), (h * 16) / 9));
    const sh = Math.max(h, Math.min(h * 1.23, (w * 9) / 16));
    const sx = (w - sw) / 2,
      sy = (h - sh) * 0.69 - (portrait ? h * 0.245 : 0);
    c.fillStyle = '#08091f';
    c.fillRect(0, 0, w, h);
    c.drawImage(img, sx, sy, sw, sh);
    if (portrait)
      c.drawImage(img, 0, img.height * 0.88, img.width, img.height * 0.12, sx, sy + sh - 2, sw, h * 0.3 + 3);
    if (!this.reduced) {
      // Tiny moving reflected highlights on the bay and street.
      for (let i = 0; i < 76; i++) {
        const u = (i * 0.61803) % 1;
        const v = i < 38 ? 0.547 + (0.046 * ((i * 17) % 37)) / 37 : 0.704 + (0.26 * ((i * 13) % 37)) / 37;
        const x = sx + sw * (0.23 + u * 0.54),
          y = sy + sh * v;
        const wave = Math.sin(i * 13.4 + t * 0.048);
        if (wave < 0.25) continue;
        c.fillStyle = i % 2 ? '#9aefff80' : '#ffc7e484';
        c.fillRect(x + wave * 6, y, sw * 0.013 * wave, Math.max(1, sh / 650));
      }
    }
    const shade = c.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, menu ? '#01071c3d' : '#02051ecc');
    shade.addColorStop(0.33, menu ? '#08052614' : '#06041b38');
    shade.addColorStop(0.65, menu ? '#04021926' : '#07051838');
    shade.addColorStop(0.82, portrait ? '#050622cd' : '#05061919');
    shade.addColorStop(1, portrait ? '#08091f' : '#030522ed');
    c.fillStyle = shade;
    c.fillRect(0, 0, w, h);

    if (!this.reduced) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (const e of this.embers) {
        const u = e.x + Math.sin(t * 0.012 + e.seed) * 0.015;
        const v = 1 - ((e.y + t * e.speed) % 1);
        const s = e.size * Math.min(1.7, h / 650);
        c.globalAlpha = Math.max(0, Math.sin(e.seed + t * 0.029) * 0.92);
        c.fillStyle = u < 0.5 ? '#ff8b38' : '#26dfff';
        c.fillRect(u * w, v * h, s, s * 1.3);
      }
      c.restore();
    }
  }

  draw(game, teams, dt) {
    const c = this.ctx,
      { w, h, pixelRatio } = this;
    if (!w || !h) return;
    this.clock += dt;
    const portrait = !game && w / h < 0.91;
    this.invalidated = false;
    let view = WIDTH,
      center = WIDTH / 2;
    if (game && w / h < 1.4) {
      // Tighten the view on narrow screens but always keep both fighters in frame.
      const [a, b] = game.players;
      view = clamp(Math.abs(b.x - a.x) + 408, 890, WIDTH);
      center = clamp((a.x + b.x) / 2, view / 2, WIDTH - view / 2);
    }
    const scale = Math.min(w / view, h / 655);
    c.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    c.save();
    if (game && this.shake > 0.3 && !this.reduced) {
      const amp = this.shake * scale;
      c.translate(rand(-amp, amp), rand(-amp, amp));
      this.shake *= 0.78 ** dt;
    }
    this.background(c, w, h, !game, portrait);
    if (!game) {
      const height = portrait ? Math.min(h * 0.228, w * 0.47) : Math.min(h * 0.49, w * 0.298);
      const floor = portrait ? h * 0.585 : h * 0.828;
      const spread = portrait ? 0.246 : clamp((0.285 * h * 1.78) / w, 0.235, 0.29);
      for (let i = 0; i < 2; i++) {
        const id = teams[i][0];
        const pose = this.reduced
          ? 0
          : [1, 0, 3, 2, 3, 0][Math.floor((this.clock + i * 31) / (i ? 11 : 10)) % 6];
        character(
          c,
          floor,
          { id, x: w * (0.5 + (i ? spread : -spread)), dir: i ? -1 : 1, pose, y: 0 },
          (height / 278) * cast[id].scale,
          true,
        );
      }
    } else {
      c.translate(w * 0.5 - center * scale, h * 0.813);
      c.scale(scale, scale);
      for (const f of [...game.players].sort((a, b) => Number(!!a.attack) - Number(!!b.attack))) {
        character(c, 0, f, cast[f.id].scale);
      }
      for (const shot of game.shots) projectile(c, shot, 0);
      for (const p of this.particles) {
        this.drawEffect(c, p, 0);
        p.life -= dt;
        if (p.kind !== 'impact') {
          p.x += p.dx * dt;
          p.y += p.dy * dt;
          p.dy -= 0.48 * dt;
        }
      }
      this.particles = this.particles.filter((p) => p.life > 0);
    }
    c.restore();
  }
}
