import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/05-game.js'); s=open(p,encoding='utf-8').read()
a="            const wi = this.player.weaponIdx || 0;\n"
assert s.count(a)==1
s=s.replace(a,a+"            if (wi === 0 && !(this.player.inv && this.player.inv.cadena)) return;   // con los puños no se lleva nada en la mano\n",1)
open(p,'w',encoding='utf-8').write(s); print('OK punos')
