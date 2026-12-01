# Colección de piedrecitas

Una piedra por logro, siempre en el mismo orden y sin repetirse. Cada curso tiene su vitrina con los 6 tipos:
rocas (4), cristales (4), gemas (4), metales (3), fósiles (2-4) y preciosas (2). Salen 21 piedras en 1.º, 20 en 2.º y 3.º, y 19 en 4.º–6.º
(**nº de trucos del curso + 5 hitos**).

## Qué da cada piedra (en este orden, en `piedrasCurso` de `48-extras.js`)
1. Hito: ver el tutorial de un truco del curso.
2. Los primeros 11 trucos del curso: 2 estrellas en el truco (`PIEDRA_MIN_EST`).
3. Hito: 10 estrellas sumadas en los trucos del curso (`PIEDRA_HITOS[0]`).
4. Los trucos restantes del curso (2 estrellas cada uno).
5. Hito: 25 estrellas sumadas (`PIEDRA_HITOS[1]`).
6. Hito: 1 estrella en todos los trucos del curso.
7. Hito: 3 estrellas en todos los trucos del curso (la última preciosa).

El tipo depende de la posición. Si cambia el número de trucos de un curso, la vitrina se ajusta sola y cada tipo conserva sus nombres.
El cálculo diario ya no da piedras (es global del alumno y no se puede ligar a un curso).

## Datos
- No se guarda nada nuevo: se calcula de `a.e[id].est` y `.tut`. Nadie pierde progreso, pero el número de piedras puede cambiar respecto al sistema anterior (una por estrella).
- `src/js/46-piedras-datos.js`: `PIEDRAS_NOM` (nombre y archivo de cada piedra, por curso) y `PIEDRAS_SVG` (los dibujos que ya existen).
- Piedra sin dibujo en `PIEDRAS_SVG`: se muestra el dibujo generado de relleno (`piedraGen`); si aún no se ha ganado, una silueta con «?».
- Las descripciones divertidas de 11 piedras están en `PDES` (`48-extras.js`); las demás usan una frase por tipo (`PTIPO_DES`).

## Añadir los dibujos de 2.º–6.º
Cada SVG: `viewBox="0 0 100 100"`, piedra centrada, sin texto ni filtros, menos de 5 KB, luz arriba a la izquierda. El nombre del archivo es el que aparece en `PIEDRAS_NOM` (por ejemplo `caliza`). Añadir `"caliza": "<svg …>"` a `PIEDRAS_SVG`. Ejecutar `node tests/test_piedras.js`.
