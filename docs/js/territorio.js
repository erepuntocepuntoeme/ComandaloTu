// Modulo 3: territorio enemigo (Convex Hull, cadena monotona).
// El algoritmo corre en C++ (algoritmos/territorio.cpp). Aqui solo se dibujan
// los pasos que el C++ registro. Las posiciones de los pasos son posiciones en
// la lista de puntos YA ORDENADA que devuelve el puente (respuesta.puntos).
// Fase 1 = cadena inferior. Fase 2 = cadena superior. Fase 3 = unir las cadenas
// en el poligono del territorio.
var EJEMPLO_AVISTAMIENTOS = "40 30\n10 20\n65 4\n30 50\n80 18\n55 55\n25 8\n90 40\n45 6\n70 35\n50 10";
var MAXIMO_AVISTAMIENTOS = 25;
var ANCHO_KM = 100, ALTO_KM = 70; // 1 km = 10 unidades del mapa

var mapa = document.getElementById("mapa");
var campoAvistamientos = document.getElementById("lista-avistamientos");
var mensajeError = document.getElementById("mensaje-error");
var explicacion = document.getElementById("explicacion");
var tablaArreglos = document.getElementById("tabla-arreglos");
var listaPila = document.getElementById("pila");
var nombreCadena = document.getElementById("nombre-cadena");
var giroDetalle = document.getElementById("giro-detalle");

var pasos = [];
var puntosOrdenados = []; // [x, y, numero de avistamiento original], en el orden del C++
var indiceMostrado = -1; // Paso que se ve ahora; al cambiar de pestana se redibuja este mismo
var reproductor = crear_reproductor(document.getElementById("consola"), mostrar_paso);
var pestanas = crear_pestanas(document.getElementById("pestanas"), redibujar);

function a_mapa_x(km){ return km * 10; }
function a_mapa_y(km){ return ALTO_MAPA - km * 10; } // En el mapa la y crece hacia abajo

// ---------- Entrada y validacion ----------

function leer_entrada(){
    var lineas = campoAvistamientos.value.split("\n");
    var avistamientos = [];
    for(var i = 0; i < lineas.length; i++){
        var linea = lineas[i].trim();
        if(linea === "") continue;
        var partes = linea.split(/\s+/);
        var x = Number(partes[0]), y = Number(partes[1]);
        if(partes.length !== 2 || !Number.isInteger(x) || !Number.isInteger(y)){
            return { error: "Línea " + (i + 1) + ": escribe dos números, como 40 30." };
        }
        if(x < 0 || x > ANCHO_KM || y < 0 || y > ALTO_KM){
            return { error: "Línea " + (i + 1) + ": x va de 0 a " + ANCHO_KM + " e y de 0 a " + ALTO_KM + "." };
        }
        for(var j = 0; j < avistamientos.length; j++){
            if(avistamientos[j][0] === x && avistamientos[j][1] === y){
                return { error: "Línea " + (i + 1) + ": el punto (" + x + ", " + y + ") está repetido." };
            }
        }
        avistamientos.push([x, y]);
    }
    if(avistamientos.length > MAXIMO_AVISTAMIENTOS){
        return { error: "Máximo " + MAXIMO_AVISTAMIENTOS + " puntos." };
    }
    return { avistamientos: avistamientos };
}

function ejecutar(){
    var entrada = leer_entrada();
    if(entrada.error){ mostrar_error(entrada.error); return; }
    if(entrada.avistamientos.length < 3){ mostrar_error("Marca al menos 3 puntos."); return; }
    if(!motorListo){ mostrar_error("El C++ todavía está cargando. Espera un momento."); return; }
    mostrar_error("");

    // Mismo formato que un ejercicio de consola: "N" y luego N lineas "x y"
    var texto = entrada.avistamientos.length + "\n";
    for(var i = 0; i < entrada.avistamientos.length; i++) texto += entrada.avistamientos[i][0] + " " + entrada.avistamientos[i][1] + "\n";

    var respuesta = ejecutar_en_cpp("ejecutar_territorio", texto);
    if(respuesta.error){ mostrar_error("El C++ rechazó la entrada: " + respuesta.error); return; }
    pasos = respuesta.pasos;
    puntosOrdenados = respuesta.puntos;
    bitacora.cargar(mensajes_de_mision());
    reiniciar_dron_mision();
    reproductor.cargar(pasos.length);
    reproductor.reproducir();
}

function mostrar_error(texto){ mensajeError.textContent = texto; }

function escribir_avistamientos(avistamientos){
    var lineas = [];
    for(var i = 0; i < avistamientos.length; i++) lineas.push(avistamientos[i][0] + " " + avistamientos[i][1]);
    campoAvistamientos.value = lineas.join("\n");
}

// Modo edicion: solo se ven los avistamientos tal como se reportaron
function volver_a_edicion(){
    pasos = [];
    puntosOrdenados = [];
    indiceMostrado = -1;
    reproductor.vaciar();
    bitacora.vaciar();
    reiniciar_dron_mision();
    var entrada = leer_entrada();
    mostrar_error(entrada.error || "");
    var avistamientos = entrada.error ? [] : entrada.avistamientos;
    mapa.innerHTML = "";
    dibujar_fondo_mapa(mapa);
    for(var i = 0; i < avistamientos.length; i++){
        dibujar_avistamiento(avistamientos[i][0], avistamientos[i][1], "A" + (i + 1), "var(--aislada)", i);
    }
    dibujar_pila([], 0);
    giroDetalle.textContent = "Todavía ninguno";
    tablaArreglos.innerHTML = "";
    dibujar_mision({ avistamientos: avistamientos }, -1);
    explicacion.innerHTML = avistamientos.length + " avistamientos. Toca el mapa para agregar más o presiona <b>Ejecutar en C++</b>.";
}

function agregar_con_clic(evento){
    var entrada = leer_entrada();
    if(entrada.error){ mostrar_error(entrada.error); return; }
    var punto = punto_del_clic(evento.currentTarget, evento); // Mapa de la Mision o de Algoritmo, el que se toco
    var x = Math.min(ANCHO_KM, Math.max(0, Math.round(punto.x / 10)));
    var y = Math.min(ALTO_KM, Math.max(0, Math.round((ALTO_MAPA - punto.y) / 10)));
    for(var i = 0; i < entrada.avistamientos.length; i++){
        if(entrada.avistamientos[i][0] === x && entrada.avistamientos[i][1] === y){ mostrar_error("Ya hay un punto en (" + x + ", " + y + ")."); return; }
    }
    entrada.avistamientos.push([x, y]);
    escribir_avistamientos(entrada.avistamientos);
    volver_a_edicion();
}

function borrar_avistamiento(numero){
    var entrada = leer_entrada();
    if(entrada.error) return;
    entrada.avistamientos.splice(numero, 1);
    escribir_avistamientos(entrada.avistamientos);
    volver_a_edicion();
}

// ---------- Estado reconstruido a partir de los pasos del C++ ----------

// Aplica los pasos 0..indice. "descartar", "agregar" y "vertice" copian el pop_back / push_back del C++.
function estado_hasta(indice){
    var estado = {
        ordenados: 0, fase: 0, probado: -1, giro: null, cambio: -1,
        cadenas: { 1: [], 2: [] }, descartados: { 1: [], 2: [] }, listas: { 1: false, 2: false },
        poligono: [], listo: false
    };
    for(var i = 0; i <= indice; i++){
        var paso = pasos[i];
        estado.cambio = -1;
        if(paso.tipo === "ordenar"){
            estado.ordenados = paso.a + 1;
            estado.probado = paso.a;
        } else if(paso.tipo === "fase"){
            estado.fase = paso.a;
            estado.probado = -1;
            estado.giro = null;
        } else if(paso.tipo === "probar"){
            estado.probado = paso.a;
            estado.giro = null;
        } else if(paso.tipo === "giro"){
            estado.giro = { penultimo: paso.a, ultimo: paso.b, valor: paso.c };
        } else if(paso.tipo === "descartar"){
            estado.cadenas[estado.fase].pop();
            estado.descartados[estado.fase].push(paso.a);
            estado.cambio = paso.a;
        } else if(paso.tipo === "agregar"){
            estado.cadenas[estado.fase].push(paso.a);
            estado.giro = null;
            estado.cambio = paso.a;
        } else if(paso.tipo === "cadena_lista"){
            estado.listas[paso.a] = true;
            estado.probado = -1;
            estado.giro = null;
        } else if(paso.tipo === "unir_cadenas"){
            estado.fase = 3;
        } else if(paso.tipo === "vertice"){
            estado.poligono.push(paso.a);
            estado.cambio = paso.a;
        } else if(paso.tipo === "poligono_listo"){
            estado.listo = true;
        }
    }
    return estado;
}

function nombre_punto(posicion){
    var punto = puntosOrdenados[posicion];
    return "P" + posicion + " (" + punto[0] + ", " + punto[1] + ")";
}

function texto_giro(valor){
    if(valor === 1) return "antihorario";
    if(valor === -1) return "horario";
    return "colineal";
}

function texto_del_paso(paso, estado){
    var a = paso.a, b = paso.b, c = paso.c;
    if(paso.tipo === "inicializar") return "Llegaron " + a + " avistamientos. Primero se ordenan de izquierda a derecha con <code>sort</code> (por x; si empatan, por y).";
    if(paso.tipo === "ordenar") return "<code>sort</code>: el avistamiento A" + (b + 1) + " queda en la posición " + a + " como <b>" + nombre_punto(a) + "</b>.";
    if(paso.tipo === "fase"){
        if(a === 1) return "Cadena inferior: recorremos los puntos de izquierda a derecha. La cadena es una pila que solo acepta giros antihorarios.";
        return "Cadena superior: recorremos los puntos de derecha a izquierda con la misma regla.";
    }
    if(paso.tipo === "probar"){
        var cadena = estado.cadenas[estado.fase];
        var texto = "Probamos " + nombre_punto(a) + ".";
        if(cadena.length < 2) texto += " La cadena tiene menos de 2 puntos, así que no hay giro que revisar.";
        return texto;
    }
    if(paso.tipo === "giro"){
        var inicio = "<code>orientacion(P" + a + ", P" + b + ", P" + estado.probado + ") = " + c + "</code>: giro " + texto_giro(c) + ". ";
        if(c === 1) return inicio + "P" + b + " forma parte del borde y se queda.";
        if(c === -1) return inicio + "P" + b + " quedaría dentro del territorio, así que sobra.";
        return inicio + "P" + b + " está en la misma recta y no aporta al borde, así que sobra.";
    }
    if(paso.tipo === "descartar") return "<code>pop_back()</code>: se descarta P" + a + ". Volvemos a revisar el giro con el nuevo último punto.";
    if(paso.tipo === "agregar") return "<code>push_back()</code>: " + nombre_punto(a) + " entra a la cadena.";
    if(paso.tipo === "cadena_lista"){
        var lista = estado.cadenas[a].map(function(posicion){ return "P" + posicion; }).join(" → ");
        var nombre = a === 1 ? "inferior" : "superior";
        var final = "Cadena " + nombre + " lista con " + b + " puntos: <b>" + lista + "</b>.";
        if(a === 1) final += " Falta la cadena superior para cerrar el polígono.";
        else final += " Con las dos cadenas ya tenemos todo el borde del territorio.";
        return final;
    }
    if(paso.tipo === "unir_cadenas"){
        var inferior = estado.cadenas[1], superior = estado.cadenas[2];
        return "Unimos las cadenas. La inferior (" + a + " puntos) termina en P" + inferior[inferior.length - 1] +
            ", donde empieza la superior (" + b + " puntos), y la superior termina en P" + superior[superior.length - 1] +
            ", donde empieza la inferior. Para no repetir esos extremos, de cada cadena se copian todos menos el último.";
    }
    if(paso.tipo === "vertice") return "<code>push_back()</code>: " + nombre_punto(a) + " es el vértice <b>v" + b + "</b> del territorio.";
    if(paso.tipo === "poligono_listo"){
        var recorrido = estado.poligono.map(function(posicion){ return "P" + posicion; }).join(" → ");
        if(a < 3) return "Todos los avistamientos están en una misma recta: el territorio se reduce al segmento <b>" + recorrido + "</b>. Los avistamientos en gris quedaron sobre ese segmento.";
        return "Territorio enemigo listo: polígono de " + a + " vértices (<b>" + recorrido + "</b>). Los avistamientos en gris quedaron dentro o sobre el borde.";
    }
    return paso.tipo;
}

// Al cambiar de pestana se dibuja el mismo paso en la otra vista (sin pasos, las dos ya estan dibujadas)
function redibujar(){
    reiniciar_dron_mision();
    if(pasos.length > 0 && indiceMostrado >= 0) mostrar_paso(indiceMostrado);
}

function mostrar_paso(indice){
    indiceMostrado = indice;
    var estado = estado_hasta(indice);
    if(pestanas.actual() === "mision"){
        dibujar_mision(estado, indice);
        return;
    }
    dibujar_mapa(estado);
    if(estado.fase === 3) dibujar_vertices(estado);
    else dibujar_pila(estado.cadenas[estado.fase] || [], estado.fase);
    dibujar_giro(estado);
    dibujar_tabla(estado);
    explicacion.innerHTML = texto_del_paso(pasos[indice], estado);
}

// ---------- Dibujo ----------

// Simbolo militar de fuerza hostil: un rombo
function dibujar_avistamiento(xKm, yKm, nombre, color, numeroOriginal){
    var grupo = crear_elemento_svg("g", { "class": "avistamiento", tabindex: 0, role: "button",
        "aria-label": "Avistamiento " + nombre + " en (" + xKm + ", " + yKm + "). Enter para borrarlo",
        transform: "translate(" + a_mapa_x(xKm) + " " + a_mapa_y(yKm) + ")" }, mapa);
    crear_elemento_svg("path", { d: "M0 -14 L14 0 L0 14 L-14 0 Z", fill: "var(--panel)", stroke: color, "class": "avistamiento-marca" }, grupo);
    // En los bordes del mapa el nombre va adentro para que no se corte
    var atributosNombre = { x: 0, y: yKm > ALTO_KM - 6 ? 38 : -22, fill: color, "class": "avistamiento-nombre" };
    if(xKm < 4) atributosNombre.style = "text-anchor: start";
    if(xKm > ANCHO_KM - 4) atributosNombre.style = "text-anchor: end";
    crear_texto_svg(nombre, atributosNombre, grupo);
    grupo.addEventListener("click", function(evento){ evento.stopPropagation(); borrar_avistamiento(numeroOriginal); });
    grupo.addEventListener("keydown", function(evento){
        if(evento.key === "Enter"){ evento.preventDefault(); borrar_avistamiento(numeroOriginal); }
    });
}

function linea_de_cadena(cadena, color){
    if(cadena.length < 2) return;
    var coordenadas = [];
    for(var i = 0; i < cadena.length; i++){
        var punto = puntosOrdenados[cadena[i]];
        coordenadas.push(a_mapa_x(punto[0]) + "," + a_mapa_y(punto[1]));
    }
    crear_elemento_svg("polyline", { points: coordenadas.join(" "), "class": "cadena-linea", stroke: color }, mapa);
}

function dibujar_mapa(estado){
    mapa.innerHTML = "";
    dibujar_fondo_mapa(mapa);

    if(estado.probado !== -1){
        var xBarrido = a_mapa_x(puntosOrdenados[estado.probado][0]);
        crear_elemento_svg("line", { x1: xBarrido, y1: 0, x2: xBarrido, y2: ALTO_MAPA, "class": "barrido" }, mapa);
    }

    if(estado.listo) dibujar_territorio(estado);
    else{
        linea_de_cadena(estado.cadenas[1], "var(--conectada)");
        linea_de_cadena(estado.cadenas[2], "var(--conectada)");
        linea_de_cadena(estado.poligono, "var(--aislada)"); // Vertices copiados hasta ahora
    }

    if(estado.giro !== null && estado.probado !== -1){
        var colorGiro = estado.giro.valor === 1 ? "var(--conectada)" : (estado.giro.valor === -1 ? "var(--aislada)" : "var(--sola)");
        var penultimo = puntosOrdenados[estado.giro.penultimo], ultimo = puntosOrdenados[estado.giro.ultimo], probado = puntosOrdenados[estado.probado];
        crear_elemento_svg("polyline", { points: a_mapa_x(penultimo[0]) + "," + a_mapa_y(penultimo[1]) + " " + a_mapa_x(ultimo[0]) + "," + a_mapa_y(ultimo[1]) + " " +
            a_mapa_x(probado[0]) + "," + a_mapa_y(probado[1]), "class": "giro-tramo", stroke: colorGiro }, mapa);
        crear_texto_svg(texto_giro(estado.giro.valor), { x: a_mapa_x(ultimo[0]) + 18, y: a_mapa_y(ultimo[1]) + 34, fill: colorGiro, "class": "giro-texto" }, mapa);
    }

    for(var posicion = 0; posicion < puntosOrdenados.length; posicion++){
        var punto = puntosOrdenados[posicion];
        var yaOrdenado = posicion < estado.ordenados;
        var nombre = yaOrdenado ? "P" + posicion : "A" + (punto[2] + 1);
        var color = "var(--aislada)";
        if(estado.fase === 3) color = "var(--sola)"; // Con las dos cadenas listas, lo que no es borde quedo adentro
        else if(estado.fase > 0 && estado.descartados[estado.fase].indexOf(posicion) !== -1) color = "var(--sola)";
        if(estado.cadenas[1].indexOf(posicion) !== -1 || estado.cadenas[2].indexOf(posicion) !== -1) color = "var(--conectada)";
        if(posicion === estado.probado) color = "var(--activo)";
        dibujar_avistamiento(punto[0], punto[1], nombre, color, punto[2]);
    }
}

// Zona enemiga: el poligono que armo el C++, relleno de rojo translucido
function dibujar_territorio(estado){
    var coordenadas = [];
    for(var i = 0; i < estado.poligono.length; i++){
        var punto = puntosOrdenados[estado.poligono[i]];
        coordenadas.push(a_mapa_x(punto[0]) + "," + a_mapa_y(punto[1]));
    }
    crear_elemento_svg("polygon", { points: coordenadas.join(" "), "class": "territorio-zona" }, mapa);
}

function dibujar_pila(cadena, fase){
    nombreCadena.textContent = fase === 0 ? "Ordenando los puntos" : (fase === 1 ? "Cadena inferior" : "Cadena superior");
    var html = "";
    for(var i = cadena.length - 1; i >= 0; i--){
        html += "<li" + (i === cadena.length - 1 ? ' class="tope"' : "") + "><span>" + nombre_punto(cadena[i]) + "</span><span>" + (i === cadena.length - 1 ? "tope" : "") + "</span></li>";
    }
    if(cadena.length === 0) html = '<li class="vacio">Vacía</li>';
    listaPila.innerHTML = html;
}

// Fase 3: la lista de vertices del poligono, en el orden en que el C++ los copio
function dibujar_vertices(estado){
    nombreCadena.textContent = "Polígono del territorio";
    var resaltado = estado.listo ? -1 : estado.poligono.length - 1;
    var html = "";
    for(var i = 0; i < estado.poligono.length; i++){
        html += "<li" + (i === resaltado ? ' class="tope"' : "") + "><span>" + nombre_punto(estado.poligono[i]) + "</span><span>v" + i + "</span></li>";
    }
    if(estado.poligono.length === 0) html = '<li class="vacio">Vacío</li>';
    listaPila.innerHTML = html;
}

function dibujar_giro(estado){
    if(estado.giro === null){ giroDetalle.textContent = "Sin giro en este paso"; return; }
    giroDetalle.innerHTML = "<code>orientacion(P" + estado.giro.penultimo + ", P" + estado.giro.ultimo + ", P" + estado.probado + ")</code> = " +
        estado.giro.valor + " (" + texto_giro(estado.giro.valor) + ")";
}

function dibujar_tabla(estado){
    var filas = ["posición", "x", "y", "avistamiento", estado.fase === 3 ? "en el polígono" : "en la cadena"];
    var html = "";
    for(var f = 0; f < filas.length; f++){
        html += "<tr" + (f === 0 ? ' class="indices"' : "") + "><th scope=\"row\">" + (f === 0 ? "puntos[]" : filas[f]) + "</th>";
        for(var posicion = 0; posicion < puntosOrdenados.length; posicion++){
            var punto = puntosOrdenados[posicion];
            var ordenado = posicion < estado.ordenados;
            var valor = "";
            if(f === 0) valor = "P" + posicion;
            else if(f === 1 && ordenado) valor = punto[0];
            else if(f === 2 && ordenado) valor = punto[1];
            else if(f === 3 && ordenado) valor = "A" + (punto[2] + 1);
            else if(f === 4 && estado.fase === 3){
                var vertice = estado.poligono.indexOf(posicion);
                if(vertice !== -1) valor = "v" + vertice;
                else if(estado.listo) valor = "adentro";
            }
            else if(f === 4 && estado.fase > 0){
                if(estado.cadenas[estado.fase].indexOf(posicion) !== -1) valor = "sí";
                else if(estado.descartados[estado.fase].indexOf(posicion) !== -1) valor = "no";
            }
            var resaltar = (f === 4 && posicion === estado.cambio) || (f !== 4 && posicion === estado.probado && f > 0 && ordenado);
            html += "<td" + (resaltar ? ' class="cambio"' : "") + ">" + valor + "</td>";
        }
        html += "</tr>";
    }
    tablaArreglos.innerHTML = html;
}

// ---------- Eventos ----------

mapa.classList.add("mapa-clicable");
mapa.addEventListener("click", agregar_con_clic);
mapaMision.addEventListener("click", agregar_con_clic);
document.getElementById("boton-ejecutar").addEventListener("click", ejecutar);
document.getElementById("boton-ejemplo").addEventListener("click", function(){
    campoAvistamientos.value = EJEMPLO_AVISTAMIENTOS;
    volver_a_edicion();
});
document.getElementById("boton-limpiar").addEventListener("click", function(){
    campoAvistamientos.value = "";
    volver_a_edicion();
});
campoAvistamientos.addEventListener("input", volver_a_edicion);

campoAvistamientos.value = EJEMPLO_AVISTAMIENTOS;
preparar_mision();
volver_a_edicion();
