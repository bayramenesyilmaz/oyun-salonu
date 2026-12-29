shader_type sky;
render_mode use_half_res_pass;
uniform vec3 ust : source_color; uniform vec3 alt : source_color; uniform vec3 gunr : source_color; uniform vec3 bul : source_color; uniform vec3 bulg : source_color; uniform float gece; uniform vec3 gy; uniform vec3 ay; uniform float ortu = .5; uniform sampler2D gur : repeat_enable, filter_linear_mipmap;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5); }
void sky(){
	vec3 d=EYEDIR; float y=max(d.y,0.); float s=max(dot(d,gy),0.); vec3 c=mix(alt,ust,pow(smoothstep(0.,.75,y),.55)); c+=gunr*(pow(s,6.)*.28*(1.-y*.5)+pow(s,64.)*.35)*(1.-gece); c+=gunr*smoothstep(.99935,.9997,s)*6.*(1.-gece);
	if(gece>.01&&d.y>0.){ vec2 q=vec2(atan(d.x,d.z)*70.,d.y*120.); vec2 f=fract(q)-.5; float r=h(floor(q)); float st=step(.93,r)*smoothstep(.28,.0,length(f*vec2(max(.15,1.-d.y),1.)))*(.55+.45*sin(TIME*(1.+r*4.)+r*90.)); c+=vec3(.9,.95,1.)*st*gece*smoothstep(0.,.25,d.y); float m=max(dot(d,ay),0.); c+=vec3(.75,.85,1.)*(pow(m,40.)*.10+pow(m,400.)*.25)*gece; float dk=smoothstep(.99885,.9991,m); vec3 my=vec3(1.,.97,.88)*(1.-.35*smoothstep(.35,.65,texture(gur,d.xy*9.).a)); c=mix(c,my*1.5,dk*gece); }
	if(d.y>.005){ vec2 u=d.xz/(d.y+.16)*.115; float n=texture(gur,u+TIME*.0011).a*.6+texture(gur,u*2.7-TIME*.0016+.3).a*.28+texture(gur,u*7.+.7).a*.12; float b=smoothstep(1.-ortu,1.-ortu+.22,n)*smoothstep(.01,.16,d.y); float n2=texture(gur,u+gy.xz*.02+TIME*.0011).a*.65+texture(gur,u*2.7-TIME*.0016+.3+gy.xz*.03).a*.35; float ic=smoothstep(.75,.4,n2); vec3 bc=mix(bulg,bul,ic)+gunr*pow(s,5.)*.5*(1.-gece); c=mix(c,bc,b*.92); }
	COLOR=c;
}
