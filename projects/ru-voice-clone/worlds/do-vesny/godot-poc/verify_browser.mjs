import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import puppeteer from '/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js';
const root=path.dirname(fileURLToPath(import.meta.url));
const browser=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try{
 const page=await browser.newPage();await page.setViewport({width:1280,height:1000});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:55658/do-vesny/godot-poc/';
 await page.goto(base+'library.html');
 await page.waitForFunction(()=>document.querySelectorAll('#list button').length===17);
 await page.waitForFunction(()=>document.querySelector('#details').textContent.includes('smartphone'));
 await page.screenshot({path:path.join(root,'renders/library-browser.png'),fullPage:true});
 await page.goto(base+'index.html');
 await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
 await page.evaluate(()=>{const v=document.querySelector('video');v.currentTime=5.7;return v.play()});
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2&&!v.paused});
 const video=await page.evaluate(()=>{const v=document.querySelector('video');return {duration:v.duration,width:v.videoWidth,height:v.videoHeight,time:v.currentTime,error:v.error?.message??null}});
 if(video.duration!==12||video.width!==1280||video.height!==720||video.time<5.7||video.error||errors.length)throw Error(JSON.stringify({video,errors}));
 fs.writeFileSync(path.join(root,'renders/browser-check.json'),JSON.stringify({pass:true,objects:17,video,errors},null,2)+'\n');
 console.log(JSON.stringify({objects:17,video,errors}));
}finally{await browser.close()}
