import sys,glob
from PIL import Image
n=sys.argv[1]; fs=sorted(glob.glob(f'/tmp/snap_{n}_*.ppm'),key=lambda f:float(f.split('_')[-1][:-4]))
ims=[Image.open(f).resize((288,512),Image.NEAREST) for f in fs]
out=Image.new('RGB',(292*len(ims),512),(255,255,255))
for i,im in enumerate(ims): out.paste(im,(i*292,0))
out.save(f'/tmp/sheet_{n}.png')
