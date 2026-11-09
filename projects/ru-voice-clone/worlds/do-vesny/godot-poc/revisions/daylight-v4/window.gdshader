shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled, diffuse_burley;

void fragment() {
    float edge = pow(1.0-clamp(dot(normalize(NORMAL),normalize(VIEW)),0.0,1.0),4.0);
    float frost = smoothstep(0.015,0.0,min(min(UV.x,1.0-UV.x),min(UV.y,1.0-UV.y)));
    ALBEDO = vec3(0.72,0.82,0.84);
    ROUGHNESS = 0.16+frost*0.35;
    SPECULAR = 0.65;
    ALPHA = 0.07+edge*0.13+frost*0.12;
}
