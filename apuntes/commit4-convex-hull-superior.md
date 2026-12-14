# Commit 4: Convex Hull, cadena superior, polígono y área (territorio enemigo)

Sigue a `commit3-convex-hull-inferior.md` (ordenar y cadena inferior). Aquí se termina el algoritmo.

## 1. Lo que faltaba

Con la cadena inferior tenemos el borde de abajo del territorio. Faltan tres cosas:
1. **Cadena superior:** el borde de arriba.
2. **Unir** las dos cadenas en un solo polígono, sin repetir puntos.
3. **Área** del polígono en km², con la fórmula de `area()` de Poligono.cpp del profe.

## 2. Cadena superior

Es el mismo recorrido que la inferior, pero **de derecha a izquierda**: `actual` va desde `puntos.size()-1` hasta `0`.

¿Por qué sirve la misma regla (solo se queda un giro antihorario)? Si caminas por el borde de arriba de derecha a izquierda, el territorio queda a tu izquierda y para no salirte siempre doblas a la izquierda. Es el mismo caso que caminar por abajo de izquierda a derecha. Juntas, las dos cadenas dan una vuelta completa al territorio **en sentido antihorario**.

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

## 4. Área: fórmula de la lazada (`area()` de Poligono.cpp)

```cpp
double area(vector<Punto> poligono){
    ...
    for(int i=0;i<cantidadVertices;i++){
        double cruz = producto_cruz(poligono[i], poligono[(i+1)%cantidadVertices]);
        areaAcumulada += cruz;
    }
    return abs(areaAcumulada)/2;
}
```

- `producto_cruz(Vi, Vi+1) = xi·yi+1 − yi·xi+1` es el **doble del área (con signo) del triángulo formado por el origen (0,0), Vi y Vi+1**.
- Al recorrer el borde, los triángulos de los lados que "giran" antihorario visto desde el origen suman y los que giran horario restan. Lo que sobra por fuera del polígono se cancela y queda solo el doble del área del polígono. Por eso se divide entre 2.
- `(i+1)%cantidadVertices`: el último vértice se une con el primero (cierra el polígono).
- `abs`: si el polígono viniera en sentido horario la suma sería negativa. El nuestro es antihorario y sale positiva, pero `abs` lo deja correcto en cualquier caso (igual que en el código del profe).

| Lado | Cuenta | Producto cruz | Suma |
|---|---|---|---|
| v0 → v1: (10,20) → (25,8) | 10·8 − 20·25 | −420 | −420 |
| v1 → v2: (25,8) → (65,4) | 25·4 − 8·65 | −420 | −840 |
| v2 → v3: (65,4) → (80,18) | 65·18 − 4·80 | 850 | 10 |
| v3 → v4: (80,18) → (90,40) | 80·40 − 18·90 | 1580 | 1590 |
| v4 → v5: (90,40) → (55,55) | 90·55 − 40·55 | 2750 | 4340 |
| v5 → v6: (55,55) → (30,50) | 55·50 − 55·30 | 1100 | 5440 |
| v6 → v0: (30,50) → (10,20) | 30·20 − 50·10 | 100 | 5540 |

**Área = |5540| / 2 = 2770 km².** Las coordenadas están en km, así que el área sale en km².

Los dos primeros lados restan porque, vistos desde el origen, se recorren en sentido horario (van hacia la derecha y bajan). En la animación el triángulo de cada lado se pinta gris cuando resta y amarillo cuando suma.

## 5. El código nuevo, bloque por bloque (`algoritmos/territorio.cpp`)

- **Globales nuevas:**
  - `verticesTerritorio`: posiciones (en `puntos`) de los vértices del polígono.
  - `areaTerritorio`: el área en km².
- **`construir_cadena_superior()`:** copia exacta de `construir_cadena_inferior()`. Solo cambian tres cosas:
  - el `for` va al revés: `for(int actual=(int)puntos.size()-1;actual>=0;actual--)`;
  - registra `fase` 2;
  - registra `cadena_lista` 2.

  Se castea `puntos.size()` a `int` porque `size()` es sin signo. Con `actual>=0` y un `actual` sin signo, el bucle nunca terminaría.
- **`unir_cadenas(inferior, superior)`:** dos `for` que van de `0` a `size()-1` sin incluir el último, y hacen `push_back` en `vertices`.
  - Se escribe `(int)inferior.size()-1`: primero se castea y luego se resta, para que una cadena vacía dé −1 y no un número sin signo gigante.
  - Registra `unir_cadenas(tamanioInferior, tamanioSuperior)` y un `vertice(posicion, numeroVertice)` por cada vértice.
- **`area(poligono)`:** la de Poligono.cpp con nombres completos (`cantidadVertices`, `areaAcumulada`) y un `registrar_paso("sumar_area", i, cruz, areaAcumulada)` por lado. Necesita `#include <cmath>` para `abs` con `double`, igual que el profe.
- **`territorio_enemigo(avistamientos)`:** después de las dos cadenas:
  1. une las cadenas;
  2. arma un `vector<Punto>` con `for(int posicion : verticesTerritorio)` (la función del profe recibe puntos, no posiciones);
  3. calcula el área y registra `area_total(area, cantidadVertices)`.

### Casos borde (en `pruebas/prueba_territorio.cpp`)
- **Todos colineales** (1,1) (2,2) (3,3) (4,4): cada cadena se queda con los dos extremos y el polígono es el segmento (1,1) (4,4). Área 0.
- **Cuadrado** (0,0) (5,0) (5,5) (0,5): el polígono tiene los 4 puntos y el área es 25.
- **Cuadrado con un punto adentro y dos sobre los lados:** ninguno de esos tres es vértice. Los de los lados salen por ser colineales. Área 100.
- **Triángulo** (0,0) (4,0) (0,3): los tres son vértices. Área 4·3/2 = 6.
- **Los puntos del main de Poligono.cpp:** `area()` da 17.5, igual que el programa del profe. Si se pasan por el Convex Hull, (2,1) desaparece porque está en la recta de (0,2) a (4,0), y el área sigue siendo 17.5.

## 6. Cómo se conecta con la web

```
territorio.js arma "N\nx y\n..." → ejecutar_en_cpp("ejecutar_territorio", texto)
puente.cpp: istringstream → territorio_enemigo(...) → JSON:
  {"pasos":[...], "puntos":[...], "cadenaInferior":[...], "cadenaSuperior":[...],
   "poligono":[0,1,7,9,10,6,2], "area":2770}
territorio.js: el reproductor recorre los 118 pasos y mostrar_paso(i) solo dibuja
```

- **`numero_a_json` en el puente:** escribe el área con `ostringstream`, que pone `2770` o `4.5`. `to_string` habría escrito `2770.000000`.
- **JS no calcula nada del algoritmo:**
  - `vertice` hace `push` porque el C++ hizo `push_back`.
  - Cada `sumar_area` trae el producto cruz y la suma ya calculados por el C++.
  - El área que se muestra es la de `area_total`.
  - JS solo escribe la cuenta "10·8 − 20·25" como texto, para que se lea.
- **Lo que se ve en la fase 3:**
  - Al unir, el polígono se va trazando en rojo sobre las dos cadenas, vértice por vértice. La tabla marca `v0`, `v1`, …
  - Al sumar el área, la zona enemiga aparece rellena de rojo translúcido. Se resaltan el lado actual y su triángulo con el origen O (0,0) (amarillo si suma, gris si resta), con el valor del producto cruz.
  - Al final, la etiqueta "Territorio enemigo: 2770 km²". Los avistamientos que quedaron adentro se ven en gris y la tabla dice "adentro".

## 7. Complejidad total del Convex Hull: O(n log n)

| Parte | Costo | Por qué |
|---|---|---|
| Ordenar | O(n log n) | `sort` (introsort) |
| Cadena inferior | O(n) | amortizado: cada punto entra a la pila una vez y sale como máximo una vez |
| Cadena superior | O(n) | el mismo argumento, en el otro sentido |
| Unir | O(h) ≤ O(n) | h = vértices del polígono; se recorre cada cadena una vez |
| Área | O(h) ≤ O(n) | un producto cruz por lado |

**Total: O(n log n) + O(n) + O(n) + O(n) + O(n) = O(n log n).** Lo que domina es ordenar. Memoria: O(n).

El `while` dentro del `for` no lo vuelve O(n²). En una cadena hay n `push_back` (uno por punto) y, como no se puede sacar más de lo que entró, como mucho n `pop_back`. Cada vuelta del `while` o saca un punto o termina con `break`, una vez por punto. En total son como mucho 2n revisiones de giro por cadena, aunque un solo punto pueda provocar muchas salidas seguidas (en el ejemplo, P7 en la inferior provoca 3).

Con el ejemplo: 15 giros en la inferior y 14 en la superior, para n = 11. Ambos están por debajo de 2n = 22.

## 8. Cinco preguntas probables

1. **¿Por qué la cadena superior usa la misma condición (`giro == 1`) si recorre al revés?** Porque al ir de derecha a izquierda por arriba el territorio sigue quedando a la izquierda. Las dos cadenas recorren el borde en sentido antihorario y en ese sentido todo vértice real es un giro a la izquierda.
2. **¿Por qué no se repiten puntos al unir?** El primer y el último punto ordenados (el más a la izquierda y el más a la derecha) siempre están en las dos cadenas: el último de la inferior es el primero de la superior y viceversa. Por eso se copia cada cadena sin su último punto.
3. **¿Por qué la fórmula del área funciona y por qué se divide entre 2?** Cada producto cruz Vi × Vi+1 es el doble del área con signo del triángulo (origen, Vi, Vi+1). Al dar la vuelta, las partes fuera del polígono se suman y se restan y se cancelan. Queda el doble del área, de ahí el `/2`. `abs` corrige el signo si el polígono viniera en sentido horario.
4. **¿Qué pasa si todos los avistamientos están en línea recta?** Los colineales se descartan (`giro` 0 no es 1), así que cada cadena queda con los dos extremos. El polígono es un segmento de 2 vértices y el área da 0: P0×P1 + P1×P0 = 0. La web lo explica en lugar de dibujar un polígono vacío.
5. **¿Cómo sabe la web el área si JavaScript no la calcula?** El C++ registra `sumar_area(i, cruz, suma)` por cada lado y `area_total(area, vértices)` al final, y el puente devuelve también `"area"` en el JSON. JS solo pinta el triángulo del lado `i` y escribe los números que recibió.

## 9. Para practicar sin mirar

- ¿Qué cadena superior sale con (0,0), (2,2), (4,0)? ¿Y el polígono?
- Si el polígono estuviera en sentido horario, ¿qué signo tendría la suma y qué línea lo arregla?
- ¿Cuántas veces como máximo puede ejecutarse `pop_back()` en toda la cadena superior con n puntos?
