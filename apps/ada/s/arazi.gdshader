shader_type spatial;
render_mode diffuse_burley;
uniform sampler2D zem : repeat_enable, filter_linear_mipmap_anisotropic;
global uniform float gece; global uniform vec3 gunes_y;
varying vec3 w; varying vec3 wn;
vec3 gck(vec3 c){ return mix(c,vec3(dot(c,vec3(.3,.55,.15)))*vec3(.75,.95,1.15),gece*.62); }
void vertex(){ w=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz; wn=NORMAL; }
void fragment(){
	// COLOR: r çimen, g toprak, b kaya, a çukur gölgesi
	vec4 b1=texture(zem,w.xz*.017); float bn=b1.a; float bn2=texture(zem,w.xz*.061+.3).a;
	float kum=texture(zem,w.xz*.16).r; float ci=texture(zem,w.xz*.33).g; float ci2=texture(zem,w.xz*.071).g; vec3 an=abs(normalize(wn)); an=pow(an,vec3(4.)); an/=an.x+an.y+an.z;
	float ka=0.; if(COLOR.b>.02||an.y<.8){ ka=texture(zem,w.zy*vec2(.13,.16)).b*an.x+texture(zem,w.xz*.13).b*an.y+texture(zem,w.xy*vec2(.13,.16)).b*an.z; }
	vec3 cs=mix(vec3(.70,.53,.32),vec3(.84,.70,.47),kum*.55+bn2*.45); float isl=smoothstep(.75,.12,w.y+(bn2-.5)*.25); cs=mix(cs,cs*vec3(.60,.55,.50),isl);
	vec3 cg=mix(vec3(.105,.225,.035),vec3(.30,.42,.075),bn*.75+(ci-.5)*.5); cg=mix(cg,vec3(.42,.43,.12),smoothstep(.55,.8,bn2)*.5); cg*=.72+ci*.36+ci2*.2;
	vec3 ct=mix(vec3(.24,.145,.075),vec3(.46,.31,.17),kum*.35+bn2*.6)*(.8+ci*.35);
	vec3 ck=mix(vec3(.17,.155,.15),vec3(.50,.455,.40),ka)*(.8+bn2*.4); float yos=smoothstep(.62,.9,normalize(wn).y+(ka-.5)*.3); ck=mix(ck,vec3(.16,.24,.05)*(.6+ka),yos*.75);
	float g=smoothstep(.32,.62,COLOR.r+(ci-.5)*.45+(bn2-.5)*.35); vec3 c=mix(cs,cg,g); float t=smoothstep(.35,.7,COLOR.g+(ci-.5)*.4+(bn2-.5)*.3); c=mix(c,ct,t*.92); float k=smoothstep(.35,.6,COLOR.b+(ka-.5)*.5); c=mix(c,ck,k);
	ALBEDO=gck(c)*mix(.45,1.,COLOR.a); ROUGHNESS=mix(.96,.35,isl*(1.-g)*(1.-k)); SPECULAR=mix(.12,.5,isl*(1.-g));
	if(w.y<.12){ vec2 q=w.xz*.115; float t=TIME*.035; float k1=abs(texture(zem,q+vec2(t,t*.6)).a-.5); float k2=abs(texture(zem,q*1.37-vec2(t*.8,-t*.5)).a-.5); float kk=pow(1.-clamp(min(k1,k2)*9.,0.,1.),3.); EMISSION=vec3(.75,.95,.8)*kk*.30*smoothstep(.1,-.35,w.y)*smoothstep(-5.,-.4,w.y)*(1.-gece)*max(gunes_y.y,0.); }
}
