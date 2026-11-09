var F="'Marker Felt','Marker Felt Wide',Helvetica,sans-serif";
function J(x){return JSON.parse(JSON.stringify(x))}
function tx(x,y,s,t,fill,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-family="'+F+'" font-weight="'+(o.w||700)+'" fill="'+fill+'" text-anchor="'+(o.a||'middle')+'"'+(o.extra||'')+'>'+t+'</text>'}
/* paper part: flat base + ONE flat shadow shape (same outline, offset) */
function prect(x,y,w,h,r,fill,sh,d){d=d==null?4:d;var s=sh?'<rect x="'+(x+d)+'" y="'+(y+d*1.15)+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+sh+'"/>':'';return s+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+fill+'"/>'}
function ppath(d,fill,sh,dx,dy){dx=dx==null?4:dx;dy=dy==null?5:dy;return (sh?'<path d="'+d+'" transform="translate('+dx+','+dy+')" fill="'+sh+'"/>':'')+'<path d="'+d+'" fill="'+fill+'"/>'}
function leaf(x,y,a,len,w,f1,f2){a=a*Math.PI/180;var tx_=x+Math.cos(a)*len,ty=y-Math.sin(a)*len,mx=(x+tx_)/2,my=(y+ty)/2,nx=-Math.sin(a)*w,ny=-Math.cos(a)*w;
 var d1='M'+x+' '+y+' Q'+(mx+nx).toFixed(1)+' '+(my-ny).toFixed(1)+' '+tx_.toFixed(1)+' '+ty.toFixed(1)+' Q'+(mx-nx).toFixed(1)+' '+(my+ny).toFixed(1)+' '+x+' '+y+'Z';
 var d2='M'+x+' '+y+' Q'+(mx+nx).toFixed(1)+' '+(my-ny).toFixed(1)+' '+tx_.toFixed(1)+' '+ty.toFixed(1)+' L'+x+' '+y+'Z';
 return '<path d="'+d1+'" fill="'+f1+'"/><path d="'+d2+'" fill="'+f2+'"/>'}
var C={wall:"#dde2d3",wallS:"#cfd6c4",rail:"#bcc4ae",wain:"#ced5c3",floor:"#c9cfd0",floorS:"#b4bcbf",
 tableTop:"#a07a55",tableEdge:"#7e5c3e",tableFront:"#8c6846",wood:"#b79569",woodS:"#957250",cream:"#fbf6e6",creamS:"#cbc2a6",
 ink:"#5a4638",red:"#b5483a",green:"#8fd3a0",navy:"#33415a",steel:"#aab8c0",steelS:"#8d9ca5",khaki:"#6f7f55",khakiS:"#556342",
 tape:"#f5f3e8",dark:"#3b4254",terra:"#d9a07f",terraS:"#c08868",leaf:"#7da46a",leafS:"#61894f",mus:"#ebb64e",rose:"#e0a9a6",roseS:"#c78986",mint:"#bfe6c6"};
