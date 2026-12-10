import sys,os
R=sys.argv[1]
def patch(f, pairs):
    p=os.path.join(R,f); s=open(p,encoding='utf-8').read()
    for a,b,tag in pairs:
        assert s.count(a)==1,(f,tag,s.count(a)); s=s.replace(a,b,1)
    open(p,'w',encoding='utf-8').write(s)
# 1) imágenes bajo demanda
patch('js/07-assets.js',[
 ("Object.keys(SPR_SRC).forEach(k => { const im = new Image(); im.src = SPR_SRC[k]; SPR[k] = im; });","lazyImages(SPR, SPR_SRC);",'spr'),
 ("Object.keys(ENV_SRC).forEach(k => { const im = new Image(); im.src = ENV_SRC[k]; ENV[k] = im; });","lazyImages(ENV, ENV_SRC);",'env'),
 ("for (const k in MGI_SRC) { const i = new Image(); i.src = MGI_SRC[k]; MGI[k] = i; }","lazyImages(MGI, MGI_SRC);",'mgi')])
patch('js/09-v5-luz-golpe-cine.js',[("Object.keys(V5I_SRC).forEach(k => { const i = new Image(); i.src = V5I_SRC[k]; V5I[k] = i; });","lazyImages(V5I, V5I_SRC);",'v5')])
patch('js/10-v6-banda-fama-saga.js',[("Object.keys(V6I_SRC).forEach(k => { const i = new Image(); i.src = V6I_SRC[k]; V6I[k] = i; });","lazyImages(V6I, V6I_SRC);",'v6')])
patch('js/11-v7-interiores-mundo.js',[
 ("if (typeof V7I_SRC !== 'undefined') Object.keys(V7I_SRC).forEach(k => { const i = new Image(); i.src = V7I_SRC[k]; V7I[k] = i; });","if (typeof V7I_SRC !== 'undefined') lazyImages(V7I, V7I_SRC);",'v7'),
 ("        Load.done();\n","        Load.done(); Precarga.start();\n",'precarga')])
# 2) suelo: límite de bloques horneados en memoria (los menos usados recientemente se liberan)
patch('js/05-game.js',[
 ("if (!this._gcS || sigT.some((x, i) => x !== this._gcS[i])) { this._gc = {}; this._gcS = sigT; }","if (!this._gcS || sigT.some((x, i) => x !== this._gcS[i])) { this._gc = {}; this._gcU = {}; this._gcS = sigT; }",'reset'),
 ("        const CH = 6, CS = CH * TILE_SIZE;\n","        const CH = 6, CS = CH * TILE_SIZE; this._gcF = (this._gcF || 0) + 1; this._gcU = this._gcU || {};\n",'frame'),
 ("const key = cr * 100 + cc; let cv = this._gc[key];","const key = cr * 100 + cc; let cv = this._gc[key]; this._gcU[key] = this._gcF;",'use'),
 ("""            ctx.drawImage(cv, cc * CS, cr * CS, CS + 1, CS + 1);
          }
        }
      },""","""            ctx.drawImage(cv, cc * CS, cr * CS, CS + 1, CS + 1);
          }
        }
        // máximo 14 bloques (~18 MB): se liberan los que llevan más tiempo sin verse
        const keys = Object.keys(this._gc);
        if (keys.length > 14) { keys.sort((a, b) => (this._gcU[a] || 0) - (this._gcU[b] || 0)); for (let i = 0; i < keys.length - 14; i++) { if (this._gcU[keys[i]] === this._gcF) break; const cv = this._gc[keys[i]]; cv.width = cv.height = 0; delete this._gc[keys[i]]; delete this._gcU[keys[i]]; } }
      },""",'evict')])
p=os.path.join(R,'index.html'); t=open(p,encoding='utf-8').read()
a='  <script src="js/01-sprites.js"></script>\n'; assert t.count(a)==1
t=t.replace(a,'  <script src="js/00-carga.js"></script>\n'+a,1); open(p,'w',encoding='utf-8').write(t)
print('OK rendimiento')
