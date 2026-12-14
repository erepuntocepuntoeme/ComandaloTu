# Commit 1: Union Find (red de comunicaciones)

## 1. El problema en una frase

Se instalan enlaces de radio entre unidades, uno por uno. Al final queremos saber qué unidades pueden hablar con el Cuartel General (unidad 0), aunque sea pasando por otras, y cuáles quedaron aisladas.

- **Definición formal:** Union Find (conjuntos disjuntos) mantiene una partición de `{0, ..., N-1}`. Tiene dos operaciones: `buscar(x)` devuelve el representante del conjunto de `x`, y `unir(x, y)` junta los conjuntos de `x` e `y`.
- **Analogía:** cada grupo de unidades tiene un comandante (la raíz). Para saber si dos soldados están en el mismo grupo no revisas toda la red: preguntas "¿quién es tu comandante?" y comparas.

## 2. Ejemplo resuelto a mano (el ejemplo precargado de la web)

10 unidades. Enlaces en orden: `1-2, 3-4, 0-1, 2-3, 5-6, 6-7, 4-0, 7-3, 8-9`.
Regla de `unir`: gana el árbol de **rango mayor**; si empatan, gana la **raíz de número mayor** y su rango sube en 1 (igual que el código del profe).

| Enlace | Qué pasa | representante[0..9] | rango que cambia | tamanio que cambia |
|---|---|---|---|---|
| inicio | cada una sola | 0 1 2 3 4 5 6 7 8 9 | todos 0 | todos 1 |
| 1-2 | raíces 1 y 2, empate → 1 cuelga de 2 | 0 **2** 2 3 4 5 6 7 8 9 | rango[2]=1 | tamanio[2]=2 |
| 3-4 | empate → 3 cuelga de 4 | 0 2 2 **4** 4 5 6 7 8 9 | rango[4]=1 | tamanio[4]=2 |
| 0-1 | raíz(1)=2 (rango 1) > raíz 0 (rango 0) → 0 cuelga de 2 | **2** 2 2 4 4 5 6 7 8 9 | | tamanio[2]=3 |
| 2-3 | raíces 2 y 4, empate (rango 1) → 2 cuelga de 4 | 2 2 **4** 4 4 5 6 7 8 9 | rango[4]=2 | tamanio[4]=5 |
| 5-6 | empate → 5 cuelga de 6 | 2 2 4 4 4 **6** 6 7 8 9 | rango[6]=1 | tamanio[6]=2 |
| 6-7 | raíz 6 (rango 1) > 7 → 7 cuelga de 6 | 2 2 4 4 4 6 6 **6** 8 9 | | tamanio[6]=3 |
| 4-0 | buscar(0): 0→2→4, **comprime** 0→4. Misma raíz → **redundante** | **4** 2 4 4 4 6 6 6 8 9 | | |
| 7-3 | raíz(7)=6 (rango 1) < raíz(3)=4 (rango 2) → 6 cuelga de 4 | 4 2 4 4 4 6 **4** 6 8 9 | | tamanio[4]=8 |
| 8-9 | empate → 8 cuelga de 9 | 4 2 4 4 4 6 4 6 **9** 9 | rango[9]=1 | tamanio[9]=2 |

Verificación final: `buscar(0) = 4`. Se recorre cada unidad: 1 (1→2→4, comprime), 5 (5→6→4, comprime) y 7 (7→6→4, comprime) dan 4, así que están **conectadas**. 8 y 9 dan 9: **aisladas**.
Resultado: `0..7 conectadas`, `8 y 9 aisladas`. Grupo del CG: 8 unidades, raíz 4 con rango 2.
Esto es exactamente lo que comprueba `pruebas/prueba_union_find.cpp` y lo que muestra la animación (86 pasos).

## 3. El código, bloque por bloque

### `algoritmos/pasos.h`
- `struct Paso { tipo, valorA, valorB, valorC }`: un paso de la animación. `tipo` dice qué ocurrió y los tres números son sus datos.
- `vector<Paso> pasos`: la lista global de pasos. El algoritmo la llena y el puente la convierte en JSON.
- `registrar_paso(tipo, a, b, c)`: crea el `Paso` con llaves (como `Punto B = {3,-2}` del profe) y hace `push_back`.
- `#ifndef PASOS_H / #define / #endif` (**fuera del repo**): es un "guardia de inclusión". Si dos archivos incluyen `pasos.h`, la segunda vez el preprocesador lo salta y no se declara `pasos` dos veces.

### `algoritmos/union_find.cpp`
- `struct Enlace { unidadA, unidadB }`: un enlace de radio (igual idea que `struct Punto`).
- `representante`, `rango`, `tamanio`: son los `rep` y `rk` del profe con nombres completos, más `tamanio`, que es el pendiente que dejó el profe ("Implementar size de cada conjunto").
- `inicializar(N)`: igual al del profe. Cada unidad es su propio representante, con rango 0 y tamaño 1. Primero hace `clear()` porque la web puede ejecutar varias veces.
- `buscar(unidad)`: igual al del profe, recursivo con **compresión de caminos**. Si `unidad == representante[unidad]`, es la raíz. Si no, busca la raíz del padre y al volver de la recursión apunta `representante[unidad]` directo a la raíz. Registra `visitar` al entrar y `comprimir` solo si el puntero realmente cambia.
- `colgar(raizHija, raizPadre)` (**función auxiliar nueva**): hace las dos cosas que se repiten en cada rama de `unir`, que son poner `representante[hija] = padre` y sumar los tamaños. No oculta nada: son 3 líneas. Sin ella habría 4 copias del mismo código.
- `unir(a, b)`: igual al del profe (**unión por rango**). Busca las dos raíces; si son iguales, el enlace es redundante. Si no, el árbol más bajo cuelga del más alto; en empate gana la raíz mayor y su rango sube en 1.
- `conectadas_al_cuartel(N, enlaces)`: es "el problema". Limpia los pasos, inicializa, procesa los enlaces en orden con `unir` y al final compara `buscar(unidad)` con la raíz del CG. Devuelve un `vector<int>` con 1 (conectada) o 0 (aislada).

### `web/puente.cpp` (único archivo con Emscripten)
- `#ifdef __EMSCRIPTEN__ ... #else #define EMSCRIPTEN_KEEPALIVE #endif`: cuando compila `emcc` se incluye `emscripten.h`. Cuando compila `g++` (en las pruebas), la marca se define vacía. Así el mismo archivo se prueba con `make test`.
- `#include "../algoritmos/union_find.cpp"`: incluir un `.cpp` pega su código aquí. Así no hay que enlazar varios archivos ni escribir cabeceras.
- `istringstream entrada(texto)` (**fuera del repo**): lee un texto como si fuera `cin`. Por eso `entrada >> N >> M` funciona igual que en los ejercicios de consola.
- `ostringstream salida` (**fuera del repo**): escribe con `<<` como `cout`, pero en un texto. Con eso se arma el JSON.
- `extern "C"` (**fuera del repo**): C++ cambia internamente los nombres de las funciones (*name mangling*). `extern "C"` lo evita, para que JavaScript pueda llamar la función por su nombre exacto `ejecutar_union_find`.
- `EMSCRIPTEN_KEEPALIVE`: le dice a Emscripten que no borre la función al optimizar, porque nadie la llama desde C++.
- `respuestaJson` es **global**: `c_str()` devuelve un puntero al texto. Si el `string` fuera local, se destruiría al salir de la función y JavaScript leería basura.
- Valida la entrada y devuelve `{"error":"..."}` si falta algo o una unidad está fuera de rango (segunda barrera además de la validación en JS).

### `pruebas/`
- `verificar(condicion, nombre)` imprime PASA o FALLA y cuenta fallas. `main` devuelve la cantidad de fallas: si no es 0, `make test` se detiene.
- `prueba_union_find.cpp`: el ejemplo de la tabla de arriba, sin enlaces, una cadena, y enlaces repetidos o de una unidad consigo misma.
- `prueba_puente.cpp`: revisa que el JSON tenga el formato correcto y que los errores se detecten.

## 4. Cómo se conecta con la web

```
[red.html] el usuario escribe "1 2" ... o toca dos unidades en el mapa
     │ red.js valida y arma el texto "10 9\n1 2\n3 4\n..."
     ▼
motor.js: Module.ccall("ejecutar_union_find", "string", ["string"], [texto])
     │      (Module lo crea comandalotu.js, que es el C++ compilado a WebAssembly)
     ▼
puente.cpp: istringstream → conectadas_al_cuartel(...) → pasos → JSON
     ▼
red.js: JSON.parse → reproductor.js recorre los pasos → mostrar_paso(i) dibuja
```

- `make web` corre `emcc web/puente.cpp -O2 -sSINGLE_FILE=1 -sEXPORTED_RUNTIME_METHODS=ccall -o docs/js/comandalotu.js`. `SINGLE_FILE` mete el `.wasm` dentro del `.js` (en base64): un solo archivo que funciona en GitHub Pages y con doble clic.
- `ccall` convierte el texto de JS a memoria de WebAssembly, llama a la función de C y convierte el `const char*` de vuelta a texto de JS.
- **JS no decide nada del algoritmo.** `estado_hasta(i)` solo copia lo que dicen los pasos: si el paso es `comprimir(0, 4)`, JS escribe `representante[0] = 4` en su dibujo. Nunca compara rangos ni elige qué raíz gana.
- Lo único que JS calcula es el color de cada unidad: sigue los punteros que ya están en el arreglo para pintar todo el grupo del mismo color. No cambia nada.

## 5. Complejidad (para el 20% de la rúbrica)

| Versión | `buscar` / `unir` |
|---|---|
| Sin heurísticas | O(N) en el peor caso (el árbol puede ser una cadena) |
| Solo unión por rango | O(log N) |
| Rango + compresión de caminos (la nuestra) | O(α(N)) amortizado |

**Por qué O(log N) con unión por rango:** el rango de una raíz solo sube cuando se unen dos árboles de **igual** rango `r`. Por eso un árbol de rango `r` tiene al menos `2^r` nodos (rango 0 → 1 nodo; dos de rango r → al menos 2·2^r = 2^(r+1)). Con N nodos, `2^r ≤ N`, así que `r ≤ log₂ N`. La altura del árbol es como mucho su rango, y `buscar` sube como mucho `log₂ N` niveles.

**Por qué baja a α(N) con compresión:** cada `buscar` aplana el camino que recorre y los siguientes `buscar` en ese camino son de un paso. Repartido entre muchas operaciones (amortizado), el costo es α(N), la inversa de la función de Ackermann, que es **≤ 4 para cualquier N del universo real**. En la práctica es tiempo constante.

**Total del problema:** N `inicializar` + M `unir` + N `buscar` finales = **O((N + M)·α(N))**, prácticamente lineal. Memoria: O(N) por los tres arreglos, más O(cantidad de pasos) para la animación (cada operación registra un número constante de pasos por nivel recorrido).

Analogía: la primera vez que preguntas por tu comandante subes por toda la cadena de mando, pero después cada soldado del camino anota el nombre del comandante y la próxima vez responde al instante.

## 6. Cinco preguntas probables

1. **¿Por qué no usar BFS/DFS sobre el grafo?** Con BFS habría que recorrer el grafo completo después de cada enlace, O(N + M) por consulta. Union Find procesa los enlaces a medida que llegan y responde "¿están conectadas?" casi en O(1). Además el problema es dinámico: los enlaces se van instalando.
2. **¿Qué pasa si `tamanio[2]` sigue diciendo 3 al final aunque 2 ya no es raíz?** No importa: `tamanio` y `rango` solo son válidos en las raíces. Cuando 2 se colgó de 4, su tamaño se sumó a `tamanio[4]` y ya nadie vuelve a leer `tamanio[2]`.
3. **¿La compresión de caminos cambia el rango?** No. El rango queda como una cota superior de la altura, no como la altura exacta. Por eso se llama "rango" y no "altura".
4. **¿Por qué el empate se rompe con `raizA > raizB`?** Cualquier regla sirve (el profe comenta "No es absolutamente necesario"). Usamos la misma del profe para que el resultado sea determinista y coincida con el ejemplo a mano.
5. **¿Cómo sabe la web qué dibujar si JS no ejecuta el algoritmo?** El C++ registra cada decisión con `registrar_paso` (visitar, comprimir, unir, subir_rango...). El puente la convierte en JSON y el reproductor la muestra paso a paso. Lo que ves es la ejecución real del C++.

## 7. Para practicar sin mirar

- Explica qué cambia en el arreglo cuando el enlace 4-0 resulta redundante. (Pista: no es "nada".)
- Si los enlaces fueran `0-1, 0-2, 0-3`, ¿quién queda de raíz y con qué rango?
- ¿Qué línea cambiarías para que, en un empate, gane la raíz de número menor?
