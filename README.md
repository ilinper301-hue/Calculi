# Calculi: cálculo mental

App web para aprender **trucos de cálculo mental** y practicarlos jugando (1.º a 6.º de Primaria). Cada truco sigue tres pasos: **Aprender** (tutorial animado) → **Practicar** (paso a paso) → **Reto y juego**.

Forma parte del mismo ecosistema que **Lectori** (lectura) y **Barri** (problemas con barras).

## Qué incluye
- 88 estrategias de seis cursos en tres trimestres: del marco del 10 a las decenas completas.
- Modelos visuales: marco del 10 y del 20, puntos, dedos, parte-todo, recta numérica y decenas.
- Dificultad que se adapta, repaso del día que mezcla lo aprendido y actividad «¿Qué truco usarías?».
- Perfiles, Modo Docente (todo abierto, sin guardar), zona de adultos con semáforo de dominio y copia de seguridad.
- Se instala como app y funciona sin conexión. Tema claro y oscuro.

## Desarrollo
- Código en `src/`; `python3 tools/build.py` genera `index.html`.
- Pruebas: `node tests/test_motor.js`.
- Ver `CLAUDE.md` y `ESTADO.md`.

## Práctica y seguimiento

La misión propone cinco operaciones sobre trucos abiertos que ya se han practicado. Prioriza repasos pendientes y dificultades recientes. En la zona del tutor, Clase permite elegir un truco y asignar cinco ejercicios por perfil. Progreso compara los últimos siete días con los siete anteriores a partir de las últimas 500 respuestas registradas. El historial anterior a esta función no distingue las ayudas de los fallos.

Tras generar el HTML, ejecuta `node tests/test_piedras.js`, `node tests/test_sync.js` y `python3 tests/test_interfaz.py`. La prueba de interfaz requiere Playwright para Python y Chromium y usa un servidor local temporal y perfiles ficticios.
