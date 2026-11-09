import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const out=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../comparisons/2026-11-09');
const {default:puppeteer}=await import('/Users/iorlas/Workspaces/iorlas-perform/.claude/worktrees/world-scale/video/engine/node_modules/puppeteer-core/lib/esm/puppeteer/puppeteer-core.js');
const browser=await puppeteer.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
try {
  const page=await browser.newPage();
  await page.setViewport({width:1440,height:1100});
  await page.goto('http://127.0.0.1:55658/do-vesny/comparisons/2026-11-09/index.html');
  await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=1),{timeout:30000});
  await page.click('[data-time="72"]');
  await page.waitForFunction(()=>{const v=document.querySelector('video');return !v.paused&&v.currentTime>=72&&v.readyState>=2},{timeout:30000});
  await page.click('[data-player="1"]');
  await page.waitForFunction(()=>{const v=[...document.querySelectorAll('video')];return v[0].paused&&!v[1].paused&&v[2].paused&&v[1].readyState>=2},{timeout:30000});
  const check=await page.evaluate(()=>[...document.querySelectorAll('video')].map(v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight,paused:v.paused,currentTime:v.currentTime,error:v.error?.message??null})));
  if(check.some(v=>v.duration!==180||v.width!==1080||v.height!==1920||v.error)||check[1].currentTime<72||check[1].currentTime>78)throw Error(JSON.stringify(check));
  await page.screenshot({path:path.join(out,'player-review.png'),fullPage:true});
  fs.writeFileSync(path.join(out,'player-check.json'),JSON.stringify({pass:true,checkedAt:new Date().toISOString(),videos:check},null,2)+'\n');
  console.log(JSON.stringify(check));
} finally {await browser.close();}
