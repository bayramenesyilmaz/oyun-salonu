shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap;
uniform float dal = .0; global uniform float ruzgar; global uniform float gece;
void vertex(){ VERTEX+=NORMAL*(sin(TIME*2.3+VERTEX.x*2.2+VERTEX.y*1.7)*.5+sin(TIME*5.1+VERTEX.x*4.)*.18)*dal*UV.y*(.4+ruzgar*.6); }
void fragment(){ vec3 c=COLOR.rgb*COLOR.rgb; c*=.9+.1*sin(UV.x*90.)*sin(UV.y*90.); ALBEDO=c; BACKLIGHT=c*.55; ROUGHNESS=.95; SPECULAR=.1; NORMAL=FRONT_FACING?NORMAL:-NORMAL; }
