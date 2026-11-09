import fs from 'fs';
const head=fs.readFileSync('head.js','utf8');
const body=`
var W=1280,H=720,FONT="'Marker Felt','Marker Felt Wide',Helvetica,sans-serif";
function rr(x,y,w,h,r,f,x2){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+(x2||'')+'/>'}
function tx(x,y,s,t,f,a,w){return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+f+'" text-anchor="'+(a||'middle')+'" font-family="'+FONT+'" '+(w||'')+'>'+t+'</text>'}
var MAMA_CALL={mama:{pose:'phone_ear',expr:'warm_default',prop:{on:'phone',rot:-10}}};
function office(){
 var s='<rect width="1280" height="720" fill="#dfe6ee"/><rect y="0" width="1280" height="26" fill="#cbd5e1"/><rect y="560" width="1280" height="160" fill="#b9c1ce"/><rect y="690" width="1280" height="30" fill="#a8b1c0"/>';
 // office window left with towers
 s+=rr(40,90,250,320,8,'#f5f7fa')+rr(54,104,222,292,2,'#d4e6f0')+'<rect x="60" y="250" width="70" height="146" fill="#b3c6d6"/><rect x="136" y="200" width="60" height="196" fill="#9fb4c7"/><rect x="202" y="280" width="68" height="116" fill="#b3c6d6"/>'+rr(160,120,80,20,10,'#fff')+'<rect x="161" y="104" width="8" height="292" fill="#f5f7fa"/>';
 // partition + poster + whiteboard
 s+=rr(330,110,150,110,6,'#fff')+rr(340,120,130,90,3,'#e8eef5')+tx(405,152,15,'КАЧЕСТВО —','#3f5a7a')+tx(405,174,15,'ЭТО МЫ','#3f5a7a')+'<rect x="372" y="188" width="66" height="10" fill="#79b08f"/>';
 s+='<path d="M296 100 h20 v300 h-20Z" fill="#c4cedb"/>';
 // desk
 s+='<path d="M334 641 H800 L826 676 H308Z" fill="#a8b1c0"/><rect x="350" y="470" width="440" height="171" fill="#6f86a3"/><rect x="680" y="470" width="110" height="171" fill="#5f7592"/><rect x="340" y="458" width="460" height="18" rx="4" fill="#d6c3a5"/><rect x="340" y="470" width="460" height="6" fill="#bda987"/>';
 // monitor with green check
 s+=rr(470,334,200,124,8,'#3e4655')+rr(480,344,180,92,3,'#e9fbef')+'<path d="M520 392 l24 24 l60 -50" stroke="#46a56b" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'+rr(556,458,28,10,2,'#3e4655')+rr(530,462,80,6,3,'#3e4655')+
   rr(484,348,24,20,2,'#f7e27a')+rr(630,350,24,20,2,'#f4b0c0');
 s+=rr(520,444,100,10,4,'#e8edf3')+rr(660,432,28,28,5,'#e2845f')+rr(682,438,10,16,4,'#e2845f')+rr(370,440,70,18,4,'#e8edf3')+rr(376,430,60,12,3,'#f7e27a');
 s+='<path d="M700 458 q10 -34 -8 -56 q18 -16 22 -40 q18 26 4 56 q10 20 -6 40Z" fill="#7da46a"/><rect x="684" y="440" width="44" height="18" fill="#d9d3c6"/>';
 return s}
function vadik(){return '<g transform="translate(200,262) scale(.62)">'+vad('hold_receiver','neutral_anxious')+'</g>'}
function crop(x,y,w,h,vb,id,pose){return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+vb+'" overflow="hidden" preserveAspectRatio="xMidYMid slice">'+kitchen(MAMA_CALL,id)+'</svg>'}
function panelA(){
 var s=office();
 // warm spill from the kitchen light: flat paper blob on the wall + warm patch on desk
 s+=rr(716,48,540,430,40,'#f6d5b0','fill-opacity=".55"')+'<path d="M740 458 H1000 L1020 470 H760Z" fill="#f6d5b0" fill-opacity=".8"/>';
 s+=vadik();
 s+='<rect x="768" y="86" width="470" height="366" rx="30" fill="#6e7e96" fill-opacity=".55"/>';
 s+=rr(756,72,470,366,30,'#fff8ea');
 s+='<clipPath id="ca"><rect x="774" y="90" width="434" height="330" rx="20"/></clipPath><g clip-path="url(#ca)">'+crop(774,90,434,330,'205 160 440 330','ia')+'</g>';
 s+=rr(790,404,142,52,14,'#e2845f')+rr(790,404,142,16,14,'#eca083')+tx(861,442,34,'Мама','#fff8ea');
 return s}
function panelB(rot,sc,ox,oy){
 var s=office();
 var T='translate('+ox+','+oy+') rotate('+rot+' 1013 340) translate(1013,340) scale('+sc+') translate(-1013,-340)';
 s+='<g transform="'+T+'">'+rr(826,24,360,640,56,'#f6d5b0','fill-opacity=".55"')+'</g>';
 s+=vadik();
 var id='cb'+Math.round(rot*10+sc*100);
 s+='<g transform="'+T+'">'+rr(880,78,290,560,40,'#3b4252','fill-opacity=".5"')+rr(868,60,290,560,40,'#2f3544')+
   '<clipPath id="'+id+'"><rect x="878" y="70" width="270" height="540" rx="32"/></clipPath><g clip-path="url(#'+id+')">'+
   rr(878,70,270,540,0,'#fff8ea')+'<svg x="878" y="150" width="270" height="360" viewBox="255 165 300 400" overflow="hidden" preserveAspectRatio="xMidYMid slice">'+kitchen(MAMA_CALL,id)+'</svg>'+
   tx(1013,112,40,'Мама','#9b3a2b')+tx(1013,138,17,'звонит…','#8a6a58')+
   rr(878,510,270,100,0,'#fff8ea')+rr(898,526,98,64,20,'#d9533f')+rr(1030,526,98,64,20,'#6bb27f')+tx(947,568,26,'нет','#fff8ea')+tx(1079,568,26,'да','#fff8ea')+'</g>'+rr(958,76,90,10,5,'#2f3544')+'</g>';
 return s}
function panelC(){
 var s=office();
 s+=rr(700,40,560,460,60,'#f6d5b0','fill-opacity=".5"');
 s+=vadik();
 // bubble: shadow, paper, picture; tail points to Vadik receiver/ear
 var bub='M790 70 H1210 Q1244 70 1244 104 V396 Q1244 430 1210 430 H900 L630 330 L810 430 H790 Q756 430 756 396 V104 Q756 70 790 70Z';
 s+='<g transform="translate(12,14)"><path d="M790 70 H1210 Q1244 70 1244 104 V396 Q1244 430 1210 430 H790 Q756 430 756 396 V292 L420 262 L756 228 V104 Q756 70 790 70Z" fill="#6e7e96" fill-opacity=".55"/></g>';
 s+='<path d="M790 70 H1210 Q1244 70 1244 104 V396 Q1244 430 1210 430 H790 Q756 430 756 396 V292 L420 262 L756 228 V104 Q756 70 790 70Z" fill="#fff8ea"/>';
 s+='<clipPath id="cc"><rect x="776" y="90" width="448" height="320" rx="22"/></clipPath><g clip-path="url(#cc)">'+crop(776,90,448,320,'205 160 440 310','ic')+'</g>';
 s+=rr(1076,360,168,56,16,'#e2845f')+tx(1160,400,36,'Мама','#fff8ea');
 return s}
var panels=[['B · Экран телефона (наклон)',panelB(4,1,0,0),'экран входящего звонка, содержимое обрезано по скруглённому экрану. Вадик на полу рядом со столом.'],
 ['B2 · Экран телефона (прямо, ниже)',panelB(0,.82,-10,70),'вариант: без наклона, меньше, ближе к столу. Тёплый свет ложится на стол.']];
var o='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="1580" viewBox="0 0 1280 '+(panels.length*790)+'"><rect width="1280" height="'+(panels.length*790)+'" fill="#24262c"/>';
panels.forEach(function(p,i){var y=i*790;o+=tx(24,y+34,26,p[0],'#f6e7c8','start')+tx(24,y+58,15,p[2],'#b9bec9','start')+'<svg x="0" y="'+(y+70)+'" width="1280" height="720" viewBox="0 0 1280 720" overflow="hidden">'+p[1]+'</svg>'});
o+='</svg>';document.getElementById('c').innerHTML=o;window.__ok=1;`;
fs.writeFileSync('inset.html',head+body+'</script></body></html>');
