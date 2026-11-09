shader_type spatial;
render_mode diffuse_burley, specular_disabled;
uniform vec4 paper_color : source_color = vec4(0.5,0.6,0.6,1.0);
uniform float grain = 0.035;
varying vec3 world_pos;
void vertex(){world_pos=(MODEL_MATRIX*vec4(VERTEX,1.0)).xyz;}
float hash(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
void fragment(){
 float fleck=hash(floor(world_pos*180.0));
 float fibre=sin(world_pos.y*120.0+sin(world_pos.x*62.0))*0.25;
 ALBEDO=paper_color.rgb+(fleck-0.5+fibre)*grain;
 ROUGHNESS=1.0;
}
