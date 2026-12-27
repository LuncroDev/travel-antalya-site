# Step 5: the passing boats (needs cairocffi).
# Cuts the wooden tour boat and the white motor yacht out of the photo, and draws ropes, a rigged twin and a small sailing boat.
import cv2, numpy as np
S=8
rot=cv2.imread('rot.png')
def cut(x,y,w,h,polys,lines):
    im=cv2.resize(rot[y:y+h,x:x+w],(w*S,h*S),interpolation=cv2.INTER_CUBIC).astype(np.float32); a=np.zeros((h*S,w*S),np.float32)
    for p in polys: cv2.fillPoly(a,[np.array([((px-x)*S,(py-y)*S) for px,py in p],np.float32).round().astype(np.int32)],1.)
    a=cv2.GaussianBlur(a,(0,0),S*.28)
    for (x0,y0,x1,y1,wd,col,op) in lines:
        m=np.zeros_like(a); cv2.line(m,(int((x0-x)*S),int((y0-y)*S)),(int((x1-x)*S),int((y1-y)*S)),1.,max(1,int(round(wd*S))),cv2.LINE_AA); m=cv2.GaussianBlur(m,(0,0),S*.18)*op
        na=m+a*(1-m); c=np.array(col[::-1],np.float32); im=(c*m[...,None]+im*(a*(1-m))[...,None])/np.maximum(na,1e-4)[...,None]; a=na
    pm=cv2.resize(im*a[...,None],(w,h),interpolation=cv2.INTER_AREA); al=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA)
    return np.dstack([np.clip(pm/np.maximum(al,1e-3)[...,None],0,255),al*255])
MAST=(38,30,34); ROPE=(70,62,64)
G=[[(1075,646),(1080,638),(1079,633),(1086,631),(1088,631),(1088,624),(1084,622),(1088,619),(1093,620),(1093,623),(1090,624),(1090,631),(1095,631),(1094,626),(1103,623.5),(1112,623.5),(1124,624.5),(1126,626),(1126,631),(1134,632),(1141,635),(1143,640),(1145,644),(1148,651),(1157,655),(1153,663),(1150,668),(1140,667),(1120,663.5),(1100,661.5),(1088,658.5),(1083,655),(1078,650)]]
ropes=[(1126.5,563,1157,655,.42,ROPE,.55),(1101.5,569,1077,640,.42,ROPE,.5),(1101.5,569,1126.5,563,.35,ROPE,.45),(1126.5,574,1120,641,.35,ROPE,.45),(1126.5,574,1137,641,.35,ROPE,.45),(1101.5,580,1095,633,.35,ROPE,.45),(1101.5,580,1110,633,.35,ROPE,.45)]
masts=[(1101,567,1103,632,1.9,MAST,1),(1126,561,1129,641,2.1,MAST,1)]
x,y,w,h=1068,556,96,116
gulet=cut(x,y,w,h,G,ropes+masts)
SAIL=(226,212,186); yards=[]
for mx,top,bot,ln in [(1101.6,574,618,15),(1127,569,620,17)]:
    for i,t in enumerate((.10,.42,.74)):
        yy=top+(bot-top)*t; L=ln*(.62+.19*i); yards+=[(mx-L*.5,yy+.2,mx+L*.5,yy-.2,1.0,MAST,1),(mx-L*.46,yy+1.7,mx+L*.46,yy+1.4,2.3,SAIL,.95)]
pirate=cut(x,y,w,h,G,ropes+masts+yards)
Yp=[[(577,712.5),(580,710.8),(604,709.3),(645,707),(651,703),(657,700),(656,697),(664,690.5),(702,690),(709,684),(712,677),(720,676),(721.5,682),(722,690),(748,691.5),(752,701),(758,704),(767,712.5),(772,718),(775,723),(777,730),(776,731.5),(740,733.5),(700,737.3),(660,739),(620,738.6),(595,738.4),(593,736),(589,729),(585,722),(582,718.5),(577.5,715.8)]]
W_=(244,246,248)
yacht=cut(568,670,214,76,Yp,[(577,706,604,704.6,.8,W_,.75),(577,706,577,712,.7,W_,.7),(590,705.3,590,710.5,.6,W_,.6),(604,704.6,604,709.5,.6,W_,.6)])
# small sailing boat, drawn
import cairocffi as cairo
def sail(w=72,h=96):
    s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); c=cairo.Context(s)
    c.set_line_join(cairo.LINE_JOIN_ROUND)
    g=cairo.LinearGradient(26,0,60,0); g.add_color_stop_rgb(0,1,1,1); g.add_color_stop_rgb(1,.86,.89,.93)
    c.move_to(33,6); c.curve_to(45,30,56,58,60,78); c.line_to(33,78); c.close_path(); c.set_source(g); c.fill()          # mainsail
    g=cairo.LinearGradient(8,0,31,0); g.add_color_stop_rgb(0,.93,.95,.97); g.add_color_stop_rgb(1,1,1,1)
    c.move_to(31,12); c.curve_to(24,38,14,64,7,77); c.curve_to(16,76,25,77,31,79); c.close_path(); c.set_source(g); c.fill()  # jib
    c.set_source_rgb(.30,.32,.36); c.set_line_width(1.5); c.move_to(32,4); c.line_to(32,84); c.stroke()
    c.move_to(4,83); c.line_to(66,82); c.curve_to(65,88,62,92,58,93); c.line_to(16,93); c.curve_to(11,91,7,88,4,83); c.close_path(); c.set_source_rgb(.96,.97,.98); c.fill_preserve(); c.set_source_rgba(.1,.2,.3,.35); c.set_line_width(.6); c.stroke()
    c.set_source_rgb(.10,.26,.44); c.rectangle(10,87.5,51,1.6); c.fill(); c.set_source_rgb(.55,.63,.70); c.rectangle(34,79.5,18,3.4); c.fill()
    a=np.frombuffer(s.get_data(),np.uint8).reshape(h,s.get_stride()//4,4)[:,:w].astype(np.float32).copy(); al=a[...,3:]/255; a[...,:3]=np.where(al>0,a[...,:3]/np.maximum(al,1e-3),0); return a
sb=sail()
# one strip: every boat stands on the bottom line of its own box
items=[('gulet',gulet),('pirate',pirate),('yacht',yacht),('sail',sb)]; pad=2; WW=sum(i.shape[1]+2*pad for _,i in items); HH=120; at=np.zeros((HH,WW,4),np.float32); xx=0; boxes={}
for n,i in items:
    al=i[...,3]; ys,xs=np.where(al>40); i=i[:ys.max()+1]; h_,w_=i.shape[:2]; at[HH-pad-h_:HH-pad,xx+pad:xx+pad+w_]=i; boxes[n]=(xx+pad,HH-pad-h_,w_,h_); xx+=w_+2*pad
at=at[:,:xx]; cv2.imwrite('ships.png',np.clip(at,0,255).astype(np.uint8)); print(at.shape,boxes)
