/* shared helpers for the stress storyboards. Pure string builders; rigs are used as frozen. */
var F="'Marker Felt','Marker Felt Wide',Helvetica,sans-serif";
var INK="#2c3040", PAPER="#f3ead6", PAPER_SH="#c9bd9f";
function J(x){return JSON.parse(JSON.stringify(x))}
function tx(x,y,s,t,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-family="'+F+'" font-weight="'+(o.w||700)+'" fill="'+(o.fill||INK)+'" text-anchor="'+(o.a||'middle')+'"'+(o.extra||'')+'>'+t+'</text>'}
/* paper part: ONE flat shadow shape (same outline, offset) under a flat base */
function prect(x,y,w,h,r,fill,sh,d){d=d==null?5:d;return '<rect x="'+(x+d)+'" y="'+(y+d*1.15)+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+sh+'"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'}
function ppath(d,fill,sh,dx,dy){dx=dx==null?5:dx;dy=dy==null?6:dy;return '<path d="'+d+'" transform="translate('+dx+','+dy+')" fill="'+sh+'"/><path d="'+d+'" fill="'+fill+'"/>'}
function vadik(x,y,k,o){
  var P=HF.POSES.stand_still, po=J(P);po.turn=0;po.head.yaw=o.yaw||0;po.head.tilt=o.tilt||0;po.head.dy=o.dy||0;po.head.dx=o.dx||0;
  var st={ch:"vadik_cut",uid:o.uid,pose:po,expr:J(HF.EXPR[o.expr||'neutral_anxious']),mouth:o.mouth||0,gaze:{x:o.gx||0,y:o.gy||0,cam:0},key:1,stand:false,t:o.t==null?.3:o.t,shake:{x:0,y:0,r:0}};
  return '<g transform="translate('+x+','+y+') scale('+k+')">'+HF.drawActor(st)+'</g>';
}
/* a 640x360 frame placed on the sheet; caption is a paper strip with speaker + line */
function frame(id,x,y,w,h,inner,cap,num){
  var k=w/640;
  return '<defs><clipPath id="fc'+id+'"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="14"/></clipPath></defs>'
   +'<g clip-path="url(#fc'+id+')"><svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 640 '+(h/k)+'" overflow="hidden">'+inner+'</svg>'
   +capStrip(x,y+h-46,w,cap,num)+'</g>';
}
function capStrip(x,y,w,cap,num){
  return '<rect x="'+x+'" y="'+(y-2)+'" width="'+w+'" height="52" fill="#1f2638"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="50" fill="'+PAPER+'"/>'
   +'<text x="'+(x+16)+'" y="'+(y+21)+'" font-size="14" font-family="'+F+'" font-weight="700" fill="#7a6f55">'+num+' · '+cap[0]+'</text>'
   +'<text x="'+(x+16)+'" y="'+(y+42)+'" font-size="22" font-family="'+F+'" font-weight="700" fill="'+INK+'">'+cap[1]+'</text>';
}
function sheet(title,frames){
  var W=1280,H=720,fw=622,fh=334,g=12,o='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 1280 720"><rect width="1280" height="720" fill="#1f2638"/>';
  frames.forEach(function(f,i){var x=12+(i%2)*(fw+g),y=34+Math.floor(i/2)*(fh+g);o+=frame(i,x,y,fw,fh,f.inner,f.cap,i+1)});
  o+='<text x="20" y="24" font-size="19" font-family="'+F+'" font-weight="700" fill="#efe7d2">'+title+'</text>';
  return o+'</svg>';
}
function show(svg){document.body.style.margin=0;document.body.innerHTML=svg;window.__ok=1}
