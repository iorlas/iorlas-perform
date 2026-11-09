/* art/looks/monster.js - the "monster" look: the paper renderers plus feature slots, so a monster is a character, not a stretched person.
   ch.mon = {horns:0..1 size, fangs:bool, eyes:n extra eyes on the brow, claws:bool, spots:colour, brow:bool heavy ridge}.
   Proportions stay on the core (ch.prop heads/headW/lw/sk/armHang); this look only adds features on the head and hands. */
(function(){
var HF=window.HF=window.HF||{};HF.LOOKS=HF.LOOKS||{};
var U=HF.PROTO.util,f=U.f,shade=U.shade,nz=U.nz,HEAD=U.HEAD,paper=HF.LOOKS.paper,PP=paper.parts;
function M(ch){return ch.mon||{}}
function dims(G){var H=HEAD,rx=0.39*H*G.S.headW,cy=-0.625*H;return {H:H,rx:rx,ry:0.5*H,cy:cy}}
function headTf(G){var hd=G.pose.head||{};return 'translate('+f(nz(hd.dx,0))+','+f(nz(hd.dy,0))+') rotate('+f(nz(hd.tilt,0))+' 0 -8)'}
function horns(G,ch){var m=M(ch),k=nz(m.horns,0);if(k<=0)return "";var d=dims(G),c=ch.horn||shade(ch.skin,0.55),s="";
  [-1,1].forEach(function(sd){var x=sd*d.rx*0.72,y=d.cy-d.ry*0.7,l=0.55*d.H*k;
    s+='<path d="M'+f(x-sd*0.06*d.H)+','+f(y+10)+' C'+f(x-sd*0.02*d.H)+','+f(y-l*0.4)+' '+f(x+sd*0.14*d.H)+','+f(y-l*0.75)+' '+f(x+sd*0.34*d.H)+','+f(y-l)+' C'+f(x+sd*0.2*d.H)+','+f(y-l*0.55)+' '+f(x+sd*0.2*d.H)+','+f(y-l*0.1)+' '+f(x+sd*0.14*d.H)+','+f(y+10)+' Z" fill="'+c+'"/>'
     +'<path d="M'+f(x+sd*0.02*d.H)+','+f(y+4)+' C'+f(x+sd*0.04*d.H)+','+f(y-l*0.4)+' '+f(x+sd*0.16*d.H)+','+f(y-l*0.7)+' '+f(x+sd*0.33*d.H)+','+f(y-l*0.98)+'" stroke="'+shade(c,1.4)+'" stroke-width="2" fill="none" opacity=".55"/>'});
  return '<g transform="'+headTf(G)+'">'+(G.pose.view==='side'?'<g transform="translate(9,0) scale(.48,1)">'+s+'</g>':s)+'</g>'}
function profileFeatures(G,ch,st){var m=M(ch),s='',n=Math.round(nz(m.eyes,0)),col=ch.skin;
  if(m.spots)[[-.1,-.8],[.1,-.68],[.08,-.3]].forEach(function(p){s+='<circle cx="'+f(p[0]*HEAD)+'" cy="'+f(p[1]*HEAD)+'" r="2.7" fill="'+m.spots+'" opacity=".55"/>'});
  for(var i=0;i<n;i++){var x=8+(i-(n-1)/2)*5,y=-52-Math.abs(i-(n-1)/2)*2;
    s+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="2.4" ry="3.1" fill="#07080c"/><circle cx="'+f(x+.8)+'" cy="'+f(y-1)+'" r=".8" fill="#fff"/>'}
  if(m.brow)s+='<path d="M9,-44 L23,-49 L24,-44 L10,-40Z" fill="'+shade(col,.7)+'"/>';
  if(m.fangs)s+='<path d="M21,-21 L25,-21 L23,-16Z" fill="#f4efe6"/>';
  return s;
}
function face(G,ch,st){if(G.pose.view==='side')return profileFeatures(G,ch,st);var m=M(ch),d=dims(G),s="",ey=d.cy+0.06*d.H,es=0.2*d.H,fx=nz((G.pose.head||{}).yaw,0)*0.12*d.H;
  if(m.spots){var sc=m.spots;[[-0.28,-0.12,5],[0.3,-0.22,4],[0.12,-0.34,3.4],[-0.14,0.34,3.6],[0.34,0.14,3]].forEach(function(p){s+='<circle cx="'+f(p[0]*d.H+fx)+'" cy="'+f(d.cy+p[1]*d.H)+'" r="'+p[2]+'" fill="'+sc+'" opacity=".55"/>'})}
  var n=Math.round(nz(m.eyes,0));
  for(var i=0;i<n;i++){var t=n===1?0:(i/(n-1)-0.5)*2,x=t*d.rx*0.62+fx,y=d.cy-0.16*d.H-Math.abs(t)*6,r=0.075*d.H*(1-0.25*Math.abs(t));
    s+='<ellipse cx="'+f(x)+'" cy="'+f(y)+'" rx="'+f(r)+'" ry="'+f(r*1.2)+'" fill="#07080c"/><circle cx="'+f(x+r*0.3)+'" cy="'+f(y-r*0.4)+'" r="'+f(r*0.3)+'" fill="#fff" opacity=".85"/>'}
  if(m.brow)[-1,1].forEach(function(sd){s+='<path d="M'+f(sd*0.04*d.H+fx)+','+f(ey-0.15*d.H)+' L'+f(sd*(es+0.16*d.H)+fx)+','+f(ey-0.2*d.H)+' L'+f(sd*(es+0.16*d.H)+fx)+','+f(ey-0.1*d.H)+' Z" fill="'+shade(ch.skin,0.7)+'"/>'});
  if(m.fangs){var my=d.cy+0.35*d.H,mw=0.15*d.H*st.ex.mw;[-1,1].forEach(function(sd){var x=sd*mw*0.62+fx*0.5;s+='<path d="M'+f(x-3)+','+f(my-1)+' L'+f(x+3)+','+f(my-1)+' L'+f(x+sd*0.6)+','+f(my+0.1*d.H)+' Z" fill="#f4efe6"/>'})}
  return s}
function claws(G,ch){if(!M(ch).claws)return "";var H=HEAD,s="",c=ch.claw||"#d9d6cc";
  ["L","R"].forEach(function(n){var A=G.A,el=A["el_"+n],wr=A["wr_"+n],sp=G.pose[n]||{},a=sp.abs!=null?sp.abs:(Math.atan2(wr[1]-el[1],wr[0]-el[0])*180/Math.PI-90)*(sp.hand?1:0.2),r=a*Math.PI/180,
      L=G.hand.len*paper.util.handScale,dx=-Math.sin(r),dy=Math.cos(r),px=-dy,py=dx;
    [-1,0,1].forEach(function(k){var bx=wr[0]+dx*L*0.92+px*k*0.07*H,by=wr[1]+dy*L*0.92+py*k*0.07*H;
      s+='<path d="M'+f(bx-px*0.025*H)+','+f(by-py*0.025*H)+' L'+f(bx+px*0.025*H)+','+f(by+py*0.025*H)+' L'+f(bx+dx*0.12*H+px*k*0.01*H)+','+f(by+dy*0.12*H+py*k*0.01*H)+' Z" fill="'+c+'"/>'})});
  return s}
function handsDown(G,ch){ /* relaxed hands hang instead of following the forearm */
  var pose=Object.assign({},G.pose),A=G.A;
  ["L","R"].forEach(function(n){var sp=Object.assign({},pose[n]||{});
    if(!sp.hand&&sp.abs==null){var el=A["el_"+n],wr=A["wr_"+n];sp.abs=(Math.atan2(wr[1]-el[1],wr[0]-el[0])*180/Math.PI-90)*0.2}
    pose[n]=sp});
  return Object.assign({},G,{pose:pose})}
function appendages(G,ch){var m=M(ch),H=HEAD,s='',A=G.A;
  if(m.wings){var w=typeof m.wings==='object'?m.wings:{},span=U.cl(nz(w.span,1.6),.3,3)*H,fold=U.cl(nz(w.fold,.2),0,1),col=w.color||shade(ch.skin,.75),sy=A.sh_R[1]+.18*H;
    [-1,1].forEach(function(sd){var x=sd*(G.shHalf*.7),tip=x+sd*span*(1-.7*fold),top=sy-.65*H*(1-fold),bottom=sy+1.05*H;
      s+='<g data-slot="wing"><path d="M'+f(x)+','+f(sy)+' Q'+f(x+sd*.4*span)+','+f(sy-.65*H)+' '+f(tip)+','+f(top)+' L'+f(tip-sd*.12*span)+','+f(bottom-.15*H)+' Q'+f(x+sd*.55*span)+','+f(bottom-.65*H)+' '+f(x+sd*.4*span)+','+f(bottom+.05*H)+' Q'+f(x+sd*.1*span)+','+f(bottom-.6*H)+' '+f(x)+','+f(sy+.6*H)+'Z" fill="'+col+'"/>'
        +'<path d="M'+f(x)+','+f(sy)+' L'+f(tip)+','+f(top)+' M'+f(x)+','+f(sy)+' L'+f(x+sd*.4*span)+','+f(bottom+.05*H)+'" stroke="'+shade(col,.72)+'" stroke-width="3" fill="none" stroke-linecap="round"/></g>';
    });
  }
  if(m.tail){var t=typeof m.tail==='object'?m.tail:{},len=U.cl(nz(t.length,1.5),.2,3)*H,curl=U.cl(nz(t.curl,.35),-1,1),c=t.color||shade(ch.skin,.85),x=A.pelvis[0]+.12*H,y=A.pelvis[1]-.1*H,ex=x+len,ey=Math.min(A.floor_y-.2*H,y+.7*H-curl*.8*H);
    s+='<path data-slot="tail" d="M'+f(x-.09*H)+','+f(y)+' C'+f(x+len*.25)+','+f(y+.85*H)+' '+f(ex+len*.1)+','+f(ey+.65*H)+' '+f(ex)+','+f(ey)+' C'+f(ex-.04*H)+','+f(ey+.45*H)+' '+f(x+len*.3)+','+f(y+.6*H)+' '+f(x+.09*H)+','+f(y-.05*H)+'Z" fill="'+c+'"/>';
  }
  return s; /* the core applies the upper-body lean to this back layer once */
}

HF.LOOKS.monster={name:"monster",
  parts:{
    hair_back:function(G,ch){return appendages(G,ch)+horns(G,ch)+PP.hair_back(G,ch)},
    legs:PP.legs,torso:PP.torso,neck:PP.neck,
    head:function(G,ch,st){var h=PP.head(G,ch,st);return h.replace(/<\/g>$/,face(G,ch,st)+'</g>')},
    arms:function(G,ch){return PP.arms(handsDown(G,ch),ch)+claws(G,ch)}},
  handKind:paper.handKind,hand:paper.hand,
  fit:{prop:{armHang:0.02,armStraight:true}}};
})();
