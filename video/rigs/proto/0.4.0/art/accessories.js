/* Optional headwear and hand colour; absent slots leave the look's drawing unchanged. */
(function(){
var H=window.HF,U=H.PROTO.util,F=U.f,HEAD=U.HEAD;
function rgb(c){var m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c||'');if(!m)throw Error('hand tint requires a hex colour');var x=m[1];if(x.length===3)x=x.split('').map(function(c){return c+c}).join('');return [0,2,4].map(function(i){return parseInt(x.slice(i,i+2),16)})}
function hex(a){return '#'+a.map(function(n){return Math.round(n).toString(16).padStart(2,'0')}).join('')}
H.PROTO.handPaint=function(markup,tint,pal){
  if(!tint)return markup;var colour=typeof tint==='string'?tint:tint.color,k=typeof tint==='string'?1:U.cl(U.nz(tint.mix,1),0,1);rgb(colour);if(k===0)return markup;
  var colours=[pal.skin,pal.skin2,pal.skinSh];if(pal.skin)[.86,.975,.72].forEach(function(x){colours.push(U.shade(pal.skin,x))});
  var map={};colours.filter(Boolean).forEach(function(c){var target=U.shade(colour,c.toLowerCase()===pal.skin.toLowerCase()?1:U.lum(c)/Math.max(.01,U.lum(pal.skin))),a=rgb(c),b=rgb(target);map[c.toLowerCase()]=hex(a.map(function(v,i){return v+(b[i]-v)*k}))});
  return markup.replace(/\b(fill|stroke)="(#[0-9a-f]{3,6})"/gi,function(all,attr,c){return map[c.toLowerCase()]?attr+'="'+map[c.toLowerCase()]+'"':all});
};
var anchors={vadik:[-91,32,-22],mihalych:[-100,35,-37],mama:[-83,35,-15],kristina:[-84,35,-20],friend:[-84,30,-20],palych:[-94,33,-27],stas:[-81,30,-16],hooded:[-74,39,-8]};
function hat(G,ch,name){
  var opt=typeof ch.hat==='string'?{kind:ch.hat}:ch.hat;if(!opt||opt.kind==='none')return '';
  var kind=opt.kind||'beanie';if(!['beanie','cap','brim','hardhat'].includes(kind))throw Error('unknown hat: '+kind);
  var a=anchors[name]||[-1.125*HEAD,.43*HEAD*G.S.headW,-8],hd=G.pose.head||{},x=G.A.neck[0]+U.nz(hd.dx,0),y=G.A.neck[1]+U.nz(hd.dy,0),w=a[1]*(G.pose.view==='side'?.73:['paper','hooded','monster'].includes(name)&&G.pose.turn?.84:1),base=a[0]+.2*HEAD,c=opt.color||(kind==='hardhat'?'#e6b33f':ch.accent||'#527c86'),band=opt.band||U.shade(c,.75),s='';
  if(kind==='brim')s='<path d="M'+F(-w*.78)+','+F(base)+' L'+F(-w*.72)+','+F(base-.45*HEAD)+' Q0,'+F(base-.55*HEAD)+' '+F(w*.72)+','+F(base-.45*HEAD)+' L'+F(w*.78)+','+F(base)+'Z" fill="'+c+'"/><path d="M'+F(-w*.77)+','+F(base-.11*HEAD)+' H'+F(w*.77)+' V'+F(base)+' H'+F(-w*.77)+'Z" fill="'+band+'"/><ellipse cx="0" cy="'+F(base)+'" rx="'+F(w*1.35)+'" ry="'+F(.065*HEAD)+'" fill="'+c+'"/>';
  else{
    s='<path d="M'+F(-w)+','+F(base)+' C'+F(-w-.02*HEAD)+','+F(base-.6*HEAD)+' '+F(w+.02*HEAD)+','+F(base-.6*HEAD)+' '+F(w)+','+F(base)+'Z" fill="'+c+'"/>';
    if(kind==='beanie')s+='<path d="M'+F(-w-.02*HEAD)+','+F(base-.08*HEAD)+' Q0,'+F(base+.02*HEAD)+' '+F(w+.02*HEAD)+','+F(base-.08*HEAD)+' V'+F(base+.07*HEAD)+' Q0,'+F(base+.17*HEAD)+' '+F(-w-.02*HEAD)+','+F(base+.07*HEAD)+'Z" fill="'+band+'"/>';
    if(kind==='cap')s+='<path d="M'+F(-w*.2)+','+F(base-.015*HEAD)+' Q'+F(w*1.1)+','+F(base-.07*HEAD)+' '+F(w*1.6)+','+F(base+.06*HEAD)+' Q'+F(w*.8)+','+F(base+.17*HEAD)+' '+F(-w*.2)+','+F(base+.07*HEAD)+'Z" fill="'+band+'"/>';
    if(kind==='hardhat')s+='<path d="M-3,'+F(base-.42*HEAD)+' Q0,'+F(base-.49*HEAD)+' 3,'+F(base-.42*HEAD)+' L4,'+F(base)+' H-4Z" fill="'+U.shade(c,1.2)+'"/><rect x="'+F(-w*1.13)+'" y="'+F(base-.03*HEAD)+'" width="'+F(w*2.26)+'" height="'+F(.1*HEAD)+'" rx="3" fill="'+band+'"/>';
  }
  return '<g data-slot="hat" transform="translate('+F(x)+','+F(y)+') rotate('+F(U.nz(hd.tilt,0))+' 0 '+F(a[2])+')">'+s+'</g>';
}
for(var name in H.LOOKS)(function(name){var parts=H.LOOKS[name].parts,original=parts.head;
  parts.head=function(G,ch,st){if(!ch.hat||ch.hat==='none'||ch.hat.kind==='none')return original(G,ch,st);
    return original(G,Object.assign({},ch,{hat:null}),st)+hat(G,ch,name)};
})(name);
})();
