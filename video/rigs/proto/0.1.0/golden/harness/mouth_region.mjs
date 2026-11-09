// QA-only helpers: retain exact source comparisons outside the intentionally revised Kristina mouth.
export function withoutMouth(svg){
 let start=svg.indexOf('<g data-slot="mouth"');
 while(start>=0){
  let depth=0,end=-1;const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=start;
  for(let m;(m=tags.exec(svg));){if(m[0].startsWith('</'))depth--;else if(!m[0].endsWith('/>'))depth++;if(depth===0){end=tags.lastIndex;break}}
  if(end<0)throw Error('unbalanced mouth region');
  svg=svg.slice(0,start)+svg.slice(end);start=svg.indexOf('<g data-slot="mouth"');
 }return svg;
}
export function sourceWithoutKristinaMouth(src){
 const signature='function mouthF(CH,X,e,mouth){';if(!src.includes(signature))throw Error('source mouth signature changed');
 src=src.replaceAll(signature,signature+"if(CH===CHW)return ''; ");
 const a=src.indexOf('/* lips in profile */'),b=src.indexOf('/* hair front */',a);
 if(a<0||b<a)throw Error('source profile mouth markers changed');
 return src.slice(0,a)+"if(CH!==CHW){"+src.slice(a,b)+'}\n'+src.slice(b);
}
