// node stills.mjs <outDir> <scale> <frame,frame,...>  — quick layout check
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
const [,, dir, scale, list] = process.argv, browserExecutable = process.env.CHROME;
const serveUrl = await bundle({entryPoint: new URL('./src/index.ts', import.meta.url).pathname});
const composition = await selectComposition({serveUrl, id: 'Qard', browserExecutable});
const q = list.split(',').map(Number);
const b = await openBrowser('chrome', {browserExecutable});
await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const frame = q.shift(); await renderStill({serveUrl, composition, frame, puppeteerInstance: b, browserExecutable, scale: +scale, output: `${dir}/f${String(frame).padStart(4, '0')}.png`}); } }));
await b.close({silent: true});
