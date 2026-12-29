# Arayüz simgeleri (beyaz, tek renk): python3 tools/simge.py
import cairocffi as c, math
def ciz(ad,f):
    s=c.ImageSurface(c.FORMAT_ARGB32,96,96); g=c.Context(s); g.set_source_rgba(1,1,1,1); g.set_line_width(7); g.set_line_cap(c.LINE_CAP_ROUND); g.set_line_join(c.LINE_JOIN_ROUND); f(g); s.write_to_png('ik/s_%s.png'%ad)
P=lambda g,L:[(g.line_to if i else g.move_to)(*q) for i,q in enumerate(L)]
def kalp(g): g.move_to(48,80); g.curve_to(4,48,14,14,34,16); g.curve_to(44,17,48,28,48,30); g.curve_to(48,28,52,17,62,16); g.curve_to(82,14,92,48,48,80); g.fill()
def damla(g): g.move_to(48,10); g.curve_to(60,32,76,44,76,60); g.arc(48,60,28,0,math.pi); g.curve_to(20,44,36,32,48,10); g.fill()
def lokma(g): g.arc(34,34,22,0,7); g.fill(); P(g,[(46,46),(76,76)]); g.set_line_width(11); g.stroke(); g.arc(80,70,8,0,7); g.arc(70,81,8,0,7); g.fill()
def simsek(g): P(g,[(56,8),(22,54),(44,54),(38,88),(74,40),(52,40)]); g.close_path(); g.fill()
def elx(g):
    for x,h in ((28,30),(40,20),(52,20),(64,28)): P(g,[(x,52),(x,h)]); g.set_line_width(11); g.stroke()
    P(g,[(22,50),(70,50),(66,74),(54,86),(38,86),(26,72)]); g.close_path(); g.fill(); P(g,[(24,66),(12,52)]); g.stroke()
def zipla(g): P(g,[(24,52),(48,26),(72,52)]); g.set_line_width(10); g.stroke(); P(g,[(24,76),(48,50),(72,76)]); g.stroke()
def canta(g): g.move_to(20,40); g.curve_to(20,18,76,18,76,40); P(g,[]); g.line_to(80,84); g.line_to(16,84); g.close_path(); g.fill(); g.set_operator(c.OPERATOR_CLEAR); P(g,[(18,52),(78,52)]); g.set_line_width(5); g.stroke(); g.rectangle(40,46,16,16); g.fill(); g.set_operator(c.OPERATOR_OVER); g.set_line_width(6); g.arc(48,20,10,math.pi,0); g.stroke()
def dur(g): g.rectangle(28,22,14,52); g.rectangle(54,22,14,52); g.fill()
def vur(g): P(g,[(20,78),(66,32)]); g.set_line_width(9); g.stroke(); P(g,[(58,14),(84,40),(70,48),(50,28)]); g.close_path(); g.fill(); P(g,[(12,34),(26,40)]); g.set_line_width(5); g.stroke(); P(g,[(30,14),(36,28)]); g.stroke()
def kagit(g): P(g,[(24,12),(60,12),(76,28),(76,86),(24,86)]); g.close_path(); g.fill(); g.set_operator(c.OPERATOR_CLEAR); g.set_line_width(5); [ (P(g,[(34,y),(66,y)]),g.stroke()) for y in (40,54,68)]
def konus(g): g.move_to(14,20); P(g,[(14,20),(82,20),(82,64),(46,64),(28,84),(28,64),(14,64)]); g.close_path(); g.fill()
def ates(g): g.move_to(50,8); g.curve_to(54,30,80,42,76,64); g.arc(48,62,28,0,math.pi); g.curve_to(20,48,34,46,34,30); g.curve_to(44,36,50,24,50,8); g.fill(); g.set_operator(c.OPERATOR_CLEAR); g.move_to(48,50); g.curve_to(52,60,62,64,60,74); g.arc(48,74,12,0,math.pi); g.curve_to(36,64,46,62,48,50); g.fill()
def uyku(g):
    for x,y,s in ((22,50,30),(58,20,20)): P(g,[(x,y),(x+s,y),(x,y+s*1.1),(x+s,y+s*1.1)]); g.set_line_width(8); g.stroke()
def telsiz(g):
    g.arc(48,60,7,0,7); g.fill(); P(g,[(48,62),(48,88)]); g.stroke()
    for r in (20,36): g.set_line_width(7); g.arc(48,60,r,-2.5,-.64); g.stroke()
def tamir(g): g.set_line_width(12); P(g,[(24,74),(58,40)]); g.stroke(); g.arc(66,32,16,0.2,5.0); g.set_line_width(10); g.stroke()
def yelken(g): P(g,[(50,10),(50,66),(16,66)]); g.close_path(); g.fill(); P(g,[(58,22),(58,66),(80,66)]); g.close_path(); g.fill(); g.move_to(10,74); P(g,[(10,74),(88,74),(76,88),(24,88)]); g.close_path(); g.fill()
def gunes(g):
    g.arc(48,48,17,0,7); g.fill()
    for k in range(8): a=k*math.pi/4; P(g,[(48+math.cos(a)*28,48+math.sin(a)*28),(48+math.cos(a)*37,48+math.sin(a)*37)]); g.stroke()
def ay(g): g.arc(48,48,32,0,7); g.fill(); g.set_operator(c.OPERATOR_CLEAR); g.arc(62,38,27,0,7); g.fill()
def ok(g): P(g,[(48,10),(78,80),(48,64),(18,80)]); g.close_path(); g.fill()
def kapat(g): g.set_line_width(10); P(g,[(26,26),(70,70)]); g.stroke(); P(g,[(70,26),(26,70)]); g.stroke()
def ic(g): g.move_to(30,14); P(g,[(26,14),(70,14),(62,84),(34,84)]); g.close_path(); g.stroke(); P(g,[(30,44),(66,44),(60,80),(36,80)]); g.close_path(); g.fill()
def degis(g): g.arc(48,48,30,-2.6,.2); g.stroke(); g.arc(48,48,30,.55,3.35); g.stroke(); P(g,[(80,32),(78,54),(60,44)]); g.close_path(); g.fill(); P(g,[(16,64),(18,42),(36,52)]); g.close_path(); g.fill()
def isaret(g): g.move_to(48,88); g.curve_to(20,54,16,46,16,36); g.arc(48,36,30,math.pi,0); g.curve_to(80,46,76,54,48,88); g.fill(); g.set_operator(c.OPERATOR_CLEAR); g.arc(48,36,12,0,7); g.fill()
def tik(g): g.set_line_width(12); P(g,[(18,50),(40,72),(78,26)]); g.stroke()
def balik(g): g.save(); g.translate(44,48); g.scale(32,17); g.arc(0,0,1,0,7); g.restore(); g.fill(); P(g,[(70,48),(90,30),(90,66)]); g.close_path(); g.fill()
def kilit(g): g.rectangle(22,44,52,40); g.fill(); g.arc(48,42,17,math.pi,0); g.set_line_width(9); g.stroke()
for ad,f in dict(can=kalp,su=damla,tok=lokma,guc=simsek,el=elx,zipla=zipla,canta=canta,dur=dur,vur=vur,kagit=kagit,konus=konus,ates=ates,uyku=uyku,telsiz=telsiz,tamir=tamir,yelken=yelken,gunes=gunes,ay=ay,ok=ok,kapat=kapat,ic=ic,degis=degis,isaret=isaret,tik=tik,balik=balik,kilit=kilit).items(): ciz(ad,f)
