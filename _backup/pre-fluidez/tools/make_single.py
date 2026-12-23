#!/usr/bin/env python3
"""Genera un unico HTML autocontenido (CSS, JS e imagenes incrustadas) a partir del proyecto.
Uso: python3 tools/make_single.py [salida.html]"""
import re,base64,os,sys,mimetypes
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out=sys.argv[1] if len(sys.argv)>1 else os.path.join(R,'dist','barna84-single.html')
html=open(f'{R}/index.html',encoding='utf-8').read()
cache={}
def data(m):
    p=m.group(0)
    if p not in cache:
        f=os.path.join(R,p); mt=mimetypes.guess_type(f)[0] or 'image/webp'
        cache[p]='data:%s;base64,%s'%(mt,base64.b64encode(open(f,'rb').read()).decode())
    return cache[p]
def estilo(m):
    c=open(f'{R}/{m.group(1)}',encoding='utf-8').read().replace('../assets/','assets/')
    return '<style>\n'+re.sub(r'assets/[A-Za-z0-9_./-]+\.(?:webp|png|jpg|woff2)',data,c)+'\n</style>'
def script(m):
    js=open(f'{R}/{m.group(1)}',encoding='utf-8').read()
    js=re.sub(r'assets/[A-Za-z0-9_./-]+\.(?:webp|png|jpg)',data,js)
    return '<script>\n'+js+'\n</script>'
html=re.sub(r'  <link rel="preload"[^>]*>\n','',html)
html=re.sub(r'<link rel="stylesheet" href="([^"]+)" ?/?>',estilo,html)
html=re.sub(r'<script src="([^"]+)"></script>',script,html)
os.makedirs(os.path.dirname(out),exist_ok=True); open(out,'w',encoding='utf-8').write(html)
print('OK',out,round(os.path.getsize(out)/1e6,2),'MB',len(cache),'imagenes')
