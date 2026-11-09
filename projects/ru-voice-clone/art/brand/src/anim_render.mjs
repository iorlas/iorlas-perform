// node anim_render.mjs page.html outdir nframes fps [scale] [t_only]
const {default:puppeteer}=await import('/Users/iorlas/Workspaces/iorlas-perform-video-spike/video/spike/engines/hf/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js');
import fs from 'fs';
const [,,html,out,n,fps,scale='1.5',only]=process.argv;
fs.mkdirSync(out,{recursive:true});
const b=await puppeteer.launch({executablePath:'/Users/iorlas/.cache/hyperframes/chrome/chrome-headless-shell/mac_arm-152.0.7977.30/chrome-headless-shell-mac-arm64/chrome-headless-shell',args:['--no-sandbox','--allow-file-access-from-files'],headless:true});
const p=await b.newPage();await p.setViewport({width:1280,height:720,deviceScaleFactor:+scale});
p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('file://'+html);await p.waitForFunction('window.__ok',{timeout:15000});
for(let i=0;i<+n;i++){
  if(only&&!only.split(',').includes(String(i)))continue;
  const t=i/+fps;
  await p.evaluate(t=>{document.getElementById('c').innerHTML=window.frame(t)},t);
  await p.screenshot({path:`${out}/f${String(i).padStart(3,'0')}.png`});
}
await b.close();process.exit(0);
