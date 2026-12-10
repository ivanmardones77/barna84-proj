from pathlib import Path
import hashlib, json, base64, shutil, zipfile, statistics
import numpy as np
from scipy.ndimage import label, binary_dilation
from PIL import Image, ImageDraw, ImageFont
R=Path('/mnt/data'); out=R/'BARNA84_CHARACTER_ARTPACK_23E'
for p in ['source','source/frames','reference','assets/standard','assets/hd','docs','tools']:(out/p).mkdir(parents=True,exist_ok=True)
sha=lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
font=lambda n,b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
baseD=R/'BARNA84_CHARACTER_ARTPACK_23D';baseA=R/'BARNA84_CHARACTER_ARTPACK_23A'
md=json.loads((baseD/'manifest.json').read_text());ma=json.loads((baseA/'manifest.json').read_text())
specs=[
 dict(id='rival',name='Rival',action='carrera_estudio',direction='SE',source='a_clean_game_sprite_style_illustration_on_a_solid.png',key='green',n=8,ms=120,base=baseD,source_manifest=md,flags=['Frame 4 y 5: elevaciones de pierna muy parecidas; alternancia no confirmada.','Frame 6 y 7: apoyos muy parecidos.','Cierre 8 a 1 brusco; marcha demasiado vigorosa. No es una carrera validada.']),
 dict(id='cazador',name='Cazador',action='marcha_estudio',direction='SE',source='a_crisp_comic_style_pixel_art_hand_painted_game.png',key='green',n=6,ms=145,base=baseD,source_manifest=md,flags=['El abrigo cambia de silueta y tiene movimiento secundario dibujado.','Frame 1 y 5 parecen repetir una extensión; lateralidad parcialmente oculta.','No hay ocho anclas completas; cierre 6 a 1 abrupto.']),
 dict(id='cazador',name='Cazador',action='marcha_estudio',direction='E',source='a_clean_illustration_spritesheet_a_3x2_grid_3_co.png',key='checker',n=6,ms=145,base=baseD,source_manifest=md,flags=['Vista lateral menos elevada que el reposo.','Los frames 1 y 5 tienen extensión parecida; no se confirma lateralidad de ambas piernas.','No hay ocho anclas completas; cierre 6 a 1 abrupto.']),
 dict(id='toni',name='Toni',action='contacto_estudio',direction='E',source='a_single_isolated_character_sprite_on_a_flat_bri.png',key='green',n=1,ms=150,base=baseA,source_manifest=ma,flags=['Solo un dibujo: contacto de marcha.','Piernas separadas, brazos contrapuestos; cámara algo menos elevada y anatomía algo más alargada que el maestro.','Sin segundo fotograma válido, no es una animación.'])]

def key_frame(im,kind):
 rgb=np.array(im.convert('RGB')).astype(np.float32)
 r,g,b=rgb.transpose(2,0,1)
 if kind=='green':
  ex=g-np.maximum(r,b); bg=(g>45)&(ex>18)&(g>1.22*np.maximum(r,b));
 else:
  bg=(np.min(rgb,axis=2)>175)&((np.max(rgb,axis=2)-np.min(rgb,axis=2))<24)
 mask=~bg
 # Only the actual foreground object, excluding grid borders.
 mask[:4,:]=False;mask[-4:,:]=False;mask[:,:4]=False;mask[:,-4:]=False
 lab,n=label(mask,structure=np.ones((3,3)));counts=np.bincount(lab.ravel());counts[0]=0;ix=int(counts.argmax());assert counts[ix]>500
 obj=(lab==ix);support=binary_dilation(obj,iterations=1)
 # Preserve only thin antialiased edge pixels, not green shadows / fake checkerboard.
 if kind=='green':
  ex=g-np.maximum(r,b);edge= support & ~obj & (ex<60) & (g<185)
  alpha=np.where(obj,255,np.where(edge,80,0)).astype(np.uint8)
  spill=(alpha>0)&(ex>15);rgb[:,:,1][spill]=np.minimum(g[spill],np.maximum(r,b)[spill]+4)
 else:
  lum=np.min(rgb,axis=2);sat=np.max(rgb,axis=2)-lum
  edge=support&~obj&(lum<215)&(sat>9)
  alpha=np.where(obj,255,np.where(edge,65,0)).astype(np.uint8)
 rgba=np.dstack([rgb.clip(0,255).astype(np.uint8),alpha]);rgba[alpha==0,:3]=0
 im=Image.fromarray(rgba,'RGBA'); box=im.getbbox();assert box; return im.crop(box),box

def median_body_x(raw):
 a=np.array(raw)[:,:,3]>128;h,w=a.shape
 # Root is approximated from the center of the upper trunk, not bounding box of swinging feet.
 region=a[int(h*.25):int(h*.57),:]; cols=np.where(region)[1]
 return float(np.median(cols))

clips=[];preview=[];validation=[]
for s in specs:
 ident=s['id'];di=s['direction'];slug=f'{ident}_{s["action"]}_{di}'
 is_toni=ident=='toni'
 rec=next(r for r in s['source_manifest']['characters'] if r['id']==ident)
 old=rec['clips']['idle'] if is_toni else rec['clips']['standard']
 ent=next(f for f in old['frames'] if f.get('direction',f.get('dir'))==di)
 W,H=old['frameWidth'],old['frameHeight'];pv=old['pivotPx'];target_h=ent['bounds'][3]-ent['bounds'][1]
 oldatlas=Image.open(s['base']/old['atlas']).convert('RGBA');x,y,w,h=ent['rect'];idle=oldatlas.crop((x,y,x+w,y+h));idle.save(out/'reference'/f'{ident}_{di}_idle.png')
 src=Image.open(R/s['source']);assert getattr(src,'n_frames',1)==s['n'];dest=out/'source'/f'{slug}_original.{"gif" if s["n"]>1 else "png"}'
 shutil.copy2(R/s['source'],dest)
 raws=[];orig_bounds=[];anchors=[];dur=[]
 for i in range(s['n']):
  src.seek(i);raw,box=key_frame(src,s['key']);raw.save(out/'source/frames'/f'{slug}_{i:02d}.png');raws.append(raw);orig_bounds.append(list(box));anchors.append((median_body_x(raw),raw.height-1));dur.append(src.info.get('duration',s['ms']))
 # One fixed scale per clip. Fit horizontal range around the provisional body root, with margin.
 max_left=max(a[0] for a in anchors);max_right=max(im.width-a[0] for a,im in zip(anchors,raws));maxh=max(im.height for im in raws)
 scale=min(target_h/statistics.median([i.height for i in raws]),(pv[0]-3)/max(max_left,1),(W-pv[0]-3)/max(max_right,1),(pv[1]-3)/maxh)
 formats={};cells_by={}
 for f in (1,2):
  wf,hf=W*f,H*f; p=[v*f for v in pv];cells=[];frames=[]
  for i,(raw,(ax,ay)) in enumerate(zip(raws,anchors)):
   sc=scale*f;rs=raw.resize((max(1,round(raw.width*sc)),max(1,round(raw.height*sc))),Image.Resampling.LANCZOS);xx=round(p[0]-ax*sc);yy=round(p[1]-ay*sc)
   cell=Image.new('RGBA',(wf,hf));assert xx>=0 and yy>=0 and xx+rs.width<=wf and yy+rs.height<=hf,(slug,i,xx,yy,rs.size,wf,hf);cell.alpha_composite(rs,(xx,yy));bb=cell.getbbox();assert 0<bb[0]<bb[2]<wf and 0<bb[1]<bb[3]<hf
   ar=np.array(cell).astype(np.int16);rr,gg,bb2,al=ar.transpose(2,0,1);res=int(np.sum((al>128)&(gg>140)&(gg-np.maximum(rr,bb2)>55)));assert res==0,(slug,i,res)
   cells.append(cell);frames.append({'index':i,'rect':[i*wf,0,wf,hf],'pivotPx':p,'bounds':list(bb),'sourceBounds':orig_bounds[i],'sha256RGBA':hashlib.sha256(cell.tobytes()).hexdigest()})
  assert len(set(e['sha256RGBA'] for e in frames))==s['n']
  atlas=Image.new('RGBA',(wf*s['n'],hf));
  for i,c in enumerate(cells):atlas.alpha_composite(c,(i*wf,0))
  mode='standard' if f==1 else 'hd';path=out/'assets'/mode/f'{slug}.webp';atlas.save(path,lossless=True,method=6,exact=True)
  orig=np.array(atlas);load=np.array(Image.open(path).convert('RGBA'));assert np.array_equal(load[:,:,3],orig[:,:,3]);assert np.array_equal(load[orig[:,:,3]>0],orig[orig[:,:,3]>0]);
  formats[mode]={'atlas':str(path.relative_to(out)),'sha256':sha(path),'bytes':path.stat().st_size,'columns':s['n'],'rows':1,'frameWidth':wf,'frameHeight':hf,'pivotPx':p,'frames':frames,'worldScaleMultiplier':1/f}
  cells_by[mode]=cells;validation.append({'clip':slug,'mode':mode,'frameCount':s['n'],'uniqueFrames':s['n'],'boundsInsideCell':True,'alphaRoundTrip':True,'saturatedGreenPixels':0})
 clips.append({'key':slug,'character':ident,'name':s['name'],'action':s['action'],'direction':di,'frameCount':s['n'],'previewFrameMs':s['ms'],'sourceFrameMs':dur,'loopForPreviewOnly':s['n']>1,'productionMethod':'generated_individual_pose' if s['n']==1 else 'generated_batch_motion_preview','status':'PROVISIONAL_NOT_FOR_INTEGRATION','source':str(dest.relative_to(out)),'sourceSha256':sha(dest),'idleReference':f'reference/{ident}_{di}_idle.png','idleAtlasSha256':old['sha256'],'sourceToStandardScale':scale,'motionReview':s['flags'],'continuityAccepted':False,'anatomicalLateralIdentity':'unverified','formats':formats})
 preview.append((slug,idle,cells_by['hd'],s['ms']))

manifest={'schema':'barna84.motion.study.23e.v1','pack':'23E','status':'PROVISIONAL_STUDIES_NOT_FOR_INTEGRATION','basePacks':['23A','23D'],'engineModified':False,'validatedFullCycles':0,'generatedMotionPreviewFrames':sum(c['frameCount'] for c in clips if c['frameCount']>1),'singleContactCandidates':1,'animationPreviews':3,'clips':clips,'limitations':['Generated drawings, not hand-drawn by a human; batch motion previews, not a validated sequential production chain.','No image of attack meeting the request was obtained. No attack, motorbike or other directional atlas is delivered.','No raster limb warping or duplicated frames added. Translation and one fixed resampling scale per clip only.','Root and contact plane estimated; no verified IK/foot contacts.','No game integration, no runtime or mobile performance validation.','No automatic replacement of existing assets.'], 'remaining':'All full 8-direction walk/run/attack sets and personalized riders still pending; 3 single-direction studies only.'}
(out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2));(out/'docs/VALIDACION.json').write_text(json.dumps({'structural':validation,'visual':'see docs/revision_light.png and revision_dark.png; clips provisional; no accepted full cycles','runtime':'not tested'},ensure_ascii=False,indent=2))
# Contact sheet with one idle reference and 8 numbered candidate cells.
CW=146;RH=230; head=96

def catalog(bg,fg):
 im=Image.new('RGB',(CW*9+22,head+RH*len(preview)),bg);d=ImageDraw.Draw(im);d.text((16,12),"BARNA '84 / 23E · ESTUDIOS DE MOVIMIENTO",font=font(25,True),fill=fg);d.text((16,50),'3 secuencias candidatas + 1 contacto aislado · NO son ciclos aprobados · sin deformar la pose de reposo',font=font(15),fill=fg)
 for r,(slug,idle,cells,ms) in enumerate(preview):
  c=clips[r];y=head+r*RH;d.text((12,y),f'{c["name"]} · {c["direction"]} · {c["action"].replace("_"," ")}',font=font(15,True),fill=fg)
  for i,sp in enumerate([idle.resize((idle.width*2,idle.height*2),Image.Resampling.NEAREST)]+cells):
   x=12+i*CW;z=sp.copy();z.thumbnail((CW-8,176),Image.Resampling.LANCZOS);im.paste(z,(x+(CW-z.width)//2,y+22+(176-z.height)//2),z);d.text((x+CW/2,y+203),'Reposo ref.' if i==0 else f'{i:02d}',font=font(13),fill=fg,anchor='mm')
 return im
catalog('#303236','#f4e3c9').save(out/'docs/revision_dark.png');catalog('#dcd3c4','#2b2621').save(out/'docs/revision_light.png');shutil.copy2(out/'docs/revision_dark.png',R/'BARNA84_CHARACTER_23E_CATALOGO.png')
# Independently loop each source clip for diagnostic preview, never implying validated motion.
for c,(_,idle,cells,ms) in zip(clips,preview):
 if len(cells)<=1:continue
 frames=[]
 for i,cell in enumerate(cells):
  cv=Image.new('RGB',(420,380),'#d7cdbb');d=ImageDraw.Draw(cv);d.text((16,10),f'{c["name"]} / {c["direction"]} / {i+1}/{len(cells)}',font=font(18,True),fill='#383331');d.text((16,38),'Estudio provisional · no integrar',font=font(13),fill='#7c5039')
  rs=cell.resize((cell.width*3//2,cell.height*3//2),Image.Resampling.NEAREST);xx=(420-rs.width)//2;yy=60;cv.paste(rs,(xx,yy),rs);pv=c['formats']['hd']['pivotPx'];px=xx+round(pv[0]*1.5);py=yy+round(pv[1]*1.5);d.line((px-6,py,px+6,py),fill='#974629',width=2);d.line((px,py-6,px,py+6),fill='#974629',width=2);frames.append(cv)
 p=R/f'BARNA84_23E_{c["key"]}.gif';frames[0].save(p,save_all=True,append_images=frames[1:],duration=ms,loop=0,disposal=2,optimize=False);shutil.copy2(p,out/'docs'/p.name)
# Standalone browser viewer with controls and raw/idle comparison, embedding atlas bytes.
viewer=[]
for c in clips:
 viewer.append({**{k:c[k] for k in ['key','character','name','action','direction','frameCount','previewFrameMs','motionReview']},'formats':{k:{**{p:v[p] for p in ['frameWidth','frameHeight','pivotPx']},'data':'data:image/webp;base64,'+base64.b64encode((out/v['atlas']).read_bytes()).decode()} for k,v in c['formats'].items()},'idle':'data:image/png;base64,'+base64.b64encode((out/c['idleReference']).read_bytes()).decode()})
html='''<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BARNA 84 · 23E Motion Study</title><style>body{margin:0;background:#25272a;color:#efdfc5;font:15px system-ui}main{max-width:840px;margin:auto;padding:20px}button,select{font:inherit;margin:5px;padding:8px}label{display:inline-block}canvas{display:block;width:min(100%,520px);height:auto;margin:15px auto;background:#d7cdbb;image-rendering:pixelated}p{line-height:1.55}.warning{color:#f3be89}small{color:#c7bca9}</style><main><h1>BARNA ’84 · 23E MOTION STUDY</h1><p class="warning">3 estudios de movimiento y 1 pose de contacto. Ningún ciclo está aprobado para integrar.</p><label>Estudio <select id="clip"></select></label><button id="prev">←</button><button id="next">→</button><button id="play">Pausa</button><label>Velocidad <select id="speed"><option value="0.5">x0,5</option><option value="1" selected>x1</option><option value="2">x2</option></select></label><label>Resolución <select id="res"><option value="standard">Estándar</option><option value="hd" selected>HD</option></select></label><label><input id="pivot" type="checkbox" checked>Pivote</label><label><input id="ref" type="checkbox" checked>Mostrar reposo</label><label>Fondo <select id="bg"><option value="#d7cdbb">Claro</option><option value="#333438">Oscuro</option></select></label><canvas id="cv" width="640" height="380"></canvas><p id="status"></p><p id="review"></p><small>La secuencia conserva los dibujos generados y su orden original. El bucle sirve para diagnosticar saltos; no certifica contactos. Reposo y animación no deben alternarse automáticamente.</small></main><script>const items=DATA;const $=i=>document.getElementById(i);let ix=0,frame=0,playing=true,last=0;const images=items.map(c=>{const r={};for(const k of ['standard','hd']){r[k]=new Image();r[k].src=c.formats[k].data;}r.idle=new Image();r.idle.src=c.idle;return r;});items.forEach((c,i)=>{const o=document.createElement('option');o.value=i;o.textContent=c.name+' · '+c.direction+' · '+c.action.replaceAll('_',' ');$('clip').append(o)});function draw(){const c=items[ix],res=$('res').value,m=c.formats[res],im=images[ix][res],ctx=$('cv').getContext('2d');ctx.clearRect(0,0,640,380);$('cv').style.background=$('bg').value;ctx.imageSmoothingEnabled=false;const k= res==='hd'?1.5:3;const w=m.frameWidth*k,h=m.frameHeight*k;let x=($('ref').checked?430:320)-m.pivotPx[0]*k,y=310-m.pivotPx[1]*k;if(im.complete&&im.naturalWidth)ctx.drawImage(im,frame*m.frameWidth,0,m.frameWidth,m.frameHeight,x,y,w,h);if($('ref').checked){let ri=images[ix].idle;if(ri.complete&&ri.naturalWidth){const rk=3;ctx.drawImage(ri,200-ri.width*rk/2,310-m.pivotPx[1]*k,ri.width*rk,ri.height*rk)}}if($('pivot').checked){ctx.strokeStyle='#a45036';const px=x+m.pivotPx[0]*k,py=y+m.pivotPx[1]*k;ctx.beginPath();ctx.moveTo(px-9,py);ctx.lineTo(px+9,py);ctx.moveTo(px,py-9);ctx.lineTo(px,py+9);ctx.stroke();}$('status').textContent=c.name+' · '+c.direction+' · dibujo '+(frame+1)+'/'+c.frameCount+' · '+(c.frameCount>1?'bucle de diagnóstico':'pose aislada');$('review').textContent=c.motionReview.join(' ');}function tick(t){const c=items[ix];if(playing&&c.frameCount>1&&t-last>=c.previewFrameMs/Number($('speed').value)){frame=(frame+1)%c.frameCount;last=t}draw();requestAnimationFrame(tick)}$('clip').onchange=()=>{ix=+$('clip').value;frame=0;last=0;};$('prev').onclick=()=>{playing=false;$('play').textContent='Reproducir';frame=(frame+items[ix].frameCount-1)%items[ix].frameCount};$('next').onclick=()=>{playing=false;$('play').textContent='Reproducir';frame=(frame+1)%items[ix].frameCount};$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pausa':'Reproducir'};requestAnimationFrame(tick);</script></html>'''.replace('DATA',json.dumps(viewer,ensure_ascii=False))
(out/'visor.html').write_text(html);(R/'BARNA84_CHARACTER_23E_VISOR.html').write_text(html)
(out/'docs/LEEME.md').write_text('''# BARNA '84 — 23E, estudios de movimiento (NO INTEGRAR)

Se conservan 20 dibujos generados en tres pruebas de movimiento (Rival SE: 8; Cazador SE: 6; Cazador E: 6) y un dibujo individual de contacto de Toni E. Son candidatos, no ciclos aprobados. Ninguno tiene las ocho direcciones de movimiento. Las pruebas de golpe y de continuidad individual produjeron carteles o movimientos distintos de lo solicitado: no se exportan como ataques.

Los dibujos de movimiento proceden de GIF generados en bloque; no se ha validado una cadena de dibujos individual. Los originales están en `source/`; los recortes PNG conservan la forma, sin deformar la pose de reposo. Estándar y HD son dos muestreos del mismo dibujo, no dibujos extra. Se aplicó croma/retirada de damero, traslación de cada dibujo y una escala fija por secuencia. El pivote de contacto se estima y no se ha comprobado el deslizamiento en el juego. No se han añadido fotogramas inventados, espejados o repetidos. No sustituir automáticamente el arte existente. Abrir `visor.html` y comparar normal y x0,5; los GIF son bucles de diagnóstico, con saltos todavía visibles.

Siguiente prioridad: una marcha lateral con ocho fases reales (contacto, descenso, cruce, elevación por cada pierna), seguida de su opuesta, y después el golpe con anticipación, impacto y recuperación. Referencia de tiempos: https://animation.monmouth.edu/instruct/animation/walk-cycle/ (consulta 10/12/2026). La foto de marcha de Muybridge se consultó como referencia textual, no se incorporó al arte ni se certificaron contactos con ella. Las muestras fotográficas de búsqueda se observaron como referencia general, no son pruebas de los movimientos del personaje.

No se ha cambiado el motor de Claude ni ejecutado el juego actual. El rendimiento móvil sigue sin comprobarse.
''')
shutil.copy2(__file__,out/'tools/build_barna23e.py')
z=R/'BARNA84_CHARACTER_PACK_ARTISTICO_23E_ESTUDIOS.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as zz:
 for p in sorted(out.rglob('*')):
  if p.is_file():zz.write(p,p.relative_to(out))
with zipfile.ZipFile(z) as zz: assert zz.testzip() is None
print(json.dumps({'clips':len(clips),'motion_preview_frames':20,'single_pose':1,'atlases':len(validation),'art_bytes':{m:sum(c['formats'][m]['bytes'] for c in clips) for m in ['standard','hd']},'zip':str(z),'zip_bytes':z.stat().st_size},ensure_ascii=False))
