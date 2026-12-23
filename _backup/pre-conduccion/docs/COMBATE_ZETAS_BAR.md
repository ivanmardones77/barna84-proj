# Combate del piso de los Zetas y de la bronca del bar (v84)

Backup previo: `_backup/pre-golpes/js/{27-vigilante,21-bar}.js`.

## Piso de los Zetas (`js/27-vigilante.js`)
- **Impacto:** parada de imagen (0,045–0,1 s según el golpe), temblor de cámara, anillo de impacto, polvo al aterrizar, cámara lenta al caer El Teniente. El HUD no tiembla.
- **Entrada con buffer (0,2 s):** salto, puño, patada y poder pulsados un poco antes se ejecutan al acabar la animación (clave en móvil).
- **Combo de puños:** 1-2-3; el tercero (`fin`) hace 1,8 de daño y derriba (estado `down`, 0,85 s en el suelo, no se le puede pegar).
- **Armas del entorno:** botella (x2, 1 uso), taburete (x3, 1 uso, golpe lento) y bate (x2,2, 3 usos; lo sueltan el 35 % de los obreros). Se recogen al pisarlas; aparecen 2 por tramo y 2 en el salón. Contra el jefe el daño por golpe se limita a 1,6.
- **Navajero (`knife`):** tipo nuevo en escalera, pasillo y salón. Avisa con «!» 0,5 s y embiste; se esquiva **saltando**.
- **Aviso de ataque:** «!» rojo sobre cualquier enemigo que prepara golpe.
- **El Teniente, fase 2 (≤13 de 26 PV):** «¡SE ENFADA!», +30 % de velocidad, descansos al 60 % y embestida con aviso (también se salta).

## Bronca del bar (`js/21-bar.js`)
- El rival **arma el golpe 0,45 s** (❗): si te apartas, falla y se queda vendido 0,7 s; golpearle entonces hace +30 %.
- **Combo** de 3 golpes en 0,9 s con remate (x1,8, retroceso fuerte, aturdido 0,9 s).
- **Armas:** 🍾 botella y 🪑 taburete cerca del jugador al entrar en la bronca; el siguiente golpe es un remate (x2 / x2,6).
- Parada de imagen y temblor de pantalla (propiedad CSS `translate`, sin tocar el `transform` de la borrachera).

## Pruebas (navegador sin cabeza, no móvil real)
Bot recorre el piso entero (cae contra el jefe por falta de vida del bot, sin errores), prueba del jefe en fase 2 con vida infinita (embestida y rabia confirmadas) y bot de bronca (recoge arma, esquiva, combo, remate). Regresión t80, sw3, t31, t25, t50, t60, fuzz: limpia.
