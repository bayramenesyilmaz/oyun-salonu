shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
uniform float guc = .22; varying float b;
void vertex(){ b=clamp((VERTEX.y+95.)/190.,0.,1.); }
void fragment(){ float e=pow(abs(dot(NORMAL,VIEW)),2.); ALBEDO=vec3(1.,.88,.58)*guc*e*pow(b,1.6); FOG=vec4(0.); }
