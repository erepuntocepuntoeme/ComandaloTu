# Commit 3: Convex Hull, ordenar puntos y cadena inferior (territorio enemigo)

## 1. El problema en una frase

Los exploradores reportan dónde vieron al enemigo. El **polígono convexo más chico que encierra todos los avistamientos** (la envolvente convexa) es la zona que probablemente controla.

- **Definición formal:** la envolvente convexa de un conjunto de puntos es el menor polígono convexo que los contiene. Sus vértices son puntos del conjunto.
- **Analogía:** clavas un clavo en cada avistamiento y rodeas todo con una liga. La forma que toma la liga es el territorio. Los clavos que la liga no toca quedan adentro y no importan.

## 2. El método: cadena monótona (Andrew)

1. **Ordenar** los puntos de izquierda a derecha (por x; si empatan, por y).
2. **Cadena inferior** (este commit): se recorren de izquierda a derecha y se mantiene una pila. Antes de meter un punto nuevo, mientras los dos últimos de la pila y el nuevo **no giren en sentido antihorario**, se saca el último.
3. **Cadena superior** (commit 4, Ernesto): lo mismo, pero de derecha a izquierda.
4. **Unir** las dos cadenas y calcular el área (commit 4).

¿Por qué "antihorario"? Si caminas por el borde de abajo de izquierda a derecha, para no salirte del territorio siempre doblas **a la izquierda**. Un giro a la derecha (horario) significa que el punto del medio quedó hacia adentro y no es borde. Si los tres puntos están en línea recta (colineal), el del medio tampoco aporta nada.

## 3. Ejemplo resuelto a mano (el ejemplo precargado de la web)

11 avistamientos (A1 … A11, en el orden en que se reportan):
`(40,30) (10,20) (65,4) (30,50) (80,18) (55,55) (25,8) (90,40) (45,6) (70,35) (50,10)`

**Paso 1: ordenar.**

| P0 | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 |
|---|---|---|---|---|---|---|---|---|---|---|
| (10,20) | (25,8) | (30,50) | (40,30) | (45,6) | (50,10) | (55,55) | (65,4) | (70,35) | (80,18) | (90,40) |
| A2 | A7 | A4 | A1 | A9 | A11 | A6 | A3 | A10 | A5 | A8 |

**Paso 2: cadena inferior.** `orientacion(A, B, C)` calcula el producto cruz de AB × AC: si es mayor que 0 es antihorario (1, se queda); si es menor que 0 es horario (-1, sale); si es 0 es colineal (0, sale).

| Punto nuevo | Revisión | Producto cruz | Resultado | Pila después |
|---|---|---|---|---|
| P0 | menos de 2 en la pila | | entra | P0 |
| P1 | menos de 2 en la pila | | entra | P0 P1 |
| P2 | (P0, P1, P2) | 690 | antihorario, P1 se queda | P0 P1 P2 |
| P3 | (P1, P2, P3) | -520 | horario, **sale P2** | |
| | (P0, P1, P3) | 510 | antihorario | P0 P1 P3 |
| P4 | (P1, P3, P4) | -470 | horario, **sale P3** | |
| | (P0, P1, P4) | 210 | antihorario | P0 P1 P4 |
| P5 | (P1, P4, P5) | 90 | antihorario | P0 P1 P4 P5 |
| P6 | (P4, P5, P6) | 205 | antihorario | P0 P1 P4 P5 P6 |
| P7 | (P5, P6, P7) | -705 | horario, **sale P6** | |
| | (P4, P5, P7) | -90 | horario, **sale P5** | |
| | (P1, P4, P7) | **0** | **colineal, sale P4** | |
| | (P0, P1, P7) | 420 | antihorario | P0 P1 P7 |
| P8 | (P1, P7, P8) | 1260 | antihorario | P0 P1 P7 P8 |
| P9 | (P7, P8, P9) | -395 | horario, **sale P8** | |
| | (P1, P7, P9) | 620 | antihorario | P0 P1 P7 P9 |
| P10 | (P7, P9, P10) | 190 | antihorario | P0 P1 P7 P9 P10 |

**Cadena inferior: P0 (10,20) → P1 (25,8) → P7 (65,4) → P9 (80,18) → P10 (90,40).**

Ejemplo de cómo sale uno de esos números, (P1, P4, P7): AB = P4 − P1 = (20, −2) y AC = P7 − P1 = (40, −4). La cruz es 20·(−4) − (−2)·40 = −80 + 80 = **0**, así que P4 está en la recta de P1 a P7.

Se descartan 6 puntos (P2, P3, P6, P5, P4, P8), uno de ellos por colineal. Esto es lo que comprueba `pruebas/prueba_territorio.cpp` y lo que muestra la animación (57 pasos).

## 4. El código, bloque por bloque (`algoritmos/territorio.cpp`)

- `struct Punto`, `producto_cruz`, `orientacion`: **copiados de Intro-Geo.cpp del profe**, con los mismos retornos (1 antihorario, -1 horario, 0 colineal).
- Variables globales:
  - `puntos`: avistamientos ya ordenados.
  - `numeroAvistamiento[i]`: posición que tenía `puntos[i]` antes de ordenar, para que la web diga "A3 quedó como P7".
  - `cadenaInferior` y `cadenaSuperior`: guardan **posiciones** dentro de `puntos`, no copias de puntos.
- `ordenar_puntos(avistamientos)`:
  - Arma un `vector< pair< pair<double,double>, int > >` con ((x, y), número original). Es el mismo truco de **Kruskal (Clase09-MST.cpp)**, donde el profe ordena `pair<int, pair<int,int>>` con `sort(v.begin(), v.end())`.
  - `sort` compara pares **lexicográficamente**: primero `.first` (que es el par (x, y): primero x, y si empatan, y) y, si todo empata, `.second`. Así queda "por x y luego por y" sin escribir ninguna función de comparación.
  - Después copia el resultado a `puntos` y `numeroAvistamiento`, y registra `ordenar(posicion, numeroOriginal)`.
- `construir_cadena_inferior()`:
  - `for` de izquierda a derecha.
  - `while(cadena.size() >= 2)`: toma `penultimo` y `ultimo` de la pila y calcula `orientacion(penultimo, ultimo, actual)`.
  - Si es 1, `break` (el último se queda). Si no, `pop_back()`.
  - Al final hace `push_back(actual)`. Cada decisión queda registrada: `probar`, `giro`, `descartar`, `agregar`.
- `construir_cadena_superior()`: **vacía a propósito**. El comentario le dice a Ernesto exactamente qué hacer (mismo recorrido de derecha a izquierda, con `fase` 2).
- `territorio_enemigo(avistamientos)`: limpia los pasos, ordena, arma la cadena inferior y llama a la superior. El comentario marca dónde Ernesto une las cadenas y calcula el área.

### Sintaxis que no está en el código del profe
- `#include <algorithm>`: es la librería de `sort`. El profe usa `sort` en Kruskal sin incluirla porque `<iostream>`/`<set>` la traen de rebote con g++. Incluirla explícitamente es lo correcto y evita errores con otro compilador.
- `pair`, `make_pair`, `.first`, `.second`: los usa el profe en Kruskal. `orden[i].first.first` es la x, `orden[i].first.second` es la y y `orden[i].second` es el número original.
- `pop_back()`: lo opuesto a `push_back`, saca el último elemento del vector. Con esos dos, el `vector` funciona como pila.

### Cómo funciona `sort` por dentro
`sort` de C++ usa *introsort*: arranca como **quicksort** (elige un pivote, deja los menores a la izquierda y los mayores a la derecha, y repite en cada lado). Si la recursión se vuelve muy profunda (mal pivote), cambia a **heapsort**, y para pedazos muy chicos usa **inserción**. Con eso garantiza O(n log n) incluso en el peor caso.

## 5. Cómo se conecta con la web

```
territorio.html: tocas el mapa → (x, y) en km → una línea "x y" en el cuadro de texto
territorio.js: valida (0–100, 0–70, sin repetidos, 3 a 25 puntos) y arma "N\nx y\n..."
ejecutar_en_cpp("ejecutar_territorio", texto)
puente.cpp: lee con istringstream → territorio_enemigo(...) → JSON con:
   pasos, puntos (ya ordenados, con su número original), cadenaInferior, cadenaSuperior
territorio.js: el reproductor recorre los pasos y mostrar_paso(i) dibuja
```

- **Coordenadas:** el usuario ve km con y hacia arriba (como en matemáticas), que es lo que recibe el C++. El SVG tiene la y hacia abajo, así que solo para dibujar se usa `yMapa = 700 − y·10`. Por eso "antihorario" en el C++ también se ve antihorario en pantalla.
- **JS no decide nada:** `descartar` en JS hace `pop()` porque el C++ ya hizo `pop_back()`, y `agregar` hace `push()` porque el C++ hizo `push_back()`. Los giros y sus valores vienen del C++.
- **Lo que se ve:**
  - Una línea vertical punteada (el barrido) en el punto que se prueba.
  - La cadena en verde azulado.
  - El tramo penúltimo → último → nuevo, en verde (antihorario), rojo (horario) o gris (colineal), con el nombre del giro.
  - La pila a la derecha, con el tope arriba.
  - La tabla `puntos[]` con x, y, número de avistamiento y si está en la cadena.
- Los avistamientos usan el **rombo**, que es el símbolo militar de fuerza hostil.

## 6. Complejidad

- **Ordenar:** O(n log n), por `sort` (introsort).
- **Cadena inferior:** O(n), aunque tenga un `while` dentro de un `for`. **Cada punto entra a la pila una sola vez (`push_back`) y sale como máximo una vez (`pop_back`).** Cada vuelta del `while` que no termina en `break` saca un punto, así que en total hay como mucho n vueltas que sacan y n que terminan en `break`. Eso da como mucho 2n revisiones de giro en todo el recorrido. Es un análisis amortizado.
- **Total:** O(n log n) + O(n) = **O(n log n)**. Lo caro es ordenar. Memoria: O(n).

Analogía: en una fila de gente, cada persona entra una vez y, si la sacan, sale una vez. Aunque a veces salgan varias seguidas, en total nunca hay más salidas que entradas.

## 7. Cinco preguntas probables

1. **¿Por qué hay que ordenar primero?** El método recorre el borde de izquierda a derecha. Sin orden, la pila no representaría un camino por el borde y los giros no significarían nada.
2. **¿Qué pasa con los puntos colineales?** Con `giro == 1` como única condición para quedarse, los colineales se descartan (como P4 en el ejemplo). El polígono queda solo con las esquinas. Si quisiéramos conservarlos, la condición sería `giro >= 0`.
3. **¿Por qué el `while` dentro del `for` no hace al algoritmo O(n²)?** Porque cada punto sale de la pila como mucho una vez en todo el recorrido (análisis amortizado de la sección 6).
4. **¿Qué devuelve `orientacion` y por qué funciona?** El signo del producto cruz AB × AC = AB.x·AC.y − AB.y·AC.x. Positivo significa que C está a la izquierda de la recta AB (antihorario); negativo, a la derecha (horario); cero, en la recta.
5. **¿Cómo sabe la web qué punto es cuál si el C++ los reordena?** El puente devuelve `puntos` ya ordenados y cada uno lleva su número de avistamiento original (`numeroAvistamiento`). Los pasos hablan de posiciones en esa lista ordenada.

## 8. Para practicar sin mirar

- Si `orientacion(P1, P4, P7)` hubiera dado 1, ¿qué puntos tendría la cadena inferior?
- Con los puntos (0,0), (2,2), (4,0), ¿qué cadena inferior sale y por qué (2,2) no entra?
- ¿Qué línea cambia para recorrer de derecha a izquierda en la cadena superior?
