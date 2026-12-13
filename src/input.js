const p1 = {
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'jump',
  KeyS: 'down',
  KeyJ: 'punch',
  KeyK: 'kick',
  KeyL: 'special',
  Space: 'block',
};
const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'jump', ArrowDown: 'down' };
const p2 = {
  ...arrows,
  Comma: 'punch',
  Period: 'kick',
  Slash: 'special',
  ShiftRight: 'block',
  Numpad1: 'punch',
  Numpad2: 'kick',
  Numpad3: 'special',
  Numpad0: 'block',
};

export class Input {
  constructor(pad) {
    this.pad = pad;
    this.clear();
    const update = (e) => {
      const btn = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-key]');
      const code = 'touch-' + e.pointerId;
      this.set(code, btn?.dataset.key, 0);
      this.paint();
    };
    pad.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('[data-key]')) return;
      e.preventDefault();
      pad.setPointerCapture(e.pointerId);
      update(e);
    });
    pad.addEventListener('pointermove', (e) => {
      if (pad.hasPointerCapture(e.pointerId)) update(e);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      pad.addEventListener(event, (e) => {
        this.set('touch-' + e.pointerId, null, 0);
        this.paint();
      });
    }
    pad.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  clear() {
    this.down = [new Map(), new Map()];
    this.edges = [{}, {}];
    this.paint();
  }

  paint() {
    const values = [...this.down[0].values()];
    this.pad
      .querySelectorAll('button')
      .forEach((button) => button.classList.toggle('held', values.includes(button.dataset.key)));
  }

  set(code, key, side) {
    const map = this.down[side];
    if (map.get(code) === key) return;
    if (!key) {
      map.delete(code);
      return;
    }
    map.set(code, key);
    if (key === 'left' || key === 'right') this.edges[side].tap = key === 'left' ? -1 : 1;
    else if (['jump', 'punch', 'kick', 'special'].includes(key)) this.edges[side].press = key;
  }

  key(code, pressed, cpu) {
    const main = p1[code] || (cpu && arrows[code]);
    const second = !cpu && p2[code];
    if (!main && !second) return false;
    this.set(code, pressed ? main || second : null, main ? 0 : 1);
    return true;
  }

  read() {
    return this.down.map((map, i) => {
      const keys = new Set(map.values());
      const axis = Number(keys.has('right')) - Number(keys.has('left'));
      const input = { ...this.edges[i], axis, down: keys.has('down'), block: keys.has('block') };
      this.edges[i] = {};
      return input;
    });
  }
}
