shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap, specular_disabled, shadows_disabled;
uniform sampler2D yk : filter_linear, repeat_disable; uniform sampler2D zem : repeat_enable, filter_linear_mipmap; global uniform float ruzgar; global uniform vec3 oyuncu; global uniform vec3 bakis; global uniform float gece; varying vec3 rn; varying float vt;
vec3 gck(vec3 c){ return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.75,.95,1.15),gece*.62); }
void vertex(){ vec2 o=INSTANCE_CUSTOM.xy*37.; float rs=INSTANCE_CUSTOM.z; vec2 c=bakis.xz+mod(o-bakis.xz,37.)-18.5; vec2 u=(c+144.5)/289.; vec2 h=textureLod(yk,u,0.).rg; float m=length(c-oyuncu.xz); float mb=length(c-bakis.xz); float bn=textureLod(zem,c*.017,0.).a; float bn2=textureLod(zem,c*.061+.3,0.).a;
	float k=step(rs*.94+.03,h.g)*smoothstep(18.5,13.,mb)*(.65+rs*.55+bn*.5); float a=INSTANCE_CUSTOM.w*6.283; vec3 v=VERTEX*k; v.xz=mat2(vec2(cos(a),-sin(a)),vec2(sin(a),cos(a)))*v.xz; float t=UV.y; float r=(sin(TIME*1.7+c.x*.3+c.y*.2)*.6+sin(TIME*4.1+c.x*1.1)*.2)*ruzgar; v.x+=(r*.12+.05)*t*t*k; v.z+=r*.06*t*t*k; vec2 d=c-oyuncu.xz; v.xz+=normalize(d+.001)*smoothstep(1.,.15,m)*t*.28; v.y*=1.-smoothstep(1.,.2,m)*.55;
	VERTEX=vec3(c.x,h.r-.03,c.y)+v; NORMAL=normalize(vec3(0.,1.,0.)+NORMAL*.25); vt=t; vec3 cg=mix(vec3(.105,.225,.035),vec3(.30,.42,.075),bn*.8); cg=mix(cg,vec3(.42,.43,.12),smoothstep(.55,.8,bn2)*.5); rn=cg*mix(.62,1.75,t)*(.85+rs*.3); rn=gck(rn); if(k<.06) VERTEX=vec3(0.,-90.,0.); }
void fragment(){ ALBEDO=rn; BACKLIGHT=rn*.5*vt; ROUGHNESS=1.; NORMAL=FRONT_FACING?NORMAL:-NORMAL; }
