shader_type spatial;
uniform sampler2D dok : repeat_enable, filter_linear_mipmap_anisotropic; uniform float ahsap = 0.; uniform float guc = .75; uniform float olc = 1.; varying vec3 w; varying vec3 wn;
global uniform float gece;
vec3 gck(vec3 c){ return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.85,.95,1.08),gece*.5); }
void vertex(){ w=VERTEX; wn=NORMAL; }
void fragment(){ vec3 a=abs(wn); vec2 u=a.y>max(a.x,a.z)?w.xz:(a.x>a.z?w.zy:w.xy); vec3 t=texture(dok,mix(UV*vec2(1.,1.),u*.5,ahsap)*olc).rgb; float k=mix(t.r,t.g,ahsap); ALBEDO=gck(COLOR.rgb*COLOR.rgb*mix(1.,.45+k*1.1,guc)); ROUGHNESS=.92; SPECULAR=.2; }
