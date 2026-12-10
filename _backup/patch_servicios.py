import sys,os
p=os.path.join(sys.argv[1],'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="""          { key: 'mobylette', x: 1300, y: 2056, angle: 0, aiDriver: false, hasRadio: false }"""
assert s.count(a)==1
s=s.replace(a,a+""",
          { key: 'basura', x: 1900, y: 1592, angle: 0, aiDriver: false, hasRadio: false }""",1)
open(p,'w',encoding='utf-8').write(s); print('OK servicios')
