# Commit 5: correcciones después de probar la web

Lo acordamos Rodrigo y Ernesto. No cambia la lógica de Union Find, de la búsqueda binaria ni de las cadenas del Convex Hull.

## 1. El Convex Hull termina en el polígono (sin área)

En la encuesta que le mandamos al profe el problema 3 es **estimar el territorio enemigo**: el polígono que encierra los avistamientos. Calcular el área no estaba, así que lo quitamos para no defender algo que no se pidió.

- `algoritmos/territorio.cpp`: ya no tiene `area()`, `areaTerritorio` ni `#include <cmath>`. `unir_cadenas` termina con el paso nuevo `poligono_listo(cantidadVertices)`.
- `web/puente.cpp`: el JSON termina en `"poligono":[...]`, sin `"area"`.
- La web rellena el polígono y el último texto dice cuántos vértices tiene y por cuáles pasa.
- La complejidad no cambia: **O(n log n)**, porque lo que domina es ordenar.

## 2. Textos para alguien que nunca vio el problema

Al probar la web, los textos del convoy y de la red no dejaban claro qué hacer ni qué significaba el resultado. Ahora los tres módulos siguen el mismo patrón:

- **Título como pregunta:**
  - Red: "¿Qué unidades pueden comunicarse con el Cuartel General?"
  - Convoy: "¿Qué tan grande debe ser el camión?"
  - Territorio: "¿Qué zona controla el enemigo?"
- **Ayuda en frases cortas** y **un ejemplo en cada campo** (por ejemplo, "0 3 = radio entre el CG y la unidad 3").
- **Respuesta final en una línea:**
  - Red: "Respuesta: conectadas con el CG: 1, 2, 3, 4, 5, 6 y 7. Aisladas: 8 y 9 (solo se comunican entre ellas)."
  - Convoy: "Respuesta: el camión necesita al menos 14 toneladas. Viaje 1: bases 1 y 2 (12 t). …"
- Los términos que el profe va a pedir (`izq`, `mid`, `der`, `representante`, `buscar`, `factibilidad`) siguen en la explicación de cada paso, con una frase simple al lado. Por ejemplo: "Probamos un camión de 21 t, el del medio: `mid = (8 + 35) / 2 = 21`."

## 3. Pregunta probable

**¿JavaScript calcula algo para la respuesta de la red?** No decide nada del algoritmo. Las unidades conectadas y aisladas salen de los pasos `resultado` del C++.

Para escribir "8 y 9 solo se comunican entre ellas", JS agrupa las aisladas según la raíz que el C++ dejó en `representante[]`. Para eso sigue esos punteros con `raiz_para_mostrar`, la misma función que ya usaba para pintar cada grupo de un color. No une ni compara nada por su cuenta.
