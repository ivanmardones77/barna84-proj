# Modo historia v82: más cine, ritmo y guía

## Escenas (js/17-historia.js)
- Voz propia por personaje al escribir el texto (RADIO/TELE con ruido).
- Retratos junto al nombre (Merche, Ángel, Toni, Paco, Vargas recortado de su sprite; 📻/📺 para radio/tele).
- Luz de sirena en escenas con ambiente "sirena", flash en disparos y sacudida en frenazos/puertas/bajos (o `fx` por línea).
- 5 escenas nuevas de misiones especiales: zetas_in, zetas_fin (con decisión: quemar el sobre +3 fama / guardarlo +300 PTA), golpe_in, golpe_fin, chato_in. Reutilizan ilustraciones existentes (ALIAS).

## Guía y ritmo (js/30-ui-lectura.js)
- 🎯 HISTORIA Y MISIONES: diario con la misión actual, decisiones tomadas y botones "Rever escenas".
- Las misiones especiales reproducen su escena de entrada la primera vez y la de salida tras la primera victoria.
- Al cargar partida, aviso "DONDE LO DEJASTE: …".

## Pruebas
Headless (Playwright): t80, sw3, t31, t25, t50, t60, fz seeds, ui.py a 3 viewports: sin errores. Sin probar en móvil real.
Backup: _backup/pre-historia/
