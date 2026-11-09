var P={ink:'#231f3a',night:'#2d2a52',indigo:'#3b3768',mauve:'#6d5d92',rose:'#d9808a',roseD:'#a85a73',apr:'#f0a874',cream:'#f6e7cc',creamD:'#cdb592',teal:'#3f8089',tealD:'#2c5b66',red:'#c8443a'};
var F="font-family:'Arial Black','Arial Rounded MT Bold',Arial;font-weight:900";
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function lerp(a,b,w){return a+(b-a)*w}
function ease(x){x=clamp(x,0,1);return x*x*(3-2*x)}
function eo(x){x=clamp(x,0,1);return 1-Math.pow(1-x,3)}
function ei(x){x=clamp(x,0,1);return x*x*x}
function bo(x){x=clamp(x,0,1);var c=1.8;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)}
function T(t,x,y,s,f,a){return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+f+'" text-anchor="'+(a||'middle')+'" style="'+F+'">'+t+'</text>'}
function RR(x,y,w,h,r,f,sh,dx,dy){dx=dx==null?14:dx;dy=dy==null?16:dy;
  return (sh?'<rect x="'+(x+dx)+'" y="'+(y+dy)+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+sh+'"/>':'')+'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>'}
function ROT(a,cx,cy,b){return '<g transform="rotate('+a+' '+cx+' '+cy+')">'+b+'</g>'}
function SVG(bg,body,defs){return '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><defs>'+(defs||'')+'</defs><rect width="1280" height="720" fill="'+bg+'"/>'+body+'</svg>'}
function hx(c){return [parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
function MIX(a,b,w){w=clamp(w,0,1);var A=hx(a),B=hx(b);return 'rgb('+Math.round(lerp(A[0],B[0],w))+','+Math.round(lerp(A[1],B[1],w))+','+Math.round(lerp(A[2],B[2],w))+')'}
var CTX=document.createElement('canvas').getContext('2d');
function TW(s,px){CTX.font="900 "+px+"px 'Arial Black',Arial";return CTX.measureText(s).width}
