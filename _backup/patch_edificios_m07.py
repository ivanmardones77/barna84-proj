import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="""          mk({ id: 'chiri_3', type: 'chiringuito', custom: 'chiri', name: 'BAR LA BARCA', tag: 'BOCATA 60 PTA', x: 3000, y: 2010, w: 210, h: 120, neonColor: '#38bdf8', doorX: 3105, doorY: 2150 })
        );"""
assert s.count(a)==1
s=s.replace(a,"""          mk({ id: 'chiri_3', type: 'chiringuito', custom: 'chiri', name: 'BAR LA BARCA', tag: 'BOCATA 60 PTA', x: 3000, y: 2010, w: 210, h: 120, neonColor: '#38bdf8', doorX: 3105, doorY: 2150 }),
          // pack 07: edificios nuevos en la columna este (decorado, sin interior), cada uno en la fila de su barrio
          mk({ id: 'casa_cupula', type: 'decor', name: 'CASA DE LA CÚPULA', tag: 'MODERNISME', x: 2240, y: 310, w: 320, h: 210, wall: '#4a2a1f', roof: '#6b3a2a', neonColor: '#fca5a5' }),
          mk({ id: 'teatre_apolo', type: 'decor', name: 'TEATRE APOLO', tag: 'PARAL·LEL · REVISTA', x: 2240, y: 695, w: 320, h: 260, wall: '#3f2340', roof: '#5b3359', neonColor: '#f472b6' }),
          mk({ id: 'finca_eixample', type: 'decor', name: 'FINCA DEL EIXAMPLE', tag: 'CHAFLÁN', x: 2240, y: 1175, w: 320, h: 260, wall: '#4a3324', roof: '#6b4a33', neonColor: '#fdba74' }),
          mk({ id: 'mercat_boqueria', type: 'decor', name: 'MERCAT DE LA BOQUERIA', tag: 'LA RAMBLA', x: 2240, y: 2135, w: 320, h: 260, wall: '#3b3022', roof: '#544532', neonColor: '#facc15' }),
          mk({ id: 'carrer_call', type: 'decor', name: 'CARRER DEL CALL', tag: 'CIUTAT VELLA', x: 2240, y: 2615, w: 320, h: 260, wall: '#3d352e', roof: '#574b41', neonColor: '#fde68a' })
        );""",1)
open(p,'w',encoding='utf-8').write(s); print('OK edificios m07')
