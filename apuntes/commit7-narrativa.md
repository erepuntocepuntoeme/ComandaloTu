# Commit 7: base de la narrativa y misión del convoy

Cada módulo cuenta su problema de dos formas: como una operación militar (pestaña **Misión**) y con las variables del algoritmo (pestaña **Algoritmo**, la de siempre). No cambia el C++, ni el puente, ni las pruebas.

## La idea que hay que poder defender
- **Las dos pestañas dibujan los mismos pasos.** El C++ registra los pasos una sola vez (`registrar_paso`). El reproductor es uno solo y llama a `mostrar_paso(indice)`, que dibuja solo la vista visible. Al cambiar de pestaña se vuelve a dibujar el mismo índice. Si pausas en el paso 37 y cambias de pestaña, ves el paso 37 en la otra vista.
- **JS no decide nada.** La misión no compara cargas ni calcula si alcanzan los viajes. Lee lo que ya dijo el C++:
  - `probar` → el intendente saca el camión `mid`;
  - `cargar` → el camión llega a esa base;
  - `factible` → misión cumplida o simulacro fallido;
  - `mover_izq` / `mover_der` → se apaga media fila del garaje.
- **La bitácora narra, no explica.** Hay un mensaje por paso, con una hora ficticia (06:00, 06:01…: un minuto por paso). Se ven los últimos 8 mensajes.

## Archivos compartidos (Rodrigo los usa en el commit 8)
| Archivo | Qué hace |
|---|---|
| `pestanas.js` | `crear_pestanas(contenedor, alCambiar)`. Pestañas accesibles (`role="tab"`, `aria-selected`, flechas del teclado). Oculta y muestra las vistas con `hidden`. |
| `bitacora.js` | `crear_bitacora(elemento)`. Recibe un mensaje por paso y muestra los de 0..indice, con el último resaltado. |
| `iconos.js` | `dibujar_icono(padre, nombre, x, y, color, tamanio)`. Íconos SVG hechos con rectángulos, círculos y paths: camión, bases, unidades, antena, dron y puestos enemigos. |
| `nombres.js` | `nombre_clave(indice)` ("Cóndor 1") y `nombre_base(indice)` ("Illimani"). El mismo índice siempre da el mismo nombre. |

## Operación Suministro (convoy)
| Algoritmo | En la misión |
|---|---|
| bases y cargas | bases con tipo (puesto de montaña, hospital, base aérea), nombre y toneladas |
| rango `izq..der` | **garaje**: un camión por cada capacidad posible, de izquierda a derecha |
| `limites` | el más chico carga la base más pesada; el más grande lleva todo en un viaje |
| `probar(mid)` | el intendente saca el camión del medio; en la fila queda un hueco |
| `factibilidad` | simulacro: el camión recorre el camino de montaña base por base y vuelve al depósito cuando se llena |
| `factible` | "Bastó con 3 viajes: misión cumplida" o "Base Uyuni sin suministros: faltan viajes" |
| `mover_izq` / `mover_der` | la mitad descartada del garaje se apaga de golpe |
| `respuesta` | el camión elegido hace sus viajes; al final aparece el **parte de situación** |

Con el ejemplo `4 8 3 6 5 2 7` y 3 viajes, el parte dice: *Camión asignado: 14 t. Viaje 1: Illimani y Sajama (12 t). Viaje 2: Huayna Potosí, Tunari y Chacaltaya (14 t). Viaje 3: Uyuni y Titicaca (9 t).* Es la misma respuesta de la vista Algoritmo.

## Detalles
- El camión se desliza a la base siguiente con una transición CSS. Si vuelve al depósito o salta (Anterior, cambio de pestaña), aparece directo. Con `prefers-reduced-motion` no hay deslizamiento ni destello.
- Con más de 30 capacidades posibles (cargas grandes), el garaje se dibuja como una franja en lugar de camiones sueltos.
- Sin sonido.

## Preguntas probables
- **¿La misión hace otro cálculo?** No. `mensaje_de_mision(paso, estado)` y `dibujar_mision(estado, indice)` solo leen `paso.a`, `paso.b`, `paso.c` y el estado que arma `estado_hasta(indice)` copiando los pasos.
- **¿Por qué no se pierde el paso al cambiar de pestaña?** Porque el índice vive en el reproductor, que es uno solo. `convoy.js` guarda `indiceMostrado` y `redibujar()` lo vuelve a mostrar en la vista nueva.
- **¿Cambia la complejidad?** No. El algoritmo sigue siendo O(n · log(suma de cargas)). Dibujar es aparte y no cambia lo que hace el C++.
