// Treat gamepads as another source for the same action edges as keyboard and touch.
export function buttonsFor(pad) {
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
    start: button(9),
  };
}

export class Gamepads {
  constructor() {
    this.previous = new Map();
    this.available = typeof navigator.getGamepads === 'function';
  }

  poll(change, disconnected) {
    if (!this.available || document.hidden) return;
    let devices;
    try {
      devices = Array.from(navigator.getGamepads())
        .filter((pad) => pad?.connected && pad.mapping === 'standard')
        .slice(0, 2);
    } catch {
      // Some embedded game hosts disallow controller access.
      this.available = false;
      return;
    }
    const next = new Map();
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
}
