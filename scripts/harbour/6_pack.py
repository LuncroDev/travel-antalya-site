# Step 6: write images/harbour/.
import cv2, numpy as np
import os
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from PIL import Image
D=REPO+'/images/harbour/'; os.makedirs(D,exist_ok=True)
for f in os.listdir(D): os.remove(D+f)
W,H=1600,1200
sky=np.load('sky.npy'); wat=np.load('water.npy')
def fill_sky(p):
    # the browser draws the evening and night sky, so this part of the picture only has to be light to load and close to the edge colour
    m=(sky>.985); q=p.copy(); 
    col=cv2.GaussianBlur(p*(~m)[...,None].astype(np.float32),(0,0),25)/(cv2.GaussianBlur((~m).astype(np.float32),(0,0),25)[...,None]+1e-3)
    row=np.clip(cv2.GaussianBlur(col,(0,0),12),0,255); q[m]=row[m]; return q
out={}
for n,f in (('day','plate.png'),('dusk','dusk.png'),('night','night.png')):
    im=cv2.imread(f).astype(np.float32)
    if n!='day': im=fill_sky(im)
    for w,q in ((1400,{'day':70,'dusk':64,'night':64}[n]),(860,{'day':68,'dusk':62,'night':62}[n])):
        o=cv2.resize(im,(w,int(w*.75)),interpolation=cv2.INTER_AREA)
        Image.fromarray(np.clip(o+.5,0,255).astype(np.uint8)[...,::-1]).save(f'{D}{n}-{w}.webp',quality=q,method=6); out[f'{n}-{w}']=os.path.getsize(f'{D}{n}-{w}.webp')//1024
base=cv2.imread('plate.png'); hsv=cv2.cvtColor(base,cv2.COLOR_BGR2HSV); tree=((hsv[...,0]>24)&(hsv[...,0]<88)&(hsv[...,1]>60)).astype(np.float32); yy=np.mgrid[0:H,0:W][0]
tree=cv2.GaussianBlur(cv2.morphologyEx((tree*(yy>760)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((15,15))).astype(np.float32),(0,0),7); tree[wat>.2]=0
m=np.dstack([sky,wat,tree]); m=cv2.resize(m,(800,600),interpolation=cv2.INTER_AREA); m8=(np.clip(m,0,1)*255+.5).astype(np.uint8)
m8[...,2]=(m8[...,2]//32)*36                                             # few steps keep the file small
m8[...,:2]=np.where(m8[...,:2]<6,0,np.where(m8[...,:2]>249,255,(m8[...,:2]//8)*8+4))
Image.fromarray(m8).save(D+'mask.webp',lossless=True,quality=100,method=6); out['mask']=os.path.getsize(D+'mask.webp')//1024
s=Image.open('ships.png').convert('RGBA'); c=Image.new('RGBA',(512,128),(0,0,0,0)); c.paste(s,(0,0)); c.save(D+'ships.webp',lossless=True,quality=100,method=6); out['ships']=os.path.getsize(D+'ships.webp')//1024
print(out,'KB')
