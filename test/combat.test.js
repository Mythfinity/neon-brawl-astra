import test from 'node:test';
import assert from 'node:assert/strict';
import { Match, reach } from '../src/match.js';
import { roster, ROUND, WIDTH } from '../src/roster.js';
import { frames, airFrames, AIR_POSE } from '../src/frames.js';

const teams = [roster.slice(0, 3), roster.slice(3)];
const idle = { axis: 0 };
const punch = { axis: 0, press: 'punch' };
const kick = { axis: 0, press: 'kick' };
const special = { axis: 0, press: 'special' };
function run(match, frames, a = idle, b = idle) {
  for (let i = 0; i < frames; i++) match.tick([a, b]);
}
function begin(close = true, options = {}) {
  const match = new Match({ teams, cpu: false, ...options });
  run(match, 68);
  if (close) match.players[1].x = match.players[0].x + 125;
  return match;
}
function seedRandom(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

test('all six characters have usable poses and reach', () => {
  for (const id of roster) {
    assert.equal(frames[id].length, 16);
    for (const [x0, y0, x1, y1, pivot] of frames[id]) {
      assert.ok(x0 >= 0 && x0 < pivot && pivot < x1 && x1 <= 1254);
      assert.ok(y0 >= 0 && y0 < y1 && y1 <= 1254);
    }
    assert.ok(reach({ id }, 10) > reach({ id }, 8));
  }
});

test('round timer starts after the announcement, accepts early input on Fight', () => {
  const game = new Match({ teams });
  run(game, 60);
  assert.equal(game.phase, 'intro');
  run(game, 1, special);
  run(game, 7);
  assert.equal(game.time, ROUND);
  run(game, 1);
  assert.equal(game.time, ROUND - 1);
  assert.equal(game.players[0].attack.name, 'blast');
});

test('a jab has startup, hits once, and freezes the simulation briefly', () => {
  const game = begin();
  run(game, 1, punch);
  run(game, 3);
  assert.equal(game.players[1].hp, 100);
  run(game, 1);
  assert.equal(game.players[1].hp, 93);
  const old = game.time;
  run(game, 6);
  assert.equal(game.time, old);
  run(game, 22);
  assert.equal(game.players[1].hp, 93);
  assert.equal(game.players[0].attack, null);
});

test('out-of-range attacks do not connect', () => {
  const game = begin(false);
  run(game, 1, kick);
  run(game, 38);
  assert.equal(game.players[1].hp, 100);
  assert.equal(game.players[0].power, 0);
});

test('both fighters can trade a punch on the same frame', () => {
  const game = begin();
  run(game, 1, punch, punch);
  run(game, 5);
  assert.equal(game.players[0].hp, 93);
  assert.equal(game.players[1].hp, 93);
});

test('hold back or guard to block and crouch under a high punch', () => {
  for (const cmd of [{ axis: 1 }, { axis: 0, block: true }, { axis: 0, down: true }]) {
    const game = begin();
    run(game, 1, punch, cmd);
    run(game, 10, idle, cmd);
    assert.equal(game.players[1].hp, 100);
  }
  const game = begin();
  run(game, 1, { ...kick, down: true }, { axis: 0, down: true });
  run(game, 13, idle, { axis: 0, down: true });
  assert.equal(game.players[1].hp, 88);
});

test('an input buffered in hit stop links jab, cross, kick', () => {
  const game = begin();
  const [a, b] = game.players;
  run(game, 1, punch);
  run(game, 4);
  assert.equal(a.combo, 1);
  run(game, 1, punch);
  run(game, 14);
  assert.equal(a.attack.name, 'cross');
  assert.equal(a.combo, 2);
  run(game, 1, kick);
  run(game, 18);
  assert.equal(a.combo, 3);
  assert.equal(a.power, 66);
  assert.equal(b.hp, 68);
});

test('double tap dashes, one late tap does not', () => {
  const game = begin(false);
  const tap = { axis: 1, tap: 1 };
  run(game, 1, tap);
  run(game, 1, idle);
  run(game, 1, tap);
  assert.ok(game.players[0].dash > 0);
  run(game, 30);
  run(game, 1, tap);
  assert.equal(game.players[0].dash, 0);
});

test('jump can cross a grounded opponent and reverse facing', () => {
  const game = begin();
  run(game, 1, { axis: 1, press: 'jump' });
  run(game, 45);
  const [a, b] = game.players;
  assert.equal(a.y, 0);
  assert.ok(a.x > b.x);
  assert.equal(a.dir, -1);
  assert.equal(b.dir, 1);
});

test('projectile flies, hits at range and respects cooldown', () => {
  const game = begin(false);
  run(game, 1, special);
  run(game, 17);
  assert.equal(game.shots.length, 1);
  run(game, 40);
  assert.equal(game.shots.length, 0);
  assert.equal(game.players[1].hp, 87);
  run(game, 1, special);
  run(game, 20);
  assert.equal(game.players[0].attack, null);
  run(game, 30);
  run(game, 1, special);
  assert.equal(game.players[0].attack.name, 'blast');
});

test('a blocked blast inflicts only chip damage', () => {
  const game = begin(false);
  run(game, 1, special);
  run(game, 65, idle, { axis: 0, block: true });
  assert.equal(game.players[1].hp, 98);
});

test('opposing blasts can cancel out', () => {
  const events = [];
  const game = begin(false, { event: (name) => events.push(name) });
  run(game, 1, special, special);
  run(game, 65);
  assert.ok(events.includes('clash'));
  assert.ok(game.players.every((f) => f.hp === 100));
});

test('a charged super spends power, deals extra damage and launches the rival', () => {
  const game = begin();
  game.players[0].power = 100;
  run(game, 1, special);
  assert.equal(game.players[0].attack.name, 'super');
  assert.equal(game.players[0].power, 0);
  run(game, 36);
  assert.equal(game.players[1].hp, 70);
  assert.ok(game.players[1].y > 0);
});

test('a knockout brings on the next reserve and heals the winner once', () => {
  const game = begin();
  game.players[0].hp = 44;
  game.players[1].hp = 1;
  run(game, 1, kick);
  run(game, 10);
  assert.equal(game.phase, 'ko');
  run(game, 50);
  assert.equal(game.players[1].pose, 14);
  assert.equal(game.players[0].pose, 15);
  run(game, 71);
  assert.equal(game.round, 2);
  assert.equal(game.players[0].hp, 60);
  assert.equal(game.players[0].power, 22);
  assert.equal(game.players[1].id, 'dash');
  assert.equal(game.players[1].hp, 100);
  assert.equal(game.players[1].power, 0);
  assert.equal(game.time, ROUND);
});

test('timeout awards the round to the healthier fighter', () => {
  const game = begin();
  game.time = 1;
  game.players[0].hp = 95;
  run(game, 1);
  assert.equal(game.timeOut, true);
  run(game, 121);
  assert.deepEqual(game.index, [1, 0]);
  assert.equal(game.players[0].id, 'bruno');
});

test('maximum five rounds and a winner after each team uses its reserves', () => {
  const game = begin();
  for (const side of [0, 1, 1, 0, 1]) {
    game.players[side].hp = 0;
    run(game, 122);
    if (game.phase !== 'over') run(game, 68);
  }
  assert.equal(game.phase, 'over');
  assert.equal(game.winner, 0);
  assert.equal(game.round, 5);
  assert.deepEqual(game.index, [2, 3]);
});

test('a double KO on the final fighters ends in a draw', () => {
  const game = begin(true, { teams: [['kael'], ['sora']] });
  game.players.forEach((f) => (f.hp = 1));
  run(game, 1, punch, punch);
  run(game, 125);
  assert.equal(game.phase, 'over');
  assert.equal(game.winner, -1);
});

test('each CPU level plays through all rounds against a passive player', () => {
  for (const level of [0, 1, 2]) {
    const game = begin(false, { cpu: true, level, random: seedRandom(level + 1) });
    run(game, 12000);
    assert.equal(game.phase, 'over');
    assert.equal(game.winner, 1);
  }
});

test('randomized matches keep both fighters in bounds and always terminate', () => {
  for (let n = 1; n <= 60; n++) {
    const random = seedRandom(n);
    const order = [...roster];
    for (let i = 5; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const game = begin(false, {
      teams: [order.slice(0, 3), order.slice(3)],
      cpu: true,
      level: n % 3,
      random,
    });
    for (let i = 0; i < 30000 && game.phase !== 'over'; i++) {
      const [a, b] = game.players;
      const press = random() < 0.09 ? ['punch', 'kick', 'special', 'jump'][Math.floor(random() * 4)] : null;
      game.tick([{ axis: Math.sign(b.x - a.x), press, down: random() < 0.3, block: random() < 0.08 }]);
      for (const f of game.players) {
        assert.ok(f.hp >= 0 && f.hp <= 100);
        assert.ok(f.power >= 0 && f.power <= 100);
        assert.ok(f.x >= 0 && f.x <= WIDTH);
        assert.ok(f.y >= 0 && f.y < 600);
        assert.ok(f.pose === AIR_POSE ? airFrames[f.id] : frames[f.id][f.pose]);
      }
    }
    assert.equal(game.phase, 'over');
    assert.ok(game.round <= 5);
  }
});

test('both corner KOs leave space for the prone sprite and the winner', () => {
  for (const side of [0, 1]) {
    const game = begin();
    const out = game.players[side];
    out.x = side ? WIDTH - 105 : 105;
    out.hp = out.hpTrail = 1;
    game.players[1 - side].x = out.x + out.dir * 140;
    run(game, 1, side ? kick : idle, side ? idle : kick);
    run(game, 53);
    assert.equal(out.pose, 14);
    assert.ok(out.x >= 180 && out.x <= WIDTH - 180);
    assert.ok(Math.abs(out.x - game.players[1 - side].x) > 250);
    assert.equal(out.hpTrail, 0);
  }
});

test('the flying kick connects only once the boot reaches the defender', () => {
  let impact;
  const game = begin(false, {
    event: (event, data) => {
      if (event === 'hit') impact = data;
    },
  });
  const [a, b] = game.players;
  a.x = 560;
  b.x = 710;
  a.y = 310;
  a.vy = 1;
  run(game, 1, kick);
  run(game, 6);
  assert.equal(a.pose, AIR_POSE);
  assert.equal(b.hp, 100);
  assert.equal(impact, undefined);
  run(game, 6);
  assert.equal(b.hp, 87);
  assert.ok(Math.abs(impact.x - a.x - reach(a, AIR_POSE)) < 4);
  assert.ok(Math.abs(impact.y - a.y) < 22);
});
