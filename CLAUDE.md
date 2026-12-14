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
7. Ernesto: base compartida de la narrativa (pestañas Misión/Algoritmo, bitácora de radio, íconos, nombres) y misión del convoy ("Operación Suministro"). HECHO
8. Rodrigo: revisa el commit 7 y hace las misiones de la red ("Operación Enlace") y del territorio ("Operación Niebla") con esa base. HECHO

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
- Narrativa: cada módulo tiene dos pestañas, "Misión" (se abre primero) y "Algoritmo" (la vista de siempre, sin cambios). Las dos dibujan los MISMOS pasos del C++ con el MISMO reproductor: si se pausa en el paso 37 y se cambia de pestaña, se ve el paso 37 en la otra vista. El panel de datos y los controles son comunes. La misión es solo otra forma de dibujar: no se toca el C++, ni el puente, ni las pruebas, y en JS no se decide nada del algoritmo (no se compara, no se calcula factibilidad, no se busca la raíz): solo se leen los pasos y el estado de `estado_hasta(indice)`. La bitácora de radio NARRA la operación ("El intendente saca el camión de 21 t"), no explica el problema. Sin sonido. Al terminar, la vista Misión muestra un "Parte de situación" de 1 a 3 líneas. Íconos dibujados en código (sin imágenes externas) y nombres deterministas por índice. Todo movimiento interpolado respeta `prefers-reduced-motion`.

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
docs/js/pestanas.js           crear_pestanas(contenedor, alCambiar): pestañas Misión / Algoritmo (compartido)
docs/js/bitacora.js           crear_bitacora(elemento): bitácora de radio con hora ficticia (compartido)
docs/js/iconos.js             dibujar_icono(...) e icono_en_svg(...): íconos SVG de las misiones (compartido)
docs/js/nombres.js            nombre_clave(indice) y nombre_base(indice): nombres deterministas (compartido)
docs/js/mision_convoy.js      vista Misión del módulo 2 ("Operación Suministro"); modelo para las otras misiones
docs/js/mision_red.js         vista Misión del módulo 1 ("Operación Enlace")
docs/js/mision_territorio.js  vista Misión del módulo 3 ("Operación Niebla")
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

## Cómo agregar la misión a un módulo (commit 8)

Modelo completo: `docs/convoy.html` + `docs/js/mision_convoy.js` + la integración en `docs/js/convoy.js` (buscar `pestanas`, `bitacora`, `mision`).

### API compartida

- `crear_pestanas(contenedor, alCambiar)` (`pestanas.js`). `contenedor` es un `role="tablist"` con botones `role="tab"`; cada botón lleva `data-pestana="mision"|"algoritmo"` y `aria-controls` con los id de TODO lo que muestra esa vista, separados por espacios (se ocultan con `hidden`). La primera pestaña del HTML se abre al cargar, sin llamar a `alCambiar`. Teclado: flechas, Inicio y Fin (no mueven el reproductor). Devuelve `{ actual(), elegir(nombre) }`; `alCambiar(nombre)` se llama cada vez que cambia la vista.
- `crear_bitacora(elemento)` (`bitacora.js`). `elemento` es un `<ol class="bitacora">`. Devuelve `{ cargar(mensajes), mostrar(indice), vaciar(), ultimo(indice) }`. `mensajes` es UNA lista con un mensaje por paso (texto corto con `<b>` opcional, o `null` si ese paso no dice nada). `mostrar(indice)` deja los últimos 8 mensajes de los pasos 0..indice, el más reciente resaltado, con la hora `hora_ficticia(paso)` (paso 0 = 06:00, +1 minuto por paso). `ultimo(indice)` devuelve `{ hora, texto }` para la narración grande bajo los controles.
- `dibujar_icono(padre, nombre, x, y, color, tamanio)` (`iconos.js`) agrega un `<g class="icono icono-<nombre>">` al svg `padre`, centrado en (x, y), de `tamanio` unidades del mapa. `icono_en_svg(nombre, color)` da un `<svg class="icono-suelto">` para leyendas. Nombres: convoy `camion`, `caja`, `deposito`, `puesto_montana`, `hospital_campana`, `base_aerea`; red `infanteria`, `blindados`, `artilleria`, `sanidad`, `antena`; territorio `dron`, `enemigo_blindado`, `enemigo_campamento`, `enemigo_artilleria`, `enemigo_observacion`. Rectángulo = fuerza propia, rombo = enemigo. El color va como `"var(--conectada)"`, etc.
- `nombre_clave(indice, numero)` (`nombres.js`): "Cóndor 1", "Puma 2"…; `numero` vale `indice + 1` si se omite. `nombre_base(indice)`: "Illimani", "Sajama"… El mismo índice siempre da el mismo nombre.
- CSS ya listo en `estilos.css`: `.modulo-con-mision` (agrega la fila de pestañas al grid), `.pestanas`, `.bitacora`, `.bitacora-hora`, `.consola-mision`, `.parte`, `.leyenda-iconos`, `[hidden]`. Las clases propias de cada misión van en su bloque (`/* Misión del convoy */` como modelo).

### Pasos para red.html y territorio.html

1. HTML (`docs/<modulo>.html`), copiando de `convoy.html`:
   - `<main class="modulo modulo-con-mision">`.
   - Después del panel de datos, el `<div class="pestanas" id="pestanas" role="tablist" aria-label="Vista">` con los dos botones (`pestana-mision` primero).
   - Nuevos `<section class="panel panel-mapa" id="vista-mision-mapa" role="tabpanel" aria-labelledby="pestana-mision"><svg id="mapa-mision" role="img" aria-label="..."></svg></section>` y `<section class="panel panel-arbol" id="vista-mision-lateral">` con `<h2>Bitácora de radio</h2>`, `<ol class="bitacora" id="bitacora"></ol>` y `<ul class="leyenda leyenda-iconos" id="leyenda-mision">`.
   - Al mapa y al panel lateral que ya existen: `id="vista-algoritmo-mapa"` (con `role="tabpanel" aria-labelledby="pestana-algoritmo"`) e `id="vista-algoritmo-lateral"`.
   - En la consola, antes de `consola-cuerpo`: `<div class="consola-mision" id="vista-mision-texto"><p class="explicacion" id="narracion" aria-live="polite"></p><div class="parte" id="parte" hidden></div></div>`; y `id="vista-algoritmo-texto"` en `consola-cuerpo`.
   - Scripts: `motor.js`, `comandalotu.js`, `mapa.js`, `reproductor.js`, `pestanas.js`, `bitacora.js`, `iconos.js`, `nombres.js`, `mision_<modulo>.js`, `<modulo>.js`.
2. `docs/js/mision_<modulo>.js` con las mismas funciones que `mision_convoy.js` (cada página carga solo una misión, así que los nombres pueden repetirse):
   - `preparar_mision()`: `dibujar_fondo_mapa(mapaMision)`, capa que se borra en cada paso y leyenda con `icono_en_svg`.
   - `mensaje_de_mision(paso, estado)`: un `if` por tipo de paso que devuelve el texto o `null`. Solo LEE `paso.a/b/c` y el estado.
   - `mensajes_de_mision()`: arma la lista para `bitacora.cargar` (`mensaje_de_mision(pasos[i], estado_hasta(i))`).
   - `dibujar_mision(estado, indice)`: dibuja el paso (indice `-1` = modo edición, sin pasos), luego `bitacora.mostrar(indice)` y `narrar(estado, indice)`.
   - `narrar(estado, indice)`: narración grande y, en el último paso, el parte (`<h3>Parte de situación</h3><p>...</p>`).
   - Si algo se desliza entre pasos (pulso de señal, dron): transición CSS en un `<g>` que NO se borra, clase `sin-transicion` cuando salta, y la regla en `@media (prefers-reduced-motion: reduce)`.
3. Integración en `docs/js/<modulo>.js` (5 cambios, igual que en `convoy.js`):
   - `var indiceMostrado = -1;` y, después de `crear_reproductor`, `var pestanas = crear_pestanas(document.getElementById("pestanas"), redibujar);`.
   - `mostrar_paso(indice)`: guarda `indiceMostrado = indice`; si `pestanas.actual() === "mision"` llama `dibujar_mision(estado, indice)` y sale; si no, dibuja la vista Algoritmo como siempre.
   - `redibujar()`: si hay pasos, `mostrar_paso(indiceMostrado)`.
   - `ejecutar()`: `bitacora.cargar(mensajes_de_mision())` antes de `reproductor.cargar(...)`.
   - `volver_a_edicion()`: `indiceMostrado = -1`, `bitacora.vaciar()` y también `dibujar_mision(estado, -1)`. Y `preparar_mision()` antes del primer `volver_a_edicion()`.
4. Territorio: los avistamientos se marcan por clic en el mapa. Como la Misión se abre primero, registrar el mismo manejador de clic también en `mapa-mision` (los dos usan el viewBox 1000x700 de `dibujar_fondo_mapa`, así que `punto_del_clic` sirve igual).
5. Probar: el paso N se ve igual en las dos pestañas al cambiar, la bitácora y el parte con nombres, datos propios y datos inválidos, ancho de celular. `make test && make web` siguen pasando (el C++ no cambia).

### Misiones del commit 8 (especificación acordada)

Operación Enlace (red): Quiénes = unidades con ícono por tipo y nombre clave; unir = ingenieros tienden la antena y un pulso de señal viaja por el enlace; representante = la unidad que coordina la frecuencia, todo el grupo toma su color de canal; buscar = el mensaje sube por la cadena de mando ("Puma 2 → Cóndor 1 → CG"); compresión = la unidad anota la frecuencia directa del jefe; redundante = "Enlace de respaldo: ya estaban en el mismo canal"; resultado = las aisladas con estática y "sin señal"; parte: "En línea: 8. Sin señal: Lince 8, Lince 9".

Operación Niebla (territorio): Quiénes = puestos enemigos con tipo (blindado, campamento, artillería, observación), el explorador que lo reportó y la hora de la bitácora; ordenar = el analista ordena los reportes de oeste a este; idea clave = un DRON recorre el borde y ANOTA EN SU REGISTRO LAS COORDENADAS de la línea de frente (la cadena es su lista de coordenadas; NO hay banderines); orientacion = el dron comprueba el giro ("a la izquierda: es frontera" / "a la derecha: queda adentro"); descartar = el dron tacha la última coordenada de su registro ("quedó tras las líneas enemigas"); colineal = "en la misma línea: el dron tacha la coordenada"; resultado = fuera del polígono se despeja la niebla y adentro queda la zona hostil; parte: "Zona hostil delimitada por 7 puestos. 4 puestos quedan dentro." Sin área.

Notas de la implementación (commit 8):
- Red: la cadena de mando de cada `buscar` se dibuja con los pasos `visitar` desde el último `enlace`/`verificar`/`resultado` (flechas ámbar). El color de canal sale de `color_unidad` de `red.js`, igual que en la vista Algoritmo. La antena junto a una unidad marca a la raíz de un grupo (coordina el canal).
- Territorio: el registro del dron (panel lateral) es `estado.cadenas[fase]`; en la fase 3 muestra `estado.poligono`. La niebla es un `feTurbulence` en `defs`. El clic para marcar puntos funciona en los dos mapas (`agregar_con_clic` usa `evento.currentTarget`).

## Git

- Antes de empezar: `git pull`. Cada uno sube su commit con su propia cuenta.
- Claude solo hace commit y push si el autor del commit se lo pide explícitamente, y con la identidad de Git de ese autor. Si no, propone el mensaje y los comandos.
- Mensajes en español, en imperativo: `Agrega búsqueda binaria del convoy con animación`.
