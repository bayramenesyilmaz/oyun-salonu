shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap, specular_disabled;
uniform sampler2D res : source_color, filter_linear_mipmap_anisotropic; uniform sampler2D kab : repeat_enable, filter_linear_mipmap; uniform float sal = .06; uniform float isik = .45; uniform float dip = 0.; uniform float menzil = 0.; global uniform float ruzgar; global uniform vec3 oyuncu;
global uniform float gece; varying float uz;
vec3 gck(vec3 c){ return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.75,.95,1.15),gece*.62); }
void vertex(){ if(menzil>0.) VERTEX*=smoothstep(menzil,menzil*.8,distance(MODEL_MATRIX[3].xz,CAMERA_POSITION_WORLD.xz)); vec3 w=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz; float h=max(0.,VERTEX.y-dip); float a=TIME*1.25+w.x*.13+w.z*.09; float s=(sin(a)*.65+sin(a*2.7+w.y*.8)*.25+sin(TIME*5.3+w.x*1.7+w.z*2.1)*.12*UV.x)*sal*ruzgar;
	vec3 it=vec3(0.); vec2 d=w.xz-oyuncu.xz; float m=length(d); if(dip<.01&&h<2.6) it.xz=normalize(d+.001)*smoothstep(1.25,.2,m)*h*.42*step(abs(w.y-oyuncu.y),2.5);
	VERTEX+=(vec4(vec3(s,s*-.15,s*.6)*h+it,0.)*MODEL_MATRIX).xyz/dot(MODEL_MATRIX[1].xyz,MODEL_MATRIX[1].xyz); }
void fragment(){ vec4 t=texture(res,UV); if(COLOR.a<.5) t=vec4(vec3(.5+texture(kab,UV).r*1.0),1.); vec3 al=gck(t.rgb*COLOR.rgb); ALPHA_SCISSOR_THRESHOLD=.42; ALPHA=t.a; ALBEDO=al; NORMAL=FRONT_FACING?NORMAL:-NORMAL; ROUGHNESS=.9; BACKLIGHT=al*isik*step(.5,COLOR.a)*vec3(1.1,1.15,.55); }
