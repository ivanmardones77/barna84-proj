import sys,os,re
R=sys.argv[1]
# ---- 1) Muebles con el dibujo que les toca según el local (03e-interiores.js)
p=os.path.join(R,'js/03e-interiores.js'); s=open(p,encoding='utf-8').read()
a="        if (k === 'mesa' && type === 'comisaria' && !it[7]) return this.im('p10/escritorio');"
assert s.count(a)==1
s=s.replace(a,a+"""
        // mostrador de tienda (con vitrina y caja registradora) solo en tiendas: en banco, comisaría y pensión, mesas de despacho;
        // en la nave del contrabando, banco de herramientas y armarios; en la lonja, vitrinas frigoríficas en vez de fruta
        if (k === 'mostr' && (type === 'bank' || type === 'comisaria' || type === 'pension')) return this.im('p10/escritorio');
        if (type === 'tienda' && k === 'mostr') return this.im('p10/banco_herramientas');
        if (type === 'tienda' && k === 'estante') return this.im('furniture/arm');
        if (type === 'lonja' && k === 'puesto') return this.im('furniture/vitrina');""",1)
# pantalla de cine: imagen proyectada con su luz (no hay dibujo de pantalla en los packs)
a="      decor(ctx, I) {\n        if (!this.on()) return;\n"
assert s.count(a)==1
s=s.replace(a,a+"""        if (I.b.type === 'cine') I.room.it.forEach(it => { if (it[0] !== 'pantalla') return; const [, x, y, w, h] = it, t = Game.tick;
          ctx.fillStyle = '#1c1917'; ctx.fillRect(x - 6, y - 40, w + 12, h + 46);                                        // marco
          const g = ctx.createLinearGradient(x, 0, x + w, 0), k = 0.75 + 0.25 * Math.sin(t * 7) * Math.sin(t * 2.3);
          g.addColorStop(0, `rgba(${170 * k | 0},${190 * k | 0},${220 * k | 0},1)`); g.addColorStop(0.5, `rgba(${235 * k | 0},${225 * k | 0},${200 * k | 0},1)`); g.addColorStop(1, `rgba(${160 * k | 0},${150 * k | 0},${190 * k | 0},1)`);
          ctx.fillStyle = g; ctx.fillRect(x, y - 34, w, h + 34);
          ctx.fillStyle = 'rgba(20,16,14,0.55)'; const sx = (t * 18) % (w + 80) - 40;                                   // siluetas de la película
          ctx.beginPath(); ctx.ellipse(x + sx, y + h - 6, 14, 22, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + w - sx * 0.7, y + h - 10, 18, 26, 0, 0, 7); ctx.fill();
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(200,210,255,0.06)';                 // haz del proyector
          ctx.beginPath(); ctx.moveTo(x + w * 0.4, y + h); ctx.lineTo(x + w * 0.6, y + h); ctx.lineTo(x + w * 0.56, 300); ctx.lineTo(x + w * 0.44, 300); ctx.closePath(); ctx.fill(); ctx.restore(); });
""",1)
open(p,'w',encoding='utf-8').write(s)
# ---- 2) Distribución (11-v7-interiores-mundo.js): muebles que estaban "de canto" (sin dibujo posible) pasan a mirar a cámara
p=os.path.join(R,'js/11-v7-interiores-mundo.js'); s=open(p,encoding='utf-8').read()
def room(t, pairs):
    global s
    i=s.index('          '+t+': { name:'); j=s.index('\n',i); line=s[i:j]
    for a,b in pairs:
        assert line.count(a)==1,(t,a,line.count(a)); line=line.replace(a,b,1)
    s=s[:i]+line+s[j:]
# nave del contrabando: armarios de armas contra la pared del fondo, a los lados del banco de trabajo
room('tienda',[("['estante', 30, 130, 36, 150,","['estante', 30, 40, 100, 36,"),("['estante', 494, 130, 36, 150,","['estante', 430, 40, 100, 36,")])
# farmacia: la estantería lateral pasa a la pared izquierda, de frente
room('pharmacy',[("['estante', 30, 150, 34, 140,","['estante', 30, 210, 110, 30,")])
# cabaret: la barra, de frente y abajo a la izquierda (lejos de la puerta)
room('cabaret',[("['barra', 20, 130, 40, 170,","['barra', 24, 236, 150, 44,")])
open(p,'w',encoding='utf-8').write(s)
print('OK interiores')
