# Step 2: where the sky and the water are. All polygons are in the 1600 x 1200 picture.
import cv2, numpy as np
W,H=1600,1200
im=cv2.resize(cv2.imread('level.png'),(W,H),interpolation=cv2.INTER_AREA); cv2.imwrite('base.png',im)
HY=int(round(0.2804133*H))
f=im.astype(np.float32)/255
def box(a,r): return cv2.blur(a,(2*r+1,2*r+1))
def guided(I,p,r,eps):
    # colour guide, He et al.
    I=I.astype(np.float32); p=p.astype(np.float32); mI=box(I,r); mp=box(p,r); cov=box(I*p[...,None],r)-mI*mp[...,None]
    S=np.empty(p.shape+(3,3),np.float32)
    for i in range(3):
        for j in range(3): S[...,i,j]=box(I[...,i]*I[...,j],r)-mI[...,i]*mI[...,j]
    S+=eps*np.eye(3,dtype=np.float32); a=np.linalg.solve(S,cov[...,None])[...,0]; b=mp-(a*mI).sum(-1)
    return (box(a,r)*I).sum(-1)+box(b,r)
# --- sky
b,g,r=[f[...,i] for i in range(3)]
blur=cv2.GaussianBlur(f,(0,0),1.2)
sky=((blur[...,0]>.72)&(blur[...,1]>.62)&(blur[...,0]-blur[...,2]>.12)).astype(np.uint8); sky[HY:]=0
n,lab,st,_=cv2.connectedComponentsWithStats(sky); keep=np.zeros_like(sky)
for i in range(1,n):
    if st[i,1]<40: keep[lab==i]=1
sky=keep; sky[HY-6:HY,960:]=1
sure=cv2.erode(sky,np.ones((5,5)))
s=np.clip(guided(f,sky.astype(np.float32),7,1e-4),0,1); s=np.clip((s-.15)/.7,0,1); s[sure>0]=1
s[HY:]=0; s[HY-14:HY,968:]=1; s[HY-1:HY,968:]=.6
sky=s
def poly(p): m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],1); return m>0
# everything that can hold water, then the things that only look like water
region=poly([[950,336],[1600,336],[1600,800],[1440,800],[1200,860],[1180,1000],[600,980],[200,900],[126,890],[126,820],[150,815],[150,600],[330,545],[640,535],[900,540],[1130,560],[1300,590],[1400,600],[1400,560],[1130,512],[900,500],[930,470],[960,440]])
out=np.zeros((H,W),bool)
for p in [
 [[255,832],[285,808],[320,820],[340,810],[372,804],[415,784],[434,789],[422,812],[442,816],[430,838],[420,850],[330,862],[255,860]],            # blue awnings, front left
 [[175,618],[345,612],[386,616],[394,640],[437,653],[430,668],[402,690],[442,684],[446,702],[395,726],[180,704]],                                                             # blue deck of the big boat
 [[230,560],[400,560],[400,600],[180,630]],                                                                        # boats behind it
 [[485,582],[665,560],[665,622],[486,622]],                                                                        # white yacht and its neighbour
 [[500,560],[620,545],[640,575],[520,590]],
 [[670,545],[752,545],[752,615],[670,615]],
 [[620,515],[665,515],[665,560],[620,560]],
 [[740,510],[785,510],[785,560],[740,560]],
 [[780,538],[1135,588],[1135,614],[1080,612],[870,582],[780,548]],                                                 # blue edge of the pontoon
 [[925,500],[1000,500],[1000,556],[925,556]],
 [[1240,675],[1480,700],[1480,808],[1270,800],[1240,740]],                                                         # tour boats, right
 [[1120,690],[1240,684],[1240,742],[1120,742]],
 [[1470,690],[1600,690],[1600,800],[1470,800]],
 [[1300,684],[1600,700],[1600,720],[1300,715]],
]: out|=poly(p)
hsv=cv2.cvtColor(cv2.GaussianBlur(im,(0,0),.6),cv2.COLOR_BGR2HSV); h,sv,v=[hsv[...,i].astype(int) for i in range(3)]
cand=(h>=80)&(h<=107)&(sv>85)&(v>38)&region
yacht_ok=cand&out
cand&=~out
# give water inside the excluded boxes back where it clearly is water (strong green-blue, not the pure blue of awnings)
b,g,r=[im[...,i].astype(int) for i in range(3)]
back=yacht_ok&(h<97)&(g>b-28)&(r<75)&(v>60)&~poly([[255,832],[285,808],[320,820],[340,810],[372,804],[415,784],[434,789],[422,812],[442,816],[430,838],[420,850],[330,862],[255,860]])&~poly([[175,618],[345,612],[386,616],[394,640],[437,653],[430,668],[402,690],[442,684],[446,702],[395,726],[180,704]])
cand|=back
cand=cv2.morphologyEx(cand.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3)))
n,lab,st,_=cv2.connectedComponentsWithStats(cand); 
for i in range(1,n):
    if st[i,4]<60: cand[lab==i]=0
# foam and sun glints inside the open sea belong to the sea
sea=poly([[965,336],[1600,336],[1600,545],[1500,515],[1380,528],[1140,500],[1110,488],[1160,470],[1160,440],[1100,400],[1010,395],[985,370]])
inv=((cand==0)&sea).astype(np.uint8); n,lab,st,ce=cv2.connectedComponentsWithStats(inv)
for i in range(1,n):
    x,y,w,hh,a=st[i]
    if a<260 and not (1125<x<1150 and 350<y<385) and not (1275<x<1300 and 355<y<395): cand[lab==i]=1
for c,ax in [((1137,368),(18,24)),((1289,375),(20,28))]: cv2.ellipse(cand,c,ax,0,0,360,1,-1)
# bright ropes and sharpening halos around the masts count as water, so they do not glow in the evening picture
Yv=cv2.GaussianBlur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY),(0,0),.5).astype(np.float32); cf=cand.astype(np.float32); wm=cv2.GaussianBlur(Yv*cf,(0,0),9)/(cv2.GaussianBlur(cf,(0,0),9)+1e-3)
zone=np.zeros((H,W),bool)
for p in [[[605,635],[755,635],[755,792],[690,792],[640,800],[605,815]],[[748,570],[862,570],[862,768],[748,775]],[[862,605],[955,605],[955,766],[862,766]],[[975,620],[1068,620],[1068,772],[975,776]],[[1095,650],[1195,650],[1195,790],[1095,790]],[[335,560],[490,560],[490,700],[425,760],[440,785],[380,800],[345,790],[335,690]]]: zone|=poly(p)
hs=cv2.cvtColor(im,cv2.COLOR_BGR2HSV); vivid=((hs[...,0]<36)|(hs[...,0]>165))&(hs[...,1]>95)
non=(cand==0).astype(np.uint8); thick=cv2.morphologyEx(non,cv2.MORPH_OPEN,np.ones((5,5)))>0
dark=cv2.dilate((Yv<wm*.55).astype(np.uint8),np.ones((7,7)))>0
rope=zone&(non>0)&(Yv>wm*.92)&~vivid&(~thick|(dark&(cv2.dilate(cand,np.ones((5,5)))>0)))
big=cv2.morphologyEx(((cand==0)&~rope).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)))        # hulls and sails stay
rope&=(cv2.dilate(big,np.ones((3,3)))==0); cand[rope]=1; np.save('rope.npy',cv2.GaussianBlur(cv2.dilate(rope.astype(np.uint8),np.ones((3,3))).astype(np.float32),(0,0),.8))
soft=np.clip(guided(f,cand.astype(np.float32),3,2e-4),0,1); soft[rope]=1; soft=np.clip((soft-.2)/.65,0,1)
soft[cv2.erode(cand,np.ones((5,5)))>0]=1; soft[:HY]=0; soft[HY,968:]=.5
soft[(sky>.5)]=0
np.save('sky.npy',sky.astype(np.float32)); np.save('water.npy',soft.astype(np.float32))
