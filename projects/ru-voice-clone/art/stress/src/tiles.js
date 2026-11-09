var NAMES=['test_login','test_оплата','test_корзина','test_поиск','test_пароль_не_в_вики','test_экспорт_pdf','test_уведомления','test_профиль','test_скидка_20%','test_api_v2','test_отчёт_за_квартал','test_logout','test_резюме_соответствует_действительности','test_кэш_после_обеда'];
var COL={r:{f:'#ee9185',s:'#b85f57',tint:'#f8d3cd',stub:'#d8685d'},g:{f:'#9bd3a5',s:'#5f9d6e',tint:'#d5eed8',stub:'#5faa73'}};
function wrap(n,max){var tk=n.split('_'),L=[],cur='';tk.forEach(function(t,i){var p=t+(i<tk.length-1?'_':'');if(cur&&(cur+p).length>max){L.push(cur);cur=p}else cur+=p});if(cur)L.push(cur);return L}
function lines(cx,cy,L,fs,a,fill){var lh=fs*1.18,y0=cy-(L.length-1)*lh/2+fs*.34;return L.map(function(l,i){return tx(cx,y0+i*lh,fs,l,{a:a||'middle',fill:fill||INK})}).join('')}
function mark(cx,cy,s,st,col){ /* thick X or check, flat */
  var c=col||'#fbf4e2';
  if(st==='r')return '<g stroke="'+c+'" stroke-width="'+(s*.5)+'" stroke-linecap="round" fill="none"><path d="M'+(cx-s)+','+(cy-s)+' L'+(cx+s)+','+(cy+s)+' M'+(cx+s)+','+(cy-s)+' L'+(cx-s)+','+(cy+s)+'"/></g>';
  return '<g stroke="'+c+'" stroke-width="'+(s*.5)+'" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M'+(cx-s*1.05)+','+cy+' L'+(cx-s*.3)+','+(cy+s*.8)+' L'+(cx+s*1.1)+','+(cy-s*.9)+'"/></g>';
}
/* ---- layouts (1280x720) ---- */
function layout(style){
  var out=[],i;
  if(style===1){var cw=226,ch=171,gx=18,gy=18,x0=40,y0=146;
    for(i=0;i<14;i++){var r,c,span=1;
      if(i<10){r=Math.floor(i/5);c=i%5}else if(i===10){r=2;c=0}else if(i===11){r=2;c=1}else if(i===12){r=2;c=2;span=2}else{r=2;c=4}
      out.push({i:i,x:x0+c*(cw+gx),y:y0+r*(ch+gy),w:cw*span+gx*(span-1),h:ch,long:i===12})}}
  if(style===2){var cw2=215,ch2=156,g2=10,x2=360,y2=30;
    for(i=0;i<14;i++){var r2,c2,s2=1;
      if(i<12){r2=Math.floor(i/4);c2=i%4}else if(i===12){r2=3;c2=0;s2=2}else{r2=3;c2=2}
      out.push({i:i,x:x2+c2*(cw2+g2),y:y2+r2*(ch2+12),w:cw2*s2+g2*(s2-1),h:ch2,long:i===12})}}
  if(style===3){var tw=590,th=62,ty=146;
    var order=[0,1,2,3,4,5,6,7,8,9,10,11,13];
    order.forEach(function(n,k){var r3=Math.floor(k/2),c3=k%2;out.push({i:n,x:40+c3*(tw+20),y:ty+r3*(th+9),w:tw,h:th})});
    out.push({i:12,x:40,y:ty+7*(th+9),w:1200,h:th,long:true});
    out.sort(function(a,b){return a.i-b.i})}
  return out;
}
/* ---- single card, drawn at its own origin (0,0) so transforms/clips are simple ---- */
function cardSVG(style,c,st){
  var C=COL[st],w=c.w,h=c.h,n=NAMES[c.i],o='';
  if(style===1){
    o+=prect(0,0,w,h,14,C.f,C.s,7);
    o+=prect(w-52,10,40,40,10,C.tint,C.s,3)+mark(w-32,30,9,st,INK);
    var L=c.long?wrap(n,21):wrap(n,13),fs=c.long?32:28;
    o+=lines(c.long?w/2-18:w/2-12,h*.64,L,fs);
  }
  if(style===2){
    var d='M0,0 L'+(w-34)+',0 L'+w+',34 L'+w+','+h+' L0,'+h+' Z';
    o+=ppath(d,C.f,C.s,6,7)+'<path d="M'+(w-34)+',0 L'+(w-34)+',34 L'+w+',34 Z" fill="'+C.s+'"/>';
    var L2=c.long?wrap(n,20):wrap(n,13),f2=c.long?30:26;
    o+=lines(w/2-6,h*.52,L2,f2)+mark(24,h-26,10,st,INK);
  }
  if(style===3){
    o+=prect(0,0,w,h,12,C.tint,C.s,5);
    o+='<path d="M12,0 L92,0 L92,'+h+' L12,'+h+' Q0,'+h+' 0,'+(h-12)+' L0,12 Q0,0 12,0 Z" fill="'+C.stub+'"/>'+mark(46,h/2,13,st);
    o+=tx(112,h/2+10,c.long?30:28,n,{a:'start'});
  }
  return o;
}
function plaque(x,y,w,h,text,st,fs){var col=st==='g'?'#2f7d48':'#bf4437';return prect(x,y,w,h,18,PAPER,'#2d3d52',8)+tx(x+w/2,y+h/2+fs*.34,fs,text,{fill:col})}
function folderIco(x,y,s,lab){return '<g transform="translate('+x+','+y+') scale('+s+')">'+ppath('M0,14 Q0,4 10,4 L40,4 Q46,4 50,10 L56,18 L100,18 Q110,18 110,28 L110,84 Q110,94 100,94 L10,94 Q0,94 0,84 Z','#e9c36f','#a97f35',5,6)+'<rect x="12" y="38" width="86" height="38" rx="7" fill="'+PAPER+'"/>'+tx(55,66,27,lab,{fill:INK})+'</g>'}
var BG={1:'#4f6e85',2:'#e7dcc0',3:'#566b82'};
/* stage: {r:[14 states], del:0|1|2 (deletion progress), count:'14', cst:'r'|'g', folder:bool} */
function board(style,stg,pre){
  var L=layout(style),o='<rect width="1280" height="720" fill="'+BG[style]+'"/>';
  /* header / side */
  var cst=stg.cst;
  if(style===1){
    if(stg.folder)o+=folderIco(44,26,1.0,'tests');
    o+=prect(180,34,300,60,12,PAPER,'#2d3d52',5)+tx(330,74,28,'14:40 · демо 15:00',{fill:'#8b7f62'});
    o+=plaque(790,20,450,100,stg.count+' failed',cst,66);
  }
  if(style===2){
    o+='<rect x="0" y="0" width="330" height="720" fill="#35435a"/>'+tx(165,330,250,stg.count,{fill:cst==='g'?'#9bd3a5':'#ee9185'})+tx(165,410,64,'failed',{fill:'#efe7d2'});
    if(stg.folder)o+='<g transform="translate(55,470)">'+folderIco(0,0,1.4,'tests')+'</g>';
    o+=tx(165,80,30,'tests/',{fill:'#efe7d2'});
  }
  if(style===3){
    if(stg.folder)o+=folderIco(40,22,.95,'tests');
    o+=prect(170,38,300,56,12,PAPER,'#2d3d52',5)+tx(320,76,26,'14:40 · демо 15:00',{fill:'#8b7f62'});
    o+=plaque(780,18,460,104,stg.count+' failed',cst,68);
  }
  /* empty slots after deletion */
  /* cards */
  var d=stg.del||0,id=pre||'x';
  var defs='';
  var cards='';
  L.forEach(function(c){
    var st=stg.r[c.i],gone=stg.gone&&stg.gone[c.i];
    if(gone)return;
    var svg=cardSVG(style,c,st),tf='translate('+c.x+','+c.y+')';
    if(style===1){ if(d===0)cards+='<g transform="'+tf+'">'+svg+'</g>'; else cards+='<g transform="'+tf+'">'+svg+'</g>'; }
    if(style===2){
      if(d===0)cards+='<g transform="'+tf+'">'+svg+'</g>';
      else{var sw=c.w/4;for(var j=0;j<4;j++){var fall=d===1?(8+((c.i+j)%3)*8):(150+((c.i*37+j*53)%150)),sp=d===1?j*5:j*16-24;
        defs+='<clipPath id="'+id+'c'+c.i+'_'+j+'"><rect x="'+(j*sw)+'" y="-20" width="'+sw+'" height="'+(c.h+40)+'"/></clipPath>';
        cards+='<g transform="translate('+(c.x+sp)+','+(c.y+fall)+') rotate('+(d===2?((j%2?4:-4)*(1+(c.i%2))):0)+' '+(j*sw+sw/2)+' '+(c.h/2)+')" opacity="'+(d===2?.55:1)+'"><g clip-path="url(#'+id+'c'+c.i+'_'+j+')">'+svg+'</g></g>'}}
    }
    if(style===3){
      if(d===0)cards+='<g transform="'+tf+'">'+svg+'</g>';
      else{var bodyDx=d===1?(24+(c.i%3)*10):(520+(c.i%4)*40),rot=d===1?2.2:9;
        defs+='<clipPath id="'+id+'s'+c.i+'"><rect x="-10" y="-10" width="102" height="'+(c.h+20)+'"/></clipPath><clipPath id="'+id+'b'+c.i+'"><rect x="92" y="-10" width="'+(c.w+20)+'" height="'+(c.h+20)+'"/></clipPath>';
        cards+='<g transform="'+tf+'"><g clip-path="url(#'+id+'s'+c.i+')">'+svg+'</g><g transform="translate('+bodyDx+','+(d===2?(30+(c.i%3)*20):0)+') rotate('+rot+' 92 '+(c.h/2)+')" opacity="'+(d===2?.5:1)+'"><g clip-path="url(#'+id+'b'+c.i+')">'+svg+'</g></g></g>'}
    }
  });
  if(style===1&&d>0){ /* the whole board torn along a smooth S-line */
    var gl=L.filter(function(c){return !(stg.gone&&stg.gone[c.i])});
    var all=gl.map(function(c){return '<g transform="translate('+c.x+','+c.y+')">'+cardSVG(1,c,stg.r[c.i])+'</g>'}).join('');
    defs+='<clipPath id="'+id+'L"><path d="M0,130 L600,130 C690,300 560,430 660,720 L0,720 Z"/></clipPath><clipPath id="'+id+'R"><path d="M600,130 L1280,130 L1280,720 L660,720 C560,430 690,300 600,130 Z"/></clipPath>';
    var t1=d===1?'translate(-28,6) rotate(-2 300 430)':'translate(-210,250) rotate(-13 300 430)',t2=d===1?'translate(28,10) rotate(2 960 430)':'translate(210,290) rotate(13 960 430)',op=d===1?1:.55;
    cards='<g transform="'+t1+'" opacity="'+op+'"><g clip-path="url(#'+id+'L)">'+all+'</g></g><g transform="'+t2+'" opacity="'+op+'"><g clip-path="url(#'+id+'R)">'+all+'</g></g>';
  }
  return '<defs>'+defs+'</defs>'+o+cards;
}
function allr(){var a=[];for(var i=0;i<14;i++)a.push('r');return a}
function mix(n){var a=[];for(var i=0;i<14;i++)a.push(i<n?'g':'r');return a}
var STAGES=[
 {r:allr(),del:0,count:'14',cst:'r',folder:true,lab:'14 красных'},
 {r:allr(),del:1,count:'14',cst:'r',folder:true,lab:'«Да» — папку рвут'},
 {r:allr(),del:2,count:'7',cst:'r',folder:false,lab:'клочья падают'},
 {r:mix(9),del:0,count:'5',cst:'r',folder:false,lab:'карточки зеленеют по одной'},
 {r:mix(14),del:0,count:'0',cst:'g',folder:false,lab:'0 failed'}];
function strip(style,title){
  var W=2600,H=376,fw=500,fh=281,g=14,x0=(W-5*fw-4*g)/2,o='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><rect width="'+W+'" height="'+H+'" fill="#1f2638"/>';
  STAGES.forEach(function(s,i){var x=x0+i*(fw+g),y=40;
    o+='<defs><clipPath id="sc'+i+'"><rect x="'+x+'" y="'+y+'" width="'+fw+'" height="'+fh+'" rx="12"/></clipPath></defs><g clip-path="url(#sc'+i+')"><svg x="'+x+'" y="'+y+'" width="'+fw+'" height="'+fh+'" viewBox="0 0 1280 720">'+board(style,s,'s'+i+'_')+'</svg></g>';
    o+=tx(x+fw/2,y+fh+30,22,(i+1)+' · '+s.lab,{fill:'#efe7d2'});
  });
  o+=tx(20,28,22,title,{a:'start',fill:'#efe7d2'});
  return o+'</svg>';
}
