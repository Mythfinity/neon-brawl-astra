import { Match } from '../src/match.js';
import { roster } from '../src/roster.js';

const games = 80;
for (const level of [0, 1, 2]) {
  for (const style of ['idle', 'kick', 'combo', 'blast']) {
    let wins = 0,
      duration = 0;
    for (let seed = 1; seed <= games; seed++) {
      let state = seed;
      const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
      const game = new Match({ level, random, teams: [roster.slice(0, 3), roster.slice(3)] });
      let i = 0;
      while (game.phase !== 'over' && i < 30000) {
        const [p, c] = game.players;
        const axis = style === 'combo' || style === 'kick' ? Math.sign(c.x - p.x) : 0;
        let press;
        if (i % 10 === 0) {
          if (style === 'combo')
            press = Math.abs(c.x - p.x) > 255 ? 'special' : p.attack?.name === 'cross' ? 'kick' : 'punch';
          if (style === 'kick') press = 'kick';
          if (style === 'blast') press = 'special';
        }
        game.tick([{ axis, press }]);
        i++;
      }
      duration += i / 60;
      wins += game.winner === 0;
    }
    console.log(
      ['Easy', 'Normal', 'Hard'][level],
      style,
      'wins',
      wins + '/' + games,
      'mean time',
      Math.round(duration / games) + 's',
    );
  }
}
