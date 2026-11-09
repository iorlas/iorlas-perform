import json,os
T=r'''<!doctype html><meta charset=utf-8><style>html,body{margin:0}svg{display:block}</style><div id=c></div><script src="anim_common.js"></script>
<script>
var CFG=__CFG__;
var W1=CFG.W1,L='СЕНЬОР',LS=CFG.LS,SZ=[105,125,95,130,105,140].map(function(v){return v*LS}),ROT=[-9,6,-12,8,-5,11],DY=[0,-12,8,-14,6,-18].map(function(v){return v*LS}),GAP=12*LS;
var COL=CFG.COL,JS=CFG.JS,JY=CFG.JY,BY=CFG.BY,SC=CFG.SC||1;
var XS=[],X=0,wid=[];
(function(){for(var i=0;i<6;i++){wid.push(TW(L[i],SZ[i]));}var tot=0;for(var i=0;i<6;i++)tot+=wid[i]+GAP;tot-=GAP;X=CFG.CX-tot/2;
  for(var i=0;i<6;i++){XS.push(X+wid[i]/2);X+=wid[i]+GAP}})();
function OT(c,x,y,sz,f){return '<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+f+'" stroke="'+P.ink+'" stroke-width="11" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" style="'+F+'">'+c+'</text>'}
function marker(x,y,op){return '<g opacity="'+op+'" transform="translate('+x+','+y+') rotate(-32)"><path d="M0 0 L46 -16 L46 16 Z" fill="'+P.cream+'"/>'+RR(46,-20,210,40,12,P.teal,P.tealD,6,8)+RR(256,-20,64,40,12,P.ink)+'</g>'}
function back(){__BACK__}
function pos(t){
  var w1=TW(W1,JS),x0=CFG.CX-w1/2-12,x1=CFG.CX+w1/2+12,sy=JY-JS*0.4;
  var K=[[0.0,1420,150],[0.4,x0,sy],[0.8,x1,sy+6],[0.95,XS[0]-40,BY-60]];
  for(var i=0;i<6;i++)K.push([0.95+0.15*(i+1),XS[i]+wid[i]/2*0.7,BY-50+DY[i]+((i%2)?-30:10)]);
  K.push([2.0,CFG.CX+380,BY+40],[2.15,CFG.CX+400,BY-80],[2.3,CFG.CX+380,BY+60],[2.7,1500,-80]);
  for(var i=1;i<K.length;i++)if(t<=K[i][0]){var a=ease((t-K[i-1][0])/(K[i][0]-K[i-1][0]));return [lerp(K[i-1][1],K[i][1],a),lerp(K[i-1][2],K[i][2],a)]}
  return [K[K.length-1][1],K[K.length-1][2]]}
function frame(t){
  t=t/0.62;
  var w1=TW(W1,JS),sx0=CFG.CX-w1/2-12,sx1=CFG.CX+w1/2+12,sy=JY-JS*0.4;
  var b=back();
  var sa=clamp((t-0.4)/0.4,0,1);
  if(sa>0)b+='<clipPath id="s"><rect x="'+(sx0-10)+'" y="'+(sy-60)+'" width="'+((sx1-sx0+20)*sa)+'" height="120"/></clipPath><g clip-path="url(#s)" transform="rotate(-3 '+CFG.CX+' '+sy+')">'+RR(sx0,sy-8,sx1-sx0,16,8,P.red)+'</g>';
  for(var i=0;i<6;i++){var t0=1.0+0.15*i,a=clamp((t-t0)/0.1,0,1);if(a<=0)continue;var sc=bo(a)*0.5+0.5*a;
    var jig=a>=1?4*Math.sin(t*13+i*1.3):0,jy=a>=1?3*Math.sin(t*17+i):0;
    b+='<g transform="translate('+XS[i]+','+(BY+DY[i]+jy)+') rotate('+(ROT[i]+jig)+') scale('+sc+')"><g transform="translate(8,10)" opacity="0.9">'+OT(L[i],0,0,SZ[i],P.ink)+'</g>'+OT(L[i],0,0,SZ[i],COL[i])+'</g>'}
  var ea=clamp((t-1.95)/0.12,0,1);
  if(ea>0){var s=bo(ea)*0.5+0.5*ea;b+='<g transform="translate('+(X+40)+','+(BY-60*LS)+') rotate(10) scale('+(s*LS)+')">'+RR(-12,-120,30,110,15,P.red)+RR(-12,14,30,30,15,P.red)+'</g>'}
  for(var k=0;k<4;k++){var g=CFG.G[k],ga=clamp((t-(2.05+0.08*k))/0.12,0,1);if(ga>0){var q=bo(ga)*0.5+0.5*ga,w=Math.sin(t*10+k)*4;
    b+='<g transform="translate('+g[1]+','+g[2]+') rotate('+(g[6]+w)+') scale('+q+')">'+(CFG.STK?RR(-56,-56,112,112,22,g[4],P.ink,8,10):'')+(CFG.STK?T(g[0],0,g[3]*0.35,g[3]*0.8,P.ink):'<g transform="translate(6,8)">'+OT(g[0],0,0,g[3],P.ink)+'</g>'+OT(g[0],0,0,g[3],g[4]))+'</g>'}}
  var m=pos(t),mo=t<2.55?1:1-ease((t-2.55)/0.15);
  return SVG(P.indigo,b+marker(m[0],m[1],mo))}
window.frame=frame;window.__ok=1;
</script>
'''
GL=lambda cols,pos:[[ '&lt;/&gt;',pos[0][0],pos[0][1],56,cols[0],0,-8],['{ }',pos[1][0],pos[1][1],64,cols[1],0,7],['&gt;_',pos[2][0],pos[2][1],64,cols[2],0,6],[';',pos[3][0],pos[3][1],90,cols[3],0,-6]]
C=lambda s:"'+"+s+"+'"
V={}
# A terminal
V['term']=dict(cfg=dict(W1='level = "ДЖУНИОР"',LS=0.95,JS=54,JY=275,BY=420,CX=640,COL=['P.red','P.apr','P.teal','P.rose','P.cream','P.apr'],G=GL(['P.apr','P.teal','P.rose','P.red'],[(235,215),(1045,215),(235,520),(1045,520)])),
 back="""var b=RR(150,90,980,500,36,P.night,P.ink)+RR(150,90,980,70,36,P.mauve)+RR(150,128,980,32,0,P.mauve)+RR(190,110,30,30,8,P.red)+RR(235,110,30,30,8,P.apr)+RR(280,110,30,30,8,P.teal);
b+=T('$ vadik --level',300,212,30,P.creamD,'start');
b+=T(W1,640,JY,JS,P.creamD)+T('ВАДИК',640,556,96,P.cream);return b;""")
# B post-it on monitor
V['postit']=dict(cfg=dict(W1='ДЖУНИОР',LS=0.9,JS=80,JY=290,BY=435,CX=640,COL=['P.red','P.teal','P.rose','P.mauve','P.cream','P.red'],G=GL(['P.apr','P.teal','P.rose','P.red'],[(205,185),(1075,185),(205,520),(1075,520)])),
 back="""var b=RR(110,50,1060,540,44,P.night,P.ink)+RR(150,90,980,460,24,P.indigo);
var rows=[[190,120,260],[190+60,160,200],[190,200,300],[190+60,240,180],[190,280,340],[190,320,240],[190+60,360,280],[190,400,200]];
for(var i=0;i<rows.length;i++){b+=RR(rows[i][0],rows[i][1],rows[i][2],26,13,i%3==0?P.mauve:(i%3==1?P.tealD:P.night))}
b+=RR(520,590,240,50,0,P.mauve)+RR(420,628,440,36,18,P.mauve,P.ink);
b+='<g transform="rotate(-3 640 330)">'+RR(290,140,700,430,14,P.apr,P.roseD,14,16)+T(W1,640,JY,JS,P.roseD)+T('ВАДИК',640,540,100,P.ink)+'</g>';return b;""")
# C laptop lid with stickers
V['lid']=dict(cfg=dict(W1='ДЖУНИОР',LS=0.95,JS=84,JY=290,BY=435,CX=640,STK=True,COL=['P.red','P.teal','P.rose','P.mauve','P.night','P.red'],G=GL(['P.apr','P.teal','P.rose','P.apr'],[(255,215),(1025,215),(255,520),(1025,520)])),
 back="""var b=RR(150,90,980,500,52,P.cream,P.ink)+RR(520,560,240,26,13,P.creamD);
b+='<g transform="rotate(-3 640 280)">'+RR(380,205,520,110,10,P.creamD)+T(W1,640,JY,JS,P.roseD)+'</g>';
b+=T('ВАДИК',640,550,100,P.ink);return b;""")
# D mug
V['mug']=dict(cfg=dict(W1='ДЖУНИОР',LS=0.72,JS=62,JY=285,BY=415,CX=560,COL=['P.red','P.apr','P.rose','P.mauve','P.apr','P.red'],G=GL(['P.apr','P.teal','P.rose','P.red'],[(190,160),(1110,160),(190,560),(1110,560)])),
 back="""var b=RR(850,215,170,260,70,P.tealD)+RR(895,265,95,160,38,P.indigo)+RR(260,110,600,490,70,P.teal,P.ink,14,16);
b+=RR(290,200,540,110,12,P.cream)+T(W1,560,JY,JS,P.roseD)+T('ВАДИК',560,545,92,P.cream);return b;""")
# E badge
V['badge']=dict(cfg=dict(W1='ДЖУНИОР',LS=0.8,JS=68,JY=410,BY=535,CX=640,COL=['P.red','P.teal','P.rose','P.mauve','P.apr','P.red'],G=GL(['P.apr','P.teal','P.rose','P.red'],[(190,200),(1090,200),(190,560),(1090,560)])),
 back="""var b='<path d="M500 0 L560 0 L650 160 L590 160 Z" fill="'+P.teal+'"/><path d="M780 0 L720 0 L650 160 L710 160 Z" fill="'+P.tealD+'"/>';
b+=RR(300,110,680,540,40,P.cream,P.ink)+RR(570,130,140,26,13,P.indigo)+RR(300,190,680,110,0,P.teal)+T('ВАДИК',640,272,86,P.cream);
b+=T('УРОВЕНЬ',640,334,26,P.creamD)+T(W1,640,JY,JS,P.roseD);return b;""")
for n,v in V.items():
    cfg=json.dumps(v['cfg'],ensure_ascii=False)
    for c in ['P.red','P.apr','P.teal','P.rose','P.cream','P.mauve','P.night']: cfg=cfg.replace('"%s"'%c,c)
    open('anim_it_%s.html'%n,'w').write(T.replace('__CFG__',cfg).replace('__BACK__',v['back']))
print(list(V))
