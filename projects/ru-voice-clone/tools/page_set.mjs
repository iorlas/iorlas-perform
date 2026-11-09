import fs from 'fs';
const head=fs.readFileSync('head.js','utf8');
const mk=(name,cast)=>fs.writeFileSync(name,head+`
var o='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">'+kitchen(${cast},'a')+'</svg>';document.getElementById('c').innerHTML=o;window.__ok=1;</script></body></html>`);
mk('set_empty.html','null');
mk('set_cast.html',`{mama:{pose:'stir_hold',expr:'warm_default',prop:{on:'ladle',rot:190,at:[-2,0]}},vadik:{pose:'stand_still',expr:'pretend'}}`);
