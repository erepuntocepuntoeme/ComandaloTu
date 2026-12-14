// Modulo 2: convoy de abastecimiento (busqueda binaria en la respuesta).
// El algoritmo corre en C++ (algoritmos/convoy.cpp). Aqui solo se dibujan
// los pasos que el C++ registro: no se decide nada del algoritmo en JavaScript.
// Tiene dos vistas con los mismos pasos: "Algoritmo" (este archivo) y "Mision"
// (mision_convoy.js). mostrar_paso dibuja la que esta visible.
//
// Pasos que llegan del C++ (a, b, c):
//   inicializar(cantidadBases, viajesPermitidos)
//   limites(izq, der)                      rango inicial: carga mayor y carga total
//   probar(izq, mid, der)                  se prueba la capacidad mid
//   nuevo_viaje(numeroViaje, base, capacidad)  empieza un viaje en esa base
//   cargar(base, cargaEnCamion, numeroViaje)   la base se sube al camion
//   factible(capacidad, viajesUsados, 1|0)     resultado de factibilidad
//   mover_der(izq, mid, der) / mover_izq(izq, mid, der)  nuevo rango
//   respuesta(capacidadMinima)             y luego el reparto final con esa capacidad
var EJEMPLO_CARGAS = "4 8 3 6 5 2 7";
var EJEMPLO_VIAJES = 3;
var MAXIMO_BASES = 12;
var COLORES_VIAJE = ["#7fa7d9", "#c39be0", "#e6a06e", "#a9c96b", "#e58fb0", "#6fc6d6",
                     "#d8c96b", "#b5a48a", "#8f9ff0", "#f0a3a3", "#9fdcc0", "#d3b3f0"];

var mapa = document.getElementById("mapa");
var recta = document.getElementById("recta");
var campoCargas = document.getElementById("lista-cargas");
var campoViajes = document.getElementById("viajes-permitidos");
var mensajeError = document.getElementById("mensaje-error");
var explicacion = document.getElementById("explicacion");
var tablaArreglos = document.getElementById("tabla-arreglos");
var listaVariables = document.getElementById("variables");
var listaHistorial = document.getElementById("historial");

var pasos = [];
var cargasEjecutadas = [];
var indiceMostrado = -1; // Paso que se ve ahora; al cambiar de pestana se redibuja este mismo
var reproductor = crear_reproductor(document.getElementById("consola"), mostrar_paso);
var pestanas = crear_pestanas(document.getElementById("pestanas"), redibujar);

// ---------- Entrada y validacion ----------

function leer_entrada(){
    var partes = campoCargas.value.trim().split(/[\s,;]+/);
    if(partes.length === 1 && partes[0] === "") return { error: "Escribe las toneladas, como 4 8 3." };
    if(partes.length > MAXIMO_BASES) return { error: "Máximo " + MAXIMO_BASES + " bases." };
    var cargas = [];
    for(var i = 0; i < partes.length; i++){
        var carga = Number(partes[i]);
        if(!Number.isInteger(carga) || carga < 1 || carga > 99){
            return { error: "Base " + (i + 1) + ": escribe un número de 1 a 99 (escribiste \"" + partes[i] + "\")." };
        }
        cargas.push(carga);
    }
    var viajes = Number(campoViajes.value);
    if(!Number.isInteger(viajes) || viajes < 1 || viajes > 12){
        return { error: "Viajes máximos: escribe un número de 1 a 12." };
    }
    return { cargas: cargas, viajes: viajes };
}

function ejecutar(){
    var entrada = leer_entrada();
    if(entrada.error){ mostrar_error(entrada.error); return; }
    if(!motorListo){ mostrar_error("El C++ todavía está cargando. Espera un momento."); return; }
    mostrar_error("");

    // Mismo formato que un ejercicio de consola: "N K" y luego las N cargas
    var texto = entrada.cargas.length + " " + entrada.viajes + "\n" + entrada.cargas.join(" ") + "\n";

    var respuesta = ejecutar_en_cpp("ejecutar_convoy", texto);
    if(respuesta.error){ mostrar_error("El C++ rechazó la entrada: " + respuesta.error); return; }
    cargasEjecutadas = entrada.cargas;
    pasos = respuesta.pasos;
    bitacora.cargar(mensajes_de_mision());
    reiniciar_camion_mision();
    reproductor.cargar(pasos.length);
    reproductor.reproducir();
}

function mostrar_error(texto){ mensajeError.textContent = texto; }

// Al editar los datos se vuelve al modo de edicion: se ven las bases sin repartir
function volver_a_edicion(){
    pasos = [];
    indiceMostrado = -1;
    reproductor.vaciar();
    bitacora.vaciar();
    reiniciar_camion_mision();
    var entrada = leer_entrada();
    var campoVacio = campoCargas.value.trim() === ""; // Vacio no es un error: se ve el ejemplo del placeholder
    mostrar_error(campoVacio ? "" : (entrada.error || ""));
    cargasEjecutadas = entrada.error ? [] : entrada.cargas;
    var estado = estado_inicial(cargasEjecutadas.length, entrada.error ? 0 : entrada.viajes);
    dibujar_todo(estado);
    dibujar_mision(estado, -1);
    explicacion.innerHTML = "Escribe las toneladas de cada base y los viajes, o presiona <b>Ejecutar en C++</b>.";
}

// Al cambiar de pestana se dibuja el mismo paso en la otra vista (sin pasos, las dos ya estan dibujadas)
function redibujar(){
    reiniciar_camion_mision();
    if(pasos.length > 0 && indiceMostrado >= 0) mostrar_paso(indiceMostrado);
}

// ---------- Estado reconstruido a partir de los pasos del C++ ----------

function estado_inicial(cantidadBases, viajesPermitidos){
    var estado = {
        cantidadBases: cantidadBases, viajesPermitidos: viajesPermitidos,
        limiteInferior: null, limiteSuperior: null, izq: null, der: null, mid: null,
        capacidad: null, viajeDeBase: [], viajes: [], baseActual: -1,
        historial: [], respuesta: null, celdaCambiada: -1
    };
    for(var i = 0; i < cantidadBases; i++) estado.viajeDeBase.push(null);
    return estado;
}

// Aplica los pasos 0..indice. Solo copia lo que el C++ dijo que paso.
function estado_hasta(indice){
    var estado = estado_inicial(pasos[0].a, pasos[0].b);
    for(var i = 1; i <= indice; i++){
        var paso = pasos[i];
        estado.celdaCambiada = -1;
        if(paso.tipo === "limites"){
            estado.limiteInferior = paso.a; estado.limiteSuperior = paso.b;
            estado.izq = paso.a; estado.der = paso.b;
        } else if(paso.tipo === "probar"){
            estado.mid = paso.b;
            estado.baseActual = -1;
        } else if(paso.tipo === "nuevo_viaje"){
            if(paso.a === 1){ // factibilidad empieza de cero
                estado.viajes = [];
                for(var b = 0; b < estado.cantidadBases; b++) estado.viajeDeBase[b] = null;
            }
            estado.capacidad = paso.c;
            estado.viajes.push({ numero: paso.a, tramos: [], carga: 0 });
            estado.baseActual = paso.a === 1 ? -1 : paso.b;
        } else if(paso.tipo === "cargar"){
            var viaje = estado.viajes[estado.viajes.length - 1];
            viaje.tramos.push({ base: paso.a, desde: paso.b - cargasEjecutadas[paso.a], hasta: paso.b });
            viaje.carga = paso.b;
            estado.viajeDeBase[paso.a] = paso.c;
            estado.baseActual = paso.a;
            estado.celdaCambiada = paso.a;
        } else if(paso.tipo === "factible"){
            estado.baseActual = -1;
            if(estado.respuesta === null) estado.historial.push({ capacidad: paso.a, viajes: paso.b, alcanza: paso.c === 1 });
        } else if(paso.tipo === "mover_der"){
            estado.der = paso.c;
        } else if(paso.tipo === "mover_izq"){
            estado.izq = paso.a;
        } else if(paso.tipo === "respuesta"){
            estado.respuesta = paso.a;
            estado.mid = null;
        }
    }
    return estado;
}

function texto_del_paso(paso, estado){
    var a = paso.a, b = paso.b, c = paso.c;
    if(paso.tipo === "inicializar") return "Hay " + a + " bases y el camión puede hacer como máximo " + b + " viaje" + (b === 1 ? "" : "s") + ". Buscamos el camión más chico que alcance.";
    if(paso.tipo === "limites") return "El camión no puede ser más chico que la base más pesada (" + a + " t), porque esa base no cabría nunca. Y con " + b +
        " t (todo junto) basta 1 viaje. La respuesta está entre <code>izq = " + a + "</code> y <code>der = " + b + "</code>.";
    if(paso.tipo === "probar") return "Probamos un camión de " + b + " t, el del medio: <code>mid = (" + a + " + " + c + ") / 2 = " + b + "</code>. Llamamos <code>factibilidad(" + b +
        ")</code> para ver si alcanza con " + estado.viajesPermitidos + " viaje" + (estado.viajesPermitidos === 1 ? "" : "s") + ".";
    if(paso.tipo === "nuevo_viaje"){
        if(a === 1) return "Viaje 1: el camión de " + c + " t sale del depósito.";
        if(a > estado.viajesPermitidos) return "La base " + (b + 1) + " no cabe y ya se usaron los " + estado.viajesPermitidos + " viajes: con este camión <b>no alcanza</b>.";
        return "La base " + (b + 1) + " (" + cargasEjecutadas[b] + " t) ya no cabe: el camión vuelve al depósito y sale en el viaje " + a + ".";
    }
    if(paso.tipo === "cargar") return "Base " + (a + 1) + ": se suben " + cargasEjecutadas[a] + " t. En este viaje el camión lleva " + b + " de " + estado.capacidad + " t.";
    if(paso.tipo === "factible"){
        if(c === 1) return "Con un camión de " + a + " t " + (b === 1 ? "basta 1 viaje" : "bastan " + b + " viajes") + ": <code>factibilidad(" + a + ")</code> es <b>verdadero</b>, alcanza.";
        return "Con un camión de " + a + " t harían falta más de " + estado.viajesPermitidos + " viajes: <code>factibilidad(" + a + ")</code> es <b>falso</b>, no alcanza.";
    }
    if(paso.tipo === "mover_der") return "Un camión de " + b + " t alcanza, así que buscamos uno igual o más chico: <code>der = " + c + "</code>. Lo de la derecha se descarta.";
    if(paso.tipo === "mover_izq") return "Un camión de " + b + " t no alcanza, y uno más chico tampoco: <code>izq = " + b + " + 1 = " + a + "</code>. Lo de la izquierda se descarta.";
    if(paso.tipo === "respuesta") return "<code>izq = der = " + a + "</code>: ya no queda nada por probar. El camión más chico que alcanza es de <b>" + a + " t</b>. Ahora vemos cómo se reparten las bases con ese camión.";
    return paso.tipo;
}

function mostrar_paso(indice){
    indiceMostrado = indice;
    var estado = estado_hasta(indice);
    if(pestanas.actual() === "mision"){
        dibujar_mision(estado, indice);
        return;
    }
    dibujar_todo(estado);
    var texto = texto_del_paso(pasos[indice], estado);
    if(indice === pasos.length - 1) texto += "<br>" + resumen_final(estado);
    explicacion.innerHTML = texto;
}

// "1", "1 y 2", "3, 4 y 5"
function lista_con_y(numeros){
    if(numeros.length === 1) return String(numeros[0]);
    return numeros.slice(0, -1).join(", ") + " y " + numeros[numeros.length - 1];
}

// Respuesta en una linea: el tamanio del camion y que bases van en cada viaje
function resumen_final(estado){
    var texto = "<b>Respuesta: el camión necesita al menos " + estado.respuesta + " toneladas.</b>";
    for(var v = 0; v < estado.viajes.length; v++){
        var bases = [];
        for(var t = 0; t < estado.viajes[v].tramos.length; t++) bases.push(estado.viajes[v].tramos[t].base + 1);
        texto += " Viaje " + estado.viajes[v].numero + ": base" + (bases.length === 1 ? " " : "s ") + lista_con_y(bases) + " (" + estado.viajes[v].carga + " t).";
    }
    return texto;
}

// ---------- Dibujo ----------

function dibujar_todo(estado){
    dibujar_mapa(estado);
    dibujar_recta(estado);
    dibujar_variables(estado);
    dibujar_historial(estado);
    dibujar_tabla(estado);
}

function color_viaje(numeroViaje){ return COLORES_VIAJE[(numeroViaje - 1) % COLORES_VIAJE.length]; }

// Las bases se reparten de izquierda a derecha por una ruta en zigzag que sale del deposito
function posicion_base(base, cantidadBases){
    var paso = cantidadBases > 1 ? 780 / (cantidadBases - 1) : 0;
    return { x: (cantidadBases > 1 ? 160 : 560) + base * paso, y: base % 2 === 0 ? 150 : 250 };
}

function dibujar_mapa(estado){
    mapa.innerHTML = "";
    dibujar_fondo_mapa(mapa);
    var deposito = { x: 60, y: 200 };

    var trazo = "M" + deposito.x + " " + deposito.y;
    for(var b = 0; b < estado.cantidadBases; b++){
        var punto = posicion_base(b, estado.cantidadBases);
        trazo += " L" + punto.x + " " + punto.y;
    }
    crear_elemento_svg("path", { d: trazo, "class": "ruta" }, mapa);
    crear_elemento_svg("path", { d: trazo, "class": "ruta-linea" }, mapa);

    // Deposito: triangulo de abastecimiento
    crear_elemento_svg("path", { d: "M" + (deposito.x - 34) + " " + (deposito.y + 28) + " L" + deposito.x + " " + (deposito.y - 32) +
        " L" + (deposito.x + 34) + " " + (deposito.y + 28) + " Z", "class": "unidad-marco", stroke: "var(--texto)" }, mapa);
    crear_texto_svg("D", { x: deposito.x, y: deposito.y + 18, "class": "unidad-numero", fill: "var(--texto)" }, mapa);
    crear_texto_svg("depósito", { x: deposito.x, y: deposito.y + 52, "class": "base-carga" }, mapa);

    for(var base = 0; base < estado.cantidadBases; base++) dibujar_base(estado, base);
    dibujar_viajes(estado);
}

function dibujar_base(estado, base){
    var posicion = posicion_base(base, estado.cantidadBases);
    var numeroViaje = estado.viajeDeBase[base];
    var color = base === estado.baseActual ? "var(--activo)" : (numeroViaje === null ? "var(--sola)" : color_viaje(numeroViaje));
    var grupo = crear_elemento_svg("g", { transform: "translate(" + posicion.x + " " + posicion.y + ")" }, mapa);
    // Simbolo de base de abastecimiento: rectangulo con una linea horizontal
    crear_elemento_svg("rect", { x: -32, y: -22, width: 64, height: 44, "class": "unidad-marco", stroke: color }, grupo);
    crear_elemento_svg("line", { x1: -32, y1: 10, x2: 32, y2: 10, stroke: color, "stroke-width": 2, opacity: 0.5 }, grupo);
    crear_texto_svg("B" + (base + 1), { x: 0, y: 4, "class": "unidad-numero", fill: color }, grupo);
    var arriba = base % 2 === 0;
    crear_texto_svg(cargasEjecutadas[base] + " t", { x: 0, y: arriba ? -32 : 46, "class": "base-carga" }, grupo);
    if(numeroViaje !== null) crear_texto_svg("viaje " + numeroViaje, { x: 0, y: arriba ? -54 : 68, "class": "base-carga", fill: color }, grupo);
}

// Barras de carga: una fila por viaje, con la linea de la capacidad que se esta probando
function dibujar_viajes(estado){
    var izquierda = 150, ancho = 800, arriba = 360, abajo = 680;
    crear_texto_svg(estado.capacidad === null ? "Carga del camión en cada viaje" : "Carga del camión en cada viaje (camión de " + estado.capacidad + " t)",
        { x: 20, y: arriba - 12, "class": "viaje-texto" }, mapa);
    if(estado.capacidad === null) return;

    var escala = Math.max(estado.capacidad, estado.limiteSuperior || 1);
    var filas = Math.max(estado.viajesPermitidos, estado.viajes.length);
    var alto = Math.min(44, (abajo - arriba) / filas - 6);
    for(var v = 0; v < filas; v++){
        var y = arriba + v * (alto + 6);
        var numero = v + 1;
        var excedido = numero > estado.viajesPermitidos;
        crear_texto_svg(excedido ? "viaje " + numero + " ✗" : "viaje " + numero,
            { x: 20, y: y + alto / 2 + 6, "class": "viaje-texto", fill: excedido ? "var(--aislada)" : "var(--texto)" }, mapa);
        crear_elemento_svg("rect", { x: izquierda, y: y, width: ancho, height: alto, "class": "viaje-fondo" }, mapa);
        if(v >= estado.viajes.length) continue;
        var tramos = estado.viajes[v].tramos;
        for(var t = 0; t < tramos.length; t++){
            var inicio = izquierda + tramos[t].desde / escala * ancho;
            var largo = (tramos[t].hasta - tramos[t].desde) / escala * ancho;
            var color = tramos[t].base === estado.baseActual ? "var(--activo)" : color_viaje(numero);
            crear_elemento_svg("rect", { x: inicio, y: y, width: largo, height: alto, "class": "viaje-tramo", fill: color }, mapa);
            if(largo > 34) crear_texto_svg("B" + (tramos[t].base + 1), { x: inicio + largo / 2, y: y + alto / 2 + 6, "class": "viaje-tramo-texto" }, mapa);
        }
        if(excedido) crear_elemento_svg("rect", { x: izquierda, y: y, width: ancho, height: alto, fill: "none", stroke: "var(--aislada)", "stroke-width": 3 }, mapa);
    }
    var xCapacidad = izquierda + estado.capacidad / escala * ancho;
    crear_elemento_svg("line", { x1: xCapacidad, y1: arriba - 4, x2: xCapacidad, y2: arriba + filas * (alto + 6), "class": "linea-capacidad" }, mapa);
    crear_texto_svg("camión de " + estado.capacidad + " t", { x: Math.min(xCapacidad + 8, 880), y: arriba + filas * (alto + 6) + 14, "class": "texto-capacidad" }, mapa);
}

// Recta de capacidades posibles: de la carga mayor a la carga total
function dibujar_recta(estado){
    recta.innerHTML = "";
    recta.setAttribute("viewBox", "0 0 340 120");
    if(estado.limiteInferior === null){
        crear_texto_svg("Aparece al ejecutar", { x: 170, y: 64, "class": "recta-texto" }, recta);
        return;
    }
    var izquierda = 24, ancho = 292, y = 60;
    var minimo = estado.limiteInferior, maximo = estado.limiteSuperior;
    function posicion(valor){ return maximo === minimo ? izquierda + ancho / 2 : izquierda + (valor - minimo) / (maximo - minimo) * ancho; }

    crear_elemento_svg("rect", { x: izquierda, y: y - 14, width: ancho, height: 28, "class": "recta-descartada" }, recta);
    var desde = posicion(estado.izq), hasta = posicion(estado.der);
    crear_elemento_svg("rect", { x: desde - 3, y: y - 14, width: hasta - desde + 6, height: 28, "class": "recta-viva" }, recta);
    crear_elemento_svg("line", { x1: izquierda, y1: y, x2: izquierda + ancho, y2: y, "class": "recta-eje" }, recta);
    crear_texto_svg(String(minimo), { x: izquierda, y: y + 34, "class": "recta-texto" }, recta);
    crear_texto_svg(String(maximo), { x: izquierda + ancho, y: y + 34, "class": "recta-texto" }, recta);

    function marca(valor, nombre, color, arriba){
        var x = posicion(valor);
        crear_elemento_svg("line", { x1: x, y1: y - 18, x2: x, y2: y + 18, stroke: color, "stroke-width": 3 }, recta);
        crear_texto_svg(nombre + " " + valor, { x: x, y: arriba ? y - 24 : y + 52, "class": "recta-marca", fill: color }, recta);
    }
    if(estado.respuesta !== null){ marca(estado.respuesta, "respuesta", "var(--conectada)", true); return; }
    marca(estado.izq, "izq", "var(--texto)", false);
    marca(estado.der, "der", "var(--texto)", false);
    if(estado.mid !== null) marca(estado.mid, "mid", "var(--activo)", true);
}

function dibujar_variables(estado){
    var valores = [["izq", estado.izq], ["mid", estado.mid], ["der", estado.der]];
    var html = "";
    for(var i = 0; i < valores.length; i++){
        html += '<div class="variable-' + valores[i][0] + '"><dt>' + valores[i][0] + "</dt><dd>" + (valores[i][1] === null ? "–" : valores[i][1]) + "</dd></div>";
    }
    listaVariables.innerHTML = html;
}

function dibujar_historial(estado){
    if(estado.historial.length === 0){
        listaHistorial.innerHTML = '<li class="vacio">Todavía ninguna</li>';
        return;
    }
    var html = "";
    for(var i = 0; i < estado.historial.length; i++){
        var prueba = estado.historial[i];
        var detalle = prueba.alcanza ? "alcanza (" + prueba.viajes + " viaje" + (prueba.viajes === 1 ? "" : "s") + ")" : "no alcanza";
        html += '<li class="' + (prueba.alcanza ? "alcanza" : "no-alcanza") + '"><span>camión de ' + prueba.capacidad + " t</span><span>" + detalle + "</span></li>";
    }
    listaHistorial.innerHTML = html;
}

function dibujar_tabla(estado){
    var html = '<tr class="indices"><th scope="row">base</th>';
    for(var i = 0; i < estado.cantidadBases; i++) html += "<td>B" + (i + 1) + "</td>";
    html += '</tr><tr><th scope="row">cargaBase[]</th>';
    for(var j = 0; j < estado.cantidadBases; j++) html += "<td>" + cargasEjecutadas[j] + "</td>";
    html += '</tr><tr><th scope="row">viajeDeBase[]</th>';
    for(var k = 0; k < estado.cantidadBases; k++){
        var valor = estado.viajeDeBase[k] === null ? "" : estado.viajeDeBase[k];
        html += "<td" + (k === estado.celdaCambiada ? ' class="cambio"' : "") + ">" + valor + "</td>";
    }
    tablaArreglos.innerHTML = html + "</tr>";
}

// ---------- Eventos ----------

document.getElementById("boton-ejecutar").addEventListener("click", ejecutar);
document.getElementById("boton-ejemplo").addEventListener("click", function(){
    campoCargas.value = EJEMPLO_CARGAS;
    campoViajes.value = EJEMPLO_VIAJES;
    volver_a_edicion();
});
document.getElementById("boton-limpiar").addEventListener("click", function(){
    campoCargas.value = "";
    volver_a_edicion();
});
campoCargas.addEventListener("input", volver_a_edicion);
campoViajes.addEventListener("input", volver_a_edicion);

preparar_mision();
campoCargas.value = EJEMPLO_CARGAS;
campoViajes.value = EJEMPLO_VIAJES;
volver_a_edicion();
