shader_type spatial;
render_mode depth_draw_never, cull_disabled, unshaded, shadows_disabled;
uniform sampler2D yk : filter_linear, repeat_disable; uniform sampler2D gur : repeat_enable, filter_linear_mipmap; global uniform float gece; global uniform vec3 gunes_y; global uniform vec4 ufuk : source_color; uniform vec3 ust : source_color = vec3(.2,.5,.85); uniform vec3 gunr : source_color = vec3(1.,.9,.7); varying vec3 w; varying vec3 wn;
void vertex(){ w=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz; wn=NORMAL; }
void fragment(){
	float dik=COLOR.r; bool gol=COLOR.g>.99&&COLOR.b>.99; if(gol) dik=0.; float d=w.y-textureLod(yk,(w.xz+144.5)/289.,0.).r; float t=TIME; vec2 u=gol?w.xz*.10:vec2(UV.x*.34,UV.y*.10-t*mix(.11,.34,dik)); vec3 V=normalize(CAMERA_POSITION_WORLD-w);
	float a=texture(gur,u*vec2(1.,.8)+(gol?t*.012:0.)).a; float b=texture(gur,u*2.3+vec2(.3,gol?t*.02:-t*.05)).a; float c1=texture(gur,u*vec2(5.,1.6)+.6).a; vec3 n=normalize(wn+vec3(a-.5,0.,b-.5)*.55);
	float f=.03+.9*pow(1.-max(dot(n,V),0.),4.); float is=mix(1.,.12,gece); vec3 c=mix(vec3(.16,.46,.40),vec3(.03,.24,.26),smoothstep(.1,1.4,d))*is; vec3 r=reflect(-V,n); c=mix(c,mix(ufuk.rgb,ust,smoothstep(0.,.6,abs(r.y))),f*.8); c+=gunr*pow(max(dot(r,gunes_y),0.),120.)*1.5*mix(1.,.5,gece);
	float ky=smoothstep(.16,.03,d+(b-.5)*.16)*(1.-dik); if(gol){ float s=length((w.xz-vec2(-16.,-2.2))*vec2(1.,1.3)); ky=max(ky,smoothstep(3.2,.4,s+(a-.5)*2.5-sin(t*3.-s*4.)*.35)); }
	else { ky=max(ky,smoothstep(.56,.70,b*.35+a*.25+c1*.4+dik*.2)*.6); ky=max(ky,dik*smoothstep(.30,.62,c1*.6+a*.5)); }
	c=mix(c,vec3(.93,.98,1.)*mix(1.,.2,gece),ky*.93); ALBEDO=c; float ke=gol?smoothstep(7.9,7.3,length(w.xz-vec2(-16.,4.))):smoothstep(0.,.13,min(UV.x,1.-UV.x)+ (a-.5)*.12*dik); ALPHA=clamp(max(max(1.-exp(-max(d,0.)*2.4),f),ky),0.,1.)*mix(smoothstep(-.02,.05,d),1.,dik)*ke; ALPHA=max(ALPHA,dik*.55*ke); }
