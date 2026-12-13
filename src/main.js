import { Match } from './match.js';
import { Scene, loadArt } from './scene.js';
import { Input } from './input.js';
import { Gamepads } from './gamepads.js';
import { Sound } from './sound.js';
import { cast, roster } from './roster.js';

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const get = (id) => document.getElementById(id);
const scene = new Scene(get('arena'), matchMedia('(prefers-reduced-motion: reduce)').matches);
const sound = new Sound();
const input = new Input(get('pad'));
const controllers = new Gamepads();
const prefs = { teams: [roster.slice(0, 3), roster.slice(3)], cpu: true, level: 1 };
const touch = matchMedia('(pointer:coarse)').matches;
let screen = 'loading',
  parent = 'home',
  game = null,
  selected = -1;
let last = performance.now(),
  elapsed = 0,
  pendingDraw = 0;
const icon = (id, cls = '') => '<svg aria-hidden="true" class="' + cls + '"><use href="#' + id + '"/></svg>';
const face = (id, cls = '') => {
  const pos = roster.indexOf(id);
  return (
    '<span aria-hidden="true" class="face ' +
    cls +
    '" style="background-position:' +
    (pos % 3) * 50 +
    '% ' +
    (pos < 3 ? 0 : 100) +
    '%"></span>'
  );
};
const say = (text) => (get('status').textContent = text);
function label(el, text) {
  if (el.textContent !== text) el.textContent = text;
}

function utility() {
  const mute = sound.on ? 'Mute' : 'Unmute';
  const full = document.fullscreenElement || document.webkitFullscreenElement;
  const expand = full ? 'Exit full screen' : 'Full screen';
  get('sound').innerHTML = icon(sound.on ? 'volume' : 'muted');
  get('sound').title = mute + ' (M)';
  get('sound').setAttribute('aria-label', mute);
  get('full').hidden = !(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  get('full').innerHTML = icon(full ? 'shrink' : 'expand');
  get('full').title = expand + ' (F)';
  get('full').setAttribute('aria-label', expand);
}
async function fullscreen() {
  try {
    const root = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } else await (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
  } catch {
    say('Full screen unavailable in this browser.');
  }
}
document.addEventListener('fullscreenchange', utility);
document.addEventListener('webkitfullscreenchange', utility);

function setupTeams() {
  const option = (text) => icon('chevron', 'right') + text + icon('chevron');
  get('mode').innerHTML = option(prefs.cpu ? '1P vs CPU' : '2 Players');
  get('mode').setAttribute('aria-label', prefs.cpu ? 'Switch to two players' : 'Switch to CPU opponent');
  get('difficulty').innerHTML = option(['Easy', 'Normal', 'Hard'][prefs.level]);
  get('difficulty').title = 'CPU difficulty';
  get('difficulty').hidden = !prefs.cpu;
  get('lineups').innerHTML = prefs.teams
    .map(
      (team, i) =>
        '<div class="squad"><h3>' +
        (i ? (prefs.cpu ? 'CPU' : 'Player 2') : 'Player 1') +
        '</h3><div>' +
        team
          .map(
            (id, j) =>
              '<button data-act="swap" data-slot="' +
              (i * 3 + j) +
              '" title="' +
              cast[id].move +
              '">' +
              face(id) +
              '<em>' +
              (j + 1) +
              '</em><b>' +
              cast[id].name +
              '</b></button>',
          )
          .join('') +
        '</div></div>',
    )
    .join('');
  pick(-1);
}

function pick(index) {
  selected = index;
  $$('[data-slot]').forEach((el, i) => {
    el.classList.toggle('selected', selected === i);
    el.setAttribute('aria-pressed', String(selected === i));
  });
  const selectedName = index < 0 ? '' : cast[prefs.teams.flat()[index]].name;
  get('teamNote').textContent =
    index < 0
      ? 'Pick any two fighters to swap their positions.' +
        (prefs.cpu ? '' : ' Use a shared keyboard or two gamepads.')
      : selectedName + ' selected. Choose another fighter to swap.';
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
  get('hud').innerHTML = game.players
    .map((f, i) => {
      const player = i ? (game.cpu ? 'CPU' : 'P2') : 'P1';
      return (
        '<div class="hudSide ' +
        (i ? 'opponent' : '') +
        '">' +
        '<div class="vitals">' +
        face(f.id, 'current') +
        '<div class="stats">' +
        '<div class="name"><small>' +
        player +
        '</small><b>' +
        cast[f.id].name +
        '</b></div>' +
        '<div class="health" role="meter" aria-label="' +
        player +
        ' health" aria-valuemin="0" aria-valuemax="100"><i></i><b></b></div>' +
        '<div class="reserve">' +
        game.teams[i]
          .map((id, j) => (id === f.id ? '' : face(id, j < game.index[i] ? 'lost' : '')))
          .join('') +
        '</div></div></div>' +
        '<div class="power"><span class="stock">Power</span><div class="energy"><i></i></div><span class="charge">' +
        icon('bolt') +
        '</span></div>' +
        '<div class="superCut" hidden>' +
        face(f.id, 'crop') +
        '</div><div class="message"></div></div>'
      );
    })
    .join('');
  $$('.superCut').forEach((el, i) => {
    const f = game.players[i];
    el.style.setProperty('--flash', cast[f.id].color);
    el.firstChild.style.backgroundPositionY = roster.indexOf(f.id) < 3 ? '13%' : '73%';
  });
  get('round').textContent = 'Round ' + game.round;
}
function hud() {
  const time = Math.ceil(game.time / 60);
  label(get('timer'), String(time).padStart(2, '0'));
  get('timer').style.color = time <= 10 ? 'var(--pink)' : '';
  const message =
    game.phase === 'intro'
      ? game.ticks < 50
        ? 'Round ' + game.round
        : 'Fight!'
      : game.phase === 'fight' && game.ticks < 12
        ? 'Fight!'
        : game.phase === 'ko'
          ? game.timeOut
            ? 'Time Up'
            : 'K.O.!'
          : '';
  const banner = get('banner');
  if (message !== banner.textContent) {
    banner.textContent = message;
    banner.classList.remove('show');
    if (message) {
      void banner.offsetWidth;
      banner.classList.add('show');
      say(message);
    }
  }
  $$('.hudSide').forEach((el, i) => {
    const f = game.players[i];
    const hp = el.querySelector('.health');
    if (hp.getAttribute('aria-valuenow') !== String(f.hp)) {
      hp.setAttribute('aria-valuenow', f.hp);
      hp.lastElementChild.style.transform = 'scaleX(' + f.hp / 100 + ')';
      hp.lastElementChild.classList.toggle('danger', f.hp < 25);
    }
    hp.firstElementChild.style.transform = 'scaleX(' + f.hpTrail / 100 + ')';
    el.querySelector('.energy i').style.transform = 'scaleX(' + f.power / 100 + ')';
    el.querySelector('.power').classList.toggle('max', f.power >= 100);
    el.querySelector('.power').classList.toggle('cooling', f.cooldown > 0);
    if (!i) {
      const btn = $('#pad [data-key="special"]');
      btn.classList.toggle('cooling', f.cooldown > 0);
      btn.classList.toggle('ready', f.power >= 100 && !f.cooldown);
    }
    label(el.querySelector('.stock'), f.power >= 100 ? 'Max' : 'Power');
    el.querySelector('.superCut').hidden = !f.specialTime;
    label(
      el.querySelector('.message'),
      f.specialTime ? cast[f.id].move + '!' : f.comboTime && f.combo > 1 ? f.combo + ' Hits!' : '',
    );
  });
}

function stack() {
  if (screen === 'home') return get('mainMenu');
  if (screen === 'pause' || screen === 'over') return get('breakMenu');
}
function activate(el) {
  if (!el?.closest('.stack') || el.classList.contains('active')) return;
  for (const other of el.parentNode.children) other.classList.toggle('active', other === el);
  sound.fx('nav');
}
function focusButton(el) {
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({ block: 'nearest' });
  activate(el);
}

function show(next) {
  scene.invalidated = true;
  const old = screen;
  screen = next;
  input.clear();
  document.activeElement?.blur();
  const panel = ['teams', 'help', 'pause', 'over'].includes(next);
  const playing = next === 'play';
  const paused = next === 'pause';
  if (next === 'home' || next === 'teams') game = null;
  get('app').classList.toggle('in-match', !!game);
  get('arena').classList.toggle('battle', !!game);
  get('home').hidden = next !== 'home' && !(next === 'help' && parent === 'home');
  get('home').inert = panel;
  get('utility').hidden = panel;
  get('pauseBtn').hidden = !playing;
  get('combat').hidden = !game;
  get('combat').inert = !playing;
  get('veil').hidden = !panel;
  get('teamPanel').hidden = next !== 'teams';
  get('helpPanel').hidden = next !== 'help';
  get('breakPanel').hidden = !paused && next !== 'over';
  if (paused || next === 'over') {
    get('breakTitle').textContent = paused
      ? 'Paused'
      : game.winner < 0
        ? 'Draw'
        : game.cpu
          ? game.winner
            ? 'Defeat'
            : 'Victory'
          : 'P' + (game.winner + 1) + ' Wins!';
    get('result').hidden = paused;
    get('result').textContent =
      game.winner < 0
        ? game.timeOut
          ? 'Time expired'
          : 'Double knockout'
        : 'Match finished in ' + game.round + ' rounds';
    for (const btn of $$('#breakMenu button')) {
      const action = btn.dataset.act;
      btn.hidden = paused
        ? action === 'start' || action === 'teams'
        : action === 'resume' || action === 'help';
    }
  }
  if (next === 'teams') setupTeams();
  if (panel) get('veil').scrollTop = 0;
  if (stack()) {
    const btn =
      old === 'help'
        ? stack().querySelector('[data-act="help"]')
        : old === 'teams'
          ? stack().querySelector('[data-act="teams"]')
          : stack().querySelector('button:not([hidden])');
    activate(btn);
  }
  sound.play(playing);
  last = performance.now();
  elapsed = 0;
  pendingDraw = 0;
  if (old === 'play' || playing) scene.resize();
  if (!playing && game) scene.draw(game, prefs.teams, 0);
}

function start() {
  game = new Match({
    ...prefs,
    event: (name, data) => {
      scene.effect(name, data);
      sound.fx(name);
    },
  });
  setupHud();
  show('play');
  hud();
}

function act(action, el, direction = 1) {
  if (screen === 'loading') return;
  if (action === 'sound') {
    sound.toggle();
    utility();
    return;
  }
  if (action === 'fullscreen') {
    fullscreen();
    return;
  }
  sound.fx('select');
  switch (action) {
    case 'start':
      start();
      break;
    case 'teams':
      show('teams');
      break;
    case 'swap':
      swap(+el.dataset.slot);
      break;
    case 'mode':
      prefs.cpu = !prefs.cpu;
      setupTeams();
      break;
    case 'level':
      prefs.level = (prefs.level + direction + 3) % 3;
      setupTeams();
      break;
    case 'help':
      parent = screen;
      show('help');
      break;
    case 'pause':
      if (screen === 'play') show('pause');
      break;
    case 'resume':
      if (screen === 'pause') show('play');
      break;
    case 'back':
      show(screen === 'help' ? parent : 'home');
      break;
    case 'home':
      show('home');
      break;
  }
}

function menuKey(e) {
  const { code } = e;
  const current = document.activeElement;
  const menu = stack();
  if (code === 'Escape') {
    if (screen === 'teams' && selected >= 0) pick(-1);
    else if (screen === 'pause') act('resume');
    else if (screen !== 'home') act('back');
    return true;
  }
  const visible = (el) => !el.hidden && el.getClientRects().length;
  const panelButtons = $$('#veil button').filter(visible);
  if (code === 'Tab' && panelButtons.length) {
    const from = panelButtons.indexOf(current);
    const to = from === -1 ? 0 : (from + (e.shiftKey ? -1 : 1) + panelButtons.length) % panelButtons.length;
    focusButton(panelButtons[to]);
    return true;
  }
  if (code === 'Enter' || code === 'Space' || code === 'NumpadEnter') {
    if (current.matches('button') && visible(current)) current.click();
    else if (menu) menu.querySelector('.active')?.click();
    else if (screen === 'teams') act('start');
    else if (screen === 'help') act('back');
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
    KeyD: 1,
  }[code];
  if (!step) return false;
  if (menu) {
    const buttons = [...menu.children].filter(visible);
    const i = buttons.indexOf(menu.querySelector('.active'));
    focusButton(buttons[(i + step + buttons.length) % buttons.length]);
  } else if (screen === 'teams') {
    const slot = current.dataset.slot;
    const vertical = ['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(code);
    const i = panelButtons.indexOf(current);
    if (i === -1) focusButton($('[data-slot="0"]'));
    else if (slot !== undefined && vertical) {
      const n = Number(slot) + 3 * step;
      focusButton(n < 0 ? get('mode') : n >= 6 ? get('teamFight') : $('[data-slot="' + n + '"]'));
    } else focusButton(panelButtons[(i + step + panelButtons.length) % panelButtons.length]);
  } else if (screen === 'help') get('veil').scrollBy(0, step * 60);
  return true;
}

document.addEventListener('pointerdown', () => sound.unlock());
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch') return;
  const btn = e.target.closest('.stack button');
  if (btn) {
    if (document.activeElement?.matches('.stack button') && btn !== document.activeElement)
      document.activeElement.blur();
    activate(btn);
  }
});
document.addEventListener('focusin', (e) => activate(e.target));
document.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const previous =
    btn.id === 'difficulty' &&
    e.detail &&
    e.clientX < btn.getBoundingClientRect().left + 38 &&
    btn.firstElementChild.clientWidth;
  act(btn.dataset.act, btn, previous ? -1 : 1);
  if (['sound', 'fullscreen'].includes(btn.dataset.act) && e.detail) btn.blur();
});
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || screen === 'loading') return;
  if (!e.repeat) sound.unlock();
  const { code } = e;
  let handled = true;
  if (code === 'KeyM' || code === 'KeyF') {
    if (!e.repeat) act(code === 'KeyM' ? 'sound' : 'fullscreen');
  } else if (screen === 'play') {
    if (code === 'Escape' || code === 'KeyP') {
      if (!e.repeat) act('pause');
    } else if ((code === 'Enter' || code === 'Space') && document.activeElement.matches('#utility button')) {
      if (!e.repeat) document.activeElement.click();
    } else handled = input.key(code, true, game.cpu);
  } else if (screen === 'pause' && code === 'KeyP') {
    if (!e.repeat) act('resume');
  } else handled = e.repeat ? ['Enter', 'Space'].includes(code) : menuKey(e);
  if (handled) e.preventDefault();
});
document.addEventListener('keyup', (e) => input.key(e.code, false, game?.cpu));
function backgrounded() {
  input.clear();
  if (screen === 'play') show('pause');
}
window.addEventListener('blur', backgrounded);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) backgrounded();
});

const navigation = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  down: 'ArrowDown',
  punch: 'Enter',
  kick: 'Escape',
  start: 'Enter',
};
function controller(side, key, down) {
  if (screen === 'play') {
    if (game.cpu && side) return;
    if (key === 'start' && down) act('pause');
    else input.set('pad-' + side + '-' + key, down ? key : null, side);
  } else if (down && navigation[key]) {
    if (screen === 'pause' && key === 'start') act('resume');
    else menuKey({ code: navigation[key] });
  }
}

function frame(now) {
  controllers.poll(controller, (side) => {
    if (screen === 'play' && (!game.cpu || !side)) backgrounded();
  });
  const connected = controllers.previous.size > 0;
  if (get('controllerHelp').hidden === connected) {
    get('controllerHelp').hidden = !connected;
    get('keysHint').hidden = connected;
    get('padHint').hidden = !connected;
  }
  const dt = Math.max(0, Math.min(5, (now - last) * 0.06));
  last = now;
  pendingDraw += dt;
  const tickDue = screen === 'play' && elapsed + dt >= 1;
  if (screen === 'play') {
    elapsed += dt;
    while (elapsed >= 1) {
      const round = game.round;
      game.tick(input.read());
      if (game.round !== round) setupHud();
      elapsed--;
      if (game.phase === 'over') {
        show('over');
        break;
      }
    }
    if (tickDue) hud();
    sound.update();
  }
  // Only draw changed game state. Save GPU time in static menus and on high refresh displays.
  const titleDue = screen === 'home' && !scene.reduced && pendingDraw >= 1.95;
  if (tickDue || titleDue || scene.invalidated) {
    scene.draw(game, prefs.teams, screen === 'play' || screen === 'home' ? pendingDraw : 0);
    pendingDraw = 0;
  }
  requestAnimationFrame(frame);
}

async function boot() {
  try {
    await Promise.all([loadArt(), get('logo').decode(), document.fonts.ready]);
  } catch {
    get('loading').textContent = 'Could not load the game art. Reload to try again.';
    return;
  }
  get('matchLogo').src = get('logo').src;
  get('extraHelp').textContent = touch
    ? 'Use P to punch, K to kick, the bolt for special and the shield to guard.'
    : 'Arrow keys also work in solo play. Press Esc to pause or M to mute.';
  utility();
  get('loading').hidden = true;
  show('home');
  requestAnimationFrame(frame);
}
boot();
