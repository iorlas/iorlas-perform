/* Exact projected extrema for source shoe soles, including cubic curves. */
(function(){
window.HF.PROTO.projectedSole=function(degrees,points,curves){
 var a=degrees*Math.PI/180,s=Math.sin(a),c=Math.cos(a),project=function(p){return p[0]*s+p[1]*c},values=(points||[]).map(project);
 (curves||[]).forEach(function(curve){var p=curve.map(project),aa=-p[0]+3*p[1]-3*p[2]+p[3],bb=3*p[0]-6*p[1]+3*p[2],cc=-3*p[0]+3*p[1],ts=[0,1];
  if(Math.abs(aa)<1e-10){if(Math.abs(bb)>1e-10)ts.push(-cc/(2*bb))}
  else {var d=4*bb*bb-12*aa*cc;if(d>=0){ts.push((-2*bb+Math.sqrt(d))/(6*aa));ts.push((-2*bb-Math.sqrt(d))/(6*aa))}}
  ts.forEach(function(t){if(t>=0&&t<=1){var u=1-t;values.push(u*u*u*p[0]+3*u*u*t*p[1]+3*u*t*t*p[2]+t*t*t*p[3])}});
 });
 return Math.max.apply(null,values);
};
})();
