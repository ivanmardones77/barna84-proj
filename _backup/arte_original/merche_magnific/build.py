import numpy as np, cv2, os
from PIL import Image
from cut import cutout, bbox
M='/home/claude/mer/merche_%s.png'
CW,CH,FX,FY=96,128,48,110
T={'idle':94,'walk':93,'run':91,'combat':92}
def split_row(a, n):
    """divide una tira RGBA en n figuras por columnas vacías"""
    col=(a[:,:,3]>40).sum(0); occ=col>0
    segs=[];x=0;W=len(occ)
    while x<W:
        if occ[x]:
            s=x
            while x<W and occ[x]: x+=1
            segs.append((s,x))
        else: x+=1
    segs=[s for s in segs if s[1]-s[0]>15]
    while len(segs)>n:  # une huecos pequeños
        gaps=[segs[i+1][0]-segs[i][1] for i in range(len(segs)-1)]; i=int(np.argmin(gaps)); segs[i]=(segs[i][0],segs[i+1][1]); del segs[i+1]
    assert len(segs)==n,(len(segs))
    return [a[:,max(0,s-4):e+4] for s,e in segs]
def fit(a, target, sref=None):
    x0,y0,x1,y1=bbox(a); h=y1-y0+1
    s=target/h
    if sref: s=min(max(s,sref*0.96),sref*1.04)
    crop=a[y0:y1+1,x0:x1+1]
    # centro del torso (franja 15-45% de la altura)
    band=crop[int(h*.15):int(h*.45),:,3]>40; cx=np.nonzero(band)[1].mean()
    nw,nh=max(1,round(crop.shape[1]*s)),max(1,round(crop.shape[0]*s))
    im=Image.fromarray(crop).resize((nw,nh),Image.LANCZOS)
    cell=Image.new('RGBA',(CW,CH)); cell.alpha_composite(im,(int(round(FX-cx*s)),FY+1-nh)) if True else None
    return cell
def cell_paste(cell, im, dx, dy):
    tmp=Image.new('RGBA',cell.size); tmp.paste(im,(dx,dy)); cell.alpha_composite(tmp)
def fit2(a,target,sref=None):
    x0,y0,x1,y1=bbox(a); h=y1-y0+1; s=target/h
    if sref: s=min(max(s,sref*0.96),sref*1.04)
    crop=a[y0:y1+1,x0:x1+1]; band=crop[int(h*.15):int(h*.45),:,3]>40; cx=np.nonzero(band)[1].mean()
    nw,nh=max(1,round(crop.shape[1]*s)),max(1,round(crop.shape[0]*s))
    im=Image.fromarray(crop).resize((nw,nh),Image.LANCZOS)
    cell=Image.new('RGBA',(CW,CH)); cell_paste(cell,im,int(round(FX-cx*s)),FY+1-nh); return cell
def row_cells(frames, anim):
    hs=[bbox(f)[3]-bbox(f)[1]+1 for f in frames]; sref=T[anim]/np.median(hs)
    return [fit2(f,T[anim],sref) for f in frames]
def main_comp(a,th=0.03):
    a=a.copy(); m=(a[:,:,3]>40).astype(np.uint8); n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
    if n>1:
        k=1+int(np.argmax(st[1:,cv2.CC_STAT_AREA])); keep=lab==k
        # conserva trozos grandes cercanos (p.ej. pelo separado)
        for j in range(1,n):
            if j!=k and st[j,cv2.CC_STAT_AREA]>th*st[k,cv2.CC_STAT_AREA]: keep|=lab==j
        a[~keep,3]=0
    return a
def mirror(cells): return [c.transpose(Image.FLIP_LEFT_RIGHT) for c in cells]
def mag(names): return [cutout(M%n) for n in names]
pick=[0,1,2,4,5,6]
# --- fuentes rectas
S_strip=cutout('/mnt/user-data/uploads/e04515d6-image.png'); fw0=S_strip.shape[1]/8; S8=[main_comp(S_strip[:,int(i*fw0):int((i+1)*fw0)],0.15) for i in range(8)]
E_strip=cutout('/home/claude/pk30/merche_walk_E_candidate.png'); fw=E_strip.shape[1]//8; E8=[main_comp(E_strip[:,i*fw:(i+1)*fw],0.15) for i in range(8)]
N8=[cutout('/home/claude/pk31/frames/merche_N_%02d.png'%(i+1)) for i in range(8)]
rows={}
rows['walk']={'S':row_cells([S8[i] for i in pick],'walk'),'E':row_cells([E8[i] for i in pick],'walk'),'N':row_cells([N8[i] for i in pick],'walk'),
  'SE':row_cells(mag([f'SE_walk_{i}' for i in range(1,7)]),'walk'),'NE':row_cells(mag([f'NE_walk_{i}' for i in range(1,7)]),'walk')}
rows['run']={v:row_cells(mag([f'{v}_run_{i}' for i in range(1,7)]),'run') for v in ['S','N','E','SE','NE']}
rows['run']['S'][0]=rows['run']['S'][3].transpose(Image.FLIP_LEFT_RIGHT)   # el 1 salió de lado: contacto izq reflejado
rows['combat']={v:row_cells(mag([f'{v}_hit_{i}' for i in range(1,5)]),'combat') for v in ['S','N','E','SE','NE']}
def pants_match(a, ref):
    # igualar el color del pantalón (franja 45-85% de la altura) al de una referencia
    import cv2
    def band(x):
        x0,y0,x1,y1=bbox(x); h=y1-y0; return slice(y0+int(h*.45),y0+int(h*.85))
    out=a.copy(); bs=band(a); br=band(ref)
    A=cv2.cvtColor(a[bs][:,:,:3],cv2.COLOR_RGB2LAB).astype(np.float32); R=cv2.cvtColor(ref[br][:,:,:3],cv2.COLOR_RGB2LAB).astype(np.float32)
    ma=a[bs][:,:,3]>200; mr=ref[br][:,:,3]>200
    for c in range(3):
        sa,sr=A[...,c][ma],R[...,c][mr]; A[...,c]=np.where(ma,(A[...,c]-sa.mean())/(sa.std()+1e-3)*sr.std()+sr.mean(),A[...,c])
    out[bs][:,:,:3]=cv2.cvtColor(np.clip(A,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB); out[bs,:,:3]=cv2.cvtColor(np.clip(A,0,255).astype(np.uint8),cv2.COLOR_LAB2RGB)
    return out
_idS=pants_match(cutout('/home/claude/pk30/merche_idle_S_candidate.png'), cutout(M%'SE_idle'))
rows['idle']={'S':[fit2(_idS,T['idle'])]}
for v in ['N','E','SE','NE']: rows['idle'][v]=[fit2(cutout(M%f'{v}_idle'),T['idle'])]
ORDER=['E','SE','S','SW','W','NW','N','NE']; MIR={'SW':'SE','W':'E','NW':'NE'}
os.makedirs('out',exist_ok=True)
for anim,r in rows.items():
    n=len(r['S']); atlas=Image.new('RGBA',(CW*n,CH*8))
    for d,v in enumerate(ORDER):
        cells=mirror(r[MIR[v]]) if v in MIR else r[v]
        for c,cell in enumerate(cells): atlas.alpha_composite(cell,(c*CW,d*CH))
    atlas.save(f'out/merche_{anim}_8dir.webp',quality=94,alpha_quality=100,method=6)
    print(anim,atlas.size)
