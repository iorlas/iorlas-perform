shader_type spatial;
render_mode unshaded, fog_disabled;
uniform sampler2D room_view : source_color, filter_linear;
uniform float reveal = 0.0;
void fragment() {
    vec3 room = texture(room_view, SCREEN_UV).rgb;
    float edge = 1.0-smoothstep(0.0,0.025,min(min(UV.x,1.0-UV.x),min(UV.y,1.0-UV.y)));
    ALBEDO = room;
    EMISSION = vec3(0.10,0.22,0.25)*edge*sin(reveal*3.14159)*0.3;
}
