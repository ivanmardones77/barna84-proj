import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
rep("""          { key: 'seat600', x: 640, y: 616, angle: 0, aiDriver: false, hasRadio: true }""",
"""          { key: 'seat600', x: 640, y: 616, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'seat127', x: 1000, y: 1096, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'r4l', x: 1400, y: 624, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'c2cv', x: 860, y: 1576, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'solara', x: 1760, y: 1096, angle: 0, aiDriver: false, hasRadio: true },
          { key: 'vespa', x: 470, y: 616, angle: 0, aiDriver: false, hasRadio: false },
          { key: 'mobylette', x: 1300, y: 2056, angle: 0, aiDriver: false, hasRadio: false }""",'spawns')
rep("['r5copa', 'dyane6', 'seat1430', 'taxi', 'familiar', 'avia', 'seat600', 'seat600', 'r5copa', 'dyane6'][(Math.random() * 10) | 0]",
    "['r5copa', 'dyane6', 'seat1430', 'taxi', 'familiar', 'avia', 'seat600', 'seat127', 'r4l', 'c2cv', 'solara', 'seat600', 'seat127', 'r4l'][(Math.random() * 14) | 0]",'traffic')
rep("isMoto(v) { return v && ['vespino', 'derbi', 'bultaco', 'montesa'].includes(v.specKey); },",
    "isMoto(v) { return v && ['vespino', 'derbi', 'bultaco', 'montesa', 'vespa', 'mobylette'].includes(v.specKey); },",'moto')
rep("const key = level >= 4 && i % 3 === 2 ? 'moto_poli' : (level >= 2 ? 'zeta' : 'panda');",
    "const key = level >= 4 && i % 3 === 2 ? 'moto_poli' : (level >= 2 ? (i % 2 ? 'seat131p' : 'zeta') : 'panda');",'police')
open(p,'w',encoding='utf-8').write(s); print('OK flota')
