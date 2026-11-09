/* Paper-family turns. Shared front drawings stay unchanged; profile is authored in head units. */
(function(){
var H=window.HF,U=H.PROTO.util,F=U.f,N=U.nz,S=U.shade,HEAD=U.HEAD,P=H.LOOKS.paper.parts;
function path(d,c,extra){return '<path d="'+d+'" fill="'+c+'"'+(extra||'')+'/>'}
function ellipse(x,y,rx,ry,c,extra){return '<ellipse cx="'+F(x)+'" cy="'+F(y)+'" rx="'+F(rx)+'" ry="'+F(ry)+'" fill="'+c+'"'+(extra||'')+'/>'}
function transform(G,m){var hd=G.pose.head||{};return '<g transform="translate('+F(N(hd.dx,0))+','+F(N(hd.dy,0))+') rotate('+F(N(hd.tilt,0))+' 0 -8)">'+m+'</g>'}
function profile(G,ch,st){
 var h=HEAD,sk=ch.skin,hair=ch.hair,hs=ch.hairStyle,ex=st.ex,eye=ch.eye,nose=ch.nose||'normal',tip=nose==='long'?.61:nose==='none'?.37:nose==='ball'?.54:.49,
     face='M-8,-72 C9,-72 23,-64 23,-49 L25,-43 Q'+F(tip*h)+',-34 25,-31 Q22,-29 24,-25 L27,-23 Q29,-21 25,-20 Q26,-13 18,-9 Q7,-4 -7,-9 C-22,-15 -32,-39 -28,-55 C-26,-66 -18,-72 -8,-72Z',
     id='pr'+G.uid+'profile',m='<defs><clipPath id="'+id+'"><path d="'+face+'"/></clipPath></defs>'+path(face,sk);
 m+='<g clip-path="url(#'+id+')">'+path('M-31,-74 L-5,-74 C-23,-49 -20,-24 0,-7 L-30,-4Z',S(sk,.88))+'</g>';
 // One visible eye, using the same colour and type as the front.
 var x=16,y=-37,rx=5.5*G.S.eyeK,ry=6.5*G.S.eyeK*U.cl(N(ex.open,1),.05,1.35),gx=U.cl(N(ex.gx,0),-1.4,1.4),gy=U.cl(N(ex.gy,0),-1.4,1.4),blink=N(ex.bl,0)>80||ry<1.6;
 if(blink)m+='<path d="M'+F(x-rx)+','+y+' Q'+x+','+F(y+2)+' '+F(x+rx)+','+y+'" stroke="'+eye+'" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
 else if(ch.eyes==='dots'||ch.eyes==='pits')m+=ellipse(x+gx,y+gy,rx*(ch.eyes==='dots'?.48:.85),ry*(ch.eyes==='dots'?.5:.85),ch.eyes==='pits'?'#07080c':eye);
 else {
  m+=ellipse(x,y,rx,ry,'#f7f3ea')+ellipse(x+1+gx*1.2,y+gy*1.2,3.4,4.2,S(eye,2))+ellipse(x+1+gx*1.2,y+gy*1.2,1.8,2.6,S(eye,.5))+ellipse(x+2+gx*1.2,y-2+gy*1.2,1.1,1.1,'#fff');
  m+='<path d="M'+F(x-rx)+','+y+' Q'+x+','+F(y-ry*1.35)+' '+F(x+rx)+','+y+'" stroke="'+S(eye,.8)+'" stroke-width="1.4" fill="none"/>';
 }
 m+='<path d="M10,'+F(-47+N(ex.by,0)*.2)+' Q16,'+F(-49+N(ex.bdR,0)*.1)+' 22,'+F(-46+N(ex.by,0)*.2)+'" stroke="'+hair+'" stroke-width="2.7" fill="none" stroke-linecap="round"/>';
 m+=ellipse(-7,-33,6,8,S(sk,.96))+path('M-9,-38 Q-1,-40 -4,-31 Q-9,-27 -6,-34',S(sk,.82));
 if(nose!=='none')m+=ellipse(tip*h-4,-31,1.6,1,S(sk,.65));
 var eff=1-(1-U.cl(N(ex.mo,0),0,1))*(1-U.cl(N(st.mouth,0),0,1)),my=-21+N(ex.mc,0)*1.4;
 m+='<g data-slot="mouth" data-open="'+F(eff)+'">';
 if(eff>.035)m+=path('M20,'+F(my)+' Q23,'+F(my-eff*2)+' 26,'+F(my)+' Q23,'+F(my+eff*6)+' 20,'+F(my)+'Z',S(ch.lip,.5));
 else m+='<path d="M20,'+F(my)+' Q23,'+F(my+N(ex.mc,0)*1.2)+' 26,'+F(my)+'" stroke="'+ch.lip+'" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
 m+='</g>';
 if(ch.beard&&ch.beard!=='none')m+=path('M-4,-23 Q9,-13 21,-17 L18,-9 Q8,-4 -6,-9Z',ch.beardC||S(hair,.9));
 if(hs!=='bald'&&hs!=='none'&&!ch.hood){
  m+=path('M-28,-40 C-35,-59 -22,-76 -6,-76 C9,-76 21,-66 23,-51 L15,-53 Q10,-59 7,-62 Q-1,-50 -14,-45 L-14,-27 L-20,-29 L-20,-44Z',hair);
  m+=path('M-28,-40 C-35,-59 -22,-76 -6,-76 C-18,-66 -23,-56 -23,-43Z',S(hair,1.16));
  if(hs==='spiky')m+=path('M-27,-61 L-29,-78 L-18,-73 L-12,-86 L-4,-74 L6,-83 L9,-72 L19,-76 L18,-65Z',hair);
 }
 if(ch.glasses&&ch.glasses!=='none'){
  var gc=ch.glassC||'#2c2a33';m+='<path d="M-7,-37 L9,-39" stroke="'+gc+'" stroke-width="1.8" fill="none"/>'+ellipse(17,-37,7,8,ch.glasses==='sun'?gc:'#cfe3ee',' fill-opacity="'+(ch.glasses==='sun'?'.95':'.2')+'" stroke="'+gc+'" stroke-width="1.5"');
 }
 if(ch.hood)m+=path('M-34,0 C-44,-39 -28,-77 0,-94 C24,-81 31,-62 28,-46 C23,-61 8,-64 -5,-57 C-18,-45 -14,-22 6,1Z',ch.hoodC||S(ch.top,.65));
 return transform(G,'<g data-view="profile" transform="scale('+G.S.headW+',1)">'+m+'</g>');
}
var head=P.head,back=P.hair_back;
P.head=function(G,ch,st){
 if(G.pose.view==='side')return profile(G,ch,st);
 if(G.pose.turn)return '<g data-view="three-quarter" transform="scale(.84,1)">'+head(G,ch,st)+'</g>';
 return head(G,ch,st);
};
P.hair_back=function(G,ch){
 if(G.pose.view!=='side')return back(G,ch);
 var hs=ch.hairStyle;
 if(ch.hood||hs!=='long'&&hs!=='bob')return '';
 var bottom=hs==='long'?36:-4;
 return transform(G,path('M-27,-58 C-37,-28 -33,'+bottom+' -38,'+bottom+' Q-12,'+(bottom+7)+' -3,'+bottom+' C-12,-24 -9,-43 -10,-58Z',S(ch.hair,.85)));
};
function compose(L){return function(G,ch,st){
 var face=G.pose.view==='side'?N(G.pose.face,1):1;
 if(face<0){G=JSON.parse(JSON.stringify(G));for(var n in G.A)if(Array.isArray(G.A[n]))G.A[n][0]*=-1;G.pose.face=1}
 var p=L.parts,up='rotate('+F(G.lean)+' 0 '+F(G.torso)+')';
 if(G.pose.view==='side'&&p.arms===P.arms){var far=G.pose.occlude_far_arm?'':p.arms(G,ch,['L']),m='<g transform="'+up+'">'+far+p.hair_back(G,ch)+'</g>'+p.legs(G,ch)+'<g transform="'+up+'">'+p.torso(G,ch)+p.neck(G,ch)+p.head(G,ch,st)+p.arms(G,ch,['R'])+'</g>';return face<0?'<g transform="scale(-1,1)">'+m+'</g>':m;}
 var m='<g transform="'+up+'">'+p.hair_back(G,ch)+'</g>'+p.legs(G,ch)+'<g transform="'+up+'">'+p.torso(G,ch)+p.neck(G,ch)+p.head(G,ch,st)+p.arms(G,ch)+'</g>';
 return face<0?'<g transform="scale(-1,1)">'+m+'</g>':m;
};}
['paper','hooded','monster'].forEach(function(name){var L=H.LOOKS[name];
 L.poses={stand_3q:U.merge(H.POSES.stand,{turn:.33,head:{yaw:.34}}),stand_side:U.merge(H.POSES.stand,{view:'side',turn:.6,head:{yaw:1},L:{h:null,relaxed:true},R:{h:null,relaxed:true}})};
 var oldFrame=L.headFrame;
 L.headFrame=function(G,ch){if(G.pose.view!=="side")return oldFrame?oldFrame(G,ch):{box:[-.5*HEAD*G.S.headW,-1.125*HEAD,HEAD*G.S.headW,HEAD],pivot:[0,-8]};
   var left=-32*G.S.headW,right=(ch.nose==="long"?40:35)*G.S.headW,top=name==="hooded"?-94:ch.hairStyle==="spiky"?-86:-76;
   return {box:[left,top,right-left,-7-top],pivot:[0,-8]};};
 L.whole=compose(L);
});
})();
