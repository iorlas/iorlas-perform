import path from 'path';
const [,, page, out, W, H, S] = process.argv;
const {default: puppeteer} = await import('/Users/iorlas/Workspaces/iorlas-perform-video-spike/video/engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js');
const b = await puppeteer.launch({executablePath: '/Users/iorlas/.cache/hyperframes/chrome/chrome-headless-shell/mac_arm-152.0.7977.30/chrome-headless-shell-mac-arm64/chrome-headless-shell', args: ['--no-sandbox','--allow-file-access-from-files'], headless: true});
const p = await b.newPage();
await p.setViewport({width: +W, height: +H, deviceScaleFactor: +(S||1)});
p.on('pageerror', e => console.log('PAGEERR', e.message));
p.on('console', m => console.log('LOG', m.text()));
await p.goto('file://' + path.resolve(page) + (process.env.HASH||''));
await p.waitForFunction('window.__ok', {timeout: 20000});
await p.screenshot({path: out}); if(process.env.OBJS){const fs=await import("fs");fs.writeFileSync(process.env.OBJS, JSON.stringify(await p.evaluate("window.__objs"),null,1));}
await b.close(); console.log('ok', out);
