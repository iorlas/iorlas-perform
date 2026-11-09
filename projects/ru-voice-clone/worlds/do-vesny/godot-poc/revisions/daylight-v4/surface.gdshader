shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

uniform vec4 base_color : source_color = vec4(1.0);
uniform sampler2D base_texture : source_color, filter_linear_mipmap_anisotropic;
uniform bool textured = false;
uniform bool vertex_tint = false;
uniform float finish = 0.0; // 0 plaster/paint, 1 timber, 2 cloth, 3 hardware
uniform float base_roughness = 0.75;
uniform float metalness = 0.0;
varying vec3 room_position;

float hash(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void vertex() {
    room_position = (MODEL_MATRIX * vec4(VERTEX,1.0)).xyz;
}
void fragment() {
    vec3 color = base_color.rgb;
    if (textured) color *= texture(base_texture, UV).rgb;
    if (vertex_tint) color *= COLOR.rgb;
    float broad = noise3(room_position*5.0)-0.5;
    float fine = noise3(room_position*240.0)-0.5;
    float grain = broad*0.045 + fine*0.025;
    if (finish == 1.0) grain *= 0.5; // keep original wood grain/UV intact
    if (finish == 2.0) grain += sin(UV.x*1800.0)*sin(UV.y*1800.0)*0.012;
    if (finish == 3.0) grain *= 0.12;
    ALBEDO = color * (1.0+grain);
    ROUGHNESS = clamp(base_roughness + broad*0.08 + fine*0.045,0.12,1.0);
    METALLIC = metalness;
    SPECULAR = 0.35;
    // Restrained tangent-space microrelief; no animated screen-space noise.
    vec2 relief = vec2(noise3(room_position*130.0),noise3(room_position.zxy*130.0+7.0))-0.5;
    NORMAL_MAP = vec3(0.5+relief*(0.035+0.025*float(finish==2.0)),1.0);
    NORMAL_MAP_DEPTH = 0.25;
}
