# CLAUDE.md: Comándalo Tú

Guía para Claude (el de Rodrigo y el de Ernesto). Léela antes de tocar el repo.
Haz SOLO el commit que te toca y no adelantes el del compañero.

## Idea completa

Proyecto de Algorítmica 2 (UPB), grupo de 2: Rodrigo y Ernesto. Cada uno usa su propio Claude. Tema militar, tres problemas:
1. Union Find. Red de comunicaciones: a medida que se instalan enlaces de radio entre unidades, el sistema determina qué unidades quedaron conectadas al cuartel general (unidad 0) y cuáles están aisladas.
2. Búsqueda binaria en la respuesta. Convoy: calcular la capacidad mínima que debe tener cada camión para abastecer a todas las bases, en orden, con un número limitado de viajes.
3. Convex Hull. Territorio enemigo: estimarlo desde los puntos de avistamiento reportados por los exploradores, calculando el polígono que delimita la zona que probablemente controla el enemigo.

El profe preguntará por los algoritmos y por el proyecto (cómo se conecta la interfaz con el C++).
El código debe ser legible a simple vista, con uno que otro comentario para no perder el hilo.

## Rúbrica (objetivo: Excelente en todo)

Repositorio:
- Algoritmos y estructuras (60%): 3 algoritmos que resuelven correctamente 3 situaciones prácticas.
- Interfaz (20%): apoya el ingreso de datos o situaciones.
- Animaciones (20%): la interfaz muestra correctamente cómo funciona cada algoritmo.

Presentación y defensa:
- Exposición (40%): fluida, no memorizada.
- Defensa (40%): responder sobre la implementación del algoritmo y del proyecto.
- Complejidad (20%): explicar el porqué de la complejidad de uno de los algoritmos.

## Reparto de commits

Se alternan. Cada uno hace un algoritmo completo y la mitad del Convex Hull.
1. Rodrigo: repo, estructura, base web y Union Find completo (algoritmo, interfaz y animación). HECHO
2. Ernesto: búsqueda binaria completa (algoritmo, interfaz y animación). HECHO
3. Rodrigo: Convex Hull: ordenar puntos y cadena inferior, con su animación (puntos por clic en el mapa). HECHO
4. Ernesto: Convex Hull: cadena superior y unir las cadenas en el polígono; integración y pulido final. HECHO
5. Ernesto (acordado con Rodrigo): correcciones tras probar la web: el Convex Hull termina en el polígono y se simplifican los textos del convoy y la red. HECHO
6. Ernesto (acordado con Rodrigo): la web ya no explica los problemas y la entrada de datos es más corta (etiqueta, placeholder y pista por campo). HECHO

## Reglas de código C++

Material de referencia: https://github.com/rodo-code/Algoritmica-2-2026
(Clase-03-UnionFind, Tema-04-Matematicas/BusquedaBinaria.cpp, Tema-05-GeometriaComputacional).
- Estilo del profe: `using namespace std`, `vector`, `struct Punto`, funciones como `inicializar`, `buscar`, `unir`, `factibilidad`, `obtener_respuesta`, `producto_cruz`, `orientacion`; bucles `for` clásicos y `for(int x : v)`.
- Solo librerías, tipos, estructuras de control y técnicas del material. Nada de C++ moderno avanzado, STL compleja, punteros inteligentes, lambdas ni librerías externas. Hay que poder defender cada línea.
- Si algo necesario no está en el repo del profe (p. ej. Convex Hull), usar la forma más simple y explicarla en apuntes/. `sort` aparece en Tema-02-Grafos/Clase09-MST.cpp.
- Única excepción: el puente con Emscripten (`web/puente.cpp`), que puede usar `istringstream`, `ostringstream` y `extern "C"`.
- Nombres completos y descriptivos en español (`cantidadBases`, `capacidadMinima`). Evitar x, aux, tmp, cont, arr; i y j solo en bucles evidentes.
- Comentarios mínimos: solo bloques clave o reglas del problema.
- Código completo, listo para compilar y probar.

## Decisiones técnicas

- Los algoritmos viven solo en C++ (`algoritmos/`, un archivo por problema, sin `main`) y se compilan a WebAssembly con Emscripten. JavaScript solo dibuja: no reimplementa ningún algoritmo.
- El C++ registra pasos con una línea: `registrar_paso("tipo", a, b, c);` (ver formato abajo).
- Web estática en `docs/` (GitHub Pages), HTML + CSS + JS sin frameworks. Estética de centro de mando: mapa táctico oscuro, legible al proyectar.
- Cada módulo: ingreso manual, ejemplo precargado, validación, botones Reproducir/Pausar, Anterior, Siguiente, Reiniciar, control de velocidad y texto que explica el paso actual.
- Animaciones: Union Find muestra enlaces, representantes, árbol y unidades conectadas/aisladas; búsqueda binaria muestra izq, mid, der y el reparto por viajes; Convex Hull muestra cada punto probado, el giro y los descartados.
- El Convex Hull termina en el polígono del territorio, que es lo que dice la encuesta que se le mandó al profe. No agregar cálculos que la encuesta no pide.
- Textos de la interfaz: la web NO explica los problemas (lo hacemos en la exposición). El panel de datos tiene un título corto ("Datos de la red", "Datos del convoy", "Avistamientos") y cada campo lleva etiqueta de 1 a 3 palabras, placeholder con un ejemplo real y una pista de una línea (`<small class="pista">` con `aria-describedby`) con el formato y los límites. Los errores son cortos y dicen qué arreglar ("Línea 2: escribe dos números, como 0 3."). Se quedan la explicación de cada paso de la animación (con izq, mid, der, representante, buscar acompañados de una frase simple) y la respuesta final de una línea.

## Estructura

```
algoritmos/pasos.h            struct Paso, vector<Paso> pasos, registrar_paso(...)
algoritmos/union_find.cpp     problema 1 (sin main)
algoritmos/convoy.cpp         problema 2 (sin main)
algoritmos/territorio.cpp     problema 3 (sin main): ordenar, cadenas inferior y superior y polígono
web/puente.cpp                extern "C": texto de entrada -> algoritmo -> JSON
pruebas/prueba_*.cpp          make test las compila y corre todas
docs/index.html               portada con el mapa y las 3 operaciones
docs/red.html                 módulo 1 (Union Find)
docs/convoy.html              módulo 2 (búsqueda binaria)
docs/territorio.html          módulo 3 (Convex Hull; avistamientos por clic en el mapa)
docs/css/estilos.css          colores y componentes compartidos
docs/img/emblema-*.webp       emblema del proyecto (barra y portada); eslogan: "Este es el barrio de los militares"
docs/js/motor.js              carga el WebAssembly; ejecutar_en_cpp(nombre, texto)
docs/js/reproductor.js        crear_reproductor(contenedor, mostrarPaso): controles compartidos
docs/js/mapa.js               dibujar_fondo_mapa(svg): mapa 1000x700 con cuadrícula A-J / 1-7
docs/js/red.js                dibujo del módulo 1
docs/js/convoy.js             dibujo del módulo 2
docs/js/territorio.js         dibujo del módulo 3 (cadenas y polígono relleno)
docs/js/comandalotu.js        GENERADO por make web (se sube al repo)
apuntes/                      explicaciones para la defensa
```

## Comandos

```
make test     pruebas en consola con g++ (deben decir PASA)
make web      em++ web/puente.cpp -> docs/js/comandalotu.js (SINGLE_FILE)
make servir   python3 -m http.server 8000 --directory docs
```
Terminado = `make test` y `make web` pasan, la animación coincide con un ejemplo resuelto a mano y el autor puede explicar el código.

## Formato de los pasos (común a los 3 módulos)

C++ (`algoritmos/pasos.h`):
```cpp
struct Paso{ string tipo; double valorA, valorB, valorC; };
registrar_paso("visitar", unidad, representante[unidad], 0);
```
JSON que recibe la web:
```json
{"pasos":[{"tipo":"inicializar","a":10,"b":0,"c":0}, ...], "...resultado del módulo...": [...]}
```
Si la entrada es inválida, el puente devuelve `{"error":"mensaje"}`.
- `tipo` es un texto corto en minúsculas con guion bajo.
- `a`, `b`, `c` son números; su significado depende del tipo y se documenta en el `.cpp` del módulo y en su `.js`.
- La función del algoritmo hace `pasos.clear()` al empezar.

Tipos del Union Find: `inicializar(n)`, `enlace(numero, a, b)`, `visitar(unidad, representante)`, `comprimir(unidad, raiz)`, `unir(raizHija, raizPadre, tamanioNuevo)`, `subir_rango(raiz, rangoNuevo)`, `ya_conectadas(a, b, raiz)`, `verificar(raizCuartel)`, `resultado(unidad, 1|0)`.

Tipos del convoy: `inicializar(cantidadBases, viajesPermitidos)`, `limites(izq, der)`, `probar(izq, mid, der)`, `nuevo_viaje(numeroViaje, base, capacidad)`, `cargar(base, cargaEnCamion, numeroViaje)`, `factible(capacidad, viajesUsados, 1|0)`, `mover_der(izq, mid, der)`, `mover_izq(izq, mid, der)`, `respuesta(capacidadMinima)` (después se repite `factibilidad` con la respuesta para mostrar el reparto final).

Tipos del territorio (las posiciones son índices en la lista YA ORDENADA, que el puente devuelve en `puntos`): `inicializar(cantidad)`, `ordenar(posicion, numeroAvistamiento)`, `fase(1|2)` (1 = cadena inferior, 2 = superior), `probar(actual)`, `giro(penultimo, ultimo, orientacion)`, `descartar(ultimo)`, `agregar(actual)`, `cadena_lista(fase, tamanio)`, `unir_cadenas(tamanioInferior, tamanioSuperior)`, `vertice(posicion, numeroVertice)`, `poligono_listo(cantidadVertices)`. El puente también devuelve `poligono` (posiciones de los vértices en sentido antihorario).

## Cómo agregar un módulo (commits 2, 3 y 4)

1. `algoritmos/<problema>.cpp`: `#include "pasos.h"`, funciones del algoritmo con `registrar_paso`, sin `main`. Nombres que no choquen con los otros módulos (todos se incluyen en el mismo puente).
2. `web/puente.cpp`: `#include` del nuevo `.cpp` y una función `extern "C"` con `EMSCRIPTEN_KEEPALIVE`, que recibe `const char*` y devuelve `const char*` (JSON guardado en `respuestaJson`).
3. `pruebas/prueba_<problema>.cpp` con casos resueltos a mano (la función `verificar` imprime PASA/FALLA y `main` devuelve la cantidad de fallas). `make test` la toma sola.
4. `docs/<modulo>.html`: copiar la estructura de `red.html` (barra, `aviso-motor`, paneles, consola con `data-accion`) y los scripts en este orden: `motor.js`, `comandalotu.js`, `mapa.js`, `reproductor.js`, `<modulo>.js`.
5. `docs/js/<modulo>.js`: validar entrada, armar el texto, `ejecutar_en_cpp(...)`, `crear_reproductor(...)` y una función `mostrar_paso(indice)` que solo dibuja.
6. `make test && make web`, y subir también `docs/js/comandalotu.js`.
7. Explicación de defensa en `apuntes/commitN-<tema>.md`.

## Git

- Antes de empezar: `git pull`. Cada uno sube su commit con su propia cuenta.
- Claude solo hace commit y push si el autor del commit se lo pide explícitamente, y con la identidad de Git de ese autor. Si no, propone el mensaje y los comandos.
- Mensajes en español, en imperativo: `Agrega búsqueda binaria del convoy con animación`.
