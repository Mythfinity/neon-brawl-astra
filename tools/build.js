import { build } from 'esbuild';
import { readFile, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { roster } from '../src/roster.js';

await mkdir('assets/fonts', { recursive: true });
await mkdir('assets/licenses', { recursive: true });
await mkdir('output', { recursive: true });
const fonts = { 'russo-one': 400, 'chakra-petch': 700, 'press-start-2p': 400 };
for (const [family, weight] of Object.entries(fonts)) {
  const dir = 'node_modules/@fontsource/' + family;
  await copyFile(
    dir + '/files/' + family + '-latin-' + weight + '-normal.woff2',
    'assets/fonts/' + family + '.woff2',
  );
  await copyFile(dir + '/LICENSE', 'assets/licenses/' + family + '.txt');
}
await build({ entryPoints: ['src/main.js'], bundle: true, outfile: 'game.js', target: 'es2020' });
const dataURL = async (path, type) => 'data:' + type + ';base64,' + (await readFile(path)).toString('base64');
let html = await readFile('index.html', 'utf8');
let css = await readFile('game.css', 'utf8');
for (const family of Object.keys(fonts)) {
  const path = 'assets/fonts/' + family + '.woff2';
  css = css.replaceAll(path, await dataURL(path, 'font/woff2'));
  const license = await readFile('assets/licenses/' + family + '.txt', 'utf8');
  css += '\n/* ' + license + ' */\n';
}
const images = {};
for (const name of ['logo', 'portraits', 'stage', 'aerial', ...roster]) {
  const path = 'assets/' + name + '.webp';
  const data = await dataURL(path, 'image/webp');
  if (name === 'logo') html = html.replaceAll(path, data);
  else if (name === 'portraits') css = css.replaceAll(path, data);
  else images[name] = data;
}
html = html.replace('<link rel="stylesheet" href="game.css">', () => '<style>' + css + '</style>');
const js = await readFile('game.js', 'utf8');
html = html
  .replace('<script src="game.js" defer></script>', '')
  .replace(
    '</body>',
    () => '<script>window.bundledArt=' + JSON.stringify(images) + ';\n' + js + '</script></body>',
  );
await writeFile('output/Neon-Brawl.html', html);
console.log('Built game.js and portable output/Neon-Brawl.html');
