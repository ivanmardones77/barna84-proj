import sys,os
R=sys.argv[1]
p=os.path.join(R,'js/08-minijuegos.js'); s=open(p,encoding='utf-8').read()
def rep(a,b,tag):
    global s; assert s.count(a)==1,(tag,s.count(a)); s=s.replace(a,b,1)
# 1) La regla global "canvas {height:100%}" estiraba el minijuego en vertical (dianas ovaladas en el móvil).
# 2) Con el móvil en vertical el minijuego se gira 90º y usa el lado largo de la pantalla; el toque se traduce igual.
# 3) Se reajusta al girar el móvil o cambiar el tamaño de la ventana.
rep("const pos = (e) => { const r = this.c.getBoundingClientRect(); this.ptr.x = (e.clientX - r.left) * 640 / r.width; this.ptr.y = (e.clientY - r.top) * 380 / r.height; };",
    "const pos = (e) => { const r = this.c.getBoundingClientRect(); if (this.rot) { this.ptr.x = (e.clientY - r.top) * 640 / r.height; this.ptr.y = (r.right - e.clientX) * 380 / r.width; } else { this.ptr.x = (e.clientX - r.left) * 640 / r.width; this.ptr.y = (e.clientY - r.top) * 380 / r.height; } };\n        const wrap = document.createElement('div'); wrap.id = 'mgWrap'; wrap.style.cssText = 'position:relative;flex:none'; this.c.parentNode.insertBefore(wrap, this.c); wrap.appendChild(this.c); this.wrap = wrap;\n        const refit = () => { if (this.active) this.fitCanvas(); }; window.addEventListener('resize', refit); window.addEventListener('orientationchange', () => setTimeout(refit, 250));",'pos')
rep("""        const cssW = Math.max(320, Math.min(window.innerWidth * 0.96, 980, (window.innerHeight - 120) * 640 / 380)), dpr = window.devicePixelRatio || 1;
        const R = Math.max(1, Math.min(3, Math.ceil(cssW * dpr / 640)));
        this.R = R; this.c.style.width = cssW + 'px'; if (this.c.width !== 640 * R) { this.c.width = 640 * R; this.c.height = 380 * R; }""",
"""        const vw = window.innerWidth, vh = window.innerHeight, dpr = window.devicePixelRatio || 1;
        this.rot = vh > vw * 1.15;                       // móvil en vertical: se gira el minijuego
        const cssW = this.rot ? Math.max(300, Math.min(vh - 150, vw * 0.96 * 640 / 380, 980)) : Math.max(300, Math.min(vw * 0.96, 980, (vh - 110) * 640 / 380));
        const cssH = cssW * 380 / 640;
        const R = Math.max(1, Math.min(3, Math.ceil(cssW * dpr / 640)));
        this.R = R; this.c.style.width = cssW + 'px'; this.c.style.height = cssH + 'px';
        if (this.wrap) {
          this.wrap.style.width = (this.rot ? cssH : cssW) + 'px'; this.wrap.style.height = (this.rot ? cssW : cssH) + 'px';
          this.c.style.position = 'absolute'; this.c.style.left = '0'; this.c.style.top = '0'; this.c.style.transformOrigin = '0 0';
          this.c.style.transform = this.rot ? `translate(${cssH}px,0) rotate(90deg)` : 'none';
        }
        if (this.c.width !== 640 * R) { this.c.width = 640 * R; this.c.height = 380 * R; }""",'fit')
open(p,'w',encoding='utf-8').write(s); print('OK minijuegos')
