# KayKit renk paletlerini oyunun havasına göre yeniden boyar
from PIL import Image
import numpy as np
def boya(kay,out,R,genel=None):
    im=np.array(Image.open(kay).convert('RGB').resize((512,512))).astype(float); w=64; h=128
    for (x,y),(a,b) in R.items():
        a=np.array([int(a[i:i+2],16) for i in(0,2,4)],float); b=np.array([int(b[i:i+2],16) for i in(0,2,4)],float); t=np.linspace(0,1,h)[:,None,None]; c=im[y*h:(y+1)*h,x*w:(x+1)*w]; L=c.mean(2,keepdims=True); yan=c[:, -10:].mean()/max(1,c[:, :20].mean()); g=a*(1-t)+b*t; g=np.repeat(g,w,1); g[:, -10:]*=min(1.15,max(.7,yan)); im[y*h:(y+1)*h,x*w:(x+1)*w]=g
    if genel is not None: im=genel(im)
    Image.fromarray(np.clip(im,0,255).astype('uint8')).save(out)
ten=('f2c7a0','e0a478')
boya('m/Rogue_rogue_texture.png','m/deniz.png',{(1,0):('4a3020','2a190f'),(0,0):ten,(5,2):ten,(5,0):('ece4d2','cfc4ac'),(0,1):('2f6f8f','235069'),(1,1):('f0ead9','d8cfba'),(6,0):('6a4a30','4a321f'),(7,1):('56606a','3d464f'),(3,2):('5a3d28','3c2819')})
has=('b9c4a4','8fa184')
gri=lambda im: im*.72+im.mean(2,keepdims=True)*.18
boya('m/Rogue_rogue_texture.png','m/hasta0.png',{(1,0):('3a3a34','20201c'),(0,0):has,(5,2):has,(0,1):('6b6152','4a4338'),(1,1):('8a7f6c','655c4d'),(6,0):('4d3b2c','35281d'),(5,0):('7a6d5a','5a5042'),(7,1):('3d4246','2a2e31'),(3,2):('3a2a1e','241a12')},gri)
boya('m/Barbarian_barbarian_texture.png','m/hasta1.png',{(0,0):has,(1,1):has,(0,1):has,(1,0):('5b4a34','3b3022'),(6,0):('7a3a34','552723'),(7,0):('6d6656','4b463a'),(2,1):('4b4f52','33373a'),(7,1):('3a3f45','282c31')},gri)
boya('m/Mage_mage_texture.png','m/hasta2.png',{(0,0):has,(1,0):('6a6a66','464642'),(0,1):('dcdcd4','a8aaa2'),(4,0):('b9bcb6','8c908a'),(7,2):has,(3,0):('c9ccc6','9a9e98'),(2,2):('8a3a34','5a2521'),(5,0):('6a5a48','4a3f32')},gri)
def odun(im):
    r,g,b=im[...,0],im[...,1],im[...,2]; k=np.clip((r-b)/90,0,1)*np.clip((r-g)/40,0,1); o=im.copy(); o[...,0]=r*(1-.22*k); o[...,1]=g*(1+.04*k); o[...,2]=b*(1-.22*k); return o
import glob
boya(glob.glob('m/barrel_small_dungeon*.png')[0],'m/ahsap.png',{},odun)
