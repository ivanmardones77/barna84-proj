#!/usr/bin/env python3
"""Offline derived raster poses; distinct masks per character, no new hidden anatomy.
Cenital, head-left convention as in Angel. Physical heel contacts are not visible.
"""
from PIL import Image,ImageDraw,ImageChops
from pathlib import Path
import hashlib,json
ROOT=Path(__file__).resolve().parents[1]
# Four masks per master in native pixels; L/R are screen upper/lower at neutral.
# Head and trunk remain protected. Stretch only projected limb extremities.
CONFIG={
 'merche':{'hip':44,'shoulder':34,'stride':4,'arm':3,'legL':[(44,30),(74,30),(74,37),(44,37)],'legR':[(44,38),(74,38),(74,46),(44,46)],'armL':[(33,0),(74,0),(74,29),(45,32),(40,34),(33,33)],'armR':[(33,42),(40,41),(45,44),(74,47),(74,75),(33,75)]},
 'toni':{'hip':43,'shoulder':29,'stride':5,'arm':4,'legL':[(43,28),(74,28),(74,37),(43,37)],'legR':[(43,38),(74,38),(74,47),(43,47)],'armL':[(27,0),(74,0),(74,27),(44,29),(36,32),(27,29)],'armR':[(27,46),(36,44),(44,47),(74,49),(74,75),(27,75)]},
 'paco':{'hip':44,'shoulder':32,'stride':5,'arm':3,'legL':[(44,31),(74,31),(74,37),(44,37)],'legR':[(44,38),(74,38),(74,44),(44,44)],'armL':[(32,0),(74,0),(74,30),(45,31),(39,34),(32,34)],'armR':[(32,42),(39,41),(45,43),(74,45),(74,75),(32,75)]}
}
PHASES=[('contact_R',-1,1,1,-1),('down_R',-1.15,.6,.75,-.75),('passing_R',-.10,-.42,.25,-.25),('up_R',.6,-.8,-.75,.75),('contact_L',1,-1,-1,1),('down_L',.6,-1.15,-.75,.75),('passing_L',-.42,-.10,-.25,.25),('up_L',-.8,.6,.75,-.75)]

def stretch(part,pivot,amount):
 box=part.getbbox();out=Image.new('RGBA',(76,76))
 if not box:return out
 out.alpha_composite(part.crop((0,0,pivot,76)))
 if box[2]>pivot:
  tail=part.crop((pivot,0,box[2],76));out.alpha_composite(tail.resize((max(1,tail.width+amount),76),Image.Resampling.NEAREST),(pivot,0))
 return out

def run(cid,c):
 master=ROOT/'assets'/'characters'/f'{cid}_idle.webp';M=Image.open(master).convert('RGBA');claimed=Image.new('L',M.size);parts={}
 for name in ['legL','legR','armL','armR']:
  mask=Image.new('L',M.size);ImageDraw.Draw(mask).polygon(c[name],fill=255);mask=ImageChops.subtract(mask,claimed);claimed=ImageChops.lighter(claimed,mask)
  layer=Image.new('RGBA',M.size);layer.paste(M,(0,0),mask);parts[name]=layer
 core=Image.new('RGBA',M.size);core.paste(M,(0,0),ImageChops.invert(claimed))
 out=ROOT/'art_source'/f'{cid}_walk_candidates';out.mkdir(exist_ok=True)
 atlas=Image.new('RGBA',(608,76));records=[]
 for i,(name,L,R,LA,RA) in enumerate(PHASES):
  # Masks do not intersect, and no new anatomy is asserted. Keep core fixed.
  im=Image.new('RGBA',(76,76))
  for limb,delta,pivot in [('legL',L*c['stride'],c['hip']),('legR',R*c['stride'],c['hip']),('armL',LA*c['arm'],c['shoulder']),('armR',RA*c['arm'],c['shoulder'])]:im.alpha_composite(stretch(parts[limb],pivot,round(delta)))
  im.alpha_composite(core); path=out/f'{i:02d}_{name}.png';im.save(path);atlas.alpha_composite(im,(i*76,0))
  records.append({'index':i,'phase':name,'file':str(path.relative_to(ROOT)),'bbox':im.getbbox(),'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'status':'candidate','method':'derived raster','physical_contact':'unverified from cenital projection'})
 atlas.save(ROOT/'assets'/'characters'/f'{cid}_walk.webp',lossless=True,method=6,exact=True)
 manifest={'id':cid,'master':str(master.relative_to(ROOT)),'master_sha256':hashlib.sha256(master.read_bytes()).hexdigest(),'cell':[76,76],'pivot':[38,38],'direction':'head-left; feet-right; same convention as Angel','method':'derived raster, not new independent drawings','review':'contact sheet visual review; playback and physical contacts pending','calibration':c,'frames':records}
 (ROOT/'art_source'/f'{cid}_walk_manifest.json').write_text(json.dumps(manifest,indent=2))
 return atlas

if __name__=='__main__':
 sheet=Image.new('RGB',(8*76*3,3*76*3),'#3a3b40')
 for i,(cid,c) in enumerate(CONFIG.items()):
  at=run(cid,c);z=at.resize((at.width*3,at.height*3),Image.Resampling.NEAREST);sheet.paste(z,(0,i*228),z)
 import sys
 sheet.save(sys.argv[1] if len(sys.argv)>1 else ROOT/'art_source'/'crew_walk_poses.png')
