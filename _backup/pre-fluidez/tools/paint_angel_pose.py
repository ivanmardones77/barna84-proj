#!/usr/bin/env python3
"""One directed raster replacement pose at a time, derived from the exact 8.1 art.
Not a rig, not an independently drawn or generated animation. The pixel replacement
masks and pose timings are authored for this very small cenital sprite.
"""
from PIL import Image, ImageDraw
from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[1]
M=Image.open(ROOT/'assets/characters/angel_idle.webp').convert('RGBA')
OUT=ROOT/'art_source'/'angel_walk_candidates'; OUT.mkdir(exist_ok=True)
# L = upper, R = lower in screen coordinates. Forward +x. At this projection
# knee/heel contact cannot be individually observed: these are conceptual phases.
# L toe/R toe, L fist/R fist, torso offset, L/R outer arm offsets.
POSES=[
 ('contact_R',-5,5,4,-4,0,0,0),
 ('down_R',-6,3,3,-3,-1,0,0),
 ('passing_R',-1,-1,0,0,0,-1,0),
 ('up_R',3,-4,-3,3,1,0,0),
 ('contact_L',5,-5,-4,4,0,0,0),
 ('down_L',3,-6,-3,3,-1,0,0),
 ('passing_L',-1,-1,0,0,0,0,1),
 ('up_L',-4,3,3,-3,1,0,0),
]
# Non-overlapping anatomical regions with hand-selected boundaries. These masks
# reuse only existing pixels, preserving the original highlights and texture.
regions={
 'legL':[(47,29),(75,28),(75,37),(43,38),(43,33)],
 'legR':[(43,38),(75,38),(75,46),(47,46),(43,43)],
 'armL':[(29,0),(75,0),(75,28),(47,30),(43,33),(40,34),(35,30),(32,28),(29,27)],
 'armR':[(29,75),(75,75),(75,47),(47,46),(43,43),(40,42),(35,45),(32,48),(29,50)],
}
# Create mutually exclusive masks and protected core.
claimed=Image.new('L',M.size)
from PIL import ImageChops
parts={}
for name,pts in regions.items():
 mask=Image.new('L',M.size);ImageDraw.Draw(mask).polygon(pts,fill=255)
 mask=ImageChops.subtract(mask,claimed);claimed=ImageChops.lighter(claimed,mask)
 layer=Image.new('RGBA',M.size);layer.paste(M,(0,0),mask);parts[name]=layer
core=Image.new('RGBA',M.size);core.paste(M,(0,0),ImageChops.invert(claimed))

def stretch(part, pivot, amount, dy=0):
 # Offline piecewise pixel placement. Fixed anchor at hip/shoulder, stretched
 # projection toward hand/boot. No transformation is done in the game.
 out=Image.new('RGBA',M.size)
 box=part.getbbox()
 if not box: return out
 x0,y0,x1,y1=box
 head=part.crop((0,0,pivot,76));out.alpha_composite(head)
 tail=part.crop((pivot,0,x1,76));tw=tail.width
 if tw: out.alpha_composite(tail.resize((max(1,tw+amount),76),Image.Resampling.NEAREST),(pivot,dy))
 return out

def paint(index):
 name,L,R,LA,RA,hx,ly,ry=POSES[index]
 im=Image.new('RGBA',M.size)
 for limb,delta,pivot,dy in [('legL',L,43,0),('legR',R,43,0),('armL',LA,32,ly),('armR',RA,32,ry)]:
  im.alpha_composite(stretch(parts[limb],pivot,delta,dy))
 # A one-pixel longitudinal body settle is visible at down/up without changing
 # the pivot. Preserve face/hair and overlay the central jacket on the limbs.
 im.alpha_composite(core,(hx,0))
 im.save(OUT/f'{index:02d}_{name}.png')
 p=Image.new('RGB',(76*8,76*8),'#44413d');zoom=im.resize((608,608),Image.Resampling.NEAREST);p.paste(zoom,(0,0),zoom);p.save('/tmp/angel_pose.png')
 print(name,im.getbbox())
if __name__=='__main__': paint(int(sys.argv[1]))
