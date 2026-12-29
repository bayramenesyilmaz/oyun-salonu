shader_type spatial;
render_mode depth_draw_never, cull_disabled, specular_schlick_ggx, shadows_disabled;
uniform sampler2D yk : filter_linear, repeat_disable; uniform sampler2D gur : repeat_enable, filter_linear_mipmap; global uniform float gece; global uniform vec3 gunes_y; global uniform vec4 ufuk : source_color; uniform vec3 ust : source_color = vec3(.2,.5,.85); uniform vec3 gunr : source_color = vec3(1.,.9,.7); uniform float kiyi = 1.; uniform float dalga = 1.; uniform float zt = 0.; uniform vec4 lamba = vec4(0.); varying vec3 w; varying float der;
float yuk(vec2 p){ vec2 u=(p+144.5)/289.; if(u.x<.004||u.y<.004||u.x>.996||u.y>.996) return -7.; return textureLod(yk,u,0.).r; }
float dl(vec2 p,float t){ return sin(p.x*.11+p.y*.05+t*.9)*.5+sin(p.y*.17-p.x*.07+t*1.15)*.32+sin(p.x*.31+p.y*.27+t*1.8)*.14; }
void vertex(){ w=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz; der=0.-yuk(w.xz); float k=smoothstep(.0,5.,der)*dalga; float y=dl(w.xz,zt)*.34*k; w.y+=y; VERTEX.y+=y; }
void fragment(){
	float d=w.y-yuk(w.xz); float t=TIME; vec2 p=w.xz; vec3 V=normalize(CAMERA_POSITION_WORLD-w); float uz=length(CAMERA_POSITION_WORLD-w);
	vec2 g1=texture(gur,p*.031+vec2(t*.006,t*.004)).ra; vec2 g2=texture(gur,p.yx*.067-vec2(t*.009,-t*.005)).ra; float e=.35; float a0=texture(gur,p*.045+t*.008).a+texture(gur,p.yx*.11-t*.013).a*.5; float ax=texture(gur,(p+vec2(e,0.))*.045+t*.008).a+texture(gur,(p+vec2(e,0.)).yx*.11-t*.013).a*.5; float az=texture(gur,(p+vec2(0.,e))*.045+t*.008).a+texture(gur,(p+vec2(0.,e)).yx*.11-t*.013).a*.5; float gc=2.1/(1.+uz*.018); vec3 n=normalize(vec3((a0-ax)*gc,1.,(a0-az)*gc)); n.xz+=vec2(cos(p.x*.11+p.y*.05+t*.9)*.03,cos(p.y*.17-p.x*.07+t*1.15)*.03)*dalga;n=normalize(n);
	float f=.02+.98*pow(1.-max(dot(n,V),0.),5.); f*=.85; float op=1.-exp(-max(d,0.)*(.62+.5*(1.-V.y)));
	vec3 si=vec3(.12,.66,.62); vec3 or_=vec3(.02,.36,.50); vec3 de=vec3(.008,.125,.27); vec3 c=mix(si,or_,smoothstep(.2,2.6,d)); c=mix(c,de,smoothstep(2.,6.8,d)); float is=mix(1.,.30,gece); c*=is*(.8+.35*max(gunes_y.y,0.))*mix(vec3(1.),gunr,.25);
	vec3 r=reflect(-V,n); vec3 gk=mix(ufuk.rgb,ust,smoothstep(0.,.55,abs(r.y))); c=mix(c,gk,f); float sp=pow(max(dot(r,gunes_y),0.),260.)*2.2+pow(max(dot(r,gunes_y),0.),30.)*.10; c+=gunr*sp*mix(1.,.55,gece);
	float ky=0.; if(kiyi>.5&&d<2.2){ float b=g1.y*.7+g2.y*.6; float s1=d*1.5+t*.42+(b-.65)*1.3; float dl1=smoothstep(.80,.99,sin(s1*3.1416)*.5+.5)*smoothstep(2.0,.15,d); float kn=smoothstep(.20+.10*sin(t*.8+b*5.),.02,d); float de2=texture(gur,p*.21+vec2(t*.02,-t*.015)).a*.6+texture(gur,p*.47-t*.02).a*.4; ky=clamp(kn+dl1*smoothstep(.34,.62,de2)*1.1,0.,1.); ky*=.35+.65*smoothstep(.28,.55,de2+kn*.5); }
	c=mix(c,vec3(.95,.98,.97)*mix(1.,.16,gece),ky*.92);
	float lu=length(w-lamba.xyz); c+=vec3(1.,.52,.18)*lamba.w*(.10+.9*pow(max(dot(r,normalize(lamba.xyz-w)),0.),18.))/(1.+lu*lu*.05);
	ALBEDO=vec3(0.); EMISSION=c; ROUGHNESS=1.; SPECULAR=0.; ALPHA=clamp(max(max(op,f),ky),0.,1.)*smoothstep(-.02,.05,d);
	FOG=vec4(0.);
	float sis=1.-exp(-uz*.0021); EMISSION=mix(EMISSION,ufuk.rgb,sis*sis*.9);
}
