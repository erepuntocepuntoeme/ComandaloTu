// Modulo 1: red de comunicaciones (Union Find).
// El algoritmo corre en C++ (algoritmos/union_find.cpp). Aqui solo se dibujan
// los pasos que el C++ registro: no se decide nada del algoritmo en JavaScript.
var EJEMPLO_UNIDADES = 10;
var EJEMPLO_ENLACES = "1 2\n3 4\n0 1\n2 3\n5 6\n6 7\n4 0\n7 3\n8 9";
var MAXIMO_ENLACES = 40;
var COLORES_GRUPO = ["#7fa7d9", "#c39be0", "#e6a06e", "#a9c96b", "#e58fb0", "#6fc6d6", "#d68fff", "#b5a48a",
                     "#8f9ff0", "#f0a3a3", "#9fdcc0", "#d3b3f0", "#c4d47f", "#82b4b4", "#e2c2a0", "#a4a4c6"];

var mapa = document.getElementById("mapa");
var arbol = document.getElementById("arbol");
var campoUnidades = document.getElementById("cantidad-unidades");
var campoEnlaces = document.getElementById("lista-enlaces");
var mensajeError = document.getElementById("mensaje-error");
var explicacion = document.getElementById("explicacion");
var tablaArreglos = document.getElementById("tabla-arreglos");

var pasos = [];
var unidadSeleccionada = -1;
var indiceMostrado = -1; // Paso que se ve ahora; al cambiar de pestana se redibuja este mismo
var reproductor = crear_reproductor(document.getElementById("consola"), mostrar_paso);
var pestanas = crear_pestanas(document.getElementById("pestanas"), redibujar);

// ---------- Entrada y validacion ----------

function leer_entrada(){
    var cantidad = Number(campoUnidades.value);
    if(!Number.isInteger(cantidad) || cantidad < 2 || cantidad > 16){
        return { error: "Unidades: escribe un número de 2 a 16." };
    }
    var lineas = campoEnlaces.value.split("\n");
    var enlaces = [];
    for(var i = 0; i < lineas.length; i++){
        var linea = lineas[i].trim();
        if(linea === "") continue;
        var partes = linea.split(/\s+/);
        var unidadA = Number(partes[0]);
        var unidadB = Number(partes[1]);
        if(partes.length !== 2 || !Number.isInteger(unidadA) || !Number.isInteger(unidadB)){
            return { error: "Línea " + (i + 1) + ": escribe dos números, como 0 3." };
        }
        if(unidadA < 0 || unidadA >= cantidad || unidadB < 0 || unidadB >= cantidad){
            return { error: "Línea " + (i + 1) + ": las unidades van de 0 a " + (cantidad - 1) + "." };
        }
        if(unidadA === unidadB){
            return { error: "Línea " + (i + 1) + ": usa dos unidades distintas, como 0 3." };
        }
        enlaces.push([unidadA, unidadB]);
    }
    if(enlaces.length > MAXIMO_ENLACES){
        return { error: "Máximo " + MAXIMO_ENLACES + " enlaces." };
    }
    return { cantidad: cantidad, enlaces: enlaces };
}

function ejecutar(){
    var entrada = leer_entrada();
    if(entrada.error){ mostrar_error(entrada.error); return; }
    if(!motorListo){ mostrar_error("El C++ todavía está cargando. Espera un momento."); return; }
    mostrar_error("");

    // Mismo formato que un ejercicio de consola: "N M" y luego M lineas "a b"
    var texto = entrada.cantidad + " " + entrada.enlaces.length + "\n";
    for(var i = 0; i < entrada.enlaces.length; i++) texto += entrada.enlaces[i][0] + " " + entrada.enlaces[i][1] + "\n";

    var respuesta = ejecutar_en_cpp("ejecutar_union_find", texto);
    if(respuesta.error){ mostrar_error("El C++ rechazó la entrada: " + respuesta.error); return; }
    pasos = respuesta.pasos;
    bitacora.cargar(mensajes_de_mision());
    reproductor.cargar(pasos.length);
    reproductor.reproducir();
}

function mostrar_error(texto){ mensajeError.textContent = texto; }

// Al editar los datos se vuelve al modo de edicion: se ven las unidades y los enlaces planeados
function volver_a_edicion(){
    pasos = [];
    indiceMostrado = -1;
    reproductor.vaciar();
    bitacora.vaciar();
    var entrada = leer_entrada();
    mostrar_error(entrada.error || "");
    var cantidad = entrada.error ? Math.min(Math.max(Number(campoUnidades.value) || 2, 2), 16) : entrada.cantidad;
    var estado = estado_inicial(cantidad);
    estado.planeados = entrada.error ? [] : entrada.enlaces;
    dibujar_mapa(estado);
    dibujar_arbol(estado);
    dibujar_tabla(estado);
    dibujar_mision(estado, -1);
    explicacion.innerHTML = "Toca dos unidades del mapa para instalar una radio entre ellas, o presiona <b>Ejecutar en C++</b>.";
}

function tocar_unidad(unidad){
    if(pasos.length > 0) volver_a_edicion();
    if(unidadSeleccionada === -1 || unidadSeleccionada === unidad){
        unidadSeleccionada = unidadSeleccionada === unidad ? -1 : unidad;
    } else {
        var texto = campoEnlaces.value.replace(/\s+$/, "");
        campoEnlaces.value = (texto === "" ? "" : texto + "\n") + unidadSeleccionada + " " + unidad;
        unidadSeleccionada = -1;
    }
    volver_a_edicion();
}

// ---------- Estado reconstruido a partir de los pasos del C++ ----------

function estado_inicial(cantidad){
    var estado = {
        cantidad: cantidad, representante: [], rango: [], tamanio: [], resultado: [],
        enlaces: [], planeados: [], camino: [], celdaCambiada: [], aristaCambiada: -1
    };
    for(var i = 0; i < cantidad; i++){
        estado.representante.push(i);
        estado.rango.push(0);
        estado.tamanio.push(1);
        estado.resultado.push(null);
    }
    return estado;
}

// Aplica los pasos 0..indice. Solo copia lo que el C++ escribio en sus arreglos.
function estado_hasta(indice){
    var estado = estado_inicial(pasos[0].a);
    for(var i = 1; i <= indice; i++){
        var paso = pasos[i];
        estado.celdaCambiada = [];
        estado.aristaCambiada = -1;
        if(paso.tipo === "enlace"){
            estado.camino = [paso.b, paso.c];
            estado.enlaces.push({ unidadA: paso.b, unidadB: paso.c, situacion: "activo" });
        } else if(paso.tipo === "visitar"){
            estado.camino.push(paso.a);
        } else if(paso.tipo === "comprimir"){
            estado.representante[paso.a] = paso.b;
            estado.celdaCambiada = [["representante", paso.a]];
            estado.aristaCambiada = paso.a;
        } else if(paso.tipo === "unir"){
            estado.representante[paso.a] = paso.b;
            estado.tamanio[paso.b] = paso.c;
            estado.celdaCambiada = [["representante", paso.a], ["tamanio", paso.b]];
            estado.aristaCambiada = paso.a;
            estado.enlaces[estado.enlaces.length - 1].situacion = "unido";
        } else if(paso.tipo === "subir_rango"){
            estado.rango[paso.a] = paso.b;
            estado.celdaCambiada = [["rango", paso.a]];
        } else if(paso.tipo === "ya_conectadas"){
            estado.enlaces[estado.enlaces.length - 1].situacion = "redundante";
        } else if(paso.tipo === "verificar"){
            estado.camino = [];
        } else if(paso.tipo === "resultado"){
            estado.resultado[paso.a] = paso.b;
            estado.celdaCambiada = [["resultado", paso.a]];
            estado.camino = [];
        }
    }
    return estado;
}

function nombre_unidad(unidad){ return unidad === 0 ? "el Cuartel General (0)" : "la unidad " + unidad; }

function texto_del_paso(paso){
    var a = paso.a, b = paso.b, c = paso.c;
    if(paso.tipo === "inicializar") return "Al principio no hay radios: cada unidad está sola en su propio grupo. En el código, <code>inicializar(" + a +
        ")</code> pone <code>representante[i] = i</code>, rango 0 y tamaño 1.";
    if(paso.tipo === "enlace") return "Enlace " + (a + 1) + ": se instala una radio entre " + nombre_unidad(b) + " y " + nombre_unidad(c) +
        ". Para juntar sus grupos llamamos <code>unir(" + b + ", " + c + ")</code>, que primero busca la raíz (el jefe del grupo) de cada una.";
    if(paso.tipo === "visitar"){
        if(a === b) return "<code>buscar(" + a + ")</code>: <code>representante[" + a + "] = " + a + "</code>, apunta a sí misma, así que " + a + " es la raíz de su grupo.";
        return "<code>buscar(" + a + ")</code>: <code>representante[" + a + "] = " + b + "</code>. Todavía no es la raíz: seguimos subiendo a " + b + ".";
    }
    if(paso.tipo === "comprimir") return "Atajo (compresión de caminos): <code>representante[" + a + "] = " + b + "</code>. La unidad " + a + " ahora apunta directo a la raíz, así la próxima búsqueda es más rápida.";
    if(paso.tipo === "unir") return "Se juntan los dos grupos: la raíz " + a + " pasa a depender de la raíz " + b + " (unión por rango: el árbol más bajo se cuelga del más alto). El grupo ahora tiene " + c + " unidades.";
    if(paso.tipo === "subir_rango") return "Los dos árboles tenían la misma altura (rango), así que el de la raíz " + a + " crece a rango " + b + ".";
    if(paso.tipo === "ya_conectadas") return capitalizar(nombre_unidad(a)) + " y " + nombre_unidad(b) + " ya se comunicaban (las dos llegan a la raíz " + c + "). Esta radio no cambia nada: el enlace es redundante.";
    if(paso.tipo === "verificar") return "Ya se instalaron todos los enlaces. La raíz del grupo del CG es <b>" + a + "</b>. Ahora revisamos cada unidad con <code>buscar</code>: si llega a esa misma raíz, se comunica con el CG.";
    if(paso.tipo === "resultado"){
        if(a === 0) return "<code>buscar(0)</code>: es el propio Cuartel General, así que está conectado.";
        if(b === 1) return "<code>buscar(" + a + ")</code> llega a la raíz del CG: " + nombre_unidad(a) + " está <b>conectada</b>.";
        return "<code>buscar(" + a + ")</code> llega a otra raíz: " + nombre_unidad(a) + " está <b>aislada</b>, no puede hablar con el CG.";
    }
    return paso.tipo;
}

function capitalizar(texto){ return texto.charAt(0).toUpperCase() + texto.slice(1); }

// Al cambiar de pestana se dibuja el mismo paso en la otra vista (sin pasos, las dos ya estan dibujadas)
function redibujar(){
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
    dibujar_arbol(estado);
    dibujar_tabla(estado);
    var texto = texto_del_paso(pasos[indice]);
    if(indice === pasos.length - 1) texto += "<br>" + resumen_final(estado);
    explicacion.innerHTML = texto;
}

// "4", "8 y 9", "1, 2 y 3"
function lista_con_y(numeros){
    if(numeros.length === 1) return String(numeros[0]);
    return numeros.slice(0, -1).join(", ") + " y " + numeros[numeros.length - 1];
}

// Respuesta en una linea. Las aisladas se agrupan por la raiz que el C++ dejo en representante[]
function resumen_final(estado){
    var conectadas = [], aisladas = [], grupos = {}, raices = [];
    for(var unidad = 1; unidad < estado.cantidad; unidad++){
        if(estado.resultado[unidad] === 1){ conectadas.push(unidad); continue; }
        aisladas.push(unidad);
        var raiz = raiz_para_mostrar(estado, unidad);
        if(!grupos[raiz]){ grupos[raiz] = []; raices.push(raiz); }
        grupos[raiz].push(unidad);
    }
    if(aisladas.length === 0) return "<b>Respuesta: todas las unidades se comunican con el CG.</b>";

    var texto = conectadas.length === 0 ? "<b>Respuesta: ninguna unidad se comunica con el CG.</b>"
                                        : "<b>Respuesta: conectadas con el CG: " + lista_con_y(conectadas) + ".</b>";
    var detalles = [], sinEnlaces = [];
    for(var g = 0; g < raices.length; g++){
        var grupo = grupos[raices[g]];
        if(grupo.length === 1) sinEnlaces.push(grupo[0]);
        else detalles.push({ unidades: grupo, texto: "solo se comunican entre ellas" });
    }
    if(sinEnlaces.length > 0) detalles.push({ unidades: sinEnlaces, texto: sinEnlaces.length === 1 ? "no tiene ningún enlace" : "no tienen ningún enlace" });
    // Si una sola frase explica a todas las aisladas, no hace falta repetir los numeros
    for(var d = 0; d < detalles.length; d++){
        detalles[d] = detalles.length === 1 ? detalles[d].texto : lista_con_y(detalles[d].unidades) + " " + detalles[d].texto;
    }
    return texto + " Aislada" + (aisladas.length === 1 ? "" : "s") + ": " + lista_con_y(aisladas) + " (" + detalles.join("; ") + ").";
}

// ---------- Dibujo ----------

// Solo para mostrar (color y resumen): sigue los punteros que el C++ ya dejo en el arreglo
function raiz_para_mostrar(estado, unidad){
    while(estado.representante[unidad] !== unidad) unidad = estado.representante[unidad];
    return unidad;
}

function color_unidad(estado, unidad){
    if(estado.resultado[unidad] === 1) return "var(--conectada)";
    if(estado.resultado[unidad] === 0) return "var(--aislada)";
    var raiz = raiz_para_mostrar(estado, unidad);
    if(estado.tamanio[raiz] === 1) return "var(--sola)";
    return COLORES_GRUPO[raiz % COLORES_GRUPO.length];
}

// Posiciones de las unidades en el mapa (solo dibujo: Union Find no usa coordenadas).
// El CG va al centro y las demas se sortean al azar. Se sortean de nuevo solo al abrir
// la pagina, al cargar el ejemplo o al cambiar la cantidad de unidades.
var posicionesUnidades = [];

function sortear_posiciones(cantidad){
    posicionesUnidades = [{ x: 500, y: 350 }];
    for(var unidad = 1; unidad < cantidad; unidad++){
        var punto, intentos = 0;
        do {
            punto = { x: Math.round(70 + Math.random() * 860), y: Math.round(75 + Math.random() * 545) };
            intentos++;
        } while(muy_cerca_de_otra(punto) && intentos < 500);
        posicionesUnidades.push(punto);
    }
}

// Deja espacio para el simbolo y el texto de cada unidad, para que no se encimen
function muy_cerca_de_otra(punto){
    for(var i = 0; i < posicionesUnidades.length; i++){
        var otra = posicionesUnidades[i];
        if(Math.abs(punto.x - otra.x) < 120 && Math.abs(punto.y - otra.y) < 100) return true;
    }
    return false;
}

function posicion_unidad(unidad, cantidad){
    if(posicionesUnidades.length !== cantidad) sortear_posiciones(cantidad);
    return posicionesUnidades[unidad];
}

function dibujar_mapa(estado){
    mapa.innerHTML = "";
    dibujar_fondo_mapa(mapa);
    var capaEnlaces = crear_elemento_svg("g", {}, mapa);
    var capaUnidades = crear_elemento_svg("g", {}, mapa);

    for(var p = 0; p < estado.planeados.length; p++){
        var inicio = posicion_unidad(estado.planeados[p][0], estado.cantidad);
        var fin = posicion_unidad(estado.planeados[p][1], estado.cantidad);
        crear_elemento_svg("line", { x1: inicio.x, y1: inicio.y, x2: fin.x, y2: fin.y, "class": "enlace enlace-plan" }, capaEnlaces);
    }
    for(var e = 0; e < estado.enlaces.length; e++){
        var enlace = estado.enlaces[e];
        var desde = posicion_unidad(enlace.unidadA, estado.cantidad);
        var hasta = posicion_unidad(enlace.unidadB, estado.cantidad);
        var atributos = { x1: desde.x, y1: desde.y, x2: hasta.x, y2: hasta.y, "class": "enlace enlace-" + enlace.situacion };
        if(enlace.situacion === "unido") atributos.stroke = color_unidad(estado, enlace.unidadA);
        crear_elemento_svg("line", atributos, capaEnlaces);
    }

    for(var unidad = 0; unidad < estado.cantidad; unidad++){
        dibujar_unidad(capaUnidades, estado, unidad);
    }
}

// Simbolo militar: rectangulo con una X (unidad); el Cuartel General lleva asta de bandera
function dibujar_unidad(capa, estado, unidad){
    var posicion = posicion_unidad(unidad, estado.cantidad);
    var esCuartel = unidad === 0;
    var ancho = esCuartel ? 84 : 64, alto = esCuartel ? 56 : 42;
    var resaltada = estado.camino.indexOf(unidad) !== -1 || unidad === unidadSeleccionada;
    var color = resaltada ? "var(--activo)" : color_unidad(estado, unidad);

    var grupo = crear_elemento_svg("g", { "class": "unidad", tabindex: 0, role: "button",
        "aria-label": esCuartel ? "Cuartel General, unidad 0" : "Unidad " + unidad,
        transform: "translate(" + posicion.x + " " + posicion.y + ")" }, capa);
    var izquierda = -ancho / 2, arriba = -alto / 2;
    crear_elemento_svg("rect", { x: izquierda, y: arriba, width: ancho, height: alto, "class": "unidad-marco", stroke: color }, grupo);
    if(esCuartel){
        crear_elemento_svg("line", { x1: izquierda, y1: arriba, x2: izquierda, y2: arriba + alto + 30, stroke: color, "stroke-width": 3 }, grupo);
        crear_texto_svg("CG", { x: 0, y: 8, "class": "unidad-numero", fill: color }, grupo);
    } else {
        crear_elemento_svg("path", { d: "M" + izquierda + " " + arriba + " L" + (-izquierda) + " " + (-arriba) +
            " M" + izquierda + " " + (-arriba) + " L" + (-izquierda) + " " + arriba, "class": "unidad-simbolo", stroke: color, opacity: 0.35 }, grupo);
        crear_texto_svg(String(unidad), { x: 0, y: 8, "class": "unidad-numero", fill: color }, grupo);
    }
    if(estado.resultado[unidad] === 0) crear_texto_svg("aislada", { x: 0, y: alto / 2 + 20, "class": "unidad-estado", fill: "var(--aislada)" }, grupo);
    if(estado.resultado[unidad] === 1 && !esCuartel) crear_texto_svg("conectada", { x: 0, y: alto / 2 + 20, "class": "unidad-estado", fill: "var(--conectada)" }, grupo);

    grupo.addEventListener("click", function(){ tocar_unidad(unidad); });
    grupo.addEventListener("keydown", function(evento){
        if(evento.key === "Enter"){ evento.preventDefault(); tocar_unidad(unidad); }
    });
}

// Bosque del Union Find: los arboles se acomodan en filas de hasta 5 columnas
function dibujar_arbol(estado){
    arbol.innerHTML = "";
    var hijos = [];
    var raices = [];
    for(var i = 0; i < estado.cantidad; i++) hijos.push([]);
    for(var unidad = 0; unidad < estado.cantidad; unidad++){
        if(estado.representante[unidad] === unidad) raices.push(unidad);
        else hijos[estado.representante[unidad]].push(unidad);
    }

    var anchoColumna = 68, altoNivel = 70, columnasPorFila = 5, margen = 34;
    var posiciones = [];
    var siguienteColumna = 0, inicioFila = 40, profundidadFila = 0, columnasUsadas = columnasPorFila;

    // Abanico: un nodo con muchos hijos sin hijos propios (lo normal tras comprimir caminos).
    // Sus hijos se acomodan en filas de hijosPorFila para que el arbol no quede diminuto.
    var hijosPorFila = 5;
    function es_abanico(nodo){
        if(hijos[nodo].length <= hijosPorFila) return false;
        for(var h = 0; h < hijos[nodo].length; h++) if(hijos[hijos[nodo][h]].length > 0) return false;
        return true;
    }
    function contar_hojas(nodo){
        if(hijos[nodo].length === 0) return 1;
        if(es_abanico(nodo)) return hijosPorFila + 1;
        var total = 0;
        for(var h = 0; h < hijos[nodo].length; h++) total += contar_hojas(hijos[nodo][h]);
        return total;
    }
    function profundidad(nodo){
        if(es_abanico(nodo)) return Math.ceil(hijos[nodo].length / hijosPorFila);
        var maxima = 0;
        for(var h = 0; h < hijos[nodo].length; h++) maxima = Math.max(maxima, 1 + profundidad(hijos[nodo][h]));
        return maxima;
    }
    function ubicar(nodo, columnaInicio, nivel, filaY){
        var hojas = contar_hojas(nodo);
        posiciones[nodo] = { x: margen + (columnaInicio + hojas / 2 - 0.5) * anchoColumna, y: filaY + nivel * altoNivel };
        if(es_abanico(nodo)){
            for(var k = 0; k < hijos[nodo].length; k++){
                var fila = Math.floor(k / hijosPorFila);
                var desplazamiento = fila % 2 === 1 ? 1 : 0.5; // filas alternadas para que las flechas pasen entre nodos
                posiciones[hijos[nodo][k]] = { x: margen + (columnaInicio + k % hijosPorFila + desplazamiento - 0.5) * anchoColumna,
                                               y: filaY + (nivel + 1 + fila) * altoNivel };
            }
            return;
        }
        var columna = columnaInicio;
        for(var h = 0; h < hijos[nodo].length; h++){
            ubicar(hijos[nodo][h], columna, nivel + 1, filaY);
            columna += contar_hojas(hijos[nodo][h]);
        }
    }

    for(var r = 0; r < raices.length; r++){
        var hojasArbol = contar_hojas(raices[r]);
        if(siguienteColumna > 0 && siguienteColumna + hojasArbol > columnasPorFila){
            inicioFila += (profundidadFila + 1) * altoNivel + 36;
            siguienteColumna = 0;
            profundidadFila = 0;
        }
        ubicar(raices[r], siguienteColumna, 0, inicioFila);
        siguienteColumna += hojasArbol;
        columnasUsadas = Math.max(columnasUsadas, siguienteColumna);
        profundidadFila = Math.max(profundidadFila, profundidad(raices[r]));
    }
    var anchoTotal = margen * 2 + (columnasUsadas - 1) * anchoColumna + 20;
    var altoTotal = inicioFila + (profundidadFila + 1) * altoNivel;
    arbol.setAttribute("viewBox", "0 0 " + anchoTotal + " " + altoTotal);

    var definiciones = crear_elemento_svg("defs", {}, arbol);
    var flecha = crear_elemento_svg("marker", { id: "flecha", viewBox: "0 0 10 10", refX: 10, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" }, definiciones);
    crear_elemento_svg("path", { d: "M0 0 L10 5 L0 10 z", fill: "#9fb1be" }, flecha);

    var radio = 20;
    for(var nodo = 0; nodo < estado.cantidad; nodo++){
        var padre = estado.representante[nodo];
        if(padre === nodo) continue;
        var desde = posiciones[nodo], hasta = posiciones[padre];
        var distancia = Math.hypot(hasta.x - desde.x, hasta.y - desde.y);
        var dx = (hasta.x - desde.x) / distancia, dy = (hasta.y - desde.y) / distancia;
        crear_elemento_svg("line", {
            x1: desde.x + dx * radio, y1: desde.y + dy * radio, x2: hasta.x - dx * (radio + 2), y2: hasta.y - dy * (radio + 2),
            "class": nodo === estado.aristaCambiada ? "arista arista-cambio" : "arista", "marker-end": "url(#flecha)"
        }, arbol);
    }
    for(var n = 0; n < estado.cantidad; n++){
        var resaltado = estado.camino.indexOf(n) !== -1;
        var color = resaltado ? "var(--activo)" : color_unidad(estado, n);
        crear_elemento_svg("circle", { cx: posiciones[n].x, cy: posiciones[n].y, r: radio, "class": "nodo-circulo", stroke: color }, arbol);
        crear_texto_svg(n === 0 ? "CG" : String(n), { x: posiciones[n].x, y: posiciones[n].y + 6, "class": "nodo-numero" }, arbol);
        if(estado.representante[n] === n && estado.tamanio[n] > 1){
            crear_texto_svg("rango " + estado.rango[n], { x: posiciones[n].x, y: posiciones[n].y - 32, "class": "nodo-dato" }, arbol);
        }
    }
}

function dibujar_tabla(estado){
    var filas = [
        ["unidad", null],
        ["representante[]", "representante"],
        ["rango[]", "rango"],
        ["tamanio[]", "tamanio"],
        ["conectada al CG", "resultado"]
    ];
    var html = "";
    for(var f = 0; f < filas.length; f++){
        var nombreFila = filas[f][0], arreglo = filas[f][1];
        html += "<tr" + (arreglo === null ? ' class="indices"' : "") + "><th scope=\"row\">" + nombreFila + "</th>";
        for(var i = 0; i < estado.cantidad; i++){
            var valor;
            if(arreglo === null) valor = i;
            else if(arreglo === "resultado") valor = estado.resultado[i] === null ? "" : (estado.resultado[i] === 1 ? "sí" : "no");
            else valor = estado[arreglo][i];
            var cambio = false;
            for(var c = 0; c < estado.celdaCambiada.length; c++){
                if(estado.celdaCambiada[c][0] === arreglo && estado.celdaCambiada[c][1] === i) cambio = true;
            }
            html += "<td" + (cambio ? ' class="cambio"' : "") + ">" + valor + "</td>";
        }
        html += "</tr>";
    }
    tablaArreglos.innerHTML = html;
}

// ---------- Eventos ----------

document.getElementById("boton-ejecutar").addEventListener("click", ejecutar);
document.getElementById("boton-ejemplo").addEventListener("click", function(){
    campoUnidades.value = EJEMPLO_UNIDADES;
    campoEnlaces.value = EJEMPLO_ENLACES;
    unidadSeleccionada = -1;
    posicionesUnidades = []; // Al cargar el ejemplo, las unidades cambian de lugar
    volver_a_edicion();
});
document.getElementById("boton-limpiar").addEventListener("click", function(){
    campoEnlaces.value = "";
    unidadSeleccionada = -1;
    volver_a_edicion();
});
campoUnidades.addEventListener("input", volver_a_edicion);
campoEnlaces.addEventListener("input", volver_a_edicion);

campoUnidades.value = EJEMPLO_UNIDADES;
campoEnlaces.value = EJEMPLO_ENLACES;
preparar_mision();
volver_a_edicion();
