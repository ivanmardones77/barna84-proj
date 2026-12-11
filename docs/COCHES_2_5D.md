# Coches 2.5D (vista nueva)

Los coches pasan de sprite cenital rotado a un atlas de 8 vistas (E, SE, S, SW, W, NW, N, NE) con cámara elevada fija.
Cada coche cambia cuando tiene su pack; mientras tanto se sigue viendo con su sprite cenital.

## Hecho
- Pack 01: SEAT 600 crema.
- Pack 02: SEAT 127, Renault 4L, Citroën 2CV, Talbot Solara (civiles, aparcados y en tráfico), SEAT 131 patrulla
  (policía desde nivel 2, mezclado con el Zeta), Vespa y Mobylette (motos aparcadas; sin conductor dibujado).
- Pack 03: taxi, furgoneta Ebro (`avia`), autobús Pegaso (`bus`), ambulancia y Santana con arte nuevo (enlazados en
  `DIR_VEH_BY_KEY`); camión de la basura nuevo (`basura`, aparcado). Autobús y camión usan celdas 256x192, pivote (128,116).
- Pack 04: R5 Copa, SEAT 1430 rojo, Lechera, blindado, Bultaco y Montesa con arte nuevo; limusina nueva (`limusina`, aparcada).
- Pack 06: Dyane 6, Familiar, Panda Guardia Urbana y Zeta con arte nuevo; SEAT 1430 azul y amarillo (por sprite,
  `DIR_VEH_BY_SPRITE`); motos con piloto (`DIR_VEH_RIDDEN`) solo cuando alguien la conduce (jugador, policía, tráfico).
  Aparcadas: arte vacío; Vespino y Derbi siguen con el sprite antiguo hasta tener versión vacía.
- Asentado: el dibujo se centra en la huella física proyectada (factor de perspectiva K = 0,45) y la sombra es esa huella;
  las cajas visibles de cada vista se miden del atlas al cargarlo. Margen de 6º al cambiar de vista para que no parpadee.
- `#legacycars` en la dirección vuelve a los sprites cenitales para comparar.
- Motor: `js/03b-vehiculos-dir.js` (registro `DIR_VEH_PACKS` + `DirVeh.draw`). En `js/05-game.js` el bloque
  "Vehicles + Radio Cassette" llama a `DirVeh.draw()` y, si no hay pack o no ha cargado, usa el render antiguo.
- El SEAT 600 es un coche nuevo (`VEHICLES.seat600`): uno aparcado junto al piso franco y entra en el tráfico civil.
- Colisiones, físicas, guardado y resto de assets: sin cambios.

## Añadir un coche nuevo desde un pack
1. Copiar el atlas a `assets/vehicles/<id>_8dir.webp` y su manifest a `assets/vehicles/<id>_8dir.json`.
2. Añadir una entrada en `DIR_VEH_PACKS` con frameWidth, frameHeight, columns, count, pivotPx y la escala.
3. Poner `dirPack: '<id>'` en el vehículo de `VEHICLES` (uno existente, p. ej. `taxi`, o uno nuevo).
4. Probar en local: girar 360°, aparcado, conduciendo y bajo un edificio.

## Qué pedir a GPT en cada pack (para que encaje igual que el 600)
- Misma cámara y misma inclinación que el SEAT 600 aprobado; mismo estilo pixel art sucio y oxidado.
- 8 vistas cada 45°, orden E, SE, S, SW, W, NW, N, NE; atlas 4x2 de 160x144 px, fondo transparente.
- Coche centrado con el punto de contacto con el suelo en (80, 88) de cada celda.
- Escala relativa real (un SEAT 131 más largo que el 600, una furgoneta más alta).
- Policía: luces del techo en una capa aparte o en un atlas extra "encendidas".

## Personajes (arte GPT v8.4, integrado en el motor propio)
- `js/03c-personajes.js`: protagonistas (retrato, quieto, marcha de 8 fases por distancia) y peatones (atlas de 17 identidades).
- No se usa el código de GPT v8.4: el motor sigue siendo el propio. `#legacyart` vuelve a los personajes anteriores.
- Los retratos NB3 y las importaciones de arte del jugador siguen teniendo prioridad.

## Ciudad 2.5D (pack 05) - prueba en una calle
- Activar con `#ciudad25d` (p. ej. http://localhost:8080/#ciudad25d). Sin él, el mapa no cambia.
- Calle de prueba: fila central (Farmacia de Guardia, Caja de Ahorros, Bar El Chato, Farmacia Paralelo) y su acera sur.
- `js/03d-ciudad25d.js`: cada manzana = dos fincas al fondo + fachada de su tipo en la puerta (farmacia, CAIXA, BAR...).
  Lo que cae dentro de la manzana se pinta antes que coches y peatones; lo que asoma por arriba, después (tapa lo de detrás).
- Colisiones, puertas, etiquetas y misiones sin cambios. Arte en `assets/city2p5d/` con sus manifests.
- Pendiente antes de extenderlo: probar en móvil (FPS), decidir fachadas para billares, mercado, piso franco y decorados.
- Pack 07 (también con `#ciudad25d`): edificios completos en manzanas concretas, escalados al ancho de la manzana:
  Estación de Francia, Bloques La Mina, Local Los Chungos (Bellvitge), Nave del Contrabando (Poblenou) y Aduana del Port.
  Edificios nuevos (columna este, x 2240, decorado sin interior), siempre en 2.5D aunque no esté activado el modo:
  Casa de la Cúpula (fila Besòs), Teatre Apolo (Paral·lel), Finca del Eixample, Mercat de la Boqueria (Raval) y Carrer del Call.

## Pack 08 (con #ciudad25d)
- Suelos por barrio, horneados en los bloques de suelo del motor (sin coste por fotograma): Besòs panot de flor, Centro
  baldosa hexagonal, Bellvitge panot + asfalto gastado, Raval losa de piedra + calzada de adoquín, Port hormigón.
  Descampados en tierra; los dos con gasolinera pasan a asfalto con plazas de párking.
- Bordillos del pack en toda la ciudad + cara vertical del bordillo hacia la cámara.
- Marcas del pack (paso de cebra, stop, línea discontinua, flechas de sentido único y de giro, cuadrícula amarilla en C/ Aragó)
  en lugar de las dibujadas por código.
- Comercios: Billares, Recreativos y Comisaría en sus edificios; gasolinera sobre las dos estaciones; Discoteca y Bar del Port
  como edificios nuevos en la columna este (siempre 2.5D).
- Mobiliario 2.5D en todo el mapa con el modo: farolas, cabinas de encargo, contenedores, bancos y quioscos.
- Corrección general: las calles 26, 31 y 36 no tenían nombre (el HUD mostraba "undefined").

## Interiores (pack 09, con #ciudad25d)
- `js/03e-interiores.js`: suelos (6), pared del fondo por tipo de local (4) y muebles vistos de frente (16).
- El mueble se apoya en el frente de su huella y crece hacia arriba; la huella sigue siendo colisión y zona de acción.
  Si alguien pasa por detrás de un mueble, el mueble se vuelve a pintar delante.
- Gramola = radio solo en el Bar El Chato; mueble arcade solo en las máquinas de marcianos.
- Siguen con su dibujo de siempre (el pack no trae esas vistas): muebles verticales en planta, tragaperras, dianas,
  pantalla de cine, plantas y radio fuera del bar.
- Pack 10 (detalles): tragaperras y diana sustituyen a sus máquinas; radiocasete (Piso Franco, pensión); planta (banco,
  pensión); escritorio (mesa sin acción de la comisaría). Nuevos sin acción y con colisión: pinball y futbolín
  (recreativos), futbolín (bar), banco y carro de herramientas, gato y neumáticos (Piso Franco · garaje).
  Encima de muebles: televisor (barra del bar, mesa del piso franco), teléfono (mostrador de pensión y comisaría).
  Pared/techo: relojes, fluorescentes y lámparas sobre las mesas de billar.
- Pack 11 (cultura 1984), en `assets/culture11/`: expositores, estantería de VHS, perchero, mesa de libros, máquina de
  tabaco y proyector como muebles sin acción (Trastienda, Compra y Venta, Mercat, Pensión, Bar, Cine); carteles y chapas
  en la pared del fondo (Cine, Bar, Cabaret, Piso Franco, Mercat, Recreativos); VHS, vinilo y casete sobre muebles.
  Comprobado: todas las acciones de todas las salas siguen alcanzables y la salida libre.

## Montaña de Collserola (pack 12)
- `assets/env/tile_pinos.webp` y `assets/env/env_pino.webp` sustituidos (siempre). Originales en `_backup/pre-montana/`.
- Con `#ciudad25d`: mapa ya mezclado `assets/env/montana_collserola_baked.webp` (768x1920 para x -1536..0) en vez de
  la textura repetida; curvas de nivel y carreteras se dibujan igual encima. Las tres variantes (claro, matorral, ladera)
  son los materiales de ese mapa y quedan en `assets/env/`.

## Rendimiento (carga y memoria)
- `js/00-carga.js`: las imágenes de SPR, ENV, MGI, V5I, V6I y V7I se descargan la primera vez que se piden; la pantalla
  de carga solo espera a las ya pedidas y el resto se baja en segundo plano (3 cada 250 ms, desde 4 s después de empezar).
- Suelo: máximo 14 bloques horneados en memoria (~18 MB); se liberan los que llevan más tiempo sin verse.
- Arte de los packs de GPT recomprimido a WebP con pérdida (calidad 94, transparencia sin pérdida): 12,1 MB -> 5,0 MB.
  Originales sin comprimir en `_backup/arte_original/`.
- Mapa de Collserola: solo se descarga cuando hay un trozo grande de montaña en pantalla (no durante la carga).
- Medido: menú 2,7 MB -> 0,44 MB; hasta jugar 5,5 MB -> 2,6 MB (normal) y 7,7 MB -> 3,1 MB (#ciudad25d).
- Bosque (con #ciudad25d): pinos -> árboles 2.5D del pack 05 (copa ancha, frondoso, ciprés) ordenados por profundidad; rocas -> peñascos dibujados con volumen; palmeras -> palmera 2.5D. Colisiones sin cambios.
- Playa (con #ciudad25d): chiringuitos = bar con terraza 2.5D del pack 08 (nombre, puerta y acción igual); paseo marítimo con losa de piedra; sombrillas 2.5D dibujadas por código con el color de cada una, toalla y sombra; barca de pesca con volumen.
- Tranvía del paseo (con #ciudad25d): 2.5D dibujado por código, techo con pantógrafo y cara frontal (BARCELONETA) o trasera (TMB) según el sentido; paradas con poste y placa en pie.
- Pack 13C (con #ciudad25d): Ángel, Merche, Toni y Paco en 2.5D, 8 direcciones sin rotar el cuerpo; reposo, andar, correr (por encima de 100 px/s) y golpe (sigue al enfriamiento del ataque). Celda 96x128 dibujada a 0,5. Se carga solo el personaje en uso. assets/characters25. El arma va en la mano, detrás del cuerpo mirando al norte. Los peatones siguen con el arte anterior (el pack no trae NPC).

## Packs 14–20 (con #ciudad25d salvo donde se dice)
- Pack 14: peatones 2.5D en 8 direcciones (misma fila que el atlas antiguo; la abuela sin bolso sigue con el dibujo anterior). assets/npc25d. Cada atlas se carga al ver a ese peatón.
- Pack 15A: retratos nuevos de El Rubio, La Toñi, El Mudo, El Soplón y Vargas (siempre); retrato del mancebo en el mostrador de la farmacia. Los antiguos en _backup/pre-packs14-20/assets.
- Pack 15B: cuerpos de historia mirando al SE para El Rubio, La Toñi, El Mudo y El Soplón cuando están quietos; Vargas de pie junto a su mesa del Bar El Chato; el mancebo junto al mostrador. assets/story25d.
- Pack 16: pensión, empeños, desguace, lonja, nave del contrabando y aduana con su edificio.
- Pack 17: Los Chungos, Cine Avenida, Sagrat Cor, parque de atracciones, mirador y los tres chiringuitos. Edificios nuevos (siempre en 2.5D): Sagrada Família en obras (franja norte, 1260,22) y Monument a Colom (puerto, 2305,3590).
- Pack 07 reubicado: Bellvitge en la Farmacia Bellvitge, Poblenou en El Trastero, equipamiento histórico en el Banco Industrial. Pack 05: mercat en el Mercat del Sud. Farmacia del Raval, Piso Franco y Els Encants (videoclub) compuestos con fincas.
- Pack 18: arena seca y húmeda, agua somera/profunda y espuma de 4 fases (sin gradientes ni trazos por fotograma), pesquero, grúas, contenedores de 6 colores, sombrillas con tumbona (rojas, amarillas y azules sin toalla), casetas, lanchas, redes y espigones.
- Pack 19: pino piñonero, pino carrasco y encina en el monte (mismo sitio y colisión), rocas, romero, torres eléctricas, guardarraíles y muros de piedra; arcén de grava y dos caminos de tierra decorativos (al mirador y a una torre).
- Pack 20: solar en los descampados, hormigón en el puerto, vía de las grúas con balasto (y=3790) y apartadero junto a Colón, dos vagones, chatarra junto al desguace, vallas de obra en la Sagrada Família. Franja industrial del norte (siempre en 2.5D): Fàbrica del Besòs con chimenea, Magatzem y Subestació con depósito.
- Todo el arte nuevo se recomprimió (10,9 MB → 5,4 MB). Originales en _backup/arte_original/packs14-20. Código anterior en _backup/pre-packs14-20.
- Pack 05 completo (con #ciudad25d): iglesia (Parròquia, franja norte), Escola Pública (descampado del Paralelo, el quiosco sigue libre) y Fàbrica Tèxtil (franja oeste junto al puerto) siempre en 2.5D; segundo comercio en cada manzana compuesta (carnicería, panadería, estanco, colmado, recambios); farolas clásica/curva/triple; semáforos 2.5D con la luz del motor; boca de metro; árbol florido, jardinera y banco de piedra en las aceras; señales de párking en las gasolineras y de prohibido en las entradas a contramano; vallas en el descampado.
- Armas en 2.5D: en la mano derecha según la dirección (detrás del cuerpo de espaldas o mirando al oeste), sin girar con el mundo; cadena dibujada eslabón a eslabón que cuelga y da el latigazo al golpear; con puños no se dibuja nada (antes salía la cadena también sin tenerla).
- Pack 22 (transporte): tranvía azul dibujado (con #ciudad25d), Santana de Vargas y patrulla de control con puertas abiertas (parada) en 8 vistas, helicóptero en 8 vistas con rotor de 8 fases, Vespino y Derbi aparcadas, Mobylette con piloto en granate, y el protagonista que conduces sobre cada moto con su ropa (4 x 7 atlas, se carga solo el que usas).
- Pack 21 (residencial, con #ciudad25d): dos fincas nuevas en las manzanas compuestas; Casa del Pati, Garatges (con azotea encima), Casa abandonada y Bloc de pisos en la franja oeste (siempre en 2.5D); patio de baldosa en la escuela y descampado nuevo en el Paralelo; filas de aparcamiento en las gasolineras; dos muros con grafiti en los descampados.
- La ciudad 2.5D está siempre activa (ya no hace falta #ciudad25d). Quedan como ayuda para comparar #legacycars y #legacyart.
- Banda y escolta: solo disparan a quien va a por el protagonista (Banda.threat): policía con calentón a menos de 380, rivales provocados / en guerra / cazadores a menos de 320; nunca a controles ni a esquinas conquistadas. Lo mismo desde el coche y para el daño que reciben.
- Pack 23A: Toni y Paco con dibujo nuevo en reposo (8 vistas). Andar, correr y golpe generados aquí a partir de esos dibujos con el mismo método del pack 13C, para que casen. Los 13C anteriores en _backup/pre-23A.
- Pack 23B: El Rubio, La Toñi, El Mudo, El Soplón, Vargas y el mancebo en 8 direcciones; andar generado a partir de esos dibujos (mismo método que el 13C). Miran hacia ti cuando están quietos; la banda te sigue andando; la bailarina del cabaret ahora baila encima del escenario (antes quedaba tapada).
- Pack 23C: Cazador, Vigilante y el rival con pose nueva (quietos, mirando al sureste); abuela sin bolso, quieta.
- Revisión: el tráfico civil ya no sube a la acera (busca otra calle posible, respeta sentidos únicos y vuelve a la calzada si se había salido). Minijuegos: no se estiran en el móvil y en vertical se giran para usar el lado largo; se reajustan al girar. Peatones: ya no dan media vuelta sin parar delante de un obstáculo (cambian de acera) y los edificios nuevos se apartaron de sus líneas de paseo. Interiores: mesas de despacho en banco, comisaría y pensión; banco de herramientas y armarios en la nave del contrabando; vitrinas en la lonja; barra y estanterías de frente; pantalla de cine con imagen.
- Pack 23D: Cazador, Vigilante, lugarteniente rival y abuela sin bolso en 8 direcciones, con andar generado a partir de esos dibujos (mismo método que el 13C).

## Pack 23E — estudios de movimiento (archivado, NO integrado)
- Rival SE (8 dibujos, carrera), Cazador SE y E (6 dibujos, marcha) y un contacto de Toni E. Solo una dirección cada uno.
- El propio pack los marca como provisionales: apoyos casi iguales, cierre del bucle con saltos y alternancia de piernas sin confirmar.
- Mezclarlos con el andar generado en 8 direcciones haría que el personaje "cambiara de estilo" al girar, así que se dejan en `_backup/arte_original/pack23E`.
- Se integrarán cuando lleguen ciclos completos de 8 direcciones (ver encargo pack 24, punto 3).

## Revisión: UI responsive, rendimiento y gameplay nuevo
- Quitadas las opciones de subir hojas de sprites / retrato / pack .JSON y de cambiar gráficos (botones NB3 del menú y de la HUD, botón "📷 Retrato"). Al arrancar se borran las importaciones antiguas guardadas (`nb3_*` en localStorage). Backup: `_backup/pre-ui-calle`.
- UI responsive (`css/style.css` al final + `js/14-ui-responsive.js`): en vertical la HUD se reparte en dos filas junto al radar y el panel de misión ya no queda en una columna estrecha; en horizontal bajo 480 px de alto la HUD es más compacta; el menú pasa a 2 (vertical) o 4 (horizontal) tarjetas por fila; los avisos (ticker, toast, inventario, ESTILO/FAMA) se colocan bajo la HUD midiendo su altura real (`--hudB`, `--radB`). ESTILO/FAMA ya no se ve en el menú.
- Rendimiento (`js/15-precarga.js`): precarga por cercanía de las piezas de los edificios (evita el "pop-in") y regulador de calidad solo en táctil: si durante 8 s seguidos no llega a ~35 fps baja la iluminación y quita la lluvia (una vez, nunca sube solo).
- Gameplay nuevo (`js/16-calle.js`): carreras ilegales en 3 circuitos (100 PTA de inscripción, oro/plata/bronce por tiempo, récords guardados), repartos en moto (recoger y entregar con límite de tiempo y rachas) y 12 retos del barrio con premio, visibles en el Álbum. Botón único en pantalla o tecla G. Se guarda con la partida.

## Rendimiento: playa y acercamiento (dic 2026)
- La playa pintaba cada frame 6 rellenos de patrón a pantalla completa (arena, orilla húmeda, agua somera, 4 capas de agua profunda) + paseo + ~20 trozos de espuma (casi todos fuera de pantalla). Los edificios de la zona (3 chiringuitos) no eran el problema.
- Ahora `City25.drawShore` hornea paseo + arena + agua en franjas de 512 px (máx. 4 en memoria) y las dibuja con un drawImage; solo anima dos tiras finas de orilla y la espuma (con culling). Si algo no está cargado, se usa la vía antigua.
- `15-precarga.js`: al pasar de x>1900 pide materiales/props de la costa y el tranvía, crea los sprites y hornea las franjas cercanas de una en una, para que no haya tirón al asomar el mar.
- Backup: `_backup/pre-playa/js`.
- Precarga en segundo plano (`00-carga.js`): en táctil ya no se precargan los fondos de minijuegos (MGI, ~25 MB decodificados) y el resto baja a 1 imagen cada 400 ms (antes 3 cada 250 ms en todo). Menos decodificación y memoria mientras se juega. Backup: `_backup/pre-playa/js/00-carga.js`.
- Diagnóstico de rendimiento: pulsa F3 (o abre el juego con `?perf` en la URL) para ver fps, peor frame, ms de lógica/dibujo/luz, posición, hora, lluvia y calidad de luz. Medido en escritorio: de noche y con lluvia el dibujo cuesta ~2x (de ~17 a ~30-40 ms por la iluminación), en todo el mapa por igual. El regulador de calidad (bajar luz y quitar lluvia tras 8 s a <35 fps) ahora actúa también en PC.
- Selección de personaje rediseñada: caras cuadradas y grandes (sin texto encima) con el nombre debajo, y una ficha aparte con vida, atributos y habilidad del elegido. PC: 4 caras en fila (~190 px); móvil vertical: 2x2 (~145 px); móvil horizontal: 2x2 a la izquierda y ficha a la derecha. Backup: `_backup/pre-seleccion`.

## Modo historia (js/17-historia.js)
- `Escena.play(id)`: reproductor de escenas de texto + sonido (bandas negras, fecha tipo telediario, texto que se escribe con pitidos, ruidos sintetizados: radio, sirena, motor, frenazo, cinta...). Toque/Espacio/Enter = avanzar, SALTAR = terminar. La lógica del juego se pausa mientras suena.
- `Historia` engancha 5 capítulos a la campaña existente: prólogo al empezar (cap. 1), `s1..s4` al subir `Game.campaignStep` (caps. 2-5) y epílogos `fin_rey` / `fin_costa` según `Saga.ending`. Guarda escenas vistas y decisiones en `saveExtra` (`historia`). En partidas guardadas antiguas no repite lo ya jugado.
- Decisión del cap. 4 (alijo de la farmacia): pagar un plazo de la pensión (−300 PTA, +2 fama) o repartir con la banda (+150 PTA, +3 fama); cambia una línea de los epílogos.
- Guion = objeto `ESCENAS` al principio del archivo (líneas `{w, t, s}`); añadir escenas es solo escribir texto. Los tests automáticos deben llamar `Escena.end()` tras `launchGame`.

## Radio con locutor (js/18-radio-locutor.js)
- Con la radio puesta (rumba, synth o makina; no la policial) y conduciendo, cada ~40-70 s sale un corte de la emisora: noticias que reaccionan a lo hecho desde el último corte (`Game.stats`: puentes, atropellos, tirones, carreras, repartos, bajas, derrapes), noticias del mundo (lluvia, noche, calentón alto, fama alta, decisión de la pensión), anuncios inventados de los 80, "ahora suena" con grupos inventados y frases del locutor. Pitidito de sintonía con `AudioEngine.playOneShot`. Al cambiar de emisora anuncia lo que suena.
- Para añadir contenido: arrays `ANUNCIOS`, `CANCIONES`, `LOCUTOR`, `REACT` al inicio del archivo.

## Zonas desbloqueables (fase 1) — js/19-zonas.js
- La ciudad empieza cerrada: solo La Mina / El Besòs (y < ~1160). Vallas de obras DURAS que el jugador no cruza (a pie ni en coche); policía y tráfico no se ven afectados.
- Zonas y requisitos (misión = Game.campaignStep, fama = estrellas, pelas en mano): Paralelo/Centro (misiones 1-2, ★, 300 PTA) · Bellvitge (campaña, ★★, 800) · Raval y puerto (campaña, ★★★, 1500) · Tibidabo y Barceloneta (campaña, ★★★★, 2500).
- Vallas en y=1160/1640/2600 y x=-24/2616. Aviso al acercarse (#zonaHint), toast al chocar, niebla con candado en radar y mapa (M). Al abrir: jingle, toast y noticia en la radio.
- Se guarda en saveExtra().zonas; partidas antiguas abren solas lo que ya cumplan.
- La Mina ampliada: 2 bloques de ladrillo en el solar (1740..2090, 312..550) y 2 en la franja oeste (x 8, y 520 y 884). Ids mina_*; arte p21 en la tabla de 03d.
- Backup: _backup/pre-zonas/

## Imagenes de escenas (modo historia)
- assets/escenas/<id>.webp (prologo, s1..s4, fin_rey, fin_costa) se muestran de fondo en Escena.play con zoom lento y degradado para el texto. Carga bajo demanda (~450 KB cada una).

## Atropellos (arte propio)
- assets/atropellos/: cuerpo_1..4 (obrero, vecina, policia, rival) y sangre_1..4 + sangre_arrastre. js/20-atropellos.js (window.Atr) los dibuja desde renderGore; si no cargan, el motor usa el dibujo procedural. Los cuerpos solo se espejan segun el golpe; el atropello con coche añade la mancha de arrastre.

## Claridad en pantalla + cámara dinámica (dic 2026)
- Avisos (`showToast`): cola de hasta 3, sin duplicados seguidos, 1,5 s cada uno si hay cola (antes cada aviso pisaba al anterior).
- Popups de puntos: los iguales cercanos se fusionan en "×N", se separan en vertical y hay un máximo de 8. Partículas limitadas a 200.
- `Game.busy` (0..1): sube con combate, ataques, muchas partículas o popups. Con busy alto: se atenúan los carteles de edificios, se oculta el aviso de zona cerrada y aparece un aro bajo el jugador para localizarlo entre la sangre.
- Cámara: se abre al haber lío (zoom -0,13 a pie, -0,05 en coche) y da un acercamiento breve (+0,12, ~0,5 s) al robar coche o fichar a alguien. Desactivable con `Game.camDyn = false`.
- Copia previa en `_backup/pre-claridad/js`.
- Interiores: camara 1,4x mas cerca, sigue al jugador y no se sale de la sala (`Interior.camClose = false` la desactiva).

## Bar El Chato: centro de la banda + ajustes (dic 2026)
- Minijuegos (atraco a la farmacia, etc.): ya no se giran en móvil vertical; ocupan el ancho de la pantalla.
- Interiores: zoom 1,8x (el bar 1,45x). `Interior.camClose = false` lo desactiva.
- Nuevo `js/21-bar.js` (`Bar.off = true` lo apaga): clientela viva que se mueve, bebe, baila y se sienta; carta de bebidas con medidor de alcohol (sereno / contento / valiente / borracho; a 100 te caes y te sacan a la calle sin 60 PTA); peleas de bar (separar, apostar 40 PTA, meterse a pegar con ACCIÓN; la banda ayuda); eventos (soplón que reinicia un cooldown por 50 PTA, lugarteniente rival, deudor, partido con quiniela); mesa de la banda (fichar, curar 60 PTA, ronda 120 PTA) y tablón con objetivos.

## Lucha 1 contra 1 y pelea de bandas (dic 2026)
- `js/22-lucha.js` (`Lucha`): pantalla lateral 640x360, dos asaltos ganados, 45 s. PUÑO, PATADA (agachado: barrido), GUARDIA (o atrás), salto.
  Poderes con la barra MALA LECHE: LITRONAZO (PODER o ↓↘→+PUÑO, 30), CABEZAZO DEL BESÒS (→+PODER, 35), GANCHO DE LA MINA (▲+PODER, 40), RUMBA DE HOSTIAS (▼+PODER con 100).
  Jefes (☠): PORRAZO (Vargas, cazador), CADENAZO (teniente rival), ABRAZO DEL OSO (El Mudo). Niveles de IA: facil / normal / duro / jefe.
  Dónde salta: RETAR a quinquis, rivales, tenientes y cazadores en la calle (botón de acción); un quinqui viene a retarte cada 2-3 min; en el bar: borrachos (RETAR), meterse en una bronca, plantar cara al rival, deudor que se niega.
- `js/23-bandas.js` (`Arena`, `Bandas`): descampado cenital aparte (sin tráfico), 3 oleadas + EL TENIENTE (embestida y cadenazo en círculo). Tu banda lucha contigo (los que caen quedan heridos después). PEGAR (combo de 3), ESQUIVA, PODER (litronazo; con la barra llena, rumba). Armas en el suelo: palo, botella, cadena; bocata cura.
  Dónde salta: "PELEA BANDAS" junto a una esquina atacada (ganar = esquina defendida; perder = esquina perdida) y "QUEDADA EN EL DESCAMPADO" en la mesa de la banda del bar (cada 4 min).
- El mundo se pausa mientras dura cualquiera de las dos.
- ART_SPEC para el arte de lucha: `assets/lucha/<id>_side.webp`, celdas de 160x200, pie en (80,190), mirando a la derecha, 8 columnas; filas: 0 quieto(4), 1 andar(6), 2 puño(4), 3 patada(4), 4 guardia(2), 5 agachado(2), 6 salto(3), 7 golpeado(2), 8 K.O.(3), 9 poder(4). `<id>` = angel, merche, toni, paco, vargas, rival, mudo, rubio, cazador… o npc<fila>. Si existe se usa en vez del sprite de perfil actual.
- Pack 24A (Ángel): `assets/lucha/angel_side.webp` + `botella.webp` integrados en la lucha 1 contra 1 (filas del ART_SPEC, escala BODY/138). Original en `_backup/arte_original/pack24a_angel.zip`. Los demás luchadores siguen con el sprite de perfil hasta tener su hoja.
- Descampado de la pelea de bandas con arte del juego: suelo tile_descampado, muro p21_muro_grafiti, vallas p20_valla_obra, chatarra, contenedores, contenedor de basura, depósito, vagón, farolas, conos y barrera (con profundidad y colisión); botella y cadena del suelo con item_litrona / item_chain; litrona lanzada con assets/lucha/botella.webp.
- Pack 24C (pruebas): atlas de prueba de Merche (dibujo+montaje), Toni, Paco, Vargas, teniente rival y El Mudo (rigs) en `assets/lucha/pruebas/`. Solo se usan con `#luchapruebas` en la URL (se recuerda; `#luchanormal` lo quita). Alturas por personaje en `LuchaArt.SIDE_H`. Pack 24B (referencias) y 24C guardados en `_backup/arte_original/`.
- Toni: hoja de lucha del usuario (sobre fondo blanco) recortada y montada en `assets/lucha/toni_side.webp` (34 poses, escala 0,85, anclada por la cabeza; KO por el centro) + su botella `toni_botella.webp`. Ya es el arte por defecto (sale del modo pruebas). Original en `_backup/arte_original/toni_lucha_hoja.png`.
- Paco: hoja del usuario (esta vez con transparencia real) montada con `_backup/hoja_lucha.py` en `assets/lucha/paco_side.webp` + `paco_botella.webp`; arte por defecto. La herramienta separa figuras pegadas, comprueba el orden de filas 4,6,4,4,2,2,3,2,3,4 y limpia el fondo blanco si no hay alpha.
- Vargas: hoja del usuario montada en `assets/lucha/vargas_side.webp` (porrazo en la fila de poder); arte por defecto.
- Vargas reta: botón "RETAR A VARGAS" en su mesa del bar y, con 2+ estrellas de fama, a veces se levanta y te reta al entrar (30%). Ganar: +450 PTA, búsqueda a 0, +6 fama. Perder: "multa" de hasta 250 PTA. Espera de 8 min entre retos (5 si pasas).
- Teniente rival: hoja del usuario en `assets/lucha/rival_side.webp`; su CADENAZO es más ancho que la celda, así que la fila de poder va aparte en `rival_side9.webp` (celdas 320x200, pie 160,190). La herramienta lo hace sola cuando un poder no cabe.
- El Mudo: hoja del usuario en `assets/lucha/mudo_side.webp`; su ABRAZO DEL OSO tiene 5 poses (abrir, agarrar, apretar x2, soltar), `LuchaArt.N9`. Sale un 12% más grande que el resto (es el forzudo).
- El Mudo: PRUEBA DE FUERZA al ofrecerte su fichaje (pelea como jefe; si ganas se une por la mitad de precio, aunque no tengas la fama; si pierdes, 3 min de espera). Entrenamientos: botón "Entrenar" por cada miembro de la banda en la mesa del bar (1 asalto, sin perder nada, +1 fama si ganas, 2 min de espera por miembro).
- Merche: hoja del usuario en `assets/lucha/merche_side.webp` + `merche_botella.webp`. Con esto los 7 luchadores con hoja tienen arte definitivo; `assets/lucha/pruebas/` ya no se usa (se deja como referencia).
- Dardos nuevos (`js/24-dardos.js`, sustituye al de 08-minijuegos): diana dibujada con medidas reales y nítida (lo que ves es lo que puntúa), apuntar arrastrando/ratón/flechas, mantener = aguantar el pulso (tras ~1,6 s tiembla), soltar = lanzar; el alcohol del bar hace temblar más. Duelo a 3 rondas contra un rival del bar (nivel según la apuesta) con pizarra de tiza; ×2 si ganas, ×4 con 180 o 300+, empate devuelve la apuesta.
- Luchadores genéricos: los clientes del bar y quinquis/matones de la calle buscan `assets/lucha/bar_obrero|bar_borracho|bar_macarra|bar_rival|bar_mujer_side.webp` según su aspecto (`LuchaArt.NPC_SIDE`); El Rubio y La Toñi buscan `rubio_side.webp` y `toni_banda_side.webp`. Si no existen, siguen con el dibujo provisional.
- Pulso con arte (pack 25, `js/25-pulso.js`): 5 escenas en `assets/mg/pulso_00..04.webp`; se funde entre empate y ventaja según la barra, tiembla y saltan chispas al machacar; victoria/derrota con su escena. Barra fina arriba para no tapar las caras. Lógica sin cambios.
- bar_obrero: hoja del usuario (obreros y mecánicos del bar/calle) con poder LLAVAZO (llave inglesa, cuerpo a cuerpo, fila ancha `bar_obrero_side9.webp`).
- bar_borracho: hoja del usuario (vecinos y comerciantes) + su botella; la fila de quieto traía 7 poses y se usan 4 repartidas (la herramienta ya lo hace sola).
- bar_macarra: hoja del usuario (quinquis jóvenes del bar y de la calle) + su botella.
- El Rubio: hoja del usuario en `assets/lucha/rubio_side.webp` + su botella (entrenamientos del bar). La herramienta ahora agrupa filas por solape vertical y separa figuras pegadas probando cortes hasta dejar dos figuras grandes.
- La Toñi (`toni_banda`): hoja del usuario + fila de poder ancha; en los entrenamientos usa LLAVAZO (llave inglesa) y gancho.
- Retos en el mapa: además de quinquis y matones, los peatones civiles que ya tienen hoja de lucha (obreros, borrachos, macarras; y vecinas/matones cuando lleguen sus hojas) también pueden venir a retarte. Pelean en nivel normal con su poder (el obrero, llavazo). Los que no tienen hoja no retan.
- Fondo de las peleas de bar: panorámica del usuario `assets/lucha/fondo_bar.webp` (1122x244), escala 1,22 con el suelo alineado al del combate, se desplaza con los luchadores (parallax) y el techo se completa estirando la franja superior oscurecida. Está a baja resolución: una versión al doble se vería más nítida.
- Fondo de las peleas en la calle: `assets/lucha/fondo_calle.webp` (fachada de noche, asfalto bajo los pies, ligero desplazamiento).
- Peleas solo en horizontal en móvil (`LuchaRot`): lucha 1 contra 1 y pelea de bandas se pausan con un aviso "GIRA EL MÓVIL PARA PELEAR" mientras el móvil esté en vertical; en Android se intenta pantalla completa + bloqueo horizontal (iPhone no lo permite); al acabar se libera. En horizontal las barras de MALA LECHE suben bajo los nombres para no quedar bajo los botones.

## Escala de coches revisada (dic 2026)
Algunos coches salían pequeños frente al resto (medido: la vista E del atlas × escala = largo en pantalla).
Se agrandan dibujo y tamaño físico (colisión, sombra, aparcar) en la misma proporción:
- Familiar Ranchera 47→58 (escala 0.3357→0.4143), el caso más claro
- SEAT Panda Urbana 46→50 (0.3433→0.3732)
- Renault 5 Copa 48→51 (0.3582→0.3806)
- SEAT 600 44→47 y SEAT 127 48→50 (0.385)
- Furgones Lechera y Blindado 61→66, Ambulancia 58→63
Copia previa en `_backup/pre-escala-coches/`; parche reproducible `_backup/patch_escala_coches.py`.
- Segunda pasada: los coches seguían pequeños frente a los personajes (un turismo medía poco más que una persona de alto).
  `DirVeh.vk()` agranda el dibujo y la sombra: turismos y furgonetas ×1.32, autobús/basura/limusina ×1.15, motos ×1.12.
  La colisión (spec.w/h) no cambia para no atascarse en carriles (±22 px) ni aceras. Ajustable en `VK_CAR`, `VK_BIG`, `VK_MOTO`.
- Tercera pasada (a petición): VK_CAR 1.6, VK_BIG 1.3, VK_MOTO 1.25 (un turismo ≈ 2 veces la altura de un personaje).

## Merche nueva en el mapa 2.5D (dic 2026)
Merche del mapa pasa al diseño de las peleas (melena rizada por los hombros, chaqueta vaquera, pantalón ancho).
- Andar: frente (hoja del usuario, 6 de 8), perfil (pack 30, 6 de 8), espaldas (pack 31, 6 de 8), diagonales SE/NE (Magnific, Space "BARNA 84 · Merche mapa").
- Quieta: frente (pack 30, pantalón igualado de color), espaldas/perfil/diagonales (Magnific).
- Correr y golpe: Magnific (Nano Banana 2) en las 5 vistas. Correr frente 1 = contacto izquierdo reflejado (el generado salió de lado).
- Vistas izquierdas (SW, W, NW) = reflejo de SE, E, NE.
- Recorte: fondo blanco por inundación desde el borde + huecos blancos interiores + limpieza de halo; altura normalizada (quieta 94, andar 93, correr 91, golpe 92 px de celda), pie en (48,110), centrado por el torso.
- Script reproducible y originales en `_backup/arte_original/merche_magnific/` (build.py, cut.py). Anteriores en `_backup/pre-merche-nueva/`.
