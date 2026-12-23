# Dificultad adaptativa de la policía (v85)
Módulo `js/31-dificultad.js` (`Dif`). El progreso `Dif.e` (0..1) mezcla paso de campaña (35 %), nivel (30 %), estrellas de fama (25 %) y acto de la saga (10 %); llega a la dificultad original en 0,9.

| | Inicio (e=0) | Completa (e=1) |
|---|---|---|
| Calentón por infracción | x0,5 | x1 |
| Tope de estrellas | 2 (3 con sucesos de guion) | 5 |
| Velocidad de patrullas | x0,72 | x1 |
| Distancia "te tienen cerca" | 360 | 520 |
| Bajada del calentón | x2,4 | x1 |
| Distancia / tiempo para perderte | 520 / 3 s | 800 / 8 s |
| Daño de la policía | x0,45 | x1 |

Tope: <0,30 → 2 · <0,55 → 3 · <0,80 → 4 · resto 5 (el helicóptero solo sale con 4 estrellas).
Los sucesos de guion (traición de Vargas, banco, furgón) pueden pasar el tope en 1 estrella.
Avisos: "Te han perdido de vista" y "Has despistado a la policía". El panel 🎯 muestra la mano dura (TRANQUILA…IMPLACABLE).
`Dif.on = false` devuelve el comportamiento original.
Parches en `js/05-game.js`: radio de cercanía, bajada del calentón, rastro perdido, velocidad y daño de patrullas/agentes.
Pruebas: bot de huida en línea recta (muy torpe): original 0/3 escapes; inicio 2-3/3; final se parece al original.
Backup: _backup/pre-dificultad/
