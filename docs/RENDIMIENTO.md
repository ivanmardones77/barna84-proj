# Rendimiento y tirones (23 dic 2026)
Backup: `_backup/pre-fluidez/`

- **Pantalla de carga (ordenador, 10 s; js/35-carga-total.js):** carga y decodifica las imágenes de `js/34-manifiesto.js`, hornea las 35 piezas de calle y las 8 de mar, y ensaya oculto todo el mapa de día y de noche con sirena, humo y explosión, y cada local por dentro. Si acaba antes, se entra con un toque. En táctil sigue la carga corta.
- **Al añadir arte:** `python3 tools/make_manifest.py`.
- **Minijuegos:** cargan lo suyo al entrar, con fundido (`Entrada`); no empiezan a contar hasta tenerlo y lo sueltan al salir.
- **Por qué pesan:** 41 MB en disco son 673 MB en memoria, porque el navegador descomprime (ancho × alto × 4 bytes). Cada hoja de luchador, 1280×2000 = 10 MB; hay 14. En una pelea solo se usan 2.
- **Lluvia:** quitada entera (dibujo, charcos, reflejos, sonido, agarre, botón y relámpagos).
- **Regla:** no crear `new Image()` ni `CharArt.load()` dentro de un dibujo sin guardarlo en caché (`Bar.arma` lo hacía en cada fotograma).
