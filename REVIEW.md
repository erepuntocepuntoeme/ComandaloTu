# REVIEW.md: reglas para revisar código en Comándalo Tú

Al revisar un cambio, marca como problema todo lo que rompa estas reglas.

## C++ (algoritmos/, pruebas/)

- Solo técnicas del repo del profe (rodo-code/Algoritmica-2-2026): `using namespace std`, `vector`, `struct`, `for` clásico y `for(tipo nombre : lista)`, recursión, `sort` (aparece en Kruskal).
- Prohibido: lambdas, `auto` en declaraciones nuevas, punteros inteligentes, `map`/`set`/`unordered_*` salvo justificación en apuntes/, plantillas propias, librerías externas.
- Nombres completos en español: `cantidadUnidades`, no `n`, `cnt`, `aux`, `tmp`, `arr`, `x`. Solo `i`/`j` en bucles evidentes.
- Funciones con los nombres del profe cuando aplique: `inicializar`, `buscar`, `unir`, `factibilidad`, `obtener_respuesta`, `producto_cruz`, `orientacion`.
- Los archivos de `algoritmos/` no tienen `main` y no usan Emscripten.
- Cada decisión del algoritmo que se ve en la animación registra su paso con `registrar_paso("tipo", a, b, c)` en una sola línea.
- Comentarios mínimos: solo bloques clave o reglas del problema.
- Compila sin warnings con `g++ -std=c++17 -Wall -Wextra`.

## Puente (web/puente.cpp)

- Es el único archivo con Emscripten. Funciones `extern "C"` + `EMSCRIPTEN_KEEPALIVE`.
- Valida la entrada y devuelve `{"error":"..."}` si es inválida.
- El JSON se guarda en una variable global antes de devolver `c_str()`.

## Web (docs/)

- JavaScript solo dibuja los pasos que llegan del C++. Si una decisión del algoritmo (comparar, unir, descartar, elegir mid) aparece en JS, es un error.
- Sin frameworks ni librerías externas (salvo las tipografías de Google Fonts).
- Cada módulo: ingreso manual, ejemplo precargado, validación con mensajes claros, reproductor compartido (`reproductor.js`) y texto del paso actual.
- Textos en español, en minúsculas normales (sin etiquetas en mayúsculas), botones que dicen qué hacen.
- Foco visible, contraste legible al proyectar, `prefers-reduced-motion` respetado.

## Pruebas

- Cada algoritmo tiene `pruebas/prueba_<problema>.cpp` con al menos el ejemplo de la web resuelto a mano y casos borde.
- `make test` y `make web` deben pasar antes de subir.
