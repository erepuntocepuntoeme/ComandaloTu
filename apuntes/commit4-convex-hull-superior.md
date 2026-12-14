# Commit 4: Convex Hull, cadena superior y polígono (territorio enemigo)

Sigue a `commit3-convex-hull-inferior.md` (ordenar y cadena inferior). Aquí se termina el algoritmo.

## 1. Lo que faltaba

Con la cadena inferior tenemos el borde de abajo del territorio. Faltan dos cosas:
1. **Cadena superior:** el borde de arriba.
2. **Unir** las dos cadenas en un solo polígono, sin repetir puntos. Ese polígono es el territorio enemigo.

## 2. Cadena superior

Es el mismo recorrido que la inferior, pero **de derecha a izquierda**: `actual` va desde `puntos.size()-1` hasta `0`.

¿Por qué sirve la misma regla (solo se queda un giro antihorario)? Si caminas por el borde de arriba de derecha a izquierda, el territorio queda a tu izquierda, y para no salirte siempre doblas a la izquierda. Es el mismo caso que caminar por abajo de izquierda a derecha. Juntas, las dos cadenas dan una vuelta completa al territorio **en sentido antihorario**.

### Ejemplo resuelto a mano (continúa el del commit 3)

| P0 | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 |
|---|---|---|---|---|---|---|---|---|---|---|
| (10,20) | (25,8) | (30,50) | (40,30) | (45,6) | (50,10) | (55,55) | (65,4) | (70,35) | (80,18) | (90,40) |

| Punto nuevo | Revisión | Producto cruz | Resultado | Pila después |
|---|---|---|---|---|
| P10 | menos de 2 en la pila | | entra | P10 |
| P9 | menos de 2 en la pila | | entra | P10 P9 |
| P8 | (P10, P9, P8) | -390 | horario, **sale P9** | |
| | menos de 2 en la pila | | entra | P10 P8 |
| P7 | (P10, P8, P7) | 595 | antihorario | P10 P8 P7 |
| P6 | (P8, P7, P6) | -565 | horario, **sale P7** | |
| | (P10, P8, P6) | -475 | horario, **sale P8** | P10 P6 |
| P5 | (P10, P6, P5) | 1650 | antihorario | P10 P6 P5 |
| P4 | (P6, P5, P4) | -205 | horario, **sale P5** | |
| | (P10, P6, P4) | 1865 | antihorario | P10 P6 P4 |
| P3 | (P6, P4, P3) | -485 | horario, **sale P4** | |
| | (P10, P6, P3) | 1100 | antihorario | P10 P6 P3 |
| P2 | (P6, P3, P2) | -550 | horario, **sale P3** | |
| | (P10, P6, P2) | 550 | antihorario | P10 P6 P2 |
| P1 | (P6, P2, P1) | 1025 | antihorario | P10 P6 P2 P1 |
| P0 | (P2, P1, P0) | -690 | horario, **sale P1** | |
| | (P6, P2, P0) | 650 | antihorario | P10 P6 P2 P0 |

**Cadena superior: P10 (90,40) → P6 (55,55) → P2 (30,50) → P0 (10,20).** Se revisan 14 giros y se descartan 7 puntos (ninguno por colineal).

Cuenta de ejemplo, (P10, P9, P8): AB = P9 − P10 = (−10, −22) y AC = P8 − P10 = (−20, −5). Cruz = (−10)·(−5) − (−22)·(−20) = 50 − 440 = **−390**: giro horario, así que P9 quedaría hacia adentro y sale.

## 3. Unir las cadenas

```
inferior: P0  P1  P7  P9  P10
superior: P10 P6  P2  P0
```

El **último de cada cadena es el primero de la otra**: P10 (el punto más a la derecha) y P0 (el más a la izquierda). Si copiáramos las dos completas, P10 y P0 saldrían dos veces. Por eso de cada cadena se copian **todos menos el último**:

**Polígono: P0 P1 P7 P9 P10 P6 P2** = (10,20) (25,8) (65,4) (80,18) (90,40) (55,55) (30,50), en sentido antihorario.

Los otros 4 avistamientos (P3, P4, P5 y P8) quedan dentro del territorio.

## 4. El código nuevo, bloque por bloque (`algoritmos/territorio.cpp`)

- **Global nueva:** `verticesTerritorio` guarda las posiciones (en `puntos`) de los vértices del polígono.
- **`construir_cadena_superior()`:** copia exacta de `construir_cadena_inferior()`. Solo cambian tres cosas:
  - el `for` va al revés: `for(int actual=(int)puntos.size()-1;actual>=0;actual--)`;
  - registra `fase` 2;
  - registra `cadena_lista` 2.

  Se castea `puntos.size()` a `int` porque `size()` es sin signo. Con `actual>=0` y un `actual` sin signo, el bucle nunca terminaría.
- **`unir_cadenas(inferior, superior)`:** dos `for` que van de `0` a `size()-1` sin incluir el último, y hacen `push_back` en `vertices`.
  - Se escribe `(int)inferior.size()-1`: primero se castea y luego se resta, para que una cadena vacía dé −1 y no un número sin signo gigante.
  - Registra `unir_cadenas(tamanioInferior, tamanioSuperior)`, un `vertice(posicion, numeroVertice)` por cada vértice y, al final, `poligono_listo(cantidadVertices)`.
- **`territorio_enemigo(avistamientos)`:** ordena, arma las dos cadenas y las une: `verticesTerritorio = unir_cadenas(cadenaInferior, cadenaSuperior)`.

### Casos borde (en `pruebas/prueba_territorio.cpp`)
- **Todos colineales** (1,1) (2,2) (3,3) (4,4): cada cadena se queda con los dos extremos y el polígono es el segmento (1,1) (4,4).
- **Cuadrado** (0,0) (5,0) (5,5) (0,5): el polígono tiene los 4 puntos.
- **Cuadrado con un punto adentro y dos sobre los lados:** ninguno de esos tres es vértice. Los de los lados salen por ser colineales.
- **Triángulo** (0,0) (4,0) (0,3): los tres son vértices.
- **Los puntos del main de Poligono.cpp del profe:** (2,1) desaparece porque está en la recta de (0,2) a (4,0). Quedan 6 vértices.

## 5. Cómo se conecta con la web

```
territorio.js arma "N\nx y\n..." → ejecutar_en_cpp("ejecutar_territorio", texto)
puente.cpp: istringstream → territorio_enemigo(...) → JSON:
  {"pasos":[...], "puntos":[...], "cadenaInferior":[...], "cadenaSuperior":[...],
   "poligono":[0,1,7,9,10,6,2]}
territorio.js: el reproductor recorre los 111 pasos y mostrar_paso(i) solo dibuja
```

- **JS no calcula nada del algoritmo:** cada `vertice` hace `push` porque el C++ hizo `push_back`. Cuando llega `poligono_listo`, JS rellena el polígono con los vértices que le pasó el C++.
- **Lo que se ve en la fase 3:**
  - Al unir, el polígono se va trazando en rojo sobre las dos cadenas, vértice por vértice. La tabla marca `v0`, `v1`, …
  - Con `poligono_listo`, la zona enemiga aparece rellena de rojo translúcido. Los avistamientos que no son vértices se ven en gris y la tabla dice "adentro".
  - El último texto responde la pregunta: "Territorio enemigo listo: polígono de 7 vértices (P0 → P1 → P7 → P9 → P10 → P6 → P2). Los avistamientos en gris quedaron dentro o sobre el borde."

## 6. Complejidad total del Convex Hull: O(n log n)

| Parte | Costo | Por qué |
|---|---|---|
| Ordenar | O(n log n) | `sort` (introsort) |
| Cadena inferior | O(n) | amortizado: cada punto entra a la pila una vez y sale como máximo una vez |
| Cadena superior | O(n) | el mismo argumento, en el otro sentido |
| Unir | O(h) ≤ O(n) | h = vértices del polígono; se recorre cada cadena una vez |

**Total: O(n log n) + O(n) + O(n) + O(n) = O(n log n).** Lo que domina es ordenar. Memoria: O(n).

El `while` dentro del `for` no lo vuelve O(n²). En una cadena hay n `push_back` (uno por punto) y, como no se puede sacar más de lo que entró, como mucho n `pop_back`. Cada vuelta del `while` o saca un punto o termina con `break`, una vez por punto. En total son como mucho 2n revisiones de giro por cadena, aunque un solo punto pueda provocar muchas salidas seguidas (en el ejemplo, P7 en la inferior provoca 3).

Con el ejemplo: 15 giros en la inferior y 14 en la superior, para n = 11. Ambos están por debajo de 2n = 22.

## 7. Cinco preguntas probables

1. **¿Por qué la cadena superior usa la misma condición (`giro == 1`) si recorre al revés?** Porque al ir de derecha a izquierda por arriba el territorio sigue quedando a la izquierda. Las dos cadenas recorren el borde en sentido antihorario y en ese sentido todo vértice real es un giro a la izquierda.
2. **¿Por qué no se repiten puntos al unir?** El primer y el último punto ordenados (el más a la izquierda y el más a la derecha) siempre están en las dos cadenas: el último de la inferior es el primero de la superior y viceversa. Por eso se copia cada cadena sin su último punto.
3. **¿Por qué importa el orden de los vértices del polígono?** Para dibujarlo se unen los vértices en el orden de la lista. La inferior va de izquierda a derecha por abajo y la superior vuelve de derecha a izquierda por arriba, así que la lista da una vuelta antihoraria sin cruzarse. Si los ordenáramos por x, el dibujo saltaría de abajo a arriba y los lados se cruzarían.
4. **¿Qué pasa si todos los avistamientos están en línea recta?** Los colineales se descartan (`giro` 0 no es 1), así que cada cadena queda con los dos extremos. El polígono tiene 2 vértices: es un segmento. La web lo explica en lugar de dibujar un polígono vacío.
5. **¿Cómo sabe la web qué avistamientos quedaron adentro, si JavaScript no calcula nada?** El C++ manda la lista de vértices (pasos `vertice` y `"poligono"` en el JSON). Todo avistamiento que no está en esa lista quedó dentro o sobre el borde. JS solo revisa si la posición está en la lista: no hace ninguna cuenta geométrica.

## 8. Para practicar sin mirar

- ¿Qué cadena superior sale con (0,0), (2,2), (4,0)? ¿Y el polígono?
- ¿Cuántas veces como máximo puede ejecutarse `pop_back()` en toda la cadena superior con n puntos?
- Si cambiaras `giro == 1` por `giro >= 0`, ¿qué pasaría con un avistamiento que está justo sobre un lado del territorio?
