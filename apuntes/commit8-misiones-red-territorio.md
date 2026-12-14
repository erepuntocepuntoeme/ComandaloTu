# Commit 8: Operación Enlace (red) y Operación Niebla (territorio)

## 1. Qué se agregó

Cada módulo tiene dos pestañas: **Misión** y **Algoritmo**. Las dos dibujan **la misma ejecución del C++**, con los mismos pasos y el mismo reproductor. La misión no calcula nada: solo cuenta los pasos como una operación militar.

- **Definición:** la vista Misión es una segunda *función de dibujo* sobre la lista de pasos que devuelve el puente. `mostrar_paso(i)` llama a `dibujar_mision(estado, i)` o a la vista de siempre según la pestaña.
- **Analogía:** es el mismo partido de fútbol con dos transmisiones: una con la pizarra táctica (Algoritmo) y otra con la narración del relator (Misión). El partido no cambia.

Para defenderlo: si el profe pausa en el paso 37 y cambias de pestaña, ves el paso 37 en la otra vista. En el ejemplo de la red, la Misión dice "El CG anota la frecuencia directa de Jaguar 4" y el Algoritmo dice `representante[0] = 4`. Es el mismo paso `comprimir(0, 4)` del C++.

## 2. Operación Enlace (red, Union Find)

| Paso del C++ | Lo que se ve en la Misión |
|---|---|
| `inicializar(n)` | Unidades en el terreno, cada una con su propia frecuencia. |
| `enlace(k, a, b)` | Los ingenieros instalan la radio: una antena a mitad del enlace y un pulso de señal que viaja. |
| `visitar(u, p)` | "Puma 2 pasa el mensaje a Cóndor 1": flecha ámbar de la cadena de mando. Si `u == p`: "coordina su canal". |
| `comprimir(u, raiz)` | "El CG anota la frecuencia directa de Jaguar 4": línea punteada directa. |
| `unir(hija, padre, t)` | "Canal unificado": todo el grupo toma el color del canal del representante. |
| `ya_conectadas` | "Enlace de respaldo: ya estaban en el mismo canal" (línea gris punteada). |
| `resultado(u, 1/0)` | "en línea" o estática roja con "sin señal". |
| Parte | "En línea: 8 unidades (con el CG). Sin señal: Llama 8 y Quirquincho 9." |

- **Representante = quien coordina la frecuencia.** La antena junto a una unidad marca a la raíz de un grupo de 2 o más.
- **Nombres:** `nombre_clave(unidad - 1, unidad)` da "Cóndor 1", "Puma 2"…; el número es el mismo que la unidad en la vista Algoritmo. El tipo (infantería, blindados, artillería, sanidad) se repite en orden.

## 3. Operación Niebla (territorio, Convex Hull)

| Paso del C++ | Lo que se ve en la Misión |
|---|---|
| `inicializar(n)` | Llegan los reportes; el mapa está cubierto de niebla. |
| `ordenar(pos, original)` | "El analista ordena de oeste a este: P7 es una batería de artillería en (65, 4), según el Explorador Lince 3." |
| `fase(1)` / `fase(2)` | Despega el dron por la frontera sur (oeste → este) y vuelve por la norte (este → oeste). |
| `probar(p)` | El dron vuela hacia ese punto (se desliza por el mapa). |
| `giro(pen, ult, o)` | "Giro a la izquierda: es frontera" (verde), "a la derecha: queda adentro" (rojo) o "en la misma línea" (gris). |
| `descartar(u)` | El dron **tacha** esa coordenada en su registro; en el mapa aparece una X roja. |
| `agregar(p)` | El dron **anota** la coordenada en su registro. |
| `cadena_lista(f, n)` | "Frontera sur registrada: 5 coordenadas." |
| `poligono_listo(n)` | Se despeja la niebla y queda la zona hostil rayada con alambre de púas. |
| Parte | "Zona hostil delimitada por 7 puestos. 4 puestos quedan dentro." |

- **La pila de la cadena es el registro del dron.** El panel "Registro del dron" muestra `estado.cadenas[fase]`: `push_back` = anotar, `pop_back` = tachar. Por eso se puede decir: "el dron solo se queda con las coordenadas donde gira a la izquierda".
- Sin banderines y sin área, como acordamos.

## 4. Cómo se conecta (lo que se puede preguntar)

```
C++ registra pasos ──► puente.cpp (JSON) ──► red.js / territorio.js: pasos = respuesta.pasos
                                                    │
                     bitacora.cargar(mensajes_de_mision())   ← un mensaje por paso
                                                    │
     reproductor ─► mostrar_paso(i) ─► estado_hasta(i) ─► pestaña Misión:  dibujar_mision(estado, i)
                                                       └► pestaña Algoritmo: dibujar_mapa, árbol, tabla
```

- `mensaje_de_mision(paso, estado)`: un `if` por tipo de paso que **lee** `paso.a/b/c` y arma el texto.
- `dibujar_mision(estado, indice)`: dibuja la escena; `indice = -1` es el modo edición (antes de ejecutar).
- El dron se desliza con una transición CSS sobre un `<g>` que no se borra entre pasos. Con `prefers-reduced-motion` aparece directo y no hay pulso ni estática animados.
- `agregar_con_clic` ahora usa `evento.currentTarget`, así los puntos se marcan tocando cualquiera de los dos mapas.

## 5. Preguntas probables

1. **¿La misión ejecuta el algoritmo de nuevo en JavaScript?** No. Usa la misma lista de pasos del C++; si el C++ cambiara, la misión cambiaría con él.
2. **¿Por qué la misión del territorio tiene más "pasos de texto" que de dibujo?** Porque los pasos `vertice` no narran nada (devuelven `null`); la bitácora solo muestra los pasos con mensaje.
3. **¿Qué representa la antena en la red?** A la raíz de un grupo: en Union Find, el representante que "coordina" a todos.
4. **¿Qué significa que el dron tache una coordenada?** Es el `pop_back()` de la cadena: el último punto quedó adentro porque el giro no fue antihorario.
5. **¿Se puede cambiar de pestaña mientras se reproduce?** Sí: el reproductor es uno solo y `redibujar()` vuelve a dibujar el paso actual en la vista nueva.
