/* art/looks/hooded.js - the "hooded" look: a cloaked figure whose face is lost in the hood (draw state reveal 0..1 lights it).
   Built on the paper renderers (hood, mantle, coat, belt, mismatched eyes) with three changes: fold wedges cut into the coat,
   hands pulled down in value so they stop being the brightest thing in a dark scene (ch.glove sets their colour), and a taller,
   longer-armed default build (horror proportion trick). ch.tatter 0..1 roughens the hem, ch.hoodC sets the cloth. */
(function(){
var HF=window.HF=window.HF||{};HF.LOOKS=HF.LOOKS||{};
var U=HF.PROTO.util,f=U.f,shade=U.shade,nz=U.nz,HEAD=U.HEAD,paper=HF.LOOKS.paper,PP=paper.parts;
function on(ch){return Object.assign({},ch,{hood:true,outfit:"coat"})}
function folds(G,ch){
  var A=G.A,H=HEAD,sy=A.sh_L[1],T=G.torso,y1=T+G.thigh*0.95,sx=G.shHalf,tt=nz(ch.tatter,0),dk=shade(ch.top,0.62),s="";
  [[0.22,0.07,0.17,1.05],[0.58,0.06,0.2,1.2],[0.9,0.05,0.13,1.12]].forEach(function(w,i){
    [-1,1].forEach(function(sd){
      if(i===2&&sd>0&&tt<0.4)return; /* the far side stays plain unless the cloth is torn */
      var x0=sd*sx*w[0],xb=sd*sx*w[0]*w[3]+sd*0.04*H,yt=sy+(i===2?0.28:0.12)*H,yb=y1-(i===1?0.06:0.02)*H-tt*0.08*H*(i+1);
      s+='<path d="M'+f(x0-w[1]*H*0.5)+','+f(yt)+' L'+f(x0+w[1]*H*0.5)+','+f(yt)+' L'+f(xb+w[2]*H*0.5)+','+f(yb)+' L'+f(xb-w[2]*H*0.5)+','+f(yb)+'Z" fill="'+dk+'" opacity="0.5"/>'})});
  return s}
HF.LOOKS.hooded={handColor:function(G,ch){return ch.glove||shade(ch.top,1.5)},name:"hooded",headFrame:function(G){return {box:[-.65*HEAD,-1.125*HEAD-22,1.3*HEAD,HEAD+22],pivot:[0,-.625*HEAD]}},
  parts:{
    hair_back:function(G,ch){return PP.hair_back(G,on(ch))},
    legs:function(G,ch){return PP.legs(G,on(ch))},
    torso:function(G,ch){return PP.torso(G,on(ch))+folds(G,ch)},
    neck:function(G,ch){return PP.neck(G,on(ch))},
    head:function(G,ch,st){return PP.head(G,on(ch),st)},
    arms:function(G,ch){var c=on(ch),A=G.A,pose=Object.assign({},G.pose);c.skin=ch.glove||shade(ch.top,1.5);
      ["L","R"].forEach(function(n){var sp=Object.assign({},pose[n]||{});
        if(!sp.hand&&sp.abs==null){var el=A["el_"+n],wr=A["wr_"+n];sp.abs=(Math.atan2(wr[1]-el[1],wr[0]-el[0])*180/Math.PI-90)*0.2} /* relaxed hand hangs */
        pose[n]=sp});
      return PP.arms(Object.assign({},G,{pose:pose}),c)}},
  handKind:paper.handKind,hand:paper.hand,
  fit:{prop:{heads:{adult_m:7.6,adult_f:7.4,elder:7.0},lw:0.9,armHang:0.02,armStraight:true}}};
})();
