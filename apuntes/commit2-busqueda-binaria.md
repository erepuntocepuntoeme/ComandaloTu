# Commit 2: búsqueda binaria en la respuesta (convoy de abastecimiento)

## 1. El problema en una frase

Hay N bases en una ruta y cada una necesita cierta carga. El camión sale del depósito y las abastece **en orden**. En cada viaje lleva la carga de varias bases seguidas sin pasarse de su capacidad, y la carga de una base **no se divide** entre dos viajes. Con K viajes permitidos, ¿cuál es la **capacidad mínima** del camión?

- **Definición formal:** buscar el menor `C` tal que `factibilidad(C)` sea verdadero, sabiendo que `factibilidad` es **monótona**: si `C` alcanza, cualquier capacidad mayor también alcanza.
- **Analogía:** es como adivinar un número con "más alto / más bajo". No probamos 8, 9, 10, 11... uno por uno: probamos el medio y descartamos la mitad que no sirve.

Supuestos (los que venían en el prompt): la carga de una base no se divide; el límite inferior es la carga más grande y el superior la suma de todas.

## 2. Ejemplo resuelto a mano (el ejemplo precargado de la web)

Cargas en orden: `4 8 3 6 5 2 7` (7 bases). Viajes permitidos: **3**.
- `izq = 8` (la carga más grande: con menos, la base 2 no cabe nunca).
- `der = 35` (la suma: con eso alcanza un solo viaje).

| izq | der | mid | reparto con capacidad mid | viajes | ¿alcanza? | nuevo rango |
|---|---|---|---|---|---|---|
| 8 | 35 | 21 | 4+8+3+6=21 \| 5+2+7=14 | 2 | sí | der = 21 |
| 8 | 21 | 14 | 4+8=12 \| 3+6+5=14 \| 2+7=9 | 3 | sí | der = 14 |
| 8 | 14 | 11 | 4 \| 8+3=11 \| 6+5=11 \| 2... | 4 > 3 | no | izq = 12 |
| 12 | 14 | 13 | 4+8=12 \| 3+6=9 \| 5+2=7 \| 7... | 4 > 3 | no | izq = 14 |
| 14 | 14 | | `izq == der`: termina | | | **respuesta 14** |

Reparto final con 14: **4+8 | 3+6+5 | 2+7**, o sea `viajeDeBase = [1,1,2,2,2,3,3]`.
Esto es lo que comprueba `pruebas/prueba_convoy.cpp` (mids 21, 14, 11 y 13, respuesta 14 y ese reparto) y lo que muestra la animación (64 pasos).

## 3. El código, bloque por bloque

### `algoritmos/convoy.cpp`
- `cargaBase`, `viajeDeBase`, `totalViajes`: globales, como `poblacion` y `total_anforas` del profe. `viajeDeBase[i]` guarda en qué viaje va la base `i` (para la tabla y el reparto final).
- `factibilidad(capacidad)`: es la misma idea que la del profe. Allí cada pueblo usaba `pob/cantidad` ánforas; aquí se simula el camión de forma **voraz**:
  - Empieza con `viajesUsados = 1` y el camión vacío.
  - Para cada base, en orden: si `cargaEnCamion + cargaBase[base] > capacidad`, ya no cabe: empieza un viaje nuevo con el camión vacío.
  - Si `viajesUsados > totalViajes`, devuelve `false` **en ese momento** (igual que el profe con `if(anforas > total_anforas) return false;`). No vale la pena seguir.
  - Si no, sube la carga y anota el viaje de la base.
  - Al terminar todas las bases, devuelve `true`.
  - `viajeDeBase.assign(n, -1)` es el mismo `assign` que usa el profe en `poblacion.assign(N,0)`: llena el vector con `n` valores iguales.
- **¿Por qué el voraz es correcto?** Llenar cada viaje lo más posible nunca empeora las cosas: si una base cabe en el viaje actual y la mandas al siguiente, el siguiente empieza con más carga y no con menos. Por eso, si el voraz necesita más de K viajes, ningún otro reparto en orden lo hace con K.
- `obtener_respuesta(limiteInferior, limiteSuperior)`: **idéntica a la del profe**. `while(izq < der)`, `mid = (izq+der)/2`; si `factibilidad(mid)` entonces `der = mid` (mid podría ser la respuesta, no se descarta), si no `izq = mid + 1` (mid no sirve). Termina cuando `izq == der`.
- `capacidad_minima_convoy(cargas, viajes)`: es "el problema". Limpia los pasos, guarda los datos, calcula `cargaMayor` y `cargaTotal` con un `for(int carga : cargaBase)`, llama a `obtener_respuesta(cargaMayor, cargaTotal)` y al final llama otra vez a `factibilidad(respuesta)` solo para dejar en `viajeDeBase` el reparto ganador (y que la animación lo muestre).

**Diferencia con el profe:** el profe usa límites fijos `obtener_respuesta(1, 5000000)`. Nosotros usamos límites ajustados (`cargaMayor`, `cargaTotal`) porque sabemos que la respuesta está ahí: menos que `cargaMayor` nunca alcanza y `cargaTotal` siempre alcanza. Funciona igual con límites más anchos, solo da unas vueltas más.

### `web/puente.cpp`: `ejecutar_convoy`
- Lee `"N K"` y las N cargas con `istringstream`, igual que un ejercicio de consola.
- Valida: N ≥ 1, K ≥ 1, cada carga ≥ 1 (si no, devuelve `{"error":"..."}`).
- Devuelve `{"pasos":[...], "capacidad":14, "viajeDeBase":[1,1,2,2,2,3,3]}`.
- `to_string(numero)` (**fuera del repo**, solo en el puente): convierte un `int` en texto para pegarlo en el JSON.

### Arreglo en el `Makefile`
`EMCC = emcc` pasó a `EMCC = em++`. `emcc` es el compilador de **C** de Emscripten y no enlaza la librería de C++ (`string`, `vector`, `iostream`), así que `make web` fallaba con "undefined C++ symbols". `em++` es el de C++, igual que `g++` frente a `gcc`.

### `pruebas/prueba_convoy.cpp`
Ejemplo de la tabla, un viaje por base (respuesta = carga mayor), más viajes que bases, un solo viaje (respuesta = carga total), una sola base, cargas iguales y un caso donde el orden importa (`1 1 1 10` en 2 viajes da 10). `prueba_puente.cpp` también revisa el JSON del convoy y sus errores.

## 4. Cómo se conecta con la web

```
[convoy.html] el usuario escribe "4 8 3 6 5 2 7" y 3 viajes
     │ convoy.js valida y arma el texto "7 3\n4 8 3 6 5 2 7\n"
     ▼
motor.js: Module.ccall("ejecutar_convoy", "string", ["string"], [texto])
     ▼
puente.cpp: istringstream → capacidad_minima_convoy(...) → pasos → JSON
     ▼
convoy.js: JSON.parse → reproductor.js → mostrar_paso(i) dibuja
```

Qué dibuja cada parte (todo sale de los pasos del C++):
- **Mapa:** la ruta del depósito por las bases B1..BN. Cada base se pinta del color de su viaje y la base actual en amarillo.
- **Barras de viajes:** una fila por viaje, con la carga del camión y una línea amarilla en la capacidad que se prueba. Si hace falta un viaje de más, aparece en rojo.
- **Panel de búsqueda binaria:** la recta de capacidades de `cargaMayor` a `cargaTotal`, con `izq`, `mid` y `der`. Lo gris ya se descartó. Debajo están los camiones probados, con alcanza o no alcanza.
- **Tabla:** `cargaBase[]` y `viajeDeBase[]`, con la celda que acaba de cambiar resaltada.
- **Respuesta final (commit 5):** una línea que contesta la pregunta del módulo: "Respuesta: el camión necesita al menos 14 toneladas. Viaje 1: bases 1 y 2 (12 t). Viaje 2: bases 3, 4 y 5 (14 t). Viaje 3: bases 6 y 7 (9 t)." Las bases y la carga de cada viaje salen de los pasos `cargar` del último `factibilidad(14)`; JS solo las junta en una frase.

**JS no decide nada:** no calcula `mid`, no compara cargas con la capacidad, no decide si alcanza. Solo copia: `probar(8, 21, 35)` → dibuja mid en 21; `cargar(1, 12, 1)` → la base 2 va en el viaje 1 y el camión lleva 12.

## 5. Complejidad (para el 20% de la rúbrica)

Sea N la cantidad de bases y S la suma de cargas.
- `factibilidad` recorre las N bases una vez: **O(N)**.
- La búsqueda binaria parte el rango `[cargaMayor, cargaTotal]` a la mitad en cada vuelta. El rango mide como mucho S, así que hay **⌈log₂ S⌉** vueltas.
- **Total: O(N · log S).** Memoria O(N) (más los pasos de la animación).

**Por qué log₂ S:** después de 1 vuelta quedan S/2 candidatos, después de 2 quedan S/4, después de k quedan S/2^k. Se termina cuando queda 1 candidato: S/2^k = 1 → k = log₂ S. En el ejemplo, el rango 8..35 tiene 28 candidatos y log₂ 28 ≈ 4.8. Se hicieron 4 pruebas.

**Comparado con probar todo:** probar 8, 9, 10, ... hasta que alcance es O(N · S). Con S = 1.000.000 eso son un millón de `factibilidad`; con búsqueda binaria son 20.

**Por qué se puede usar búsqueda binaria:** porque la respuesta es **monótona**. Si con capacidad C alcanza, con C+1 también. Las capacidades forman una fila `no no no ... no sí sí sí` y buscamos el primer "sí". Sin esa propiedad no se podría descartar la mitad.

## 6. Cinco preguntas probables

1. **¿Por qué `der = mid` y no `der = mid - 1`?** Porque si mid alcanza, mid **podría ser** la respuesta. Si hicieras `mid - 1`, podrías saltarte la respuesta. En cambio, si mid no alcanza, seguro no es la respuesta, por eso `izq = mid + 1`.
2. **¿Por qué el límite inferior es la carga mayor y no 1?** Con una capacidad menor que la carga más grande, esa base no cabe en ningún viaje, porque no se puede dividir. Además, `factibilidad` nunca pierde una base: cualquier base cabe sola en un camión vacío.
3. **¿Por qué `factibilidad` corta antes con `return false`?** En cuanto se pasa de los viajes permitidos ya sabemos que no alcanza, y seguir recorriendo es trabajo perdido. Es lo mismo que hace el profe con las ánforas.
4. **¿El `while(izq < der)` siempre termina?** Sí. En cada vuelta, o `der` baja a `mid` (y `mid < der` porque `mid = (izq+der)/2` redondea hacia abajo), o `izq` sube a `mid+1 > izq`. El rango se achica siempre, hasta que `izq == der`.
5. **¿Qué pasa si hay más viajes que bases?** La respuesta es la carga mayor: cada base puede ir sola. La búsqueda lo encuentra sola (hay una prueba para eso).

## 7. Para practicar sin mirar

- Con cargas `5 5 5 5` y 2 viajes, escribe la tabla izq/mid/der a mano. (Pista: el rango es 5..20 y la respuesta es 10.)
- ¿Qué línea cambiarías si la carga de una base **sí** se pudiera dividir entre viajes? ¿Seguiría sirviendo la búsqueda binaria?
- ¿Por qué el reparto final se calcula llamando otra vez a `factibilidad` y no se guarda durante la búsqueda?
