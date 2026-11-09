// Bare skulls through actual head frames. Instrumentation is in-memory; production art is unchanged.
// node skull_qa.mjs OUT_DIR
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import{fileURLToPath}from 'node:url';
const rig=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),out=process.argv[2];if(!out)throw Error('usage: skull_qa.mjs OUT_DIR');fs.mkdirSync(out,{recursive:true});
const man=JSON.parse(fs.readFileSync(path.join(rig,'rig.json'),'utf8')),window={};
for(const file of [man.module.file,...man.module.also]){
 let source=fs.readFileSync(path.join(rig,file),'utf8');
 if(file.endsWith('/vadik.js'))source=source.replace('var Pt={};',`P.head=function(S){return '<path d="'+P.skull(S)+'"/>'};['ear','hair','face','glasses','nose','tuft'].forEach(function(n){P[n]=function(){return ''}});var Pt={};`);
 if(file.endsWith('/mama.js'))source=source.replace('var Pt={};',`PF.skull=function(){return m2frame('<path d="'+M2SK+'"/>')};PF.ear=PF.hair_front=function(){return ''};PF.head_profile=function(){return m2frame('<g transform="translate('+M2PX+',0)"><path d="'+M2PRO+'"/></g>')};var Pt={};`);
 vm.runInNewContext(source,{window});
}
const H=window.HF;let sheet='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="500"><rect width="1200" height="500" fill="#eee9df"/>';
for(const[i,look]of ['vadik','mama'].entries())for(const[j,pose]of ['stand','stand_side'].entries()){
 const ch=H.PROTO.character({look}),p=H.PROTO.resolvePose(ch,pose),G=H.PROTO.geometry(ch,p);G.pose=p;G.uid=look+j;
 const head=H.LOOKS[look].parts.head(G,ch,{ex:H.LOOKS[look].expr.neutral,uid:G.uid,mouth:0,t:0}),m=head.match(/<path d="([^"]+)"/);
 if(!m)throw Error('skull missing');const groups=head.slice(0,m.index).match(/<\/?g\b[^>]*>/g)||[],depth=groups.reduce((n,g)=>n+(g.startsWith('</')?-1:1),0),bare=groups.join('')+`<path d="${m[1]}" fill="#e2bd98"/>`+'</g>'.repeat(depth);
 fs.writeFileSync(path.join(out,`${look}_${pose}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" width="220" height="200" viewBox="-110 -140 220 200">${bare}</svg>`);
 const eye=look==='vadik'?(-62-28)*64/130:-15.4-45*.7;
 sheet+=`<g transform="translate(${160+j*300+i*600},390) scale(3)">${bare}<path d="M-55,${eye} H55" stroke="#b0564c" stroke-width=".4" stroke-dasharray="2 2"/></g><text x="${20+i*600+j*300}" y="35" font-family="sans-serif" font-size="22" fill="#344452">${look==='vadik'?'Vadik':'Mama'} · ${j?'Profile skull':'Front skull'}</text>`;
}
fs.writeFileSync(path.join(out,'sheet.svg'),sheet+'</svg>');
