import sys, re, os
root = sys.argv[1] if len(sys.argv) > 1 else '.'
def sub1(path, old, new):
    p = os.path.join(root, path); s = open(p, encoding='utf-8').read()
    n = s.count(old); assert n == 1, (path, old, n)
    open(p, 'w', encoding='utf-8').write(s.replace(old, new))
D = 'js/03b-vehiculos-dir.js'; C = 'js/03-config.js'
# escala de dibujo (pack) — factor en comentario
for k, a, b in [('seat600', "scale: 0.36 }", "scale: 0.385 }"), ('seat127', "scale: 0.37 }", "scale: 0.385 }"),
                ('r5copa', "scale: 0.3582 }", "scale: 0.3806 }"), ('lechera', "scale: 0.4357 }", "scale: 0.4714 }"),
                ('blindado', "scale: 0.4236 }", "scale: 0.4583 }"), ('familiar', "scale: 0.3357 }", "scale: 0.4143 }"),
                ('panda', "scale: 0.3433 }", "scale: 0.3732 }")]:
    sub1(D, f"{k}" + re.search(r"^\s*"+k+r"(:\s*\{ src: '[^']+', )", open(os.path.join(root,D),encoding='utf-8').read(), re.M).group(1) + a,
            f"{k}" + re.search(r"^\s*"+k+r"(:\s*\{ src: '[^']+', )", open(os.path.join(root,D),encoding='utf-8').read(), re.M).group(1) + b)
sub1(D, "ambul:    { src: 'assets/vehicles/ambulance_cruz_roja_8dir.webp', scale: 0.4143,", "ambul:    { src: 'assets/vehicles/ambulance_cruz_roja_8dir.webp', scale: 0.4500,")
# tamaño físico (colisión, sombra, aparcar) en la misma proporción
sub1(D, "dirPack: 'seat600', w: 44, h: 24,", "dirPack: 'seat600', w: 47, h: 26,")
sub1(D, "dirPack: 'seat127', w: 48, h: 25,", "dirPack: 'seat127', w: 50, h: 26,")
sub1(C, "name: 'Renault 5 Copa', sprite: 'r5copa',\n        w: 48, h: 27,", "name: 'Renault 5 Copa', sprite: 'r5copa',\n        w: 51, h: 29,")
sub1(C, "name: 'SEAT Panda Urbana', sprite: 'panda_urbana',\n        w: 46, h: 25,", "name: 'SEAT Panda Urbana', sprite: 'panda_urbana',\n        w: 50, h: 27,")
sub1(C, "sprite: 'familiar', w: 47, h: 24,", "sprite: 'familiar', w: 58, h: 30,")
sub1(C, "sprite: 'lechera', w: 61, h: 30,", "sprite: 'lechera', w: 66, h: 32,")
sub1(C, "sprite: 'ambulancia', w: 58, h: 27,", "sprite: 'ambulancia', w: 63, h: 29,")
sub1(C, "sprite: 'blindado', w: 61, h: 30,", "sprite: 'blindado', w: 66, h: 32,")
print('ok')
