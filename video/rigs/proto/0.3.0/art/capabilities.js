/* Public capability facts describe the actual renderer, including hand fallbacks.
   Kept separate from artwork so authoring can query support without drawing. */
(function(){
var H=window.HF,clone=function(x){return JSON.parse(JSON.stringify(x))},kinds=H.PROTO.HAND_KINDS;
var mappings={
  vadik:{open:"relaxed",flat:"relaxed",fist:"relaxed",point:"point",grip:"grip",phone:"phone"},
  mihalych:{open:"relaxed",flat:"relaxed",fist:"fist",point:"relaxed",grip:"fist",phone:"fist"},
  mama:{open:"mitten",flat:"mitten",fist:"mitten",point:"mitten",grip:"grip",phone:"grip"},
  kristina:{open:"relaxed",flat:"relaxed",fist:"relaxed",point:"relaxed",grip:"grip",phone:"grip"},
  palych:{open:"relaxed",flat:"relaxed",fist:"relaxed",point:"point",grip:"relaxed",phone:"relaxed"},
  stas:{open:"relaxed",flat:"relaxed",fist:"relaxed",point:"point",grip:"relaxed",phone:"relaxed"},
  friend:{open:"relaxed",flat:"relaxed",fist:"relaxed",point:"relaxed",grip:"grip",phone:"grip"}
};
H.PROTO.capabilities=function(ch){
  var name=(ch||{}).look||"paper",L=H.LOOKS[name];
  if(!L)throw Error("proto: look not loaded: "+name);
  var poses=Object.keys(Object.assign({},H.POSES,L.poses||{})),hands=clone(mappings[name]||{});
  if(!Object.keys(hands).length)kinds.forEach(function(k){hands[k]=k});
  return {poses:poses,authored_poses:Object.keys(L.poses||{}),expressions:Object.keys(Object.assign({},H.EXPR,L.expr||{})),
    views:{front:true,three_quarter:poses.indexOf("stand_3q")>=0,profile:poses.indexOf("stand_side")>=0,rear:poses.indexOf("back_view")>=0},
    seated:{shared:true,native:poses.indexOf("sit_front")>=0},
    walk:{frames:poses.filter(function(p){return /^walk_f[0-7]$/.test(p)}).length,native:poses.some(function(p){return /^walk_f[0-7]$/.test(p)})&&["kristina","friend","mama","mihalych"].indexOf(name)>=0},
    hand_shapes:hands,
    limitations:name==="vadik"?["profile skull uses the approved fixed silhouette; v.hw/v.jw/v.fh/v.ch alter frontal skull only"]:[]};
};
})();
