# Dokular: yaprak kümeleri, palmiye dalı, eğrelti, zemin ayrıntıları. Hepsi burada çizilir.
import cairocffi as C, numpy as np, math, random
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter as gf
O='d/'
def yuz(w,h): s=C.ImageSurface(C.FORMAT_ARGB32,w,h); return s,C.Context(s)
def kay(s,ad,kenar=(60,110,40)):
    w,h=s.get_width(),s.get_height(); a=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(h,w,4).astype(float); al=a[...,3:4]; rgb=np.where(al>0,a[...,2::-1]*255/np.maximum(al,1),0)
    # saydam yerlere yakın renk yay (kenarda siyah çizgi olmasın)
    k=al/255; r=rgb.copy(); 
    b=np.stack([gf(rgb[...,i]*k[...,0],9)/np.maximum(gf(k[...,0],9),1e-3) for i in range(3)],-1); yk=np.where(k>.5,rgb,np.where(gf(k,[9,9,0])>1e-3,b,kenar)); Image.fromarray(np.concatenate([yk,al],-1).clip(0,255).astype(np.uint8)).save(O+ad)
def hx(c): return tuple(int(c[i:i+2],16)/255 for i in (0,2,4))
def mix(a,b,t): return tuple(x+(y-x)*t for x,y in zip(a,b))
def yaprak(c,x,y,L,w,a,c0,c1,damar=1):
    c.save(); c.translate(x,y); c.rotate(a); g=C.LinearGradient(0,-w,0,w); g.add_color_stop_rgb(0,*mix(c0,c1,.75)); g.add_color_stop_rgb(.49,*mix(c0,c1,.45)); g.add_color_stop_rgb(.51,*mix(c0,c1,.2)); g.add_color_stop_rgb(1,*c0)
    c.move_to(0,0); c.curve_to(L*.25,-w*1.25,L*.7,-w*.95,L,0); c.curve_to(L*.7,w*.95,L*.25,w*1.25,0,0); c.set_source(g); c.fill_preserve(); c.set_source_rgba(*mix(c0,(0,.12,.03),.45),.35); c.set_line_width(max(1,w*.07)); c.stroke()
    if damar: c.set_source_rgba(*mix(c1,(1,1,.8),.3),.6); c.set_line_width(max(1.2,w*.09)); c.move_to(L*.04,0); c.line_to(L*.9,0); c.stroke()
    c.restore()
R=random.Random(4)
# geniş yapraklı küme
s,c=yuz(512,512)
for kat,(n,rr,k0,k1) in enumerate([(26,205,'1f5426','3a7a2e'),(24,165,'2f6f2a','569a36'),(20,115,'3f8a30','7dbb42'),(12,60,'56a238','a4d457')]):
    for i in range(n):
        a=i/n*math.tau+R.random()*.4; r=rr*(.35+.3*R.random()); L=rr*(.52+.25*R.random()); yaprak(c,256+math.cos(a)*r,256+math.sin(a)*r,L,L*.30,a+R.uniform(-.5,.5),hx(k0),hx(k1))
for i in range(9): a=i/9*math.tau; yaprak(c,256,256,74,24,a+R.random()*.3,hx('56a238'),hx('a4d457'))
kay(s,'yaprak.png')
# palmiye dalı (soldan sağa)
s,c=yuz(1024,384)
for t in range(2):
    for i in range(58):
        u=i/57; x=40+u*930; L=190*math.sin(min(1,(u+.10)*1.25)*math.pi*.62)*(1-u**3*.75)+14; an=1.02-u*.62+R.uniform(-.06,.06); y=192; k=u*.35+R.random()*.35
        yaprak(c,x,y,L,9.5*(1.05-u*.35),an if t else -an,mix(hx('24602a'),hx('3f8433'),k),mix(hx('5c9c38'),hx('b4d65a'),k),0)
g=C.LinearGradient(0,0,1000,0); g.add_color_stop_rgb(0,*hx('9a8a48')); g.add_color_stop_rgb(1,*hx('a8cc58')); c.set_source(g); c.move_to(0,183); c.line_to(1000,190); c.line_to(1000,194); c.line_to(0,201); c.fill()
kay(s,'palmiye.png')
# muz yaprağı
s,c=yuz(768,256)
c.move_to(0,122); c.curve_to(120,8,520,-6,756,128); c.curve_to(520,262,120,248,0,134); g=C.LinearGradient(0,0,0,256); g.add_color_stop_rgb(0,*hx('6fb440')); g.add_color_stop_rgb(.49,*hx('8fd052')); g.add_color_stop_rgb(.51,*hx('4a9436')); g.add_color_stop_rgb(1,*hx('3a7e30')); c.set_source(g); c.fill()
c.set_source_rgba(.13,.35,.12,.28); c.set_line_width(2)
for i in range(46):
    x=20+i*16; 
    for t in(-1,1): c.save(); c.move_to(0,122); c.curve_to(120,8,520,-6,756,128); c.curve_to(520,262,120,248,0,134); c.clip(); c.move_to(x,128); c.curve_to(x+30,128+t*50,x+52,128+t*90,x+66,128+t*130); c.stroke(); c.restore()
c.set_operator(C.OPERATOR_DEST_OUT); c.set_source_rgba(0,0,0,1)
for i in range(9):
    x=120+i*66+R.uniform(-14,14); t=R.choice((-1,1)); c.move_to(x+40,128+t*(28+R.random()*30)); c.line_to(x+58,128+t*132); c.line_to(x+76,128+t*132); c.fill()
c.set_operator(C.OPERATOR_OVER); c.set_source_rgb(*hx('d6e88a')); c.set_line_width(7); c.move_to(0,128); c.line_to(740,128); c.stroke(); kay(s,'muz.png')
# eğrelti
s,c=yuz(512,192)
for t in(-1,1):
    for i in range(30):
        u=i/29; x=16+u*476; L=84*(1-u)**.7*min(1,u*6+.45)+4; k=R.random(); yaprak(c,x,96,L,8*(1-u*.6),t*(1.25-u*.35),mix(hx('2c6b2c'),hx('3f8834'),k),mix(hx('6cb03f'),hx('9ad052'),k),0)
c.set_source_rgb(*hx('8aa84a')); c.set_line_width(4); c.move_to(0,96); c.line_to(500,96); c.stroke(); kay(s,'egrelti.png')
# çiçekli dal
s,c=yuz(256,256)
for i in range(14): a=i/14*math.tau; yaprak(c,128,128,70+R.random()*44,18,a+R.random()*.3,hx('2f7030'),hx('6eae44'))
for x,y,r in((92,96,34),(160,110,30),(122,164,32)):
    for i in range(5): a=i/5*math.tau; c.save(); c.translate(x,y); c.rotate(a); c.scale(1,.62); c.arc(r*.55,0,r*.52,0,math.tau); c.restore(); c.set_source_rgb(*hx('ffffff')); c.fill()
    c.arc(x,y,r*.26,0,math.tau); c.set_source_rgb(*hx('ffc83a')); c.fill()
kay(s,'cicek.png')
# döşenen gri ayrıntılar: R kum dalgası, G çimen, B kaya, A bulut gürültü
N=512; rng=np.random.default_rng(3)
def gur(s): g=gf(rng.standard_normal((N,N)),s,mode='wrap'); return (g-g.min())/(g.max()-g.min())
def nor(a): a=(a-a.mean())/a.std(); return np.clip(.5+a*.17,0,1)
y,x=np.mgrid[0:N,0:N]/N*math.tau; w=gur(26)*5; kum=nor(np.sin(y*11+x*3+w*2.4+np.sin(x*2+w)*1.2)*.75+(gur(.8)-.5)*3+ (gur(20)-.5)*2)
cim=np.zeros((N,N)); im=C.ImageSurface(C.FORMAT_ARGB32,N,N); c=C.Context(im); c.set_source_rgb(.36,.36,.36); c.paint()
for i in range(5200):
    X,Y=R.random()*N,R.random()*N; L=12+R.random()*20; a=-math.pi/2+R.uniform(-.75,.75); v=.22+R.random()*.62
    for ox in(-N,0,N):
        for oy in(-N,0,N):
            if -40<X+ox<N+40 and -40<Y+oy<N+40: c.set_source_rgba(v,v,v,.85); c.move_to(X+ox-1.8,Y+oy); c.line_to(X+ox+math.cos(a)*L,Y+oy+math.sin(a)*L); c.line_to(X+ox+1.8,Y+oy); c.fill()
cim=nor(np.frombuffer(bytes(im.get_data()),np.uint8).reshape(N,N,4)[...,0].astype(float))
P=rng.random((70,2))*N; d1=np.full((N,N),1e9); d2=d1.copy(); yy,xx=np.mgrid[0:N,0:N]
wx=(gur(14)-.5)*70; wy=(gur(14)-.5)*70
for px,py in P:
    dx=np.abs(xx+wx-px)%N; dy=np.abs(yy+wy-py)%N; dx=np.minimum(dx,N-dx); dy=np.minimum(dy,N-dy)*1.7; d=np.hypot(dx,dy); m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); d1=np.where(m,d,d1)
kaya=nor(np.clip((d2-d1)/16,0,1)*1.5+(gur(7)-.5)*3+(gur(1.5)-.5)*1.6)
bul=nor(gur(34)*2+gur(14)+gur(6)*.5)
Image.fromarray((np.stack([kum,cim,kaya,bul],-1)*255).astype(np.uint8)).save(O+'zemin.png')
# ağaç kabuğu (gri), ahşap
kab=nor(np.sin(y*16+gur(18)*6+np.sin(x*3)*.6)*.9+(gf(rng.standard_normal((N,N)),(1,7),mode='wrap'))*6); ah=nor(np.sin(y*14+gf(rng.standard_normal((N,N)),(9,70),mode='wrap')*160)*.8+gf(rng.standard_normal((N,N)),(1,22),mode='wrap')*14)
Image.fromarray((np.stack([kab,ah,gur(4)*0+.5],-1)*255).astype(np.uint8)).save(O+'kabuk.png')
# yumuşak parçacık
q=np.clip(1-np.hypot(xx-N/2,yy-N/2)/(N/2),0,1)**1.7; Image.fromarray(np.concatenate([np.full((N,N,3),255.),q[...,None]*255],-1).astype(np.uint8)).resize((128,128)).save(O+'parca.png')
