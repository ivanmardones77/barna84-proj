import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="mk({ id: 'fabrica_textil', type: 'decor', name: 'FÀBRICA TÈXTIL', tag: 'TANCADA', x: 8, y: 3170, w: 176, h: 150, wall: '#4a2f24', roof: '#6b4334', neonColor: '#fdba74' })"
assert s.count(a)==1
s=s.replace(a,a+""",
          // pack 21: viviendas de la franja oeste (decorado, sin puerta ni acción)
          mk({ id: 'casa_patio', type: 'decor', name: 'CASA DEL PATI', tag: 'BESÒS', x: 8, y: 330, w: 176, h: 150, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'garajes', type: 'decor', name: 'GARATGES', tag: 'LLOGUER', x: 8, y: 760, w: 176, h: 110, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#cbd5e1' }),
          mk({ id: 'casa_abandonada', type: 'decor', name: 'CASA ABANDONADA', tag: 'OKUPA', x: 8, y: 1700, w: 176, h: 170, wall: '#3f3a33', roof: '#57514c', neonColor: '#a8a29e' }),
          mk({ id: 'bloque_hormigon', type: 'decor', name: 'BLOC DE PISOS', tag: 'BELLVITGE', x: 8, y: 2180, w: 176, h: 170, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' })""",1)
open(p,'w',encoding='utf-8').write(s); print('OK residencial')
