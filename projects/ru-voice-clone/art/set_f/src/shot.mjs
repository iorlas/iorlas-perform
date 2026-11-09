import puppeteer from '/Users/iorlas/Workspaces/iorlas-perform-video-spike/video/engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const b=await puppeteer.launch({executablePath:'/Users/iorlas/.cache/hyperframes/chrome/chrome-headless-shell/mac_arm-152.0.7977.30/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--no-sandbox']});
const p=await b.newPage(); const d=process.cwd()+'/pages/';
for(const k of ['wide','medium','insert','empty']){await p.setViewport({width:1280,height:720});await p.goto('file://'+d+k+'.html');await p.screenshot({path:d+k+'.png'});}
await p.setViewport({width:1920,height:1180});await p.goto('file://'+d+'sheet.html');await p.screenshot({path:d+'sheet.png',clip:{x:0,y:0,width:1920,height:1180}});
await b.close();
