import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';
const world=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(world,'renders/v4-style-proof');
const plugin=process.env.PERFORM_CHECKOUT||'/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale';
const {default:puppeteer}=await import(path.join(plugin,'video/engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js'));
const file=path.join(out,'style-motion.mp4');
const meta=JSON.parse(execFileSync('ffprobe',['-v','error','-show_format','-show_streams','-of','json',file],{encoding:'utf8'}));
const video=meta.streams.find(s=>s.codec_type==='video'),audio=meta.streams.find(s=>s.codec_type==='audio');
if(Number(meta.format.duration)!==16||video.width!==1080||video.height!==1920||Number(video.nb_frames)!==480||!audio)throw Error('unexpected encoded delivery');
const browser=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox']});
let caption;
try {
  const page=await browser.newPage();
  await page.setContent(fs.readFileSync(path.join(out,'svg/0007.svg'),'utf8'));
  await page.evaluate(()=>document.fonts.ready);
  caption=await page.evaluate(()=>{
    const node=document.querySelector('[data-caption="paper"]'),b=node.getBBox();
    return {text:node.textContent,center_x:b.x+b.width/2,frame_center_x:270,left:b.x,right:b.x+b.width,font_size:Number(node.getAttribute('font-size'))};
  });
  if(Math.abs(caption.center_x-270)>1||caption.right>540*.85||caption.left<0)throw Error('caption not centered or outside UI clearance');
} finally {await browser.close();}
const contact=JSON.parse(fs.readFileSync(path.join(out,'scene/contact-check.json')));
if(contact.max_error_px>1)throw Error('hand does not follow handle');
const report={file,sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),duration_seconds:16,frames:480,size:[1080,1920],fps:video.r_frame_rate,video_codec:video.codec_name,audio_codec:audio.codec_name,caption,max_handle_contact_error_scene_px:contact.max_error_px,rig:'proto@0.3.0',scope:'Short design and movement proof, not a complete V4 film. Walking gait and interactions are explicitly authored.'};
fs.writeFileSync(path.join(out,'verification.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(report));
