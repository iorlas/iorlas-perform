shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, diffuse_burley;

uniform vec4 tint : source_color = vec4(0.72,0.82,0.84,1.0);
uniform float base_roughness = 0.16;
uniform float opacity = 0.07;
uniform float fresnel_strength = 0.13;
uniform float frost_width = 0.065;
uniform float frost_strength = 0.18;

void fragment() {
    float edge = pow(1.0-clamp(dot(normalize(NORMAL),normalize(VIEW)),0.0,1.0),4.0);
    float distance_to_edge = min(min(UV.x,1.0-UV.x),min(UV.y,1.0-UV.y));
    float crystals = 0.65+0.35*sin(UV.x*440.0)*sin(UV.y*610.0);
    float frost = (1.0-smoothstep(0.0,frost_width,distance_to_edge))*crystals;
    ALBEDO = tint.rgb;
    ROUGHNESS = base_roughness+frost*0.35;
    SPECULAR = 0.65;
    ALPHA = clamp(opacity+edge*fresnel_strength+frost*frost_strength,0.0,1.0);
}
