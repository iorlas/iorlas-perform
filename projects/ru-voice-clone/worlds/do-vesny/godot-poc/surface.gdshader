shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;

uniform vec4 base_color : source_color = vec4(1.0);
uniform sampler2D base_texture : source_color, filter_linear_mipmap_anisotropic;
uniform bool textured = false;
uniform bool vertex_tint = false;
uniform vec4 tint : source_color = vec4(1.0);
uniform float base_roughness = 0.75;
uniform float metalness = 0.0;
uniform float mottle_scale = 5.0;
uniform float mottle_strength = 0.045;
uniform float fine_strength = 0.025;
uniform float roughness_variation = 0.08;
uniform float micro_strength = 0.035;
uniform float weave_strength = 0.0;
uniform float weave_scale = 550.0;
uniform float sheen = 0.0;
uniform float specular = 0.35;
uniform float reveal_amount = 1.0;
uniform float reveal_role = 0.0;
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
    if (reveal_role > 0.0) {
        float frontier = mix(-0.1,2.5,reveal_amount)+0.025*(noise3(vec3(room_position.xy*12.0,0.0))-0.5);
        if (reveal_role < 1.5 && room_position.y > frontier) discard;
        if (reveal_role > 1.5 && room_position.y < frontier) discard;
    }
    vec3 color = base_color.rgb;
    if (textured) color *= texture(base_texture, UV).rgb;
    if (vertex_tint) color *= COLOR.rgb;
    float broad = noise3(room_position*mottle_scale)-0.5;
    float fine = noise3(room_position*240.0)-0.5;
    // Weave fades below pixel resolution instead of shimmering in motion.
    float footprint = max(length(dFdx(UV)),length(dFdy(UV)))*weave_scale;
    float weave = sin(UV.x*weave_scale)*sin(UV.y*weave_scale)*weave_strength*(1.0-smoothstep(0.3,1.2,footprint));
    float grain = broad*mottle_strength + fine*fine_strength + weave;
    ALBEDO = color * tint.rgb * (1.0+grain);
    ROUGHNESS = clamp(base_roughness + broad*roughness_variation + fine*roughness_variation*0.5,0.12,1.0);
    METALLIC = metalness;
    SPECULAR = specular;
    RIM = sheen;
    RIM_TINT = 0.8;
    // Restrained tangent-space microrelief; no animated screen-space noise.
    vec2 relief = vec2(noise3(room_position*130.0),noise3(room_position.zxy*130.0+7.0))-0.5;
    NORMAL_MAP = vec3(0.5+relief*micro_strength,1.0);
    NORMAL_MAP_DEPTH = 0.25;
}
