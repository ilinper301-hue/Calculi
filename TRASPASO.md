# TRASPASO · Guía técnica de Calculi

Guía para que cualquier persona o IA pueda seguir con Calculi sin contexto previo.
Complementa a `CLAUDE.md` (forma de trabajar), `ESTADO.md` (lista de tareas) y `ECOSISTEMA.md` (contrato entre apps).

## 1. Qué es
App web instalable (PWA) de **cálculo mental para 1.º a 6.º de Primaria**. 88 trucos (1.º: 16, 2.º–3.º: 15, 4.º–6.º: 14).
Cada truco: **Aprender** (tutorial animado) → **Practicar** (guiada, paso a paso) → **Reto / juego**.
Funciona sin conexión y sin cuenta. Pertenece a un ecosistema de seis apps del mismo autor (Lectori, Barri, Calculi, Fori, Tabula, Charta).

- Repositorio: `https://github.com/ilinper301-hue/Calculi` (rama `main`).
- Publicación: GitHub Pages → `https://ilinper301-hue.github.io/Calculi/`. Lo que hay en `main` es lo que ven los usuarios.

## 2. Stack (no cambiarlo)
- **HTML + CSS + JavaScript puro**, sin frameworks, sin npm, sin bundlers.
- `tools/build.py` (Python 3, solo biblioteca estándar) une `src/` en un único `index.html`.
- Tests con **Node** (sin dependencias).
- Firebase (SDK *compat* 10.12.2, cargado desde `gstatic.com`) solo para la copia en la nube opcional.

## 3. Arquitectura
```
src/index.template.html   plantilla; build.py pone el CSS en /*CSS*/ y el JS en /*JS*/
src/estilos.css           todos los estilos (paleta «Sol», tema claro/oscuro)
src/js/*.js               núcleo, en orden alfabético (el número del nombre marca el orden)
src/js/estrategias/       un archivo por truco: NN-id.js (1.º) y cN/NN-id.js (2.º–6.º)
src/js/zz-arranque.js     se carga el último: arranca la app
index.html                GENERADO (≈575 KB). No editar a mano.
```
Todo el JS comparte un único ámbito global (no hay módulos). La interfaz se pinta con plantillas de texto (`innerHTML`) desde `pintar()`, según la pantalla actual `scr`.

### Qué hace cada archivo de `src/js/`
| Archivo | Contenido |
|---|---|
| `00-util.js` | Ayudas (`$`, `esc`, `fmt` con coma decimal, `hoy`, `nid`), voz del navegador, sonidos, `toast`. |
| `10-datos.js` | Estado `EST`, guardado en `localStorage` (`calc.v1`), validación/limpieza (`limpiarAlu`) y migraciones (`migrar`, `VERSION_DATOS`). Avatares (30 animalitos). |
| `15-iconos.js` | Iconos de línea (`ico`), glifos por estrategia y la mascota piedrecita (`mascota`). |
| `20-visual.js` | Dibujos SVG: marco del 10/20, puntos, parte-todo, recta, decenas, dedos (manos), matriz, barra, cien, centenas, recta decimal. |
| `30-motor.js` | Contrato de una estrategia (`ESTR.add`), desbloqueo (1 estrella abre el siguiente), repaso, dificultad adaptada (`nivelPara`, `ritmo`, `tObj`), pistas generales (`pistaPara`). |
| `40-inicio.js` | Cabecera, bienvenida, inicio, mapa de trucos, logros. |
| `45-ejercicio.js` | Tutorial, práctica guiada, reto, juego y pantalla de resultado. |
| `46-piedras-datos.js` | Nombres de las piedrecitas por curso (`PIEDRAS_NOM`) y sus dibujos SVG (`PIEDRAS_SVG`). |
| `47-toca.js` | Dibujos interactivos («toca») dentro de los tutoriales. |
| `48-extras.js` | Cálculo diario, colección de piedrecitas (`piedrasCurso`), colores para daltonismo, resumen para Tabula (`calc.tabula`). |
| `49-plus.js` | Repaso por días (Leitner), errores frecuentes, tablas con mapa de calor, problemas cortos, prueba inicial, reto de clase. |
| `50-tutor.js` | PIN y Zona del tutor: alumnos, ajustes, semáforo, CSV, copia de seguridad (`exportar`/`importar`). |
| `52-cuenta.js` | Inicio de sesión con Google y sincronización con Firebase (`syncNow`, `syncSoon`). |
| `55-aula.js` | Modo proyector, duelo por equipos, fichas imprimibles, bingo, informes para familias. |
| `zz-arranque.js` | `cargar()`, cuenta, tema, pantalla de bienvenida, historial (botón atrás) y registro del service worker. |

### Una estrategia (truco)
Cada archivo llama a `ESTR.add({...})` con: `id` (único en todos los cursos, `[a-z0-9]`), `curso`, `orden`, `tri`, `n` (nombre), `ic` (icono texto), `desc`, `truco`, `tutorial` (3–6 pantallas `{txt, vis}`), `guiada()`, generadores de ejercicios y, opcionalmente, `errores: [[valor,'pista']]`. El contrato completo está comentado al principio de `30-motor.js`. Plantillas para copiar: `estrategias/04-amigos10.js` (1.º) y `estrategias/c3/04-tabla9.js` (cursos superiores). Plan pedagógico de cada curso: `docs/plan-cursos.md`.

### Otros archivos de la raíz
- `sw.js`: service worker. Caché `calc-pwa-N`; abre al instante con la copia guardada, actualiza por detrás y avisa «Hay una versión nueva». **Si cambias la app, sube N** (la acción de GitHub lo hace sola).
- `manifest.webmanifest`: id `calculi-app`, `start_url`/`scope` `./`.
- `icon-192.png`, `icon-512.png`, `fonts/` (Fredoka para niños, Inter para la zona adulta).
- `.github/workflows/construir.yml`: en cada push a `main` que toque `src/`, `tools/` o `tests/`: pasa los tests, genera `index.html`, sube la versión de `sw.js` y hace commit automático.
- `tests/`: `test_motor.js` (todas las estrategias), `test_piedras.js`, `test_sync.js`, `muestras.js` (describe ejercicios, p. ej. `node tests/muestras.js c4`), `estres.js` (rendimiento de generadores).
- `shots/`: capturas de pantalla de referencia. `docs/`: firebase, piedras, plan de cursos, formato para Tabula.

## 4. Cómo se guardan los datos
Todo vive en el navegador (`localStorage`), con prefijo **`calc.`**:

| Clave | Qué es |
|---|---|
| `calc.v1` | Datos principales: `{v, alu:[…], act, ajustes:{voz,sonido,tema,pin,perfil,abierto,curso,dalton,reto}, gmt, del}` |
| `calc.fb`, `calc.sync.uid`, `calc.sync.t` | Estado de la sesión de Google y última sincronización |
| `calc.bk` | Fecha de la última copia de seguridad descargada |
| `calc.wel` | Ya se vio la bienvenida |
| `calc.th` | Tema |
| `calc.tabula` | Resumen de evaluación que lee Tabula (formato en `docs/tabula.md`) |

Cada alumno: `{id, n, curso, av, mt, e:{[idTruco]:{tut, est 0-3, h:[aciertos], tm:[tiempos], caja, prox}}, diario, aci, err, tab}`.
`VERSION_DATOS = 2`. **Si cambias la forma de los datos, sube la versión y añade un paso en `migrar()`**: nunca se puede perder progreso.

## 5. Servicios externos
- **Firebase**, proyecto **`mis-apps-educativas`** (compartido con Lectori, Barri y Tabula). Inicio de sesión con Google.
  - Firestore: `calculo/{uid}` → `{meta, ts}` y subcolección `calculo/{uid}/alu/{idAlumno}` → `{d, mt}`.
  - Fusión: por alumno gana el `mt` más reciente; borrados en `del`. Sincroniza 15 s después de guardar, al ocultar la app y al entrar. El modo Docente no sincroniza.
  - Reglas y dominios autorizados: ver `docs/firebase.md` (las reglas completas se publican desde el repo de Tabula).
  - La configuración pública (apiKey, etc.) está en `src/js/52-cuenta.js` (es normal que sea visible).
- **GitHub Pages** (publicación) y **GitHub Actions** (construcción).
- **Voz del navegador** (Web Speech API) para leer en voz alta. Nada más: no hay analítica ni otros servicios.

## 6. Reglas importantes para modificar la app
1. Edita en `src/`, nunca `index.html`. Después: `python3 tools/build.py`.
2. Antes de subir: `node tests/test_motor.js` y `node tests/test_piedras.js` deben decir «Todo correcto».
3. No cambiar el stack, el diseño, los textos ni el orden de los trucos sin que Iván lo pida.
4. Identidad visual: paleta «Sol» (mascota amarilla `--m1:#FBBF24`, botones azul marino `--ac:#1E2A5A`, en oscuro amarillos), Fredoka en la zona infantil, Inter en la del tutor, tema claro y oscuro.
5. Solo se escribe en claves `calc.*`. Las de otras apps (`ar2`, `barri.*`, `tabula:*`…) solo se leen.
6. La app funciona entera sin Firebase, sin conexión y sin las otras apps (regla 0 de `ECOSISTEMA.md`). Lo del ecosistema solo se ve en la Zona del tutor.
7. Datos de menores: no enviar nada a servicios nuevos.
8. Si cambias el formato de `calc.tabula`, sube su `v` y avisa (Tabula lo valida).
9. Commits pequeños con mensaje en español. Mantén `ESTADO.md` al día.
