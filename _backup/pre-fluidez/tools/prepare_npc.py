#!/usr/bin/env python3
"""Derive small transparent NPC sprites from the neutral master grid; no generated walk drawings.
Grid rows: civilians (elderly reserved), police, rivals, neighbours. One extra bagless elder.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,json,hashlib
ROOT=Path(__file__).resolve().parents[1]
SRC=ROOT/'art_source/npc_v84/source.png'
CELL=76
NAMES=['abuela_bolso','obrero','joven_amarilla','vecino_calvo','nacional_1','nacional_2','urbana_1','urbana_2','rival_chandal','rival_rapado','rival_cuadros','rival_panuelo','mecanico','vecina_verde','vecino_jersey','joven_vaquero','abuela_sin_bolso']
LENGTH=[39,43,41,43,43,44,43,43,42,44,43,42,44,42,43,43,39]
source=Image.open(SRC).convert('RGBA'); W,H=source.size
# Grid crop boundaries use rounded fractions.
cw,ch=W//4,H//4

def clean(im):
    a=np.array(im); rgb=a[:,:,:3].astype(int); r,g,b=rgb[:,:,0],rgb[:,:,1],rgb[:,:,2]
    key=(g>140)&(g-r>65)&(g-b>65)
    # Remove the anti-aliased green spill only along the keyed boundary.
    for _ in range(3):
        adjacent=np.asarray(Image.fromarray((key*255).astype('uint8'),'L').filter(ImageFilter.MaxFilter(3)))>0
        key |= adjacent & (g>r+12) & (g>b+12)
    a[key]=0
    return Image.fromarray(a,'RGBA')

def normalize(im, length):
    bb=im.getbbox(); assert bb and bb[2]-bb[0]>100 and bb[3]-bb[1]>60,bb
    crop=im.crop(bb); h=round(crop.height*length/crop.width)
    crop=crop.resize((length,h),Image.Resampling.NEAREST)
    canvas=Image.new('RGBA',(CELL,CELL));canvas.alpha_composite(crop,((CELL-length)//2,(CELL-h)//2));return canvas

raw=[]
for i in range(16):
    c,r=i%4,i//4
    a=clean(source.crop((c*cw,r*ch,(c+1)*cw,(r+1)*ch)))
    raw.append(a)
# The handbag is a distinct brown protrusion below the old woman's right side.
# Retain the source torso and same pivot; remove only the exposed bag area for the bagless state.
old=raw[0].copy(); a=np.array(old); xx,yy=np.meshgrid(np.arange(cw),np.arange(ch));
# Coordinates are calibrated against the 312x312 source cell. Scale for reproduction.
mask=(xx/cw>=.57)&(xx/cw<=.80)&(yy/ch>=.71)
a[mask]=0;raw.append(Image.fromarray(a,'RGBA'))

atlas=Image.new('RGBA',(CELL*5,CELL*len(NAMES)));records=[]
# Keep the torso/head and the upper leg pixel region untouched. Derive a short alternating foot stride offline.
# These are low-cost motion approximations, not anatomical foot-contact validation.
for row,(name,im,L) in enumerate(zip(NAMES,raw,LENGTH)):
    # Same body placement for bag/no bag: crop using the bagged source bbox.
    if row==16:
        bb=raw[0].getbbox(); c=im.crop(bb); h=round(c.height*L/c.width); c=c.resize((L,h),Image.Resampling.NEAREST); m=Image.new('RGBA',(CELL,CELL));m.alpha_composite(c,((CELL-L)//2,(CELL-h)//2))
    else: m=normalize(im,L)
    x0,y0,x1,y1=m.getbbox(); hip=round(x0+.68*(x1-x0)); mid=CELL//2
    for col,(s1,s2) in enumerate([(0,0),(-3,3),(-1,1),(3,-3),(1,-1)]):
        if col==0: f=m.copy()
        else:
            f=Image.new('RGBA',(CELL,CELL)); f.alpha_composite(m.crop((0,0,hip,CELL)))
            for lo,hi,ds in [(0,mid,s1),(mid,CELL,s2)]:
                leg=m.crop((hip,lo,x1,hi)); leg=leg.resize((max(1,leg.width+ds),leg.height),Image.Resampling.NEAREST);f.alpha_composite(leg,(hip,lo))
        assert f.getbbox() and f.getbbox()[0]>0 and f.getbbox()[2]<CELL
        atlas.alpha_composite(f,(col*CELL,row*CELL))
    records.append({'row':row,'id':name,'master_bbox':m.getbbox(),'hip_x':hip,'native_cell':[CELL,CELL],'pivot':[38,38],'status':'derived_candidate'})
    m.save(ROOT/'art_source/npc_v84'/f'{name}.png')
atlas.save(ROOT/'assets/npc/street_atlas.webp',lossless=True,method=6,exact=True)
manifest={'source_sha256':hashlib.sha256(SRC.read_bytes()).hexdigest(),'size':atlas.size,'columns':5,'rows':records,'orientation':'head-left; feet-right; same as crew','motion':'derived offline pixel limb stretch, four alternating phases plus idle','review':'contact sheet visual; gameplay and physical contacts pending'}
(ROOT/'art_source/npc_v84/manifest.json').write_text(json.dumps(manifest,indent=2))
# Human review sheet with idle and four walk candidates.
preview=Image.new('RGB',(800,17*88),'#343338');d=ImageDraw.Draw(preview)
for i,name in enumerate(NAMES):
    d.text((4,i*88+35),name,fill='#eee')
    for c in range(5):
        f=atlas.crop((c*CELL,i*CELL,(c+1)*CELL,(i+1)*CELL)); f=f.resize((114,114),Image.Resampling.NEAREST);preview.paste(f,(190+c*120,i*88-13),f)
import sys
preview.save(sys.argv[1] if len(sys.argv)>1 else ROOT/'art_source/npc_v84/poses.png')
print(atlas.size, (ROOT/'assets/npc/street_atlas.webp').stat().st_size)
