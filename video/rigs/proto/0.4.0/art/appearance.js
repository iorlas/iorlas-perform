/* Optional world-owned appearance data on the shared paper skeleton.
   Paths use head units (100 = HEAD); no world/character identity lives here. */
(function(){
var H=window.HF,U=H.PROTO.util,F=U.f,N=U.nz,S=U.shade,C=U.cl,base=H.LOOKS.paper.parts,
    oldHead=base.head,oldBack=base.hair_back,oldTorso=base.torso,HEAD=U.HEAD;
function path(d,c,extra){return d?'<path d="'+d+'" fill="'+c+'"'+(extra||'')+'/>':''}
function line(d,c,w){return '<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'}
function tr(G,markup){var h=G.pose.head||{};return '<g transform="translate('+F(N(h.dx,0))+','+F(N(h.dy,0))+') rotate('+F(N(h.tilt,0))+' 0 -8) scale('+F(HEAD/100)+')">'+markup+'</g>'}
base.hair_back=function(G,ch,st){var a=ch.appearance;if(!a)return oldBack(G,ch,st);return tr(G,path(G.pose.view==='side'?a.hairBackSide:a.hairBack,ch.hair))};
base.head=function(G,ch,st){
 var a=ch.appearance;if(!a)return oldHead(G,ch,st);
 var side=G.pose.view==='side',ex=st.ex,hd=G.pose.head||{},yaw=side?1:N(hd.yaw,0),
     face=side?a.faceSide:a.faceFront,hair=side?a.hairSide:a.hairFront,sk=ch.skin,
     feat=side?a.profile:a.front,eye=feat.eye,expressive=!!a.expressive,ink='#3c3432',out='';
 out+=path(face,sk)+path(side?a.shadowSide:a.shadowFront,S(sk,.86));
 if(a.ear&&!side)out+='<ellipse cx="'+a.ear[0]+'" cy="'+a.ear[1]+'" rx="5" ry="8" fill="'+S(sk,.93)+'"/>';
 out+='<g transform="translate('+F(side?0:yaw*8)+',0)">';
 var open=C(ex.open,.05,1.25),gy=C(N(ex.gy,0),-1.5,1.5),gx=C(N(ex.gx,0),-1.5,1.5);
 eye.forEach(function(e,i){var x=e[0],y=e[1],w=e[2],h=e[3],b=side?ex.br:(i?ex.br:ex.bl),
  eh=h*(expressive?open:(.65+open*.35)),by=y-h-5+N(ex.by,0)*(expressive?.45:.22),tilt=N(b,0)*(expressive?.16:.07)*(expressive&&!side&&i===1?-1:1),pupil=expressive?C(N(ex.pup,1),.3,1.4):1;
  if(open<.15)out+=line('M'+F(x-w)+','+F(y)+' Q'+F(x)+','+F(y+2)+' '+F(x+w)+','+F(y),ink,1.7);
  else{out+='<ellipse cx="'+F(x)+'" cy="'+F(y)+'" rx="'+F(w)+'" ry="'+F(eh)+'" fill="#f0eee5"/>';
   out+='<ellipse cx="'+F(x+gx*1.9)+'" cy="'+F(y+gy*1.2)+'" rx="'+F(w*.4*pupil)+'" ry="'+F(eh*.85*pupil)+'" fill="'+(a.iris||'#655b4f')+'"/>';
   out+='<ellipse cx="'+F(x+gx*1.9)+'" cy="'+F(y+gy*1.2)+'" rx="'+F(w*.19*pupil)+'" ry="'+F(eh*.65*pupil)+'" fill="#242a2b"/>';
   out+=line('M'+F(x-w)+','+F(y-1)+' Q'+F(x)+','+F(y-eh*1.4)+' '+F(x+w)+','+F(y-1),ink,1.5)}
  out+=line('M'+F(x-w-1)+','+F(by+tilt)+' Q'+F(x)+','+F(by-2)+' '+F(x+w+1)+','+F(by-tilt),ch.hair,side?2:2.4);
 });
 out+=path(feat.nose,S(sk,.83));
 var mouth=feat.mouth,mx=mouth[0],my=mouth[1],mw=mouth[2]*N(ex.mw,1),
     opening=C(N(st.mouth,0),0,1),curve=C(N(ex.mc,0),-1,1)*(expressive?3.6:1.25),depth=opening*8.5;
 out+='<g data-slot="custom-mouth" data-open="'+F(opening)+'">';
 if(opening>.025){out+=path('M'+F(mx-mw)+','+F(my)+' Q'+F(mx)+','+F(my-1)+' '+F(mx+mw)+','+F(my)+' Q'+F(mx+mw*.6)+','+F(my+depth)+' '+F(mx)+','+F(my+depth)+' Q'+F(mx-mw*.6)+','+F(my+depth)+' '+F(mx-mw)+','+F(my)+'Z','#513737');
  out+=path('M'+F(mx-mw*.78)+','+F(my+.4)+' Q'+F(mx)+','+F(my-.1)+' '+F(mx+mw*.78)+','+F(my+.4)+' L'+F(mx+mw*.65)+','+F(my+Math.min(depth*.23,1.5))+' H'+F(mx-mw*.65)+'Z','#e9e5da');
 }else out+=line('M'+F(mx-mw)+','+F(my)+' Q'+F(mx)+','+F(my+curve)+' '+F(mx+mw)+','+F(my),S(sk,.57),1.3);
 out+='</g></g>'+path(hair,ch.hair)+path(side?a.hairShadowSide:a.hairShadowFront,S(ch.hair,.76));
 if(a.temple&&!side)out+=path(a.temple,a.templeColor||'#8b8780');
 return tr(G,out);
};
base.torso=function(G,ch,st){
 var a=ch.appearance;if(!a||!a.garment)return oldTorso(G,ch,st);
 var t=G.torso,sw=G.shHalf,hip=G.hipHalf,top=ch.top,dk=S(top,.8),out=oldTorso(G,ch,st);
 if(a.garment==='cardigan'){
  out+=path('M-9,-5 L9,-5 L'+F(sw*.25)+','+F(t*.95)+' L'+F(-hip*.34)+','+F(t*.95)+'Z',a.under||'#d9d4c5');
  out+=path('M-10,-4 L-5,26 L'+F(-hip*.38)+','+F(t*.95)+' L'+F(-hip*.55)+','+F(t*.95)+'Z',dk);
  out+=path('M10,-4 L16,26 L'+F(hip*.45)+','+F(t*.95)+' L'+F(hip*.3)+','+F(t*.95)+'Z',dk);
 }else if(a.garment==='halfzip'){
  out+=path('M-14,-6 L-19,12 L0,29 L19,12 L14,-6 L7,0 L0,18 L-7,0Z',dk);
  out+=line('M0,21 V'+F(t*.44),a.zip||'#a5ada4',1.7);
 }else if(a.garment==='summer')out+=line('M-11,-3 Q0,9 11,-3',dk,3);
 return out;
};
var oldFrame=H.LOOKS.paper.headFrame;
H.LOOKS.paper.headFrame=function(G,ch){
 var a=ch.appearance;if(!a)return oldFrame(G,ch);
 var b=G.pose.view==='side'?a.boxSide:a.boxFront;
 return {box:b.map(function(x){return x*HEAD/100}),pivot:[0,-8]};
};
})();
