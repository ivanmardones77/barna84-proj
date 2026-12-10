import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="""          { key: 'basura', x: 1900, y: 1592, angle: 0, aiDriver: false, hasRadio: false }"""
assert s.count(a)==1
s=s.replace(a,a+""",
          { key: 'limusina', x: 1500, y: 624, angle: 0, aiDriver: false, hasRadio: true }""",1)
open(p,'w',encoding='utf-8').write(s)
p=os.path.join(R,'js/06-ui-modales.js'); s=open(p,encoding='utf-8').read()
a="const SELL_VALUES = { taxi: 650,"; assert s.count(a)==1
s=s.replace(a,"const SELL_VALUES = { taxi: 650, limusina: 1800, basura: 600,",1)
open(p,'w',encoding='utf-8').write(s); print('OK especiales')
