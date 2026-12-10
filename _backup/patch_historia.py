import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(f,tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
# cuerpos de historia quietos (El Rubio, La Toñi, El Mudo, El Soplón)
patch('js/10-v6-banda-fama-saga.js',[
 ("    const v6bill = (ctx, key, x, y, flip, bob, hh = 38) => {\n",
  "    const v6bill = (ctx, key, x, y, flip, bob, hh = 38) => {\n      if (!bob && (key === 'rubio' || key === 'toni' || key === 'mudo' || key === 'soplon') && CharArt.drawStory(ctx, key, x, y)) return;\n",'bill')])
patch('js/11-v7-interiores-mundo.js',[
 # el mancebo, detrás del mostrador (se dibuja antes que los muebles)
 ("        const hot = this.hot();\n        d.it.forEach(it => {",
  "        const hot = this.hot();\n        d.it.forEach(it => {",'mancebo'),
 # Vargas, de pie junto a su mesa del Bar El Chato
 ("        if (this.b.type === 'cabaret') { const bx",
  "        if (this.b.type === 'corrupt_bar') CharArt.drawStory(ctx, 'vargas', 512, 104);\n        if (this.b.type === 'pharmacy') CharArt.drawStory(ctx, 'mancebo', 432, 128);\n        if (this.b.type === 'cabaret') { const bx",'vargas'),
 # retrato del mancebo en el mostrador
 ("<p style=\"margin:0\">El mancebo te mira por encima de las gafas.",
  "<div style=\"display:flex;gap:10px;align-items:center\"><img src=\"assets/story25d/r_mancebo.webp\" style=\"width:84px;height:84px;border-radius:8px;border:2px solid #10b981;object-fit:cover\"><p style=\"margin:0\">El mancebo te mira por encima de las gafas.",'retrato'),
 ("Puedes comprar como un vecino más… o no.</p>`", "Puedes comprar como un vecino más… o no.</p></div>`",'retrato2')])
print('OK historia')
