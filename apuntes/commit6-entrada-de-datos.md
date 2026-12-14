# Commit 6: la web no explica los problemas y la entrada de datos es más corta

Lo acordamos Rodrigo y Ernesto. Solo cambian textos de la interfaz: no se tocan el C++, los algoritmos ni la animación.

## Por qué
Los problemas los explicamos nosotros en la exposición. La web solo tiene que dejar escribir los datos sin leer nada y mostrar cómo trabaja el algoritmo.

## Qué cambió
- **Panel de datos:** sin párrafos que expliquen el problema. Los títulos ahora son "Datos de la red", "Datos del convoy" y "Avistamientos".
- **Cada campo sigue el mismo patrón:**
  - una etiqueta corta;
  - un placeholder con un ejemplo real, que se ve cuando el campo está vacío;
  - debajo, una pista de una línea con el formato y los límites.

| Módulo | Campo | Placeholder | Pista |
|---|---|---|---|
| Red | Unidades | 10 | De 2 a 16. La 0 es el Cuartel General. |
| Red | Enlaces | 0 3 / 3 5 / 1 2 | Un enlace por línea: dos unidades. O toca dos unidades en el mapa. |
| Convoy | Toneladas por base | 4 8 3 6 5 | En orden, separadas por espacios. Hasta 12 bases, de 1 a 99 t. |
| Convoy | Viajes máximos | 3 | De 1 a 12. |
| Territorio | Puntos | 40 30 / 10 20 / 65 4 | Uno por línea: x y. x de 0 a 100, y de 0 a 70. |

En el territorio, arriba del campo, también hay una pista para el mapa: "Toca el mapa para marcar un avistamiento; tócalo otra vez para borrarlo."

- **Accesibilidad:** la pista es un `<small class="pista">` y el campo la anuncia con `aria-describedby`, así que un lector de pantalla la lee junto con la etiqueta.
- **Errores cortos que dicen qué arreglar:**
  - "Línea 2: escribe dos números, como 0 3."
  - "Base 2: escribe un número de 1 a 99."
  - "Máximo 25 puntos."
- **Convoy con el campo vacío:** ya no aparece un error al borrar, porque se ve el ejemplo del placeholder. El error sale recién si se presiona Ejecutar.
- **Portada:**
  - cada tarjeta muestra solo el nombre del módulo y su algoritmo;
  - se quitó el párrafo "Tres decisiones…";
  - se quedan el emblema, el título, el eslogan y "Elige una operación…".

## Lo que no cambió
- La explicación de cada paso de la animación (`buscar`, `izq`/`mid`/`der`, giro…).
- La respuesta final de una línea de cada módulo.
- El emblema, el eslogan y la barra superior.
