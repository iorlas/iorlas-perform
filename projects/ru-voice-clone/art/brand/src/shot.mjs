// usage: node shot.mjs scale transparent in.html out.png w h [in out w h ...]
const {default:puppeteer}=await import('/Users/iorlas/Workspaces/iorlas-perform-video-spike/video/spike/engines/hf/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js');
const [,,scale,transp,...rest]=process.argv;
const b=await puppeteer.launch({executablePath:'/Users/iorlas/.cache/hyperframes/chrome/chrome-headless-shell/mac_arm-152.0.7977.30/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files'],headless:true});
for(let i=0;i<rest.length;i+=4){const [html,out,w,h]=rest.slice(i,i+4);
 const p=await b.newPage();await p.setViewport({width:+w,height:+h,deviceScaleFactor:+scale});
 await p.goto('file://'+html);await new Promise(r=>setTimeout(r,200));
 await p.screenshot({path:out,omitBackground:transp==='1'});await p.close();}
await b.close();process.exit(0);
