import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="          mk({ id: 'bar_port', type: 'decor', name: 'BAR DEL PORT', tag: 'TERRAZA', x: 2240, y: 3095, w: 320, h: 260, wall: '#3b3022', roof: '#544532', neonColor: '#fca5a5' })"
assert s.count(a)==1
s=s.replace(a, a+""",
          // monumentos nuevos (pack 17): decorado, sin puerta ni acción
          mk({ id: 'sagrada_familia', type: 'decor', name: 'SAGRADA FAMÍLIA', tag: 'EN OBRAS', x: 1260, y: 22, w: 360, h: 150, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'monumento_colon', type: 'decor', name: 'MONUMENT A COLOM', tag: 'PORTAL DE LA PAU', x: 2305, y: 3590, w: 220, h: 140, wall: '#4a4338', roof: '#5f564a', neonColor: '#fde68a' }),
          // franja industrial del norte (pack 20): decorado, sin puerta ni acción
          mk({ id: 'fabrica_besos', type: 'decor', name: 'FÀBRICA DEL BESÒS', tag: 'TÈXTIL', x: 300, y: 18, w: 330, h: 150, wall: '#4a2f24', roof: '#6b4334', neonColor: '#fdba74' }),
          mk({ id: 'magatzem', type: 'decor', name: 'MAGATZEM', tag: 'NAU DE XAPA', x: 800, y: 18, w: 300, h: 150, wall: '#3f3f46', roof: '#52525b', neonColor: '#cbd5e1' }),
          mk({ id: 'subestacio', type: 'decor', name: 'SUBESTACIÓ', tag: 'FECSA', x: 1740, y: 26, w: 280, h: 140, wall: '#3f3f46', roof: '#52525b', neonColor: '#fde047' })""",1)
open(p,'w',encoding='utf-8').write(s); print('OK monumentos')
