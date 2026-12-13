(() => {
  // src/roster.js
  var cast = {
    kael: { name: "Kael", scale: 0.94, speed: 5.4, force: 1, color: "#ff4736", move: "Redline", style: "rush" },
    bruno: { name: "Bruno", scale: 1.05, speed: 4.3, force: 1.16, color: "#ff9327", move: "Aftershock", style: "quake" },
    ika: { name: "Ika", scale: 0.9, speed: 5.9, force: 0.95, color: "#ff389a", move: "Rose Flash", style: "rush" },
    sora: { name: "Sora", scale: 0.92, speed: 5.7, force: 0.97, color: "#38fff3", move: "Sky Arc", style: "arc" },
    dash: { name: "Dash", scale: 0.91, speed: 6.3, force: 0.92, color: "#baff3a", move: "Slipstream", style: "arc" },
    ren: { name: "Ren", scale: 0.96, speed: 4.9, force: 1.06, color: "#639aff", move: "Blue Comet", style: "wave" }
  };
  var roster = Object.keys(cast);
  var WIDTH = 1280;
  var ROUND = 60 * 60;
  var clamp = (n, min, max) => Math.max(min, Math.min(n, max));

  // src/frames.js
  var frames = {
    kael: [
      [40, 12, 250, 298, 145],
      [363, 5, 563, 299, 463],
      [673, 22, 883, 299, 778],
      [989, 15, 1196, 299, 1093],
      [38, 327, 273, 612, 153],
      [404, 320, 535, 612, 462],
      [684, 399, 863, 615, 773],
      [1023, 325, 1169, 547, 1095],
      [9, 640, 277, 918, 122],
      [304, 656, 609, 918, 423],
      [642, 632, 923, 918, 704],
      [949, 703, 1247, 916, 1030],
      [36, 966, 255, 1241, 145],
      [325, 975, 577, 1237, 468],
      [608, 1163, 935, 1239, 776],
      [987, 933, 1194, 1245, 1090]
    ],
    bruno: [
      [49, 17, 260, 301, 155],
      [363, 11, 572, 301, 468],
      [676, 33, 885, 301, 781],
      [991, 20, 1200, 301, 1096],
      [40, 335, 306, 615, 161],
      [403, 327, 560, 615, 476],
      [673, 390, 882, 615, 780],
      [1001, 320, 1198, 552, 1090],
      [33, 645, 293, 917, 141],
      [319, 658, 616, 917, 442],
      [635, 635, 921, 916, 702],
      [963, 679, 1242, 912, 1004],
      [50, 962, 257, 1243, 153],
      [350, 964, 561, 1241, 464],
      [617, 1152, 939, 1243, 777],
      [992, 939, 1212, 1245, 1094]
    ],
    ika: [
      [29, 14, 258, 298, 155],
      [337, 12, 573, 298, 471],
      [658, 23, 885, 298, 784],
      [966, 21, 1200, 298, 1098],
      [18, 338, 297, 612, 166],
      [340, 326, 548, 610, 478],
      [653, 401, 868, 612, 784],
      [967, 324, 1181, 546, 1091],
      [10, 644, 270, 911, 137],
      [315, 657, 614, 911, 435],
      [633, 629, 933, 911, 729],
      [947, 685, 1242, 890, 1026],
      [21, 971, 260, 1242, 155],
      [319, 969, 550, 1235, 457],
      [593, 1162, 934, 1231, 772],
      [953, 927, 1201, 1244, 1104]
    ],
    sora: [
      [57, 7, 258, 296, 156],
      [371, 16, 571, 296, 470],
      [685, 32, 885, 296, 784],
      [1e3, 13, 1199, 296, 1099],
      [49, 334, 284, 607, 161],
      [391, 323, 536, 609, 466],
      [692, 393, 869, 609, 773],
      [994, 318, 1183, 537, 1093],
      [43, 639, 286, 917, 147],
      [318, 661, 610, 910, 429],
      [649, 628, 927, 914, 727],
      [959, 692, 1231, 905, 1023],
      [52, 950, 257, 1237, 155],
      [328, 951, 554, 1233, 461],
      [594, 1155, 930, 1235, 761],
      [998, 943, 1211, 1242, 1103]
    ],
    dash: [
      [40, 10, 268, 298, 155],
      [357, 18, 581, 298, 469],
      [673, 6, 896, 298, 782],
      [985, 13, 1209, 298, 1096],
      [32, 327, 287, 617, 155],
      [410, 327, 555, 614, 471],
      [692, 389, 862, 616, 779],
      [1026, 318, 1174, 548, 1098],
      [28, 643, 296, 918, 143],
      [319, 655, 623, 912, 444],
      [645, 637, 926, 920, 710],
      [948, 687, 1242, 905, 1035],
      [37, 954, 263, 1238, 150],
      [333, 975, 557, 1240, 467],
      [602, 1158, 946, 1238, 774],
      [1006, 936, 1195, 1243, 1090]
    ],
    ren: [
      [49, 12, 256, 299, 152],
      [363, 14, 570, 299, 466],
      [676, 20, 884, 299, 780],
      [990, 22, 1200, 299, 1095],
      [46, 332, 277, 614, 152],
      [387, 325, 539, 614, 463],
      [670, 383, 858, 612, 772],
      [980, 325, 1184, 537, 1089],
      [24, 646, 275, 920, 136],
      [299, 671, 611, 921, 414],
      [663, 634, 924, 922, 727],
      [951, 714, 1238, 921, 1028],
      [48, 957, 267, 1240, 153],
      [349, 965, 549, 1240, 462],
      [612, 1170, 940, 1237, 775],
      [1006, 943, 1184, 1241, 1094]
    ]
  };
  var airFrames = {
    kael: [10, 8, 498, 503, 178],
    bruno: [512, 8, 1011, 503, 695],
    ika: [992, 8, 1530, 503, 1212],
    sora: [10, 504, 502, 1016, 173],
    dash: [518, 504, 1004, 1016, 690],
    ren: [992, 513, 1530, 1017, 1214]
  };
  var AIR_POSE = 16;
  var AIR_SCALE = 0.53;

  // src/match.js
  var moves = {
    jab: { pose: 8, wind: 4, active: 5, recovery: 8, damage: 7, height: 211, push: 3, stun: 15 },
    cross: { pose: 9, wind: 6, active: 5, recovery: 11, damage: 10, height: 188, push: 4, stun: 18 },
    kick: { pose: 10, wind: 10, active: 6, recovery: 15, damage: 15, height: 202, push: 11, stun: 21 },
    sweep: { pose: 11, wind: 10, active: 7, recovery: 16, damage: 12, height: 47, push: 9, stun: 23 },
    air: { pose: AIR_POSE, wind: 4, active: 16, recovery: 7, damage: 13, height: 18, push: 8, stun: 17 },
    blast: { pose: 9, wind: 16, active: 9, recovery: 23, damage: 13, height: 142, push: 9, stun: 18 },
    super: { pose: 9, wind: 20, active: 13, recovery: 19, damage: 30, height: 146, push: 18, stun: 28 }
  };
  var EDGE = 105;
  var GRAVITY = 1.18;
  var freshInput = () => ({ axis: 0 });
  var fighter = (id, side, prior) => ({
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
    jumpUsed: false
  });
  function reach(f, pose) {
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
  function cpuInput(game2) {
    const [target, self] = game2.players;
    const { brain, random, level } = game2;
    if (self.lock) return freshInput();
    if (self.attack) {
      const { name, contact, t } = self.attack;
      if (contact && (name === "jab" || name === "cross") && t === moves[name].wind + 2 && random() < [0.12, 0.5, 0.86][level]) {
        return { axis: 0, press: name === "jab" ? "punch" : "kick" };
      }
      return freshInput();
    }
    if (brain.counter) {
      brain.counter = false;
      const distance = Math.abs(self.x - target.x);
      if (target.attack && !target.attack.contact && distance < 275 && random() < [0.1, 0.45, 0.88][level]) {
        brain.input = { axis: 0, block: true };
        brain.hold = 8;
        return brain.input;
      }
      if (distance < 269) {
        brain.hold = 0;
        return { axis: 0, press: distance < 167 ? "punch" : "kick" };
      }
    }
    if (brain.hold-- > 0) return brain.input;
    const toward = Math.sign(target.x - self.x);
    const gap = Math.abs(self.x - target.x);
    const danger = game2.shots.some(
      (s) => s.owner !== self.side && (self.x - s.x) * s.dir > 0 && Math.abs(self.x - s.x) < 356
    );
    const pressure = gap < 277 && target.attack && !target.attack.contact;
    const roll = random();
    const intent = { axis: 0 };
    let action;
    brain.hold = [18, 11, 6][level] + Math.floor(random() * 9);
    if (self.y > 0) {
      intent.axis = toward;
      if (gap < 260 && self.vy < 0) action = "kick";
      brain.hold = 3;
    } else if ((danger || pressure) && roll < [0.19, 0.56, 0.85][level]) {
      if (danger && roll < 0.21) {
        intent.axis = toward;
        action = "jump";
      } else {
        intent.block = true;
        brain.hold = 15;
      }
    } else if (gap > reach(self, 10) + 45) {
      if (!self.cooldown && roll < (self.power >= 100 ? 0.6 : 0.15)) {
        action = "special";
      } else if (roll < 0.29 && gap < 490) {
        intent.axis = toward;
        action = "jump";
      } else if (gap > 420 || roll > [0.55, 0.37, 0.31][level]) {
        intent.axis = toward;
      }
    } else if (target.attack?.name === "jab" && gap < 232 && level > 0 && roll < [0, 0.78, 0.96][level]) {
      intent.down = true;
      action = "kick";
    } else if (roll < [0.38, 0.6, 0.78][level]) {
      const choice = random();
      if (self.power >= 100 && !self.cooldown && choice > 0.35) action = "special";
      else if (gap < 175 && choice < 0.56) action = "punch";
      else {
        action = "kick";
        intent.down = choice > 0.79;
      }
    } else if (roll < 0.82) {
      intent.axis = -toward;
    } else if (roll > 0.93) intent.block = true;
    brain.input = intent;
    return { ...intent, press: action };
  }
  var Match = class {
    constructor({ teams, cpu = true, level = 1, random = Math.random, event = () => {
    } }) {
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
        const last2 = this.players?.[side];
        return fighter(id, side, last2?.id === id ? last2 : null);
      });
      this.time = ROUND;
      this.shots = [];
      this.freeze = 0;
      this.phase = "intro";
      this.ticks = 0;
      this.brain = { hold: 12, input: freshInput() };
      this.event("round", { round: this.round });
    }
    tick(inputs) {
      if (this.phase === "over") return;
      if (this.phase === "intro") {
        for (const f of this.players) {
          f.pose = idle(f);
          f.anim++;
          const input2 = inputs[f.side];
          if (input2?.press && this.ticks >= 50) f.buffer = { action: input2.press, down: input2.down, ttl: 9 };
        }
        if (++this.ticks === 50) this.event("fight");
        if (this.ticks >= 68) {
          this.phase = "fight";
          this.ticks = 0;
        }
        return;
      }
      if (this.phase === "ko") {
        this.ticks++;
        for (const f of this.players) {
          f.hpTrail = Math.max(f.hp, f.hpTrail - 1.6);
          if (f.hp <= 0) {
            this.integrate(f);
            if (!f.y) f.pose = 14;
          } else {
            this.integrate(f);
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
      this.players.forEach((f, i) => {
        const input2 = commands[i];
        if (input2?.press) f.buffer = { action: input2.press, down: input2.down, ttl: 9 };
      });
      if (this.freeze > 0) {
        this.freeze--;
        return;
      }
      this.ticks++;
      this.time--;
      const threats = this.players.map((f) => !!f.attack);
      this.players.forEach(
        (f, i) => this.step(f, this.players[1 - i], commands[i] || freshInput(), threats[1 - i])
      );
      this.separate();
      const contacts = [];
      for (const f of this.players) {
        const a = f.attack;
        if (!a || a.contact || a.name === "blast" || a.name === "super") continue;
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
            height: Math.min(height, enemy.y + bodyHeight(enemy) - 12)
          });
        }
      }
      for (const shot of this.shots) {
        shot.x += shot.dir * shot.speed;
        shot.age++;
        if (shot.style === "arc") shot.y = 95 + Math.sin(shot.age * 0.09) * 55;
      }
      for (let i = 0; i < this.shots.length; i++) {
        const a = this.shots[i];
        for (const b of this.shots.slice(i + 1)) {
          if (a.owner === b.owner || a.dead || b.dead) continue;
          if (Math.abs(a.x - b.x) < a.r + b.r && Math.abs(a.y - b.y) < a.r + b.r) {
            this.event("clash", { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
            a.dead = !a.super || b.super;
            b.dead = !b.super || a.super;
          }
        }
      }
      this.shots = this.shots.filter((shot) => {
        if (shot.dead || shot.x < -90 || shot.x > WIDTH + 90) return false;
        const f = this.players[shot.owner], enemy = this.players[1 - shot.owner];
        if (Math.abs(shot.x - enemy.x) <= shot.r + 52 && shot.y + shot.r >= enemy.y && shot.y - shot.r <= enemy.y + bodyHeight(enemy)) {
          const name = shot.super ? "super" : "blast";
          contacts.push({ f, enemy, move: moves[name], name, dir: shot.dir, height: shot.y });
          return false;
        }
        return true;
      });
      for (const contact of contacts) this.hit(contact);
      if (!this.time || this.players.some((f) => f.hp <= 0)) this.finishRound();
    }
    step(f, enemy, input2, incoming) {
      f.anim++;
      f.step++;
      for (const key of ["flash", "cooldown", "comboTime", "specialTime", "lastTap"]) if (f[key]) f[key]--;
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
        if (canChain && (a.name === "jab" || a.name === "cross")) {
          const key = f.buffer.action;
          if (key === "punch" && a.name === "jab") this.attack(f, "cross");
          if (key === "kick") this.attack(f, "kick");
          if (key === "special" && !f.cooldown) this.attack(f, f.power >= 100 ? "super" : "blast");
        }
        if (a.t >= m.wind + m.active + m.recovery) f.attack = null;
      }
      if (!f.attack) {
        f.dir = Math.sign(enemy.x - f.x) || f.dir;
        const forward = input2.axis * f.dir;
        const edge = input2.tap;
        if (edge) {
          if (edge === f.lastDirection && f.lastTap && f.y === 0) {
            f.dash = 8;
            f.vx = 13 * edge;
            this.event("dust", f);
          }
          f.lastDirection = edge;
          f.lastTap = 13;
        }
        const action = f.buffer?.action;
        if (action === "jump" && !f.y) {
          f.vy = 23.8;
          f.vx = input2.axis * 7.6;
          f.buffer = null;
          f.dash = 0;
          this.event("jump", f);
        } else if ((action === "punch" || action === "kick") && !f.jumpUsed) {
          const name = f.y ? "air" : action === "punch" ? "jab" : input2.down || f.buffer.down ? "sweep" : "kick";
          this.attack(f, name);
        } else if (action === "special" && !f.cooldown && !f.y) {
          this.attack(f, f.power >= 100 ? "super" : "blast");
        } else if (!f.y) {
          const threat = incoming && Math.abs(f.x - enemy.x) < 310 || this.shots.some((s) => s.owner !== f.side && Math.abs(s.x - f.x) < 200);
          f.guard = input2.block || forward < 0 && threat && !f.dash;
          f.low = Boolean(input2.down);
          if (f.guard || f.low) {
            f.vx = 0;
            f.dash = 0;
            f.pose = f.low ? 6 : 12;
          } else if (f.dash) {
            f.dash--;
            f.pose = 4;
          } else {
            f.vx = input2.axis * cast[f.id].speed * (forward < 0 ? 0.78 : 1);
            f.pose = input2.axis ? [4, 0, 5, 0][Math.floor(f.step / 6) % 4] : idle(f);
          }
        }
      }
      if (f.attack) {
        const { name, t } = f.attack;
        const m = moves[name];
        const ranged = name === "blast" || name === "super";
        f.low = name === "sweep";
        if (t < m.wind) {
          f.pose = name === "air" ? 7 : f.low ? 6 : ranged ? 12 : 2;
        } else if (t < m.wind + m.active) {
          f.pose = m.pose;
          if (t === m.wind) {
            if (ranged) this.fire(f, name === "super");
            else this.event("swing", f);
            if (name === "cross") f.vx = 5 * f.dir;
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
          if (f.attack?.name === "air") f.attack = null;
          f.jumpUsed = false;
          this.event("dust", f);
        }
      } else if (f.attack || f.lock || this.phase === "ko") f.vx *= 0.79;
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
      if (!f.y) f.vx = name === "jab" ? 2.8 * f.dir : 0;
      else f.jumpUsed = true;
      if (name === "super") {
        f.power = 0;
        f.specialTime = 66;
        this.event("power", f);
      }
    }
    fire(f, powered) {
      const style = cast[f.id].style;
      const speed = { quake: 11, wave: 16, rush: 18, arc: 14 }[style];
      const y = style === "quake" ? 48 : 145;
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
        color: cast[f.id].color
      });
      f.cooldown = 84;
      this.event("fire", f);
    }
    hit({ f, enemy, name, move, dir, height }) {
      const block = enemy.guard && enemy.dir === -dir;
      const superHit = name === "super";
      const projectile2 = superHit || name === "blast";
      const damage = Math.round(move.damage * cast[f.id].force);
      enemy.hp = Math.max(0, enemy.hp - (block ? projectile2 ? Math.floor(damage * 0.16) : 0 : damage));
      enemy.lock = block ? 7 : move.stun;
      if (enemy.side && this.cpu) {
        this.brain.hold = 0;
        this.brain.counter = block && !projectile2 && this.random() < [0.1, 0.5, 0.9][this.level];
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
      if (!superHit) f.power = Math.min(100, f.power + (block ? 6 : projectile2 ? 14 : 22));
      enemy.power = Math.min(100, enemy.power + (block ? 5 : 14));
      this.freeze = block ? 3 : superHit ? 12 : 6;
      const limb = f.x + reach(f, move.pose) * dir;
      const x = projectile2 || block ? enemy.x - 48 * dir : clamp(limb, enemy.x - 33, enemy.x + 33);
      this.event(block ? "block" : "hit", { x, y: height, dir, superHit, color: cast[f.id].color });
    }
    finishRound() {
      this.phase = "ko";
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
          const landing = clamp(f.x - f.dir * 115, 183, WIDTH - 183);
          const speed = f.vy + GRAVITY / 2;
          const flight = Math.ceil((speed + Math.sqrt(speed ** 2 + 2 * GRAVITY * f.y)) / GRAVITY);
          f.vx = (landing - f.x) / flight;
        } else {
          const farEdge = f.dir > 0 ? WIDTH - 458 : 458;
          f.retreat = f.dir > 0 ? Math.min(f.x, farEdge) : Math.max(f.x, farEdge);
        }
      }
      this.event("ko");
    }
    advance() {
      for (const f of this.players) if (!f.hp) this.index[f.side]++;
      const [outA, outB] = this.index.map((n, i) => n >= this.teams[i].length);
      if (outA || outB) {
        this.winner = outA && outB ? -1 : outB ? 0 : 1;
        this.phase = "over";
        this.event("over", this.winner);
      } else {
        this.round++;
        this.startRound();
      }
    }
  };

  // src/scene.js
  var art = {};
  async function loadArt() {
    await Promise.all(
      ["stage", "aerial", ...roster].map(async (id) => {
        const img = new Image();
        img.src = window.bundledArt?.[id] || "assets/" + id + ".webp";
        await img.decode();
        art[id] = img;
      })
    );
  }
  var tau = Math.PI * 2;
  var rand = (low, high) => low + Math.random() * (high - low);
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
    gradient.addColorStop(1, color.slice(0, 7) + "00");
    c.fillStyle = gradient;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function sprite(c, id, pose, x, y, dir, scale, reflect = false) {
    const aerial = pose === AIR_POSE;
    if (aerial) scale *= AIR_SCALE;
    const [x0, y0, x1, y1, pivot] = aerial ? airFrames[id] : frames[id][pose];
    const padding = aerial ? 0 : 3;
    const w = x1 - x0 + 2 * padding, h = y1 - y0 + 2 * padding;
    c.save();
    c.imageSmoothingEnabled = scale < 1.15;
    c.translate(Math.round(x), Math.round(y));
    c.scale(dir * scale, (reflect ? -1 : 1) * scale);
    c.drawImage(
      art[aerial ? "aerial" : id],
      x0 - padding,
      y0 - padding,
      w,
      h,
      x0 - padding - pivot,
      padding - h,
      w,
      h
    );
    c.restore();
  }
  function character(c, floor, f, scale, menu = false) {
    const x = f.x, y = floor - f.y;
    const w = (f.pose === 14 ? 172 : 119) * scale;
    c.save();
    c.globalAlpha = 1 - clamp(f.y / 380, 0, 0.7);
    ellipse(c, x, floor, w, 14 * scale, "#04022180");
    ellipse(c, x, floor, w * 0.85, 8 * scale, "#06021bba");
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
      glow(c, x, y - 135, 215, cast[f.id].color + "bd");
      for (let i = 0; i < 10; i++) {
        const t = (f.specialTime * 7 + i * 47) % 270;
        const dx = 105 * Math.sin(i * 12.7);
        polygon(c, [x + dx, y - t, x + dx + 5, y - t, x + dx - 5, y - t - 68], cast[f.id].color);
      }
    }
    sprite(c, f.id, f.pose, x, y, f.dir, scale);
    if (f.flash > 4 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      c.save();
      c.globalCompositeOperation = "lighter";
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
      c.fillStyle = "#fff6cf";
      c.fill();
      c.restore();
    }
  }
  function projectile(c, s, floor) {
    c.save();
    c.translate(s.x, floor - s.y);
    c.scale(s.dir * s.r / 36, s.r / 36);
    c.globalCompositeOperation = "lighter";
    glow(c, 0, 0, 94, s.color + "aa");
    for (let i = 0; i < 13; i++) {
      const v = Math.sin(i * 4.2 + s.age * 0.3);
      const dy = v * 28;
      const length = 60 + (i * 27 + s.age * 4) % 100;
      polygon(c, [18, dy / 2, -length, dy * 1.6, -40, dy - 9], s.color + "9c");
    }
    if (s.id === "bruno") {
      for (let j = 0; j < 6; j++) {
        const x = 34 - j * 17;
        polygon(
          c,
          [x, 31, x + 18, -58 + Math.sin(j * 3 + s.age * 0.6) * 21, x - 35, 31],
          j % 2 ? s.color : "#ffdf4a"
        );
      }
      ellipse(c, 0, 28, 66, 8, "#fffbd7");
    } else if (s.id === "sora" || s.id === "ika") {
      const petals = s.id === "ika";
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
      ellipse(c, 0, 0, 21, 21, "#fffef9");
    } else if (s.id === "dash") {
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = j === 1 ? "#ffffff" : s.color;
        c.lineWidth = 6;
        c.beginPath();
        c.ellipse(10 - j * 27, 0, 17, 35 + 8 * Math.sin(s.age * 0.4 + j), -0.23, 0, tau);
        c.stroke();
      }
      polygon(c, [-90, 0, 12, -22, 54, 0, 12, 22], "#f6ffe6");
    } else {
      c.rotate(s.age * 0.2);
      const count = s.id === "ren" ? 4 : 9;
      for (let i = 0; i < count; i++) {
        c.rotate(tau / count);
        polygon(c, s.id === "ren" ? [0, -19, 56, 0, 0, 19] : [0, 0, 12, -32, 46, -24, 34, -8, 29, 5], s.color);
      }
      ellipse(c, 0, 0, 26, 26, "#fffada");
    }
    c.restore();
  }
  var Scene = class {
    constructor(canvas, reduced) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.reduced = reduced;
      this.particles = [];
      this.shake = 0;
      this.clock = 0;
      this.embers = Array.from({ length: 75 }, () => ({
        x: Math.random(),
        y: Math.random(),
        speed: rand(28e-5, 13e-4),
        size: rand(1, 3),
        seed: rand(0, 6)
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
      if (type === "round") {
        this.particles.length = 0;
        this.shake = 0;
      }
      if (this.reduced) return;
      if (type === "ko") this.shake = 13;
      if (!data) return;
      if (type === "jump" || type === "dust") {
        for (let i = 0; i < 9; i++) {
          this.particles.push({
            kind: "dust",
            x: data.x + rand(-65, 65),
            y: 0,
            dx: rand(-4, 4),
            dy: rand(0, 3),
            life: 13,
            ttl: 13
          });
        }
      }
      if (["clash", "hit", "block"].includes(type)) {
        const guard = type === "block";
        const size = data.superHit ? 1.65 : guard ? 0.7 : 1;
        this.shake = size * 7;
        this.particles.push({ kind: "impact", guard, size, x: data.x, y: data.y, life: 11, ttl: 11 });
        for (let i = 0; i < 20 * size; i++) {
          const a = rand(0, tau), speed = rand(4, 17) * size;
          const life = rand(10, 26);
          this.particles.push({
            kind: "spark",
            x: data.x,
            y: data.y,
            dx: Math.cos(a) * speed,
            dy: Math.sin(a) * speed,
            color: guard ? "#74faff" : ["#ffe334", "#ff4b27", "#fffceb"][i % 3],
            life,
            ttl: life
          });
        }
      }
    }
    drawEffect(c, p, floor) {
      c.save();
      c.translate(p.x, floor - p.y);
      const t = p.life / p.ttl;
      c.globalAlpha = Math.min(t * 1.8, 1);
      if (p.kind === "impact") {
        const r = p.size * (1.15 - t * 0.5);
        c.scale(r, r);
        glow(c, 0, 0, 125, p.guard ? "#39dbffac" : "#ff6114da");
        if (p.guard) {
          c.strokeStyle = "#eaffff";
          c.lineWidth = 6 * t;
          c.beginPath();
          c.arc(0, 0, 56, 0, tau);
          c.stroke();
        } else {
          for (let j = 0; j < 2; j++) {
            const points = [];
            for (let i = 0; i < 24; i++) {
              const a = i / 24 * tau, d = i % 2 ? 22 : i % 6 ? 65 : 123;
              points.push(d * Math.cos(a + 0.32), d * Math.sin(a + 0.32));
            }
            polygon(c, points, j ? "#fffce0" : "#ffb300");
            c.scale(0.72, 0.72);
          }
        }
      } else if (p.kind === "spark") {
        c.rotate(Math.atan2(-p.dy, p.dx));
        polygon(c, [-33 * t, 1, 7, 0, 0, 4], p.color);
      } else {
        ellipse(c, 0, 0, 17 * (1 - t), 9 * (1 - t), "#d0d5f483");
      }
      c.restore();
    }
    background(c, w, h, menu, portrait) {
      const t = this.clock;
      const img = art.stage;
      const sw = Math.max(w, Math.min(w * (portrait ? 1.95 : menu ? 1.13 : 1.42), h * 16 / 9));
      const sh = Math.max(h, Math.min(h * 1.23, w * 9 / 16));
      const sx = (w - sw) / 2, sy = (h - sh) * 0.69 - (portrait ? h * 0.245 : 0);
      c.fillStyle = "#08091f";
      c.fillRect(0, 0, w, h);
      c.drawImage(img, sx, sy, sw, sh);
      if (portrait)
        c.drawImage(img, 0, img.height * 0.88, img.width, img.height * 0.12, sx, sy + sh - 2, sw, h * 0.3 + 3);
      if (!this.reduced) {
        for (let i = 0; i < 76; i++) {
          const u = i * 0.61803 % 1;
          const v = i < 38 ? 0.547 + 0.046 * (i * 17 % 37) / 37 : 0.704 + 0.26 * (i * 13 % 37) / 37;
          const x = sx + sw * (0.23 + u * 0.54), y = sy + sh * v;
          const wave = Math.sin(i * 13.4 + t * 0.048);
          if (wave < 0.25) continue;
          c.fillStyle = i % 2 ? "#9aefff80" : "#ffc7e484";
          c.fillRect(x + wave * 6, y, sw * 0.013 * wave, Math.max(1, sh / 650));
        }
      }
      const shade = c.createLinearGradient(0, 0, 0, h);
      shade.addColorStop(0, menu ? "#01071c3d" : "#02051ecc");
      shade.addColorStop(0.33, menu ? "#08052614" : "#06041b38");
      shade.addColorStop(0.65, menu ? "#04021926" : "#07051838");
      shade.addColorStop(0.82, portrait ? "#050622cd" : "#05061919");
      shade.addColorStop(1, portrait ? "#08091f" : "#030522ed");
      c.fillStyle = shade;
      c.fillRect(0, 0, w, h);
      if (!this.reduced) {
        c.save();
        c.globalCompositeOperation = "lighter";
        for (const e of this.embers) {
          const u = e.x + Math.sin(t * 0.012 + e.seed) * 0.015;
          const v = 1 - (e.y + t * e.speed) % 1;
          const s = e.size * Math.min(1.7, h / 650);
          c.globalAlpha = Math.max(0, Math.sin(e.seed + t * 0.029) * 0.92);
          c.fillStyle = u < 0.5 ? "#ff8b38" : "#26dfff";
          c.fillRect(u * w, v * h, s, s * 1.3);
        }
        c.restore();
      }
    }
    draw(game2, teams, dt) {
      const c = this.ctx, { w, h, pixelRatio } = this;
      if (!w || !h) return;
      this.clock += dt;
      const portrait = !game2 && w / h < 0.91;
      this.invalidated = false;
      let view = WIDTH, center = WIDTH / 2;
      if (game2 && w / h < 1.4) {
        const [a, b] = game2.players;
        view = clamp(Math.abs(b.x - a.x) + 408, 890, WIDTH);
        center = clamp((a.x + b.x) / 2, view / 2, WIDTH - view / 2);
      }
      const scale = Math.min(w / view, h / 655);
      c.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      c.save();
      if (game2 && this.shake > 0.3 && !this.reduced) {
        const amp = this.shake * scale;
        c.translate(rand(-amp, amp), rand(-amp, amp));
        this.shake *= 0.78 ** dt;
      }
      this.background(c, w, h, !game2, portrait);
      if (!game2) {
        const height = portrait ? Math.min(h * 0.228, w * 0.47) : Math.min(h * 0.49, w * 0.298);
        const floor = portrait ? h * 0.585 : h * 0.828;
        const spread = portrait ? 0.246 : clamp(0.285 * h * 1.78 / w, 0.235, 0.29);
        for (let i = 0; i < 2; i++) {
          const id = teams[i][0];
          const pose = this.reduced ? 0 : [1, 0, 3, 2, 3, 0][Math.floor((this.clock + i * 31) / (i ? 11 : 10)) % 6];
          character(
            c,
            floor,
            { id, x: w * (0.5 + (i ? spread : -spread)), dir: i ? -1 : 1, pose, y: 0 },
            height / 278 * cast[id].scale,
            true
          );
        }
      } else {
        c.translate(w * 0.5 - center * scale, h * 0.813);
        c.scale(scale, scale);
        for (const f of [...game2.players].sort((a, b) => Number(!!a.attack) - Number(!!b.attack))) {
          character(c, 0, f, cast[f.id].scale);
        }
        for (const shot of game2.shots) projectile(c, shot, 0);
        for (const p of this.particles) {
          this.drawEffect(c, p, 0);
          p.life -= dt;
          if (p.kind !== "impact") {
            p.x += p.dx * dt;
            p.y += p.dy * dt;
            p.dy -= 0.48 * dt;
          }
        }
        this.particles = this.particles.filter((p) => p.life > 0);
      }
      c.restore();
    }
  };

  // src/input.js
  var p1 = {
    KeyA: "left",
    KeyD: "right",
    KeyW: "jump",
    KeyS: "down",
    KeyJ: "punch",
    KeyK: "kick",
    KeyL: "special",
    Space: "block"
  };
  var arrows = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "jump", ArrowDown: "down" };
  var p2 = {
    ...arrows,
    Comma: "punch",
    Period: "kick",
    Slash: "special",
    ShiftRight: "block",
    Numpad1: "punch",
    Numpad2: "kick",
    Numpad3: "special",
    Numpad0: "block"
  };
  var Input = class {
    constructor(pad) {
      this.pad = pad;
      this.clear();
      const update = (e) => {
        const btn = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-key]");
        const code = "touch-" + e.pointerId;
        this.set(code, btn?.dataset.key, 0);
        this.paint();
      };
      pad.addEventListener("pointerdown", (e) => {
        if (!e.target.closest("[data-key]")) return;
        e.preventDefault();
        pad.setPointerCapture(e.pointerId);
        update(e);
      });
      pad.addEventListener("pointermove", (e) => {
        if (pad.hasPointerCapture(e.pointerId)) update(e);
      });
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
        pad.addEventListener(event, (e) => {
          this.set("touch-" + e.pointerId, null, 0);
          this.paint();
        });
      }
      pad.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    clear() {
      this.down = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
      this.edges = [{}, {}];
      this.paint();
    }
    paint() {
      const values = [...this.down[0].values()];
      this.pad.querySelectorAll("button").forEach((button) => button.classList.toggle("held", values.includes(button.dataset.key)));
    }
    set(code, key, side) {
      const map = this.down[side];
      if (map.get(code) === key) return;
      if (!key) {
        map.delete(code);
        return;
      }
      map.set(code, key);
      if (key === "left" || key === "right") this.edges[side].tap = key === "left" ? -1 : 1;
      else if (["jump", "punch", "kick", "special"].includes(key)) this.edges[side].press = key;
    }
    key(code, pressed, cpu) {
      const main = p1[code] || cpu && arrows[code];
      const second = !cpu && p2[code];
      if (!main && !second) return false;
      this.set(code, pressed ? main || second : null, main ? 0 : 1);
      return true;
    }
    read() {
      return this.down.map((map, i) => {
        const keys = new Set(map.values());
        const axis = Number(keys.has("right")) - Number(keys.has("left"));
        const input2 = { ...this.edges[i], axis, down: keys.has("down"), block: keys.has("block") };
        this.edges[i] = {};
        return input2;
      });
    }
  };

  // src/gamepads.js
  function buttonsFor(pad) {
    const button = (i) => Boolean(pad.buttons[i]?.pressed);
    const x = pad.axes[0] || 0;
    const y = pad.axes[1] || 0;
    return {
      left: button(14) || x < -0.5,
      right: button(15) || x > 0.5,
      jump: button(12) || y < -0.55,
      down: button(13) || y > 0.55,
      punch: button(0),
      kick: button(1),
      special: button(2),
      block: button(3) || button(4) || button(5),
      start: button(9)
    };
  }
  var Gamepads = class {
    constructor() {
      this.previous = /* @__PURE__ */ new Map();
      this.available = typeof navigator.getGamepads === "function";
    }
    poll(change, disconnected) {
      if (!this.available || document.hidden) return;
      let devices;
      try {
        devices = Array.from(navigator.getGamepads()).filter((pad) => pad?.connected && pad.mapping === "standard").slice(0, 2);
      } catch {
        this.available = false;
        return;
      }
      const next = /* @__PURE__ */ new Map();
      for (const [index, entry] of this.previous) {
        if (!devices.some((pad) => pad.index === index)) disconnected(entry.side);
      }
      devices.forEach((pad, side) => {
        const state = buttonsFor(pad);
        const old = this.previous.get(pad.index)?.state;
        for (const [key, down] of Object.entries(state)) {
          if (down !== Boolean(old?.[key])) change(side, key, down);
        }
        next.set(pad.index, { state, side });
      });
      this.previous = next;
    }
  };

  // src/sound.js
  var Sound = class {
    constructor() {
      this.on = true;
      try {
        this.on = localStorage.getItem("neon-brawl-astra:sound") !== "off";
      } catch {
      }
      this.playing = false;
    }
    unlock() {
      if (!this.on || !window.AudioContext) return;
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.bus = this.ctx.createGain();
        this.bus.gain.value = 0.42;
        this.bus.connect(this.ctx.destination);
        this.buffer = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
        const data = this.buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {
      });
    }
    toggle() {
      this.on = !this.on;
      this.unlock();
      try {
        localStorage.setItem("neon-brawl-astra:sound", this.on ? "on" : "off");
      } catch {
      }
      if (this.ctx) {
        this.bus.gain.setTargetAtTime(this.on ? 0.42 : 0, this.ctx.currentTime, 0.015);
        this.beatAt = this.ctx.currentTime;
      }
      this.fx("select");
    }
    tone(type, hz, end, len, volume, delay = 0) {
      const ctx = this.ctx;
      if (!this.on || !ctx) return;
      const at = ctx.currentTime + delay;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(1e-4, at);
      gain.gain.exponentialRampToValueAtTime(volume, at + 5e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, at + len);
      gain.connect(this.bus);
      let node, param;
      if (type === "noise") {
        node = ctx.createBufferSource();
        node.buffer = this.buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = 0.72;
        param = filter.frequency;
        node.connect(filter).connect(gain);
      } else {
        node = ctx.createOscillator();
        param = node.frequency;
        node.type = type;
        node.connect(gain);
      }
      param.setValueAtTime(hz, at);
      param.exponentialRampToValueAtTime(end, at + len);
      node.start(at);
      node.stop(at + len + 0.01);
    }
    fx(action) {
      if (!this.on || !this.ctx) return;
      const note = (pitch, d = 0.1, v = 0.16, delay = 0, type = "square") => this.tone(type, pitch, pitch, d, v, delay);
      switch (action) {
        case "nav":
          note(690, 0.055, 0.085);
          break;
        case "select":
          note(550);
          note(825, 0.17, 0.13, 0.06);
          break;
        case "round":
          note(392, 0.5, 0.13);
          note(587, 0.43, 0.09, 0.08);
          break;
        case "fight":
          this.tone("sawtooth", 220, 990, 0.38, 0.28);
          this.tone("noise", 3700, 100, 0.42, 0.31);
          break;
        case "jump":
          this.tone("triangle", 110, 570, 0.24, 0.14);
          break;
        case "swing":
          this.tone("noise", 850, 3100, 0.13, 0.28);
          break;
        case "hit":
          this.tone("sine", 178, 40, 0.34, 0.92);
          this.tone("noise", 3700, 370, 0.23, 0.95);
          this.tone("triangle", 95, 27, 0.25, 0.56, 0.04);
          break;
        case "block":
        case "clash":
          this.tone("noise", 8400, 2400, 0.16, 0.55);
          note(960, 0.13, 0.11);
          note(1390, 0.1, 0.07);
          break;
        case "power":
          this.tone("sawtooth", 150, 910, 0.54, 0.27);
          break;
        case "fire":
          this.tone("square", 700, 48, 0.38, 0.16);
          this.tone("noise", 4200, 250, 0.43, 0.39);
          break;
        case "ko":
          this.tone("triangle", 350, 36, 0.85, 0.77);
          this.tone("noise", 2400, 50, 0.92, 0.72);
          break;
        case "over":
          [262, 330, 392, 523, 659, 784].forEach((hz, i) => note(hz, 0.45, 0.16, i * 0.11));
          break;
      }
    }
    play(run) {
      if (run === this.playing) return;
      this.playing = run;
      this.beatAt = this.ctx?.currentTime || 0;
      this.step = 0;
    }
    update() {
      if (!this.playing || !this.on || !this.ctx) return;
      const now = this.ctx.currentTime;
      if (this.beatAt < now - 0.15) this.beatAt = now;
      while (this.beatAt < now + 0.085) {
        const dt = Math.max(0, this.beatAt - now);
        const i = this.step % 16;
        const bar = Math.floor(this.step / 16) % 8;
        const base = [38, 38, 34, 36, 38, 41, 34, 36][bar];
        const hz = (key) => 440 * 2 ** ((key - 69) / 12);
        if (i % 4 === 0) this.tone("sine", 142, 39, 0.2, 0.39, dt);
        if (i % 8 === 4) this.tone("noise", 2200, 640, 0.18, 0.2, dt);
        if (i % 2 === 0 || i === 15) this.tone("noise", 8900, 6e3, i % 4 === 2 ? 0.12 : 0.05, 0.1, dt);
        if (![4, 8, 12, 15].includes(i)) {
          const f = hz(base + [0, 12, 0, 0, 0, 7, 0, 12, 0, 12, 0, 7, 0, 0, 12, 0][i]);
          this.tone("sawtooth", f, f, 0.14, 0.08, dt);
        }
        const melody = (bar % 2 ? [12, 0, 7, 0, 0, 3, 7, 0, 5, 0, 3, 0, 0, 7, 0, 0] : [0, 0, 7, 0, 12, 0, 15, 0, 14, 0, 0, 7, 0, 5, 0, 0])[i];
        if (melody) {
          const f = hz(base + 12 + melody);
          this.tone("square", f, f, 0.28, 0.05, dt);
          this.tone("triangle", f * 2, f * 2, 0.4, 0.04, dt + 0.09);
        }
        this.step++;
        this.beatAt += 60 / 134 / 4;
      }
    }
  };

  // src/main.js
  var $ = (selector) => document.querySelector(selector);
  var $$ = (selector) => [...document.querySelectorAll(selector)];
  var get = (id) => document.getElementById(id);
  var scene = new Scene(get("arena"), matchMedia("(prefers-reduced-motion: reduce)").matches);
  var sound = new Sound();
  var input = new Input(get("pad"));
  var controllers = new Gamepads();
  var prefs = { teams: [roster.slice(0, 3), roster.slice(3)], cpu: true, level: 1 };
  var touch = matchMedia("(pointer:coarse)").matches;
  var screen = "loading";
  var parent = "home";
  var game = null;
  var selected = -1;
  var last = performance.now();
  var elapsed = 0;
  var pendingDraw = 0;
  var icon = (id, cls = "") => '<svg aria-hidden="true" class="' + cls + '"><use href="#' + id + '"/></svg>';
  var face = (id, cls = "") => {
    const pos = roster.indexOf(id);
    return '<span aria-hidden="true" class="face ' + cls + '" style="background-position:' + pos % 3 * 50 + "% " + (pos < 3 ? 0 : 100) + '%"></span>';
  };
  var say = (text) => get("status").textContent = text;
  function label(el, text) {
    if (el.textContent !== text) el.textContent = text;
  }
  function utility() {
    const mute = sound.on ? "Mute" : "Unmute";
    const full = document.fullscreenElement || document.webkitFullscreenElement;
    const expand = full ? "Exit full screen" : "Full screen";
    get("sound").innerHTML = icon(sound.on ? "volume" : "muted");
    get("sound").title = mute + " (M)";
    get("sound").setAttribute("aria-label", mute);
    get("full").hidden = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    get("full").innerHTML = icon(full ? "shrink" : "expand");
    get("full").title = expand + " (F)";
    get("full").setAttribute("aria-label", expand);
  }
  async function fullscreen() {
    try {
      const root = document.documentElement;
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
    } catch {
      say("Full screen unavailable in this browser.");
    }
  }
  document.addEventListener("fullscreenchange", utility);
  document.addEventListener("webkitfullscreenchange", utility);
  function setupTeams() {
    const option = (text) => icon("chevron", "right") + text + icon("chevron");
    get("mode").innerHTML = option(prefs.cpu ? "1P vs CPU" : "2 Players");
    get("mode").setAttribute("aria-label", prefs.cpu ? "Switch to two players" : "Switch to CPU opponent");
    get("difficulty").innerHTML = option(["Easy", "Normal", "Hard"][prefs.level]);
    get("difficulty").title = "CPU difficulty";
    get("difficulty").hidden = !prefs.cpu;
    get("lineups").innerHTML = prefs.teams.map(
      (team, i) => '<div class="squad"><h3>' + (i ? prefs.cpu ? "CPU" : "Player 2" : "Player 1") + "</h3><div>" + team.map(
        (id, j) => '<button data-act="swap" data-slot="' + (i * 3 + j) + '" title="' + cast[id].move + '">' + face(id) + "<em>" + (j + 1) + "</em><b>" + cast[id].name + "</b></button>"
      ).join("") + "</div></div>"
    ).join("");
    pick(-1);
  }
  function pick(index) {
    selected = index;
    $$("[data-slot]").forEach((el, i) => {
      el.classList.toggle("selected", selected === i);
      el.setAttribute("aria-pressed", String(selected === i));
    });
    const selectedName = index < 0 ? "" : cast[prefs.teams.flat()[index]].name;
    get("teamNote").textContent = index < 0 ? "Pick any two fighters to swap their positions." + (prefs.cpu ? "" : " Use a shared keyboard or two gamepads.") : selectedName + " selected. Choose another fighter to swap.";
  }
  function swap(index) {
    if (selected === -1) return pick(index);
    const a = prefs.teams.flat();
    [a[index], a[selected]] = [a[selected], a[index]];
    prefs.teams = [a.slice(0, 3), a.slice(3)];
    setupTeams();
    focusButton($('[data-slot="' + index + '"]'));
  }
  function setupHud() {
    get("hud").innerHTML = game.players.map((f, i) => {
      const player = i ? game.cpu ? "CPU" : "P2" : "P1";
      return '<div class="hudSide ' + (i ? "opponent" : "") + '"><div class="vitals">' + face(f.id, "current") + '<div class="stats"><div class="name"><small>' + player + "</small><b>" + cast[f.id].name + '</b></div><div class="health" role="meter" aria-label="' + player + ' health" aria-valuemin="0" aria-valuemax="100"><i></i><b></b></div><div class="reserve">' + game.teams[i].map((id, j) => id === f.id ? "" : face(id, j < game.index[i] ? "lost" : "")).join("") + '</div></div></div><div class="power"><span class="stock">Power</span><div class="energy"><i></i></div><span class="charge">' + icon("bolt") + '</span></div><div class="superCut" hidden>' + face(f.id, "crop") + '</div><div class="message"></div></div>';
    }).join("");
    $$(".superCut").forEach((el, i) => {
      const f = game.players[i];
      el.style.setProperty("--flash", cast[f.id].color);
      el.firstChild.style.backgroundPositionY = roster.indexOf(f.id) < 3 ? "13%" : "73%";
    });
    get("round").textContent = "Round " + game.round;
  }
  function hud() {
    const time = Math.ceil(game.time / 60);
    label(get("timer"), String(time).padStart(2, "0"));
    get("timer").style.color = time <= 10 ? "var(--pink)" : "";
    const message = game.phase === "intro" ? game.ticks < 50 ? "Round " + game.round : "Fight!" : game.phase === "fight" && game.ticks < 12 ? "Fight!" : game.phase === "ko" ? game.timeOut ? "Time Up" : "K.O.!" : "";
    const banner = get("banner");
    if (message !== banner.textContent) {
      banner.textContent = message;
      banner.classList.remove("show");
      if (message) {
        void banner.offsetWidth;
        banner.classList.add("show");
        say(message);
      }
    }
    $$(".hudSide").forEach((el, i) => {
      const f = game.players[i];
      const hp = el.querySelector(".health");
      if (hp.getAttribute("aria-valuenow") !== String(f.hp)) {
        hp.setAttribute("aria-valuenow", f.hp);
        hp.lastElementChild.style.transform = "scaleX(" + f.hp / 100 + ")";
        hp.lastElementChild.classList.toggle("danger", f.hp < 25);
      }
      hp.firstElementChild.style.transform = "scaleX(" + f.hpTrail / 100 + ")";
      el.querySelector(".energy i").style.transform = "scaleX(" + f.power / 100 + ")";
      el.querySelector(".power").classList.toggle("max", f.power >= 100);
      el.querySelector(".power").classList.toggle("cooling", f.cooldown > 0);
      if (!i) {
        const btn = $('#pad [data-key="special"]');
        btn.classList.toggle("cooling", f.cooldown > 0);
        btn.classList.toggle("ready", f.power >= 100 && !f.cooldown);
      }
      label(el.querySelector(".stock"), f.power >= 100 ? "Max" : "Power");
      el.querySelector(".superCut").hidden = !f.specialTime;
      label(
        el.querySelector(".message"),
        f.specialTime ? cast[f.id].move + "!" : f.comboTime && f.combo > 1 ? f.combo + " Hits!" : ""
      );
    });
  }
  function stack() {
    if (screen === "home") return get("mainMenu");
    if (screen === "pause" || screen === "over") return get("breakMenu");
  }
  function activate(el) {
    if (!el?.closest(".stack") || el.classList.contains("active")) return;
    for (const other of el.parentNode.children) other.classList.toggle("active", other === el);
    sound.fx("nav");
  }
  function focusButton(el) {
    el?.focus({ preventScroll: true });
    el?.scrollIntoView({ block: "nearest" });
    activate(el);
  }
  function show(next) {
    scene.invalidated = true;
    const old = screen;
    screen = next;
    input.clear();
    document.activeElement?.blur();
    const panel = ["teams", "help", "pause", "over"].includes(next);
    const playing = next === "play";
    const paused = next === "pause";
    if (next === "home" || next === "teams") game = null;
    get("app").classList.toggle("in-match", !!game);
    get("arena").classList.toggle("battle", !!game);
    get("home").hidden = next !== "home" && !(next === "help" && parent === "home");
    get("home").inert = panel;
    get("utility").hidden = panel;
    get("pauseBtn").hidden = !playing;
    get("combat").hidden = !game;
    get("combat").inert = !playing;
    get("veil").hidden = !panel;
    get("teamPanel").hidden = next !== "teams";
    get("helpPanel").hidden = next !== "help";
    get("breakPanel").hidden = !paused && next !== "over";
    if (paused || next === "over") {
      get("breakTitle").textContent = paused ? "Paused" : game.winner < 0 ? "Draw" : game.cpu ? game.winner ? "Defeat" : "Victory" : "P" + (game.winner + 1) + " Wins!";
      get("result").hidden = paused;
      get("result").textContent = game.winner < 0 ? game.timeOut ? "Time expired" : "Double knockout" : "Match finished in " + game.round + " rounds";
      for (const btn of $$("#breakMenu button")) {
        const action = btn.dataset.act;
        btn.hidden = paused ? action === "start" || action === "teams" : action === "resume" || action === "help";
      }
    }
    if (next === "teams") setupTeams();
    if (panel) get("veil").scrollTop = 0;
    if (stack()) {
      const btn = old === "help" ? stack().querySelector('[data-act="help"]') : old === "teams" ? stack().querySelector('[data-act="teams"]') : stack().querySelector("button:not([hidden])");
      activate(btn);
    }
    sound.play(playing);
    last = performance.now();
    elapsed = 0;
    pendingDraw = 0;
    if (old === "play" || playing) scene.resize();
    if (!playing && game) scene.draw(game, prefs.teams, 0);
  }
  function start() {
    game = new Match({
      ...prefs,
      event: (name, data) => {
        scene.effect(name, data);
        sound.fx(name);
      }
    });
    setupHud();
    show("play");
    hud();
  }
  function act(action, el, direction = 1) {
    if (screen === "loading") return;
    if (action === "sound") {
      sound.toggle();
      utility();
      return;
    }
    if (action === "fullscreen") {
      fullscreen();
      return;
    }
    sound.fx("select");
    switch (action) {
      case "start":
        start();
        break;
      case "teams":
        show("teams");
        break;
      case "swap":
        swap(+el.dataset.slot);
        break;
      case "mode":
        prefs.cpu = !prefs.cpu;
        setupTeams();
        break;
      case "level":
        prefs.level = (prefs.level + direction + 3) % 3;
        setupTeams();
        break;
      case "help":
        parent = screen;
        show("help");
        break;
      case "pause":
        if (screen === "play") show("pause");
        break;
      case "resume":
        if (screen === "pause") show("play");
        break;
      case "back":
        show(screen === "help" ? parent : "home");
        break;
      case "home":
        show("home");
        break;
    }
  }
  function menuKey(e) {
    const { code } = e;
    const current = document.activeElement;
    const menu = stack();
    if (code === "Escape") {
      if (screen === "teams" && selected >= 0) pick(-1);
      else if (screen === "pause") act("resume");
      else if (screen !== "home") act("back");
      return true;
    }
    const visible = (el) => !el.hidden && el.getClientRects().length;
    const panelButtons = $$("#veil button").filter(visible);
    if (code === "Tab" && panelButtons.length) {
      const from = panelButtons.indexOf(current);
      const to = from === -1 ? 0 : (from + (e.shiftKey ? -1 : 1) + panelButtons.length) % panelButtons.length;
      focusButton(panelButtons[to]);
      return true;
    }
    if (code === "Enter" || code === "Space" || code === "NumpadEnter") {
      if (current.matches("button") && visible(current)) current.click();
      else if (menu) menu.querySelector(".active")?.click();
      else if (screen === "teams") act("start");
      else if (screen === "help") act("back");
      return true;
    }
    const step = {
      ArrowUp: -1,
      KeyW: -1,
      ArrowDown: 1,
      KeyS: 1,
      ArrowLeft: -1,
      KeyA: -1,
      ArrowRight: 1,
      KeyD: 1
    }[code];
    if (!step) return false;
    if (menu) {
      const buttons = [...menu.children].filter(visible);
      const i = buttons.indexOf(menu.querySelector(".active"));
      focusButton(buttons[(i + step + buttons.length) % buttons.length]);
    } else if (screen === "teams") {
      const slot = current.dataset.slot;
      const vertical = ["ArrowUp", "ArrowDown", "KeyW", "KeyS"].includes(code);
      const i = panelButtons.indexOf(current);
      if (i === -1) focusButton($('[data-slot="0"]'));
      else if (slot !== void 0 && vertical) {
        const n = Number(slot) + 3 * step;
        focusButton(n < 0 ? get("mode") : n >= 6 ? get("teamFight") : $('[data-slot="' + n + '"]'));
      } else focusButton(panelButtons[(i + step + panelButtons.length) % panelButtons.length]);
    } else if (screen === "help") get("veil").scrollBy(0, step * 60);
    return true;
  }
  document.addEventListener("pointerdown", () => sound.unlock());
  document.addEventListener("pointerover", (e) => {
    if (e.pointerType === "touch") return;
    const btn = e.target.closest(".stack button");
    if (btn) {
      if (document.activeElement?.matches(".stack button") && btn !== document.activeElement)
        document.activeElement.blur();
      activate(btn);
    }
  });
  document.addEventListener("focusin", (e) => activate(e.target));
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const previous = btn.id === "difficulty" && e.detail && e.clientX < btn.getBoundingClientRect().left + 38 && btn.firstElementChild.clientWidth;
    act(btn.dataset.act, btn, previous ? -1 : 1);
    if (["sound", "fullscreen"].includes(btn.dataset.act) && e.detail) btn.blur();
  });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || screen === "loading") return;
    if (!e.repeat) sound.unlock();
    const { code } = e;
    let handled = true;
    if (code === "KeyM" || code === "KeyF") {
      if (!e.repeat) act(code === "KeyM" ? "sound" : "fullscreen");
    } else if (screen === "play") {
      if (code === "Escape" || code === "KeyP") {
        if (!e.repeat) act("pause");
      } else if ((code === "Enter" || code === "Space") && document.activeElement.matches("#utility button")) {
        if (!e.repeat) document.activeElement.click();
      } else handled = input.key(code, true, game.cpu);
    } else if (screen === "pause" && code === "KeyP") {
      if (!e.repeat) act("resume");
    } else handled = e.repeat ? ["Enter", "Space"].includes(code) : menuKey(e);
    if (handled) e.preventDefault();
  });
  document.addEventListener("keyup", (e) => input.key(e.code, false, game?.cpu));
  function backgrounded() {
    input.clear();
    if (screen === "play") show("pause");
  }
  window.addEventListener("blur", backgrounded);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) backgrounded();
  });
  var navigation = {
    left: "ArrowLeft",
    right: "ArrowRight",
    jump: "ArrowUp",
    down: "ArrowDown",
    punch: "Enter",
    kick: "Escape",
    start: "Enter"
  };
  function controller(side, key, down) {
    if (screen === "play") {
      if (game.cpu && side) return;
      if (key === "start" && down) act("pause");
      else input.set("pad-" + side + "-" + key, down ? key : null, side);
    } else if (down && navigation[key]) {
      if (screen === "pause" && key === "start") act("resume");
      else menuKey({ code: navigation[key] });
    }
  }
  function frame(now) {
    controllers.poll(controller, (side) => {
      if (screen === "play" && (!game.cpu || !side)) backgrounded();
    });
    const connected = controllers.previous.size > 0;
    if (get("controllerHelp").hidden === connected) {
      get("controllerHelp").hidden = !connected;
      get("keysHint").hidden = connected;
      get("padHint").hidden = !connected;
    }
    const dt = Math.max(0, Math.min(5, (now - last) * 0.06));
    last = now;
    pendingDraw += dt;
    const tickDue = screen === "play" && elapsed + dt >= 1;
    if (screen === "play") {
      elapsed += dt;
      while (elapsed >= 1) {
        const round = game.round;
        game.tick(input.read());
        if (game.round !== round) setupHud();
        elapsed--;
        if (game.phase === "over") {
          show("over");
          break;
        }
      }
      if (tickDue) hud();
      sound.update();
    }
    const titleDue = screen === "home" && !scene.reduced && pendingDraw >= 1.95;
    if (tickDue || titleDue || scene.invalidated) {
      scene.draw(game, prefs.teams, screen === "play" || screen === "home" ? pendingDraw : 0);
      pendingDraw = 0;
    }
    requestAnimationFrame(frame);
  }
  async function boot() {
    try {
      await Promise.all([loadArt(), get("logo").decode(), document.fonts.ready]);
    } catch {
      get("loading").textContent = "Could not load the game art. Reload to try again.";
      return;
    }
    get("matchLogo").src = get("logo").src;
    get("extraHelp").textContent = touch ? "Use P to punch, K to kick, the bolt for special and the shield to guard." : "Arrow keys also work in solo play. Press Esc to pause or M to mute.";
    utility();
    get("loading").hidden = true;
    show("home");
    requestAnimationFrame(frame);
  }
  boot();
})();
