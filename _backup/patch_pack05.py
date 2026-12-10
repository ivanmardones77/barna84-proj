import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(f,tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
patch('js/05-game.js',[
 ("        const head = (x, y, st) => {\n",
  "        const head = (x, y, st) => {\n          if (City25.drawSemaforo(ctx, x, y, st)) return;\n",'semaforo'),
 ("mk({ id: 'subestacio', type: 'decor', name: 'SUBESTACIÓ', tag: 'FECSA', x: 1740, y: 26, w: 280, h: 140, wall: '#3f3f46', roof: '#52525b', neonColor: '#fde047' })",
  """mk({ id: 'subestacio', type: 'decor', name: 'SUBESTACIÓ', tag: 'FECSA', x: 1740, y: 26, w: 280, h: 140, wall: '#3f3f46', roof: '#52525b', neonColor: '#fde047' }),
          // pack 05: iglesia (franja norte), escuela (descampado del Paralelo) y fábrica textil (junto al puerto)
          mk({ id: 'esglesia', type: 'decor', name: 'PARRÒQUIA', tag: 'SANT ROC', x: 2232, y: 22, w: 330, h: 150, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'escola', type: 'decor', name: 'ESCOLA PÚBLICA', tag: 'EGB', x: 300, y: 1162, w: 360, h: 110, wall: '#4a3f33', roof: '#6b5a48', neonColor: '#fde68a' }),
          mk({ id: 'fabrica_textil', type: 'decor', name: 'FÀBRICA TÈXTIL', tag: 'TANCADA', x: 8, y: 3170, w: 176, h: 150, wall: '#4a2f24', roof: '#6b4334', neonColor: '#fdba74' })""",'edificios05')])
patch('js/09-v5-luz-golpe-cine.js',[
 ("          if (V5I.ok('metro')) ctx.drawImage(V5I.metro,",
  "          if (City25.drawMetro(ctx, s)) {} else if (V5I.ok('metro')) ctx.drawImage(V5I.metro,",'metro')])
print('OK pack05')
