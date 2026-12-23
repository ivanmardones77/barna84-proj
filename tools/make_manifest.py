#!/usr/bin/env python3
"""Lista de imágenes que se cargan ENTERAS en la pantalla de carga (solo ordenador) -> js/34-manifiesto.js
Volver a ejecutar al añadir o quitar arte. Fuera quedan lucha, escenas y portada: se cargan al entrar en cada una."""
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A=os.path.join(R,'assets'); L=[]
for d,_,fs in os.walk(A):
    for f in fs:
        p=os.path.relpath(os.path.join(d,f),A).replace(os.sep,'/')
        if not f.endswith(('.webp','.png')) or p.startswith(('escenas/','title/')) or 'huida_' in f: continue
        if p.startswith('lucha/') and os.path.getsize(os.path.join(d,f))>40000: continue
        L.append(p)
open(os.path.join(R,'js/34-manifiesto.js'),'w',encoding='utf-8').write('/* Generado por tools/make_manifest.py: no editar a mano */\nconst MANIFIESTO = `'+' '.join(sorted(L))+'`.split(\' \');\n'); print(len(L),'imágenes')
