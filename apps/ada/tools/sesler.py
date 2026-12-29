# Bütün sesler ve müzik burada üretilir: python3 tools/sesler.py
import numpy as np, subprocess, wave, os
from scipy.signal import butter, sosfilt, fftconvolve, lfilter
SR=44100; R=np.random.default_rng(3)
def T(s): return np.arange(int(s*SR))/SR
def gur(s): return R.standard_normal(int(s*SR))
def suz(x,a=None,b=None,n=2):
    if a and b: s=butter(n,[a,b],'band',fs=SR,output='sos')
    elif a: s=butter(n,a,'high',fs=SR,output='sos')
    else: s=butter(n,b,'low',fs=SR,output='sos')
    return sosfilt(s,x,axis=0)
def zarf(n,a,d,p=1.): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)**p
def yaz(ad,x,g=.8,q=4):
    x=np.asarray(x,float); x=x/max(1e-6,np.abs(x).max())*g; ch=1 if x.ndim==1 else 2; w=wave.open('/tmp/_s.wav','wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes()); w.close(); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_s.wav','-c:a','libvorbis','-q:a',str(q),f'ses/{ad}.ogg'],check=True)
def dongu(x,s=1.5): # uçları birbirine karıştır
    n=int(s*SR); f=np.linspace(0,1,n); f=f[:,None] if x.ndim>1 else f; y=x[:-n].copy(); y[:n]=x[:n]*np.sqrt(f)+x[-n:]*np.sqrt(1-f); return y
def oda(x,s=2.2,k=.35,par=3200):
    n=int(s*SR); t=np.arange(n)/SR; o=[]
    for c in range(2): ir=suz(R.standard_normal(n)*np.exp(-t*6.9/s),None,par); ir[:int(.012*SR)]*=.2; ir/=np.sqrt((ir**2).sum()); o.append(ir)
    X=x if x.ndim>1 else np.stack([x,x],1); return np.stack([X[:,c]*(1-k*.5)+fftconvolve(X[:,c],o[c])[:len(X)]*k for c in range(2)],1)
# ---- efektler
for i in range(3):
    n=int(.22*SR); yaz(f'adim_kum{i}',suz(gur(.22),700+i*120,4200)*zarf(n,.018,.05)+suz(gur(.22),None,220)*zarf(n,.004,.03)*.9,.5)
    yaz(f'adim_ot{i}',suz(gur(.2),1800+i*300,7500)*zarf(int(.2*SR),.012,.035)*.7+suz(gur(.2),None,180+i*20)*zarf(int(.2*SR),.003,.03)*1.6,.5)
yaz('su_adim',suz(gur(.45),500,3200)*zarf(int(.45*SR),.03,.10)+np.sin(2*np.pi*np.cumsum(380+500*T(.45))/SR)*zarf(int(.45*SR),.05,.05)*.15,.55)
def tok_(f,s,d,k=1): t=T(s); return sum(np.sin(2*np.pi*f*m*t+m)*np.exp(-t/(d/(1+m*.6)))/(1+m*.7) for m in (1,2.32,3.61,5.1))*k
for i in range(2): yaz(f'kes{i}',tok_(190+i*22,.4,.06)+suz(gur(.4),900,6000)*zarf(int(.4*SR),.001,.022)*1.1+suz(gur(.4),None,140)*zarf(int(.4*SR),.001,.05)*2,.85)
yaz('cekic',np.concatenate([tok_(420,.2,.035)+suz(gur(.2),1200,6000)*zarf(int(.2*SR),.001,.012),tok_(400,.35,.04)+suz(gur(.35),1200,6000)*zarf(int(.35*SR),.001,.012)]),.7)
cr=np.zeros(int(2.4*SR))
for k in range(60): p=int((R.random()**.6)*1.7*SR); n=int(.05*SR); cr[p:p+n]+=suz(R.standard_normal(n),600,4500)*zarf(n,.001,.012)*R.random()*(.3+p/SR)
yaz('devril',cr+suz(gur(2.4),300,1800)*np.minimum(1,(T(2.4)/1.8)**2)*np.exp(-np.maximum(0,T(2.4)-1.7)*6)*.35,.75)
yaz('dus',suz(gur(1.1),None,130)*zarf(int(1.1*SR),.004,.2)*3+suz(gur(1.1),900,5000)*zarf(int(1.1*SR),.02,.22)*.5,.95)
yaz('zipla',suz(gur(.2),400,1600)*zarf(int(.2*SR),.02,.05),.3); yaz('inis',suz(gur(.25),None,300)*zarf(int(.25*SR),.002,.05),.55)
def can(L,d=.35,s=.9,ar=.07):
    o=np.zeros(int(s*SR))
    for i,f in enumerate(L): p=int(i*ar*SR); t=np.arange(len(o)-p)/SR; o[p:]+=(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)*np.exp(-t*5)+.12*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*12))*np.exp(-t/d)*np.minimum(1,t*400)
    return o
yaz('al',can([659,988],.12,.4,.055),.42); yaz('tik',can([880],.03,.12),.3); yaz('yok',can([220,196],.08,.35,.09),.4); yaz('yap',oda(can([523,659,784],.25,1.1,.08),1.2,.3),.5); yaz('kur',oda(can([392,523,659,784],.4,1.8,.1),1.6,.35),.6); yaz('gorev',oda(can([523,659,784,1047],.55,2.4,.13),2.2,.4),.55)
yaz('soz',can([440],.04,.15),.16)
yaz('kagit',suz(gur(.5),1800,9000)*(np.abs(suz(gur(.5),None,28))*60)*zarf(int(.5*SR),.03,.16),.5)
yaz('savur',suz(gur(.3),500,2600)*np.sin(np.pi*np.clip(T(.3)/.26,0,1))**2,.5); yaz('carp',suz(gur(.35),None,420)*zarf(int(.35*SR),.001,.05)*2+suz(gur(.35),900,3500)*zarf(int(.35*SR),.001,.02),.8)
yaz('tahta',tok_(120,.6,.1)+suz(gur(.6),200,1800)*zarf(int(.6*SR),.002,.06)*1.4,.9)
yaz('su',suz(gur(.9),400,4500)*zarf(int(.9*SR),.02,.18)+suz(gur(.9),None,260)*zarf(int(.9*SR),.01,.12),.7)
ic=np.zeros(int(1.*SR)); 
for k in range(4): n=int(.13*SR); p=int((.05+k*.22)*SR); t=np.arange(n)/SR; ic[p:p+n]+=np.sin(2*np.pi*np.cumsum(260+900*t+k*20)/SR)*np.sin(np.pi*t/.13)
yaz('ic',ic+suz(gur(1.),700,2500)*.05,.5)
ye=np.zeros(int(.8*SR))
for k in range(3): n=int(.12*SR); p=int((.02+k*.24)*SR); ye[p:p+n]+=suz(R.standard_normal(n),900,4800)*zarf(n,.004,.03)
yaz('ye',ye,.5); yaz('tutus',suz(gur(1.),200,2200)*zarf(int(1.*SR),.12,.3)+suz(gur(1.),2500,8000)*zarf(int(1.*SR),.05,.2)*.3,.7); yaz('at',tok_(260,.4,.05)+suz(gur(.4),1000,6000)*zarf(int(.4*SR),.05,.09)*.7,.55); yaz('cizir',suz(gur(1.6),3500,11000)*np.sin(np.pi*T(1.6)/1.6)*(.6+.4*suz(gur(1.6),None,20)*20),.35)
def girt(s,f,k): # boğazdan gelen ses
    t=T(s); v=f*(1+.05*np.sin(2*np.pi*4.3*t)+.12*suz(gur(s),None,9)*12); a=(np.cumsum(v)/SR)%1; x=np.where(a<.12,1-a/.12,-.1)+gur(s)*.10; y=sum(suz(x,c*.86,c*1.16)*g for c,g in k); return y*np.sin(np.pi*np.clip(t/s,0,1))**.7*(.7+.3*np.sin(2*np.pi*23*t))
for i in range(3): yaz(f'hirilti{i}',oda(girt(1.5+i*.3,[58,49,66][i],[(420+i*60,1),(900,.7),(2300,.25)]),1.3,.3),.6)
yaz('inilti',oda(girt(.8,88,[(600,1),(1200,.7)]),1.,.25),.65); yaz('uzak',oda(girt(3.,70,[(480,1),(820,.6)]),4.,.95,1500),.6); yaz('ah',girt(.32,175,[(700,1),(1250,.8),(2600,.25)]),.55); yaz('oldu',oda(can([392,330,262,196],.9,3.2,.28),3,.5),.6)
r=suz(gur(1.8),500,3200)*(.5+.5*(suz(gur(1.8),None,14)*25>.0)); t=T(1.8); yaz('telsiz',(r*.6+np.sin(2*np.pi*1450*t)*(np.sin(2*np.pi*7*t)>.7)*.25+np.sin(2*np.pi*620*t)*.06)*np.minimum(1,(1.8-t)*4),.45)
yaz('gok',oda(suz(gur(4.),None,170)*zarf(4*SR,.05,1.1)*(1+suz(gur(4.),None,7)*14)+suz(gur(4.),600,3000)*zarf(4*SR,.01,.09)*.5,3,.4),.95)
# ---- ortam döngüleri
def ort2(f,s): return np.stack([f(s),f(s)],1)
s=17.5; t=T(s); L=[]
for c in range(2):
    e=.32+.68*np.clip(np.sin(2*np.pi*t/8+c*.35),0,1)**1.6; e2=np.clip(np.sin(2*np.pi*t/8-.8+c*.35),0,1)**3; L.append(suz(gur(s),120,900)*e*1.3+suz(gur(s),1200,6500)*e2*.75)
yaz('dalga',dongu(np.stack(L,1)),.7)
def kus(s):
    o=np.zeros((int(s*SR),2)); o+=np.stack([suz(gur(s),2500,7000),suz(gur(s),2500,7000)],1)*.010
    for k in range(17):
        p=R.random()*(s-2); f=R.uniform(1900,4300); pan=R.random(); g=R.uniform(.15,.6); tur=R.integers(3)
        for i in range(R.integers(2,7)):
            n=int(R.uniform(.05,.13)*SR); tt=np.arange(n)/SR; d=[700,-900,0][tur]; w=np.sin(2*np.pi*np.cumsum(f+d*np.sin(np.pi*tt/tt[-1])+(120*np.sin(2*np.pi*38*tt) if tur==2 else 0))/SR)*np.clip(np.sin(np.pi*tt/tt[-1]),0,1)**1.5*g; a=int((p+i*R.uniform(.13,.18))*SR); o[a:a+n,0]+=w*(1-pan); o[a:a+n,1]+=w*pan
    return oda(o,1.8,.5,5000)
yaz('kus',dongu(kus(21.5)),.5)
s=17.5; t=T(s); g=np.zeros((len(t),2))
for f,h,pan,ph in((4100,19,.2,0),(4650,23,.8,1.),(3600,15,.5,2.)): a=np.sin(2*np.pi*f*t)*(np.sin(2*np.pi*h*t)>0)*np.clip(np.sin(2*np.pi*t/ (2.+ph*.5)+ph),0,1)**.5*.12; a=suz(a,2500,8000); g[:,0]+=a*(1-pan); g[:,1]+=a*pan
for k in range(4): n=int(.9*SR); p=int(R.random()*14*SR); tt=np.arange(n)/SR; a=np.sin(2*np.pi*(410-40*tt)*tt)*np.sin(np.pi*np.clip(tt/.45,0,1))*(tt<.45)*.16; g[p:p+n]+=a[:,None]
yaz('gece',dongu(oda(g,2.4,.45)),.42)
s=11.5; c=suz(gur(s),90,500)*.5*(1+suz(gur(s),None,5)*18*.5)
for k in range(150): n=int(.03*SR); p=int(R.random()*(s-.1)*SR); c[p:p+n]+=suz(R.standard_normal(n),1500,9000)*zarf(n,.0005,.004)*R.random()**2*5
yaz('atesc',dongu(c),.6)
def ruz(s): t=T(s); return suz(gur(s),180,900)*(.45+.55*np.sin(2*np.pi*t/7+R.random()*6)**2)+suz(gur(s),700,1100)*np.clip(np.sin(2*np.pi*t/5+R.random()*6),0,1)**3*.5
yaz('ruzgar',dongu(ort2(ruz,15.5)),.6); yaz('selale',dongu(ort2(lambda s:suz(gur(s),250,3800)+suz(gur(s),None,200)*1.2,9.5)),.6); yaz('yagmur',dongu(ort2(lambda s:suz(gur(s),1500,9500)*.8+suz(gur(s),200,900)*.4,9.5)),.55)
# ---- müzik
N={n:i for i,n in enumerate(['C','C#','D','Eb','E','F','F#','G','G#','A','Bb','B'])}
def fr(n): return 440*2**((N[n[:-1]]+12*(int(n[-1])+1)-69)/12)
def tel(f,s,p=.5): # Karplus-Strong tel
    n=int(s*SR); P=SR/f; k=int(P); b=suz(R.standard_normal(k),None,min(9000,f*9)); x=np.zeros(n); x[:k]=b-b.mean(); a=np.zeros(k+2); a[0]=1; g=.996**(f/220+.2); a[k]=-g*(1-.5+.0); a[k+1]=-g*.5; return lfilter([1],a,x)
def ped(L,s,at=1.6,par=1400):
    t=T(s); o=np.zeros((len(t),2))
    for f in L:
        for d,c in((-.0035,0),(.0035,1),(0,0),(0,1)): 
            a=(f*(1+d)*t+R.random())%1; o[:,c]+=2*a-1
    o=suz(o,None,par,2); e=np.minimum(1,t/at)*np.minimum(1,(s-t)/at); return o*e[:,None]/len(L)
def flut(f,s): t=T(s); v=f*(1+.006*np.sin(2*np.pi*5.2*t)*np.minimum(1,t*1.5)); p=2*np.pi*np.cumsum(v)/SR; return (np.sin(p)+.28*np.sin(2*p)+.10*np.sin(3*p)+suz(gur(s),f*.9,f*3)*.10)*np.minimum(1,t/.09)*np.minimum(1,(s-t)/.18)
class Par:
    def __init__(k,s): k.x=np.zeros((int((s+4)*SR),2)); k.s=s
    def ek(k,p,y,g=1.,pan=.5):
        a=int(p*SR); y=y if y.ndim>1 else np.stack([y*(1-pan)*1.4,y*pan*1.4],1); n=min(len(y),len(k.x)-a); k.x[a:a+n]+=y[:n]*g
    def bit(k,ad,oda_=.4,g=.7,q=4): x=oda(k.x,3.2,oda_); n=int(k.s*SR); y=x[:n].copy(); m=len(x)-n; y[:m]+=x[n:]; yaz(ad,y,g,q)
AK={'Am':['A2','E3','A3','C4'],'F':['F2','C3','A3','C4'],'C':['C3','G3','C4','E4'],'G':['G2','D3','B3','D4'],'Dm':['D3','A3','D4','F4'],'Em':['E2','B2','G3','E4'],'E':['E2','B2','G#3','E4'],'Bb':['Bb2','F3','Bb3','D4']}
def parca(ad,D,b,mel,tele=.5,pd=.28,flg=.22,vur=False,par=1400,desen=(0,1,2,3,2,1),adim=.5,od=.4):
    s=len(D)*4*b; p=Par(s)
    for i,c in enumerate(D):
        F=[fr(n) for n in AK[c]]; t0=i*4*b; p.ek(t0,ped(F,4*b+1.4,1.3,par),pd)
        if tele:
            for j in range(int(4/adim)): n=desen[j%len(desen)]; p.ek(t0+j*adim*b+R.uniform(0,.012),tel(F[n]*(1 if j%7 else 1),2.6),tele*(1. if j==0 else R.uniform(.55,.8)),.35+.3*(n/3))
        if vur:
            for q in range(4):
                if q in(0,2): n=int(.5*SR); tt=np.arange(n)/SR; p.ek(t0+q*b,np.sin(2*np.pi*(52*tt+14*(1-np.exp(-tt*22))))*np.exp(-tt*7),.55)
                if q in (1,3): p.ek(t0+q*b,suz(gur(.18),3000,9000)*zarf(int(.18*SR),.002,.03),.10,.7)
    for t0,n,u in mel: p.ek(t0*b,flut(fr(n),u*b),flg,.45)
    p.bit(ad,od)
M1=[(0,'E4',3),(3,'A4',1),(4,'C5',3),(7,'B4',1),(8,'G4',4),(12,'E4',2),(14,'D4',2),(16,'E4',3),(19,'G4',1),(20,'A4',4),(24,'G4',2),(26,'E4',2),(28,'E4',4)]
parca('m_ana',['Am','F','C','G','Am','F','C','E'],.82,M1,.42,.26,.24)
parca('m_ada',['Am','F','C','G','Dm','Am','F','G','Am','C','G','Dm','F','C','G','Am'],.72,[(32,'A4',3),(35,'G4',1),(36,'E4',4),(42,'D4',2),(44,'F4',4),(48,'E4',3),(51,'G4',1),(52,'A4',4),(58,'B4',2),(60,'A4',4)],.40,.15,.13,desen=(0,2,1,3,2,3,1,2),adim=1.,od=.45)
parca('m_umut',['F','C','G','Am','F','C','G','C'],.8,[(0,'A4',2),(2,'C5',2),(4,'G4',4),(8,'D5',2),(10,'B4',2),(12,'C5',4),(16,'A4',2),(18,'C5',2),(20,'E5',4),(24,'D5',3),(27,'B4',1),(28,'C5',4)],.44,.3,.27,par=1900)
parca('m_deniz',['Am','Am','F','G','Am','Am','Dm','E'],.52,[(0,'A4',2),(2,'C5',1),(3,'B4',1),(4,'A4',4),(8,'C5',2),(10,'A4',2),(12,'B4',4),(16,'E5',2),(18,'D5',1),(19,'C5',1),(20,'A4',4),(24,'D5',2),(26,'F4',2),(28,'E4',4)],.5,.3,.2,vur=True,desen=(0,1,0,2,0,3,0,2),adim=.5)
p=Par(16.); t=T(18)
for i,c in enumerate(['D3','Eb3','D3','C#3']): p.ek(i*4,ped([fr(c)/2,fr(c)*2**(1/12)/2,fr(c)],5.4,1.4,620),.5)
for k in range(16): n=int(.7*SR); tt=np.arange(n)/SR; [p.ek(k+q,np.sin(2*np.pi*(44*tt+9*(1-np.exp(-tt*20))))*np.exp(-tt*8),.8*g) for q,g in((0,1),(.26,.6))]
for k in range(5): p.ek(1.5+k*3.1,suz(gur(1.8),1900+k*200,2300+k*200)*np.sin(np.pi*T(1.8)/1.8)**2,.35,R.random())
p.bit('m_gerilim',.45,.75)
print(sum(os.path.getsize('ses/'+f) for f in os.listdir('ses') if f.endswith('.ogg'))//1024,'KB')
