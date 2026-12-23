#!/usr/bin/env python3
from PIL import Image, ImageDraw
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
source=ROOT/'art_source'/'crew_master.png'
if len(sys.argv)>1:
 import shutil
 shutil.copyfile(sys.argv[1],source)
master=Image.open(source).convert('RGB')
assert master.size==(1024,1536), master.size
out=ROOT/'assets'/'characters'
# Preserve each visual silhouette and the existing 76x76 cell / central pivot.
# Toni is intentionally bulkier; the logical collision size does not change.
ids=['merche','toni','paco']; widths=[42,45,43]
preview=Image.new('RGB',(76*8,76*6),'#3b3b40'); d=ImageDraw.Draw(preview)
for i,(cid,w) in enumerate(zip(ids,widths)):
 portrait=master.crop((0,i*512,512,(i+1)*512))
 portrait.save(out/f'{cid}_portrait.webp',quality=88,method=6)
 s=master.crop((512,i*512,1024,(i+1)*512)).convert('RGBA')
 # Strong saturated green only: avoid keying the olive jacket.
 s.putdata([(r,g,b,0) if g>r*1.35 and g>b*1.35 and g-max(r,b)>20 else (r,g,b,255) for r,g,b,a in s.get_flattened_data()])
 # Restrict to the isolated character region, away from grid edges.
 s=s.crop((28,32,484,480)); box=s.getbbox(); s=s.crop(box)
 h=round(s.height*w/s.width)
 s=s.resize((w,h),Image.Resampling.NEAREST)
 base=Image.new('RGBA',(76,76)); base.alpha_composite(s,((76-w)//2,(76-h)//2))
 base.save(out/f'{cid}_idle.webp',lossless=True,method=6,exact=True)
 print(cid,box,base.getbbox(),(w,h))
 # diagnostic sheet: show actual native pixels with 5-pixel grid and axes
 zoom=base.resize((456,456),Image.Resampling.NEAREST)
 bg=Image.new('RGB',(456,456),'#404046');bg.paste(zoom,(0,0),zoom)
 dr=ImageDraw.Draw(bg)
 for x in range(0,76,5):
  dr.line((x*6,0,x*6,456),fill='#777777');dr.text((x*6+1,0),str(x),fill='white')
 for y in range(0,76,5):
  dr.line((0,y*6,456,y*6),fill='#777777');dr.text((0,y*6+1),str(y),fill='white')
 bg.save(ROOT/'art_source'/f'{cid}_grid.png')
