shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, cull_disabled, shadows_disabled;
uniform sampler2D gur : repeat_enable, filter_linear_mipmap; uniform float guc = 1.; uniform float fz = 0.;
void vertex(){ vec3 c=(MODEL_MATRIX*vec4(0.,0.,0.,1.)).xyz; vec3 y=normalize(vec3(INV_VIEW_MATRIX[0].x,0.,INV_VIEW_MATRIX[0].z)); float s=length(MODEL_MATRIX[1].xyz); vec3 w=c+y*VERTEX.x*s+vec3(0.,VERTEX.y*s,0.); VERTEX=(inverse(MODEL_MATRIX)*vec4(w,1.)).xyz; }
void fragment(){ vec2 u=UV; float h=1.-u.y; float t=TIME+fz; float n=texture(gur,vec2(u.x*.45+fz,u.y*.35+t*.55)).a*.65+texture(gur,vec2(u.x*.9-fz,u.y*.7+t*1.05)).a*.35; float x=abs(u.x-.5+ (n-.5)*.30*h)*2.; float k=(1.-pow(h,1.3))*.72*sqrt(min(h*9.,1.)); float a=smoothstep(k,k*.35,x+(1.-n)*.55*(h+.15)); float ic=smoothstep(k*.65,0.,x+(1.-n)*.7*h+h*.22); vec3 c=mix(vec3(1.,.20,.02),vec3(1.,.62,.12),smoothstep(.1,.7,a)); c=mix(c,vec3(1.,.95,.62),ic); ALBEDO=c*a*guc*1.35; }
