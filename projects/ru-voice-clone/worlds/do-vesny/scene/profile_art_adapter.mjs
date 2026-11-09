// POC-local profile art correction. Frozen shared rigs are never rewritten.
export function adaptProfileArt(H) {
  const P=H.LOOKS.paper.parts, originalArms=P.arms, originalLegs=P.legs;
  const U=H.LOOKS.paper.util, f=H.PROTO.util.f, shade=H.PROTO.util.shade;
  P.arms=function(G,ch,names){
    let svg=originalArms(G,ch,names);
    if(G.pose.view!=='side')return svg;
    for(const n of names||['L','R']){
      const hand=H.LOOKS.paper.hand(G,ch,n,G.pose[n]);
      // Reflect inside the wrist rotation, keeping the palm contact unchanged.
      // Right-facing near hand: thumb on the upper/forward edge, not underneath.
      const mirrored=hand.replace(/^([^>]+>)([\s\S]*)<\/g>$/,'$1<g data-profile-thumb="forward" transform="scale(-1,1)">$2</g></g>');
      svg=svg.replace(hand,mirrored);
    }
    return svg;
  };
  P.legs=function(G,ch){
    if(G.pose.view!=='side')return originalLegs(G,ch);
    const A=G.A, head=64,bk=G.bk,lw=G.S.lw,wt=.52*head*bk*lw,wk=.38*head*bk*lw,wa=.27*head*bk*lw;
    const overlap=Math.abs(A.an_L[0]-A.an_R[0])<6&&Math.abs(A.an_L[1]-A.an_R[1])<.5;
    let out='';
    for(const n of overlap?['R']:['L','R']){
      const an=A['an_'+n],fx=an[0],fy=an[1],th=G.ankleH,toe=.42*head,heel=.2*head;
      out+=`<g data-profile-leg="${n}" data-toe-direction="forward">`;
      out+=U.capsule(A['hip_'+n],A['kn_'+n],wt,wk,ch.pants,.012*head)+U.capsule(A['kn_'+n],an,wk,wa,ch.pants,.03*head);
      out+=U.sideShade(A['hip_'+n],A['kn_'+n],wt,wk,ch.pants)+U.sideShade(A['kn_'+n],an,wk,wa,ch.pants);
      out+=`<path d="M${f(fx-wa/2-1)},${f(fy-3)} L${f(fx+wa/2+1)},${f(fy-3)} L${f(fx+wa/2+1)},${f(fy+th*.35)} Q${f(fx+toe*.9)},${f(fy+th*.3)} ${f(fx+toe)},${f(fy+th*.8)} Q${f(fx+toe)},${f(fy+th+1)} ${f(fx+toe*.8)},${f(fy+th+1)} L${f(fx-heel)},${f(fy+th+1)} Q${f(fx-heel-3)},${f(fy+th)} ${f(fx-wa/2-1)},${f(fy+th*.5)}Z" fill="${ch.shoe}"/>`;
      out+=`<ellipse cx="${f(fx+toe*.62)}" cy="${f(fy+th*.55)}" rx="${f(toe*.3)}" ry="${f(th*.28)}" fill="${shade(ch.shoe,1.25)}"/><rect x="${f(fx-heel-1)}" y="${f(fy+th-3)}" width="${f(toe+heel+1)}" height="4" rx="2" fill="${shade(ch.shoe,1.9)}"/></g>`;
    }
    return out;
  };
}
