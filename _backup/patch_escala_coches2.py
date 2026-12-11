import sys, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
p = os.path.join(root, 'js/03b-vehiculos-dir.js'); s = open(p, encoding='utf-8').read()
def r(o, n):
    global s; assert s.count(o) == 1, o; s = s.replace(o, n)
r("const P = DIR_VEH_PACKS[k], s = P.scale, tau = Math.PI * 2;",
  "const P = DIR_VEH_PACKS[k], VK = this.vk(P), s = P.scale * VK, tau = Math.PI * 2;")
r("const K = 0.45, footY = (Math.abs(sa) * spec.w / 2 + Math.abs(ca) * spec.h / 2) * K;",
  "const K = 0.45, footY = (Math.abs(sa) * spec.w / 2 + Math.abs(ca) * spec.h / 2) * K * VK;")
r("const sw = spec.w * 1.02, sh = spec.h * 1.05, r = Math.min(7, sh / 2.5);",
  "const sw = spec.w * 1.02 * VK, sh = spec.h * 1.05 * VK, r = Math.min(8, sh / 2.5);")
r("const c = ca, sn = sa, L = spec.w * 0.42, W = spec.h * 0.32;",
  "const c = ca, sn = sa, L = spec.w * 0.42 * VK, W = spec.h * 0.32 * VK;")
r("      // Devuelve true si ha dibujado el coche; false para que el motor use el render cenital de siempre.\n      draw(",
  "      // Escala de dibujo frente a los personajes: los coches medían poco más que una persona de alto.\n"
  "      // Solo el dibujo y la sombra; la colisión (spec.w/h) no cambia para no atascarse en carriles y aceras.\n"
  "      VK_CAR: 1.32, VK_BIG: 1.15, VK_MOTO: 1.12,\n"
  "      vk(P) { return P.moto ? this.VK_MOTO : (P.fw || 160) >= 224 ? this.VK_BIG : this.VK_CAR; },\n"
  "      // Devuelve true si ha dibujado el coche; false para que el motor use el render cenital de siempre.\n      draw(")
open(p, 'w', encoding='utf-8').write(s); print('ok')
