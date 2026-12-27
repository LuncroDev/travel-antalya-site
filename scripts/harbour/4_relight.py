# Step 4: the same picture in the evening and at night. Lamps, lit walls and windows are listed by hand.
import cv2, numpy as np, sys
W,H,HY=1600,1200,336
rng=np.random.default_rng(7)
im=cv2.imread('plate.png' if len(sys.argv)<2 else sys.argv[1])[...,::-1].astype(np.float32)/255     # RGB
sky=np.load('sky.npy'); wat=np.load('water.npy'); land=np.clip(1-sky-wat,0,1)
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32)
enc=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-6,None)**(1/2.4)-.055).astype(np.float32)
L=lin(np.clip(im,0,1)); Y=(L*[.2126,.7152,.0722]).sum(-1).astype(np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s)
# --- take the hard midday sun out of the photo: compress the large-scale light, keep the detail
lg=np.log(Y+.004); base=cv2.bilateralFilter(lg.astype(np.float32),0,.45,14); det=lg-base
m=float(np.average(base,weights=land)); rope=np.load('rope.npy')
flat=np.exp(m+(base-m)*.68+det*1.0)
ratio=L/(Y[...,None]+1e-4); sat=lambda k: 1+(ratio-1)*k
alb=lambda k: np.clip(flat[...,None]*sat(k),0,1.2)
# --- lamps: x, y, strength, radius on surfaces, colour
WARM=np.array([1.,.50,.17]); GOLD=np.array([1.,.61,.27]); COOL=np.array([.90,.95,1.]); AMB=np.array([1.,.40,.10])
lamps=[]
def add(pts,I,R,c,core=1.6,ry=None): 
    for x,y in pts: lamps.append((x,y,I,R,ry or R,c,core))
posts=[(83,545),(125,502),(285,498),(410,494),(507,498),(581,505),(641,502),(795,515),(1102,513),(1133,512),(1221,531),(1254,526),(1364,548),(1395,547)]
add(posts,1.05,46,WARM,1.9,34)
add([(1447,627)],1.5,95,GOLD,2.6,70); add([(468,897)],1.6,85,WARM,3.2,55); add([(431,1024)],1.0,60,WARM,2.4,40)
add([(262,985),(545,985),(640,995),(1000,985),(1085,1002)],.9,70,WARM,0,40)                         # light on the front quay
terr=[(x,446) for x in range(499,750,11)]; add(terr,.55,15,WARM,1.5,9); add([(803,447),(813,445),(823,446)],.8,17,GOLD,1.7,10)
add([(118,560),(145,562),(176,561),(200,563),(188,545)],.95,24,WARM,1.4,15); add([(127,618),(57,662),(95,714)],.8,22,WARM,1.4,16)
add([(905,476),(920,474),(935,477),(950,478)],.5,12,WARM,1.2,8)
# boats
add([(190,655),(232,656),(272,655),(312,654),(352,652),(382,650)],.55,17,GOLD,1.3,12); add([(236,690),(268,690),(300,688),(332,686)],.5,15,WARM,1.2,10); add([(205,762),(240,758),(275,755),(305,752)],.42,14,WARM,1.1,9)
add([(166,791),(190,787),(215,786)],.6,15,GOLD,1.3,10); add([(226,868),(250,858)],.6,20,GOLD,1.4,14); add([(303,870),(328,872),(300,885)],.6,20,WARM,1.4,14); add([(380,868),(398,866),(386,892),(412,885)],.65,20,WARM,1.4,14)
add([(480,880),(505,890),(440,905)],.65,22,AMB,1.5,15); add([(545,905),(570,908),(592,902),(560,880)],.7,24,WARM,1.5,16); add([(648,898),(672,900),(700,898),(665,872)],.7,24,GOLD,1.5,16)
add([(775,905),(800,898),(822,905),(794,870)],.7,24,WARM,1.5,17); add([(882,898),(908,902),(932,898)],.8,24,WARM,1.6,17); add([(1003,885),(1022,890),(1046,885),(1015,925),(1043,925)],.75,24,WARM,1.5,17); add([(1110,880),(1130,905)],.6,24,WARM,1.4,16)
add([(566,594),(595,593),(626,594)],.45,16,GOLD,2.2,10); add([(700,588),(720,590),(738,592)],.6,16,WARM,1.5,10); add([(462,540),(492,541),(386,541),(640,535),(760,535)],.4,12,GOLD,1.3,8)
add([(945,530),(958,527),(972,528),(986,533)],.55,14,WARM,1.4,10)
add([(885,574),(905,566),(948,566),(1003,570),(1045,574),(1096,580)],.38,12,GOLD,1.2,8); add([(1040,541),(1078,545),(1122,548),(1180,553),(1242,562),(1302,573),(1330,582),(1212,566)],.38,12,GOLD,1.2,8)
add([(1330,762),(1360,763),(1392,765),(1425,768)],.6,18,COOL,1.8,12); add([(1312,728),(1350,730),(1390,733)],.45,16,COOL,1.4,10); add([(1560,722),(1590,730),(1508,742),(1560,765),(1590,772)],.9,28,WARM,1.7,18)
# front left house and the restaurants under the awnings
add([(101,1050),(138,1037),(172,1008)],.8,15,AMB,0,20); add([(355,1128),(384,1135),(330,1150),(410,1140)],1.35,44,AMB,1.4,30); add([(478,1032),(505,1020),(440,1040)],.9,32,WARM,1.3,20); add([(583,1090),(600,1070)],.9,34,WARM,1.4,24); add([(320,1110),(350,1088),(385,1050)],.7,26,AMB,0,18)
add([(650,1080),(630,1120),(1150,1035),(1165,1085),(1100,1060),(980,1010)],.75,40,WARM,1.5,30)
# light on surfaces
E=np.zeros((H,W,3),np.float32); C=np.zeros((H,W,3),np.float32); Rf=np.zeros((H,W,3),np.float32)
def blob(A,x,y,sx,sy,c,I):
    r=3.2; x0,x1=int(max(0,x-r*sx)),int(min(W,x+r*sx+1)); y0,y1=int(max(0,y-r*sy)),int(min(H,y+r*sy+1))
    if x0>=x1 or y0>=y1: return
    g=np.exp(-((xx[y0:y1,x0:x1]-x)**2/(2*sx*sx)+(yy[y0:y1,x0:x1]-y)**2/(2*sy*sy)))*I; A[y0:y1,x0:x1]+=(g[...,None]*c).astype(np.float32)
for x,y,I,R,ry,c,core in lamps:
    blob(E,x,y+R*.35,R,ry,c,I)
    if core>0: blob(C,x,y,core*.62,core*.62,c*.5+.5,1.5*min(1,I+.2)); blob(C,x,y,core*2.8,core*2.8,c,.16*I)
# walls lit from the ground
def up(x0,x1,step,y,h,I,c=AMB*.6+GOLD*.4):
    for x in np.arange(x0,x1,step):
        X0,X1=int(max(0,x-step*1.6)),int(min(W,x+step*1.6)); y1=y+14; s_=yy[y-h:y1,X0:X1]; t=np.clip((y-s_)/h,0,1); wd=step*(.32+.5*t); foot=np.clip(1-(s_-y)/14,0,1)**2
        E[y-h:y1,X0:X1]+=((I*foot*np.exp(-t*2.1)*np.exp(-((xx[y-h:y1,X0:X1]-x)**2)/(2*wd*wd)))[...,None]*c).astype(np.float32)
up(8,150,30,444,52,1.05); up(172,212,20,446,40,.7); up(500,600,24,516,62,1.35); up(612,690,24,516,62,1.35); up(700,768,24,514,58,1.2); up(778,898,22,520,62,1.5); up(925,1060,24,526,30,.8); up(390,450,20,450,26,.5)
# windows
win=[(27,372),(69,372),(87,370),(97,370),(134,385),(140,385),(154,388),(113,386),(120,386),(17,352),(24,352),(31,352),(3,355),(116,278),(129,278),(155,280),(116,291),(131,291),(174,283),(188,283),(172,296),(188,272),(218,307),(232,308),(241,308),(184,334),(202,334),(219,334),(277,314),(292,314),(306,314),(318,303),(294,326),(307,326),(320,326),(347,315),(365,315),(365,327),(322,349),(338,350),(439,349),(452,349),(461,349),(581,320),(596,320),(605,320),(662,327),(691,327),(715,318),(727,318),(746,318),(714,329),(860,334),(867,336),(840,347),(604,282),(618,283),(632,284),(610,290),(626,291),(12,306),(34,306),(152,340),(37,1052)]
for i,(x,y) in enumerate(win):
    if i%7==3: continue
    s=1.9 if y<400 else 5; blob(C,x,y,s*.7,s,GOLD if i%3 else COOL*.8+GOLD*.2,.75 if y<400 else .5); blob(E,x,y+2,9,8,WARM,.28)
# house on the left: windows glow through their own frames
for (x0,y0,x1,y1) in [(93,1035,110,1075),(131,1022,150,1062),(166,987,180,1026)]:
    mk=np.zeros((H,W),np.float32); mk[y0:y1,x0:x1]=1; C+=(G(mk,1.6)[...,None]*AMB*.42*(1+0*xx[...,None])).astype(np.float32)
# lighthouse
up(1494,1508,8,572,50,1.0,GOLD)
# reflections: from each lamp down to the first water below it, then a streak
for x,y,I,R,ry,c,core in lamps:
    if core<=0: continue
    xi=int(min(W-1,max(0,x))); col=np.where(wat[int(y):min(H,int(y)+120),xi]>.6)[0]
    if not len(col): continue
    y0=y+col[0]; d=(y0-y); ln=26+d*.9+18*I
    blob(Rf,x,y0+ln*.55,1.5+R*.045,ln*.62,c,.62*I); blob(Rf,x,y0+ln*.5,5+R*.12,ln*.75,c,.15*I)
for x in range(785,898,22): blob(Rf,x,560,9,26,GOLD,.10)
np.savez_compressed('lights.npz',E=E.astype(np.float16),C=C.astype(np.float16),Rf=Rf.astype(np.float16))
# --- water detail: waves of the photo as brightness only
wl=np.log(Y+.01); core_w=cv2.erode((wat>.97).astype(np.float32),np.ones((3,3))); wd=np.clip(wl-G(wl*core_w,7)/(G(core_w,7)+1e-3),-.55,.6)*G(core_w,.8)*core_w
wd=wd*(.35+.65*np.clip((yy-HY)/110,0,1))*(1-np.clip(rope*1.5,0,1)); far=np.clip((yy-HY)/(560-HY),0,1)                                      # 0 at the horizon, 1 at the harbour
def grad(stops,t):
    ks=[s[0] for s in stops]; return np.stack([np.interp(t,ks,[s[1][i] for s in stops]) for i in range(3)],-1).astype(np.float32)
def tone(c,k): return enc(1-np.exp(-np.clip(c,0,None)*k))
def plate(name,amb,k_alb,skyw,lampk,streak,refl_mix,wave,expo,moon=0,haze=None):
    A=alb(k_alb); Es=E/(1+E.max(-1,keepdims=True)*.55); out=A*amb+A*Es*lampk*1.05
    if haze is not None: out=out*(1-haze[...,None]*.55)+haze[...,None]*.55*haze_c
    w=A*amb*.75; w=w*(1-refl_mix[...,None])+skyw*refl_mix[...,None]; w=w*np.exp(wd*wave)[...,None]
    br=np.clip(1+wd*2.2,0,2.4)[...,None]; w=w+Rf*streak*br+A*Es*lampk*.2
    if moon: w=w+moon*np.clip(np.exp(wd*3.2)-.72,0,4)[...,None]*glit[...,None]*np.array([.80,.88,1.])
    s=wat[...,None]; out=out*(1-s)+w*s+C*lampk
    out=out+cv2.GaussianBlur(C*lampk+Rf*streak*s*.5,(0,0),8)*.30
    o=tone(out,expo); o[sky>.99]=tone(skyline,expo)[sky>.99] if False else o[sky>.99]
    return o
# moon glitter on the open sea
gx=1378; glit=np.exp(-((xx-gx)/(20+60*far))**2)*np.clip((yy-HY)/14,0,1)*np.exp(-np.clip(yy-HY,0,None)/150)*(yy<545)
# evening, a quarter of an hour after sunset. West is on the right.
t=np.clip(xx/W,0,1)
amb=np.stack([.120+.125*t,.118+.040*t,.196-.012*t],-1).astype(np.float32)
low=np.array([.78,.35,.22]); mid=np.array([.30,.19,.29]); hi=np.array([.062,.085,.185])
skyw=grad([(0,low),(.22,mid),(.62,hi*1.15),(1,hi)],far)*(0.72+.42*t[...,None])
haze_c=np.array([.30,.19,.24],np.float32); hz=np.clip((470-yy)/250,0,1)*.20*(yy>200)
dusk=plate('dusk',amb,.80,skyw,.62,.30,np.clip(.86-.20*far,0,1),1.35,2.05,haze=hz.astype(np.float32))
cv2.imwrite('dusk.png',(np.clip(dusk,0,1)*255+.5).astype(np.uint8)[...,::-1])
# night
amb=np.stack([.020+.004*(1-t),.030+.002*(1-t),.062+0*t],-1).astype(np.float32); amb+=(np.exp(-((yy-330)/90)**2)*np.clip(1-xx/980,0,1))[...,None]*np.array([.030,.019,.009],np.float32)
skyw=grad([(0,(.030,.046,.092)),(.3,(.012,.024,.056)),(1,(.006,.016,.036))],far)
night=plate('night',amb,.72,skyw,.98,.62,np.clip(.86-.2*far,0,1),1.25,2.35,moon=.20)
cv2.imwrite('night.png',(np.clip(night,0,1)*255+.5).astype(np.uint8)[...,::-1])
