# Comándalo Tú

Proyecto de Algorítmica 2 (UPB). Un centro de mando militar donde tres problemas se resuelven con algoritmos en C++ y se animan paso a paso en una web.

**Integrantes:** Rodrigo y Ernesto.

| Módulo | Problema | Algoritmo |
|---|---|---|
| Red de comunicaciones | ¿Qué unidades pueden comunicarse con el Cuartel General? | Union Find |
| Convoy | ¿Qué tan grande debe ser el camión para abastecer las bases en orden con viajes limitados? | Búsqueda binaria en la respuesta |
| Territorio enemigo | ¿Qué zona controla el enemigo? El polígono que encierra los avistamientos de los exploradores | Convex Hull (cadena monótona de Andrew) |

Cada módulo tiene ingreso manual, un ejemplo precargado, validación y una animación paso a paso (Reproducir/Pausar, Anterior, Siguiente, Reiniciar y velocidad) con un texto que explica cada paso:

- **Red de comunicaciones:** enlaces, representantes, árbol de Union Find y unidades conectadas o aisladas.
- **Convoy:** `izq`, `mid` y `der` de la búsqueda binaria y el reparto de las bases en viajes.
- **Territorio enemigo:** avistamientos por clic en el mapa; cada punto probado, el giro, los descartados, las dos cadenas y el polígono relleno.

Web: https://erepuntocepuntoeme.github.io/ComandaloTu/

## Cómo funciona

```
algoritmos/*.cpp  ──(registrar_paso)──►  web/puente.cpp  ──(emcc)──►  docs/js/comandalotu.js
                                              │
                         JSON con los pasos ◄─┘   ◄── texto de entrada desde la web
```

1. Los algoritmos viven solo en C++ (`algoritmos/`). Mientras corren, registran cada paso con `registrar_paso(tipo, a, b, c)`.
2. `web/puente.cpp` recibe la entrada como texto (el mismo formato que un ejercicio de consola), ejecuta el algoritmo y devuelve los pasos en JSON.
3. Emscripten compila el puente a WebAssembly. JavaScript solo dibuja esos pasos: no reimplementa ningún algoritmo.

## Comandos

```bash
make test     # compila y corre las pruebas de pruebas/ con g++ (PASA / FALLA)
make web      # compila el C++ a docs/js/comandalotu.js con Emscripten
make servir   # http://localhost:8000 para ver la web
```

Como `make web` usa `-sSINGLE_FILE=1`, `docs/index.html` también se puede abrir con doble clic, sin servidor.

Antes de `make web`, activa Emscripten en la terminal: `source ~/emsdk/emsdk_env.sh` (o la ruta donde esté instalado emsdk).

## Estructura

```
algoritmos/   un archivo .cpp por problema + pasos.h (registro de pasos)
web/          puente.cpp (único archivo que usa Emscripten)
pruebas/      prueba_*.cpp, se corren todas con make test
docs/         la web (HTML, CSS, JS) que publica GitHub Pages
apuntes/      explicaciones para la defensa (una por commit)
```

| Commit | Autor | Contenido |
|---|---|---|
| 1 | Rodrigo | Estructura, base web y Union Find |
| 2 | Ernesto | Búsqueda binaria del convoy |
| 3 | Rodrigo | Convex Hull: ordenar y cadena inferior |
| 4 | Ernesto | Convex Hull: cadena superior y polígono; pulido final |
| 5 | Ernesto | Correcciones acordadas: el Convex Hull termina en el polígono y textos más sencillos en convoy y red |

## Requisitos

- g++ y make
- Emscripten (emsdk), solo para `make web`: https://emscripten.org/docs/getting_started/downloads.html
