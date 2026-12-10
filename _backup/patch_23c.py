import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/10-v6-banda-fama-saga.js'); s=open(p,encoding='utf-8').read()
a="      if ((key === 'rubio' || key === 'toni' || key === 'mudo' || key === 'soplon') && CharArt.drawStory(ctx, key, x, y, o, !!bob)) return;\n"
assert s.count(a)==1
s=s.replace(a,"      if ((key === 'rubio' || key === 'toni' || key === 'mudo' || key === 'soplon' || key === 'cazador' || key === 'vigilante' || key === 'rival') && CharArt.drawStory(ctx, key, x, y, o, !!bob)) return;\n",1)
open(p,'w',encoding='utf-8').write(s); print('OK 23c')
