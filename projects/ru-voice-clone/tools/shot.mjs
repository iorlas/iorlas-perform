const {default:puppeteer}=await import('/Users/iorlas/Workspaces/iorlas-perform-video-spike/video/spike/engines/hf/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js');
const [,,html,out,w,h]=process.argv;
const b=await puppeteer.launch({executablePath:'/Users/iorlas/.cache/hyperframes/chrome/chrome-headless-shell/mac_arm-152.0.7977.30/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files'],headless:true});
const p=await b.newPage();await p.setViewport({width:+w,height:+h});
p.on('pageerror',e=>console.log('PAGEERR',e.message));p.on('console',m=>console.log(m.text()));
await p.goto('file://'+html);await p.waitForFunction('window.__ok',{timeout:20000});
await p.screenshot({path:out});await b.close();console.log('ok');
