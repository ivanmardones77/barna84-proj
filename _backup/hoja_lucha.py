# Uso: python3 hoja.py <hoja.png> <salida_prefijo>   -> <prefijo>_atlas.png, <prefijo>_bottle.png, imprime altura del cuerpo
import sys, numpy as np
from PIL import Image
from scipy import ndimage
IMG=Image.open(sys.argv[1]); RA=np.array(IMG.convert('RGBA')).astype(int); src=RA[...,:3]; pre=sys.argv[2]
real_alpha=(RA[...,3]<10).mean()>0.2
mn=src.min(2); mx=src.max(2); sat=mx-mn; lum=src.mean(2)
if real_alpha:
    fg=RA[...,3]>40
else:
    bgish=(mn>=228)&(sat<14)
    lab,n=ndimage.label(bgish)
    edge=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
    sizes=ndimage.sum(bgish,lab,range(n+1))
    bgl=[i for i in range(1,n+1) if i in edge or sizes[i]>60]
    fg=~np.isin(lab,bgl)
    fg=ndimage.binary_opening(fg,iterations=1)
for it in range(0 if real_alpha else 4):
    border=fg & ndimage.binary_dilation(~fg)
    fg=fg & ~(border & (((mn>165)&(sat<60)) | (lum>190)))
border=fg & ndimage.binary_dilation(~fg); out=src.copy(); k=border&(lum>150); out[k]=(out[k]*0.55).astype(int)
cut=np.dstack([out.astype(np.uint8),(np.where(fg,np.maximum(RA[...,3],0),0) if real_alpha else np.where(fg,255,0)).astype(np.uint8)])
lab,n=ndimage.label(fg,structure=np.ones((3,3))); objs=ndimage.find_objects(lab)
hs=sorted(s[0].stop-s[0].start for s in objs if s is not None and (s[0].stop-s[0].start)>40); medh=hs[len(hs)//2]
cutdone=False
for i,s in enumerate(objs):
    h=s[0].stop-s[0].start
    if h>medh*1.25:   # dos figuras pegadas en vertical: cortar por la fila más estrecha
        m=(lab[s]==i+1); cnt=m.sum(1); lo,hi=int(h*0.25),int(h*0.8); tot=m.sum()
        for yc in sorted(range(lo,hi),key=lambda y:cnt[y])[:40]:   # probar las filas más estrechas hasta que queden dos figuras grandes
            mm=m.copy(); mm[max(0,yc-1):yc+2]=False; l2,n2=ndimage.label(mm,structure=np.ones((3,3)))
            if n2>=2:
                sz=sorted(ndimage.sum(mm,l2,range(1,n2+1)),reverse=True)
                if sz[1]>tot*0.25:
                    fg[s[0].start+max(0,yc-1):s[0].start+yc+2, s[1].start:s[1].stop] &= ~m[max(0,yc-1):yc+2]; cutdone=True; break
if cutdone: lab,n=ndimage.label(fg,structure=np.ones((3,3))); objs=ndimage.find_objects(lab)
cs=[(int((lab[s]==i+1).sum()),s,i+1) for i,s in enumerate(objs)]
cs=[c for c in cs if c[0]>150]
big=max(c[0] for c in cs)
frames=[c for c in cs if c[0]>=big*0.25]; extras=[c for c in cs if c[0]<big*0.25]
frames.sort(key=lambda c:c[1][0].start)
rows=[]   # agrupar por solape vertical con la fila (no por centro: las poses agachadas o en salto descuadran el centro)
for c in frames:
    y0,y1=c[1][0].start,c[1][0].stop; best=None; bo=0
    for r in rows:
        ry0=min(d[1][0].start for d in r); ry1=max(d[1][0].stop for d in r); ov=min(y1,ry1)-max(y0,ry0)
        if ov>0.45*min(y1-y0,ry1-ry0) and ov>bo: bo=ov; best=r
    (best.append(c) if best is not None else rows.append([c]))
rows.sort(key=lambda r:min(d[1][0].start for d in r))
print('filas',[len(r) for r in rows],'extras',[c[0] for c in extras])
assert len(rows)==10 and [len(r) for r in rows][1:9]==[6,4,4,2,2,3,2,3] and len(rows[0])>=4 and 3<=len(rows[9])<=8, 'la hoja no sigue el orden 4,6,4,4,2,2,3,2,3 + poder'
if len(rows[0])>4:   # quieto con más poses: se cogen 4 repartidas
    r0=sorted(rows[0],key=lambda c:c[1][1].start); idx=[round(i*(len(r0)-1)/3) for i in range(4)]; rows[0]=[r0[i] for i in idx]; print('quieto: se usan las poses',idx)
def crop(c):
    s=c[1]; m=(lab[s]==c[2]); px=cut[s].copy(); px[...,3]=(px[...,3]*m).astype(np.uint8); return Image.fromarray(px,'RGBA'),m,s
idle_h=np.median([c[1][0].stop-c[1][0].start for c in rows[0]])
maxw=max(c[1][1].stop-c[1][1].start for r in rows[:9] for c in r)
wide9=max(c[1][1].stop-c[1][1].start for c in rows[9])
S=min(128/idle_h, 154/maxw); print('escala',round(S,3),'alto cuerpo',round(idle_h*S))
atlas=Image.new('RGBA',(1280,2000),(0,0,0,0)); WIDE=wide9*S>154; wide=Image.new('RGBA',(1280,200),(0,0,0,0)) if WIDE else None
if WIDE: print('fila de poder ancha: se crea _side9 (celdas 320x200, pie 160,190)')
for r,fr in enumerate(rows):
    fr=sorted(fr,key=lambda c:c[1][1].start); base=max(c[1][0].stop for c in fr)
    for ci,c in enumerate(fr):
        im,m,s=crop(c); h,w=m.shape
        if r==8: ax=w/2
        else: ys,xs=np.nonzero(m[:22]); ax=xs.mean()
        lift=base-s[0].stop
        im2=im.resize((max(1,round(w*S)),max(1,round(h*S))),Image.LANCZOS)
        x=round(80-ax*S) if im2.width>160 else max(0,min(160-im2.width,round(80-ax*S))); y=round(190-lift*S-h*S)
        if r==9 and WIDE:
            xw=max(0,min(320-im2.width,round(160-ax*S))); wide.alpha_composite(im2,(ci*320+xw,max(0,y)))
        atlas.alpha_composite(im2.crop((max(0,-x),0,min(im2.width,160-x),im2.height)) if im2.width>160 else im2,(ci*160+max(0,x),r*200+max(0,y)))
atlas.save(pre+'_atlas.png')
if WIDE: wide.save(pre+'_side9.png')
if extras:
    b,_,_=crop(max(extras,key=lambda c:c[0])); b=b.resize((round(b.width*0.8),round(b.height*0.8)),Image.LANCZOS); b.save(pre+'_bottle.png'); print('botella',b.size)
pv=Image.new('RGBA',(1280,2000),(150,40,40,255)); pv.alpha_composite(atlas); pv.convert('RGB').resize((640,1000)).save(pre+'_preview.png')
