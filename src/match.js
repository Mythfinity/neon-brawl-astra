import { cast, clamp, ROUND, WIDTH } from './roster.js';
import { frames, airFrames, AIR_POSE, AIR_SCALE } from './frames.js';

// Timing is measured in fixed 60 Hz simulation ticks, independent of display refresh.
// Only connected punches can cancel recovery into the next part of a combo.
const moves = {
  jab: { pose: 8, wind: 4, active: 5, recovery: 8, damage: 7, height: 211, push: 3, stun: 15 },
  cross: { pose: 9, wind: 6, active: 5, recovery: 11, damage: 10, height: 188, push: 4, stun: 18 },
  kick: { pose: 10, wind: 10, active: 6, recovery: 15, damage: 15, height: 202, push: 11, stun: 21 },
  sweep: { pose: 11, wind: 10, active: 7, recovery: 16, damage: 12, height: 47, push: 9, stun: 23 },
  air: { pose: AIR_POSE, wind: 4, active: 16, recovery: 7, damage: 13, height: 18, push: 8, stun: 17 },
  blast: { pose: 9, wind: 16, active: 9, recovery: 23, damage: 13, height: 142, push: 9, stun: 18 },
  super: { pose: 9, wind: 20, active: 13, recovery: 19, damage: 30, height: 146, push: 18, stun: 28 },
};

const EDGE = 105;
const GRAVITY = 1.18;
const freshInput = () => ({ axis: 0 });
const fighter = (id, side, prior) => ({
  id,
  side,
  dir: side ? -1 : 1,
  x: side ? 930 : 350,
  y: 0,
  vx: 0,
  vy: 0,
  hp: prior ? Math.min(prior.hp + 16, 100) : 100,
  hpTrail: prior ? Math.min(prior.hp + 16, 100) : 100,
  power: prior?.power || 0,
  anim: side * 19,
  step: 0,
  pose: 0,
  attack: null,
  lock: 0,
  flash: 0,
  guard: false,
  low: false,
  buffer: null,
  dash: 0,
  lastTap: 0,
  lastDirection: 0,
  combo: 0,
  comboTime: 0,
  specialTime: 0,
  cooldown: 0,
  jumpUsed: false,
});

export function reach(f, pose) {
  const aerial = pose === AIR_POSE;
  const box = aerial ? airFrames[f.id] : frames[f.id][pose];
  return (box[2] - box[4]) * cast[f.id].scale * (aerial ? AIR_SCALE : 1);
}

function idle(f) {
  return [1, 0, 3, 2, 3, 0][Math.floor(f.anim / 9) % 6];
}

function bodyHeight(f) {
  return (f.low ? 194 : f.y > 0 ? 216 : 275) * cast[f.id].scale;
}

function cpuInput(game) {
  const [target, self] = game.players;
  const { brain, random, level } = game;
  if (self.lock) return freshInput();
  if (self.attack) {
    const { name, contact, t } = self.attack;
    if (
      contact &&
      (name === 'jab' || name === 'cross') &&
      t === moves[name].wind + 2 &&
      random() < [0.12, 0.5, 0.86][level]
    ) {
      return { axis: 0, press: name === 'jab' ? 'punch' : 'kick' };
    }
    return freshInput();
  }
  // A well-timed guard opens a short counter window during the other fighter's recovery.
  if (brain.counter) {
    brain.counter = false;
    const distance = Math.abs(self.x - target.x);
    if (target.attack && !target.attack.contact && distance < 275 && random() < [0.1, 0.45, 0.88][level]) {
      // Continue guarding a string instead of walking into its next hit.
      brain.input = { axis: 0, block: true };
      brain.hold = 8;
      return brain.input;
    }
    if (distance < 269) {
      brain.hold = 0;
      return { axis: 0, press: distance < 167 ? 'punch' : 'kick' };
    }
  }
  if (brain.hold-- > 0) return brain.input;
  const toward = Math.sign(target.x - self.x);
  const gap = Math.abs(self.x - target.x);
  const danger = game.shots.some(
    (s) => s.owner !== self.side && (self.x - s.x) * s.dir > 0 && Math.abs(self.x - s.x) < 356,
  );
  const pressure = gap < 277 && target.attack && !target.attack.contact;
  const roll = random();
  const intent = { axis: 0 };
  let action;
  brain.hold = [18, 11, 6][level] + Math.floor(random() * 9);
  if (self.y > 0) {
    intent.axis = toward;
    if (gap < 260 && self.vy < 0) action = 'kick';
    brain.hold = 3;
  } else if ((danger || pressure) && roll < [0.19, 0.56, 0.85][level]) {
    if (danger && roll < 0.21) {
      intent.axis = toward;
      action = 'jump';
    } else {
      intent.block = true;
      brain.hold = 15;
    }
  } else if (gap > reach(self, 10) + 45) {
    if (!self.cooldown && roll < (self.power >= 100 ? 0.6 : 0.15)) {
      action = 'special';
    } else if (roll < 0.29 && gap < 490) {
      intent.axis = toward;
      action = 'jump';
    } else if (gap > 420 || roll > [0.55, 0.37, 0.31][level]) {
      intent.axis = toward;
    }
  } else if (target.attack?.name === 'jab' && gap < 232 && level > 0 && roll < [0.0, 0.78, 0.96][level]) {
    // Duck a high punch and punish the opening with a low kick.
    intent.down = true;
    action = 'kick';
  } else if (roll < [0.38, 0.6, 0.78][level]) {
    const choice = random();
    if (self.power >= 100 && !self.cooldown && choice > 0.35) action = 'special';
    else if (gap < 175 && choice < 0.56) action = 'punch';
    else {
      action = 'kick';
      intent.down = choice > 0.79;
    }
  } else if (roll < 0.82) {
    intent.axis = -toward;
  } else if (roll > 0.93) intent.block = true;
  brain.input = intent;
  return { ...intent, press: action };
}

export class Match {
  constructor({ teams, cpu = true, level = 1, random = Math.random, event = () => {} }) {
    this.teams = teams.map((team) => [...team]);
    this.cpu = cpu;
    this.level = level;
    this.random = random;
    this.event = event;
    this.index = [0, 0];
    this.round = 1;
    this.startRound();
  }

  startRound() {
    this.players = this.teams.map((team, side) => {
      const id = team[this.index[side]];
      const last = this.players?.[side];
      return fighter(id, side, last?.id === id ? last : null);
    });
    this.time = ROUND;
    this.shots = [];
    this.freeze = 0;
    this.phase = 'intro';
    this.ticks = 0;
    this.brain = { hold: 12, input: freshInput() };
    this.event('round', { round: this.round });
  }

  tick(inputs) {
    if (this.phase === 'over') return;
    if (this.phase === 'intro') {
      for (const f of this.players) {
        f.pose = idle(f);
        f.anim++;
        const input = inputs[f.side];
        if (input?.press && this.ticks >= 50) f.buffer = { action: input.press, down: input.down, ttl: 9 };
      }
      if (++this.ticks === 50) this.event('fight');
      if (this.ticks >= 68) {
        this.phase = 'fight';
        this.ticks = 0;
      }
      return;
    }
    if (this.phase === 'ko') {
      this.ticks++;
      for (const f of this.players) {
        f.hpTrail = Math.max(f.hp, f.hpTrail - 1.6);
        if (f.hp <= 0) {
          this.integrate(f);
          if (!f.y) f.pose = 14;
        } else {
          this.integrate(f);
          // Step away from a cornered opponent to give the landing room.
          const away = f.retreat - f.x;
          if (Math.abs(away) > 1 && this.ticks <= 32) {
            f.x += clamp(away, -9, 9);
            f.pose = this.ticks % 12 < 6 ? 4 : 5;
          } else f.pose = this.ticks > 32 ? 15 : idle(f);
          f.anim++;
        }
      }
      if (this.ticks === 121) this.advance();
      return;
    }
    const commands = [inputs[0], this.cpu ? null : inputs[1]];
    if (this.cpu && this.freeze === 0) commands[1] = cpuInput(this);
    // Keep short taps during hit stop. They expire only on simulation ticks.
    this.players.forEach((f, i) => {
      const input = commands[i];
      if (input?.press) f.buffer = { action: input.press, down: input.down, ttl: 9 };
    });
    if (this.freeze > 0) {
      this.freeze--;
      return;
    }
    this.ticks++;
    this.time--;
    // Snapshot incoming threats before either fighter moves to avoid first-player bias.
    const threats = this.players.map((f) => !!f.attack);
    this.players.forEach((f, i) =>
      this.step(f, this.players[1 - i], commands[i] || freshInput(), threats[1 - i]),
    );
    this.separate();
    // Collect contacts before applying either hit, so simultaneous hits can trade.
    const contacts = [];
    for (const f of this.players) {
      const a = f.attack;
      if (!a || a.contact || a.name === 'blast' || a.name === 'super') continue;
      const move = moves[a.name];
      if (a.t < move.wind || a.t >= move.wind + move.active) continue;
      const enemy = this.players[1 - f.side];
      const gap = (enemy.x - f.x) * f.dir;
      const height = f.y + move.height * cast[f.id].scale;
      const inReach = gap >= -6 && gap <= reach(f, move.pose) + 52;
      if (inReach && height > enemy.y && height < enemy.y + bodyHeight(enemy) + 9) {
        a.contact = true;
        contacts.push({
          f,
          enemy,
          move,
          name: a.name,
          dir: f.dir,
          height: Math.min(height, enemy.y + bodyHeight(enemy) - 12),
        });
      }
    }
    for (const shot of this.shots) {
      shot.x += shot.dir * shot.speed;
      shot.age++;
      if (shot.style === 'arc') shot.y = 95 + Math.sin(shot.age * 0.09) * 55;
    }
    for (let i = 0; i < this.shots.length; i++) {
      const a = this.shots[i];
      for (const b of this.shots.slice(i + 1)) {
        if (a.owner === b.owner || a.dead || b.dead) continue;
        if (Math.abs(a.x - b.x) < a.r + b.r && Math.abs(a.y - b.y) < a.r + b.r) {
          this.event('clash', { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
          a.dead = !a.super || b.super;
          b.dead = !b.super || a.super;
        }
      }
    }
    this.shots = this.shots.filter((shot) => {
      if (shot.dead || shot.x < -90 || shot.x > WIDTH + 90) return false;
      const f = this.players[shot.owner],
        enemy = this.players[1 - shot.owner];
      if (
        Math.abs(shot.x - enemy.x) <= shot.r + 52 &&
        shot.y + shot.r >= enemy.y &&
        shot.y - shot.r <= enemy.y + bodyHeight(enemy)
      ) {
        const name = shot.super ? 'super' : 'blast';
        contacts.push({ f, enemy, move: moves[name], name, dir: shot.dir, height: shot.y });
        return false;
      }
      return true;
    });
    for (const contact of contacts) this.hit(contact);
    if (!this.time || this.players.some((f) => f.hp <= 0)) this.finishRound();
  }

  step(f, enemy, input, incoming) {
    f.anim++;
    f.step++;
    for (const key of ['flash', 'cooldown', 'comboTime', 'specialTime', 'lastTap']) if (f[key]) f[key]--;
    if (!f.comboTime) f.combo = 0;
    if (!f.flash) f.hpTrail = Math.max(f.hp, f.hpTrail - 0.8);
    if (f.buffer && --f.buffer.ttl < 0) f.buffer = null;
    if (f.lock) {
      f.lock--;
      this.integrate(f);
      return;
    }
    f.guard = false;
    f.low = false;
    if (f.attack) {
      const a = f.attack;
      const m = moves[a.name];
      a.t++;
      const canChain = a.contact && a.t >= m.wind + 3 && a.t < m.wind + m.active + 7 && f.buffer;
      if (canChain && (a.name === 'jab' || a.name === 'cross')) {
        const key = f.buffer.action;
        if (key === 'punch' && a.name === 'jab') this.attack(f, 'cross');
        if (key === 'kick') this.attack(f, 'kick');
        if (key === 'special' && !f.cooldown) this.attack(f, f.power >= 100 ? 'super' : 'blast');
      }
      if (a.t >= m.wind + m.active + m.recovery) f.attack = null;
    }
    if (!f.attack) {
      f.dir = Math.sign(enemy.x - f.x) || f.dir;
      const forward = input.axis * f.dir;
      const edge = input.tap;
      if (edge) {
        if (edge === f.lastDirection && f.lastTap && f.y === 0) {
          f.dash = 8;
          f.vx = 13 * edge;
          this.event('dust', f);
        }
        f.lastDirection = edge;
        f.lastTap = 13;
      }
      const action = f.buffer?.action;
      if (action === 'jump' && !f.y) {
        f.vy = 23.8;
        f.vx = input.axis * 7.6;
        f.buffer = null;
        f.dash = 0;
        this.event('jump', f);
      } else if ((action === 'punch' || action === 'kick') && !f.jumpUsed) {
        const name = f.y
          ? 'air'
          : action === 'punch'
            ? 'jab'
            : input.down || f.buffer.down
              ? 'sweep'
              : 'kick';
        this.attack(f, name);
      } else if (action === 'special' && !f.cooldown && !f.y) {
        this.attack(f, f.power >= 100 ? 'super' : 'blast');
      } else if (!f.y) {
        const threat =
          (incoming && Math.abs(f.x - enemy.x) < 310) ||
          this.shots.some((s) => s.owner !== f.side && Math.abs(s.x - f.x) < 200);
        f.guard = input.block || (forward < 0 && threat && !f.dash);
        f.low = Boolean(input.down);
        if (f.guard || f.low) {
          f.vx = 0;
          f.dash = 0;
          f.pose = f.low ? 6 : 12;
        } else if (f.dash) {
          f.dash--;
          f.pose = 4;
        } else {
          f.vx = input.axis * cast[f.id].speed * (forward < 0 ? 0.78 : 1);
          f.pose = input.axis ? [4, 0, 5, 0][Math.floor(f.step / 6) % 4] : idle(f);
        }
      }
    }
    if (f.attack) {
      const { name, t } = f.attack;
      const m = moves[name];
      const ranged = name === 'blast' || name === 'super';
      f.low = name === 'sweep';
      if (t < m.wind) {
        f.pose = name === 'air' ? 7 : f.low ? 6 : ranged ? 12 : 2;
      } else if (t < m.wind + m.active) {
        f.pose = m.pose;
        if (t === m.wind) {
          if (ranged) this.fire(f, name === 'super');
          else this.event('swing', f);
          if (name === 'cross') f.vx = 5 * f.dir;
        }
      } else f.pose = f.y ? 7 : f.low ? 6 : 3;
    } else if (f.y || f.vy) f.pose = 7;
    this.integrate(f);
  }

  integrate(f) {
    f.x = clamp(f.x + f.vx, EDGE, WIDTH - EDGE);
    if (f.y || f.vy) {
      f.y += f.vy;
      f.vy -= GRAVITY;
      if (f.y <= 0) {
        f.y = f.vy = f.vx = 0;
        if (f.attack?.name === 'air') f.attack = null;
        f.jumpUsed = false;
        this.event('dust', f);
      }
    } else if (f.attack || f.lock || this.phase === 'ko') f.vx *= 0.79;
  }

  separate() {
    const [a, b] = this.players;
    const min = 137 - clamp(Math.abs(a.y - b.y) - 100, 0, 137);
    const gap = Math.abs(a.x - b.x);
    if (gap >= min) return;
    const [left, right] = a.x <= b.x ? [a, b] : [b, a];
    left.x = clamp(left.x - (min - gap) * 0.5, EDGE, WIDTH - EDGE - min);
    right.x = left.x + min;
  }

  attack(f, name) {
    f.attack = { name, t: 0, contact: false };
    f.dash = 0;
    f.buffer = null;
    if (!f.y) f.vx = name === 'jab' ? 2.8 * f.dir : 0;
    else f.jumpUsed = true;
    if (name === 'super') {
      f.power = 0;
      f.specialTime = 66;
      this.event('power', f);
    }
  }

  fire(f, powered) {
    const style = cast[f.id].style;
    const speed = { quake: 11, wave: 16, rush: 18, arc: 14 }[style];
    const y = style === 'quake' ? 48 : 145;
    // At point blank, spawn before the opponent's center so shots never skip a target.
    const distance = Math.min(140, Math.abs(f.x - this.players[1 - f.side].x) - 30);
    this.shots.push({
      owner: f.side,
      x: f.x + f.dir * distance,
      y,
      dir: f.dir,
      speed: speed + (powered ? 4 : 0),
      r: powered ? 64 : 34,
      super: powered,
      age: 0,
      style,
      id: f.id,
      color: cast[f.id].color,
    });
    f.cooldown = 84;
    this.event('fire', f);
  }

  hit({ f, enemy, name, move, dir, height }) {
    const block = enemy.guard && enemy.dir === -dir;
    const superHit = name === 'super';
    const projectile = superHit || name === 'blast';
    const damage = Math.round(move.damage * cast[f.id].force);
    enemy.hp = Math.max(0, enemy.hp - (block ? (projectile ? Math.floor(damage * 0.16) : 0) : damage));
    enemy.lock = block ? 7 : move.stun;
    if (enemy.side && this.cpu) {
      this.brain.hold = 0;
      this.brain.counter = block && !projectile && this.random() < [0.1, 0.5, 0.9][this.level];
    }
    enemy.flash = block ? 3 : 8;
    enemy.attack = null;
    enemy.dash = 0;
    enemy.pose = block ? 12 : 13;
    enemy.vx = dir * move.push * (block ? 0.6 : 1);
    if (!block) {
      if (enemy.y > 0 || superHit) enemy.vy = superHit ? 11 : 4;
      if (enemy.y > 0) enemy.vx *= 0.55;
      f.combo = f.comboTime ? f.combo + 1 : 1;
      f.comboTime = 38;
      enemy.comboTime = 0;
    }
    if (!superHit) f.power = Math.min(100, f.power + (block ? 6 : projectile ? 14 : 22));
    enemy.power = Math.min(100, enemy.power + (block ? 5 : 14));
    this.freeze = block ? 3 : superHit ? 12 : 6;
    const limb = f.x + reach(f, move.pose) * dir;
    const x = projectile || block ? enemy.x - 48 * dir : clamp(limb, enemy.x - 33, enemy.x + 33);
    this.event(block ? 'block' : 'hit', { x, y: height, dir, superHit, color: cast[f.id].color });
  }

  finishRound() {
    this.phase = 'ko';
    this.ticks = 0;
    this.shots = [];
    this.timeOut = this.time === 0 && this.players.every((f) => f.hp > 0);
    const best = Math.max(...this.players.map((f) => f.hp));
    const tied = this.players[0].hp === this.players[1].hp;
    for (const f of this.players) {
      f.flash = 0;
      f.attack = null;
      f.specialTime = 0;
      f.comboTime = 0;
      f.vx = 0;
      const rival = this.players[1 - f.side];
      f.dir = Math.sign(rival.x - f.x) || f.dir;
      if (tied || f.hp < best) {
        f.hp = 0;
        f.pose = 13;
        f.vy = 11;
        // The prone sprite extends much farther from its pivot than a standing pose.
        const landing = clamp(f.x - f.dir * 115, 183, WIDTH - 183);
        const speed = f.vy + GRAVITY / 2;
        const flight = Math.ceil((speed + Math.sqrt(speed ** 2 + 2 * GRAVITY * f.y)) / GRAVITY);
        f.vx = (landing - f.x) / flight;
      } else {
        const farEdge = f.dir > 0 ? WIDTH - 458 : 458;
        f.retreat = f.dir > 0 ? Math.min(f.x, farEdge) : Math.max(f.x, farEdge);
      }
    }
    this.event('ko');
  }

  advance() {
    for (const f of this.players) if (!f.hp) this.index[f.side]++;
    const [outA, outB] = this.index.map((n, i) => n >= this.teams[i].length);
    if (outA || outB) {
      this.winner = outA && outB ? -1 : outB ? 0 : 1;
      this.phase = 'over';
      this.event('over', this.winner);
    } else {
      this.round++;
      this.startRound();
    }
  }
}
