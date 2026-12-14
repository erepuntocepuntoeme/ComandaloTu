// Vista Mision del convoy: "Operacion Suministro".
// Dibuja los MISMOS pasos del C++ que la vista Algoritmo (usa estado_hasta de convoy.js),
// contados como una operacion: bases con nombre, un garaje con la fila de camiones de izq
// a der y un camion que recorre la ruta. Aqui no se decide nada del algoritmo: solo se leen
// los pasos (limites, probar, nuevo_viaje, cargar, factible, mover_izq, mover_der, respuesta).
var TIPOS_BASE = ["puesto_montana", "hospital_campana", "base_aerea"];
var DEPOSITO_MISION = { x: 60, y: 215 };
var CAMIONES_CON_ICONO = 30;   // Con mas camiones en el garaje se dibuja una franja continua
var FILA_GARAJE = 500;
var PASOS_DE_SIMULACRO = ["nuevo_viaje", "cargar", "factible"];

var mapaMision = document.getElementById("mapa-mision");
var narracion = document.getElementById("narracion");
var parteSituacion = document.getElementById("parte");
var bitacora = crear_bitacora(document.getElementById("bitacora"));
var capaMision = null, camionRuta = null;
var baseDelCamionDibujado = null; // Para saber si el camion avanza a la base siguiente (se anima) o salta

function tipo_base(base){ return TIPOS_BASE[base % TIPOS_BASE.length]; }

function preparar_mision(){
    dibujar_fondo_mapa(mapaMision);
    capaMision = crear_elemento_svg("g", {}, mapaMision);
    camionRuta = crear_elemento_svg("g", { "class": "camion-ruta" }, mapaMision); // Fuera de capaMision: no se borra, asi se puede animar
    var leyenda = document.getElementById("leyenda-mision");
    var elementos = [["deposito", "Depósito"], ["puesto_montana", "Puesto de montaña"], ["hospital_campana", "Hospital de campaña"],
                     ["base_aerea", "Base aérea"], ["camion", "Camión"]];
    for(var i = 0; i < elementos.length; i++){
        var item = document.createElement("li");
        item.appendChild(icono_en_svg(elementos[i][0], "var(--texto)"));
        item.appendChild(document.createTextNode(elementos[i][1]));
        leyenda.appendChild(item);
    }
}

// ---------- Bitacora: un mensaje por paso, leido de ese paso ----------

function mensaje_de_mision(paso, estado){
    var a = paso.a, b = paso.b, c = paso.c;
    if(paso.tipo === "inicializar") return "Operación Suministro en marcha: " + a + " bases esperan cajas. Viajes autorizados: " + b + ".";
    if(paso.tipo === "limites"){
        var masPesada = cargasEjecutadas.indexOf(a);
        return "Garaje abierto: del camión de " + a + " t, justo para la Base " + nombre_base(masPesada) + ", al de " + b + " t, que lleva todo en un viaje.";
    }
    if(paso.tipo === "probar") return "El intendente saca el camión de <b>" + b + "&nbsp;t</b>.";
    if(paso.tipo === "nuevo_viaje"){
        if(a === 1) return "Camión de " + c + " t rumbo a la Base " + nombre_base(b) + ".";
        if(a > estado.viajesPermitidos) return "<b>Base " + nombre_base(b) + " sin suministros:</b> faltan viajes.";
        return "Camión lleno: vuelve al depósito. Viaje " + a + " rumbo a la Base " + nombre_base(b) + ".";
    }
    if(paso.tipo === "cargar") return "Base " + nombre_base(a) + " recibe " + cargasEjecutadas[a] + " t (" + b + " de " + estado.capacidad + " t a bordo).";
    if(paso.tipo === "factible"){
        if(c === 1) return "<b>Bastó con " + b + " viaje" + (b === 1 ? "" : "s") + ": misión cumplida.</b>";
        return "Simulacro fallido: el camión de " + a + " t no alcanza.";
    }
    if(paso.tipo === "mover_der") return "Los camiones más grandes que " + b + " t sobran: esa mitad del garaje se apaga.";
    if(paso.tipo === "mover_izq") return "Los camiones más chicos tampoco sirven: esa mitad del garaje se apaga.";
    if(paso.tipo === "respuesta") return "<b>Camión asignado: " + a + " t.</b> Sale a cumplir la misión.";
    return null;
}

function mensajes_de_mision(){
    var mensajes = [];
    for(var i = 0; i < pasos.length; i++) mensajes.push(mensaje_de_mision(pasos[i], estado_hasta(i)));
    return mensajes;
}

// ---------- Lectura de los pasos (sin decidir nada) ----------

// Donde esta el camion: en la ultima base que cargo, o en el deposito (-1) si despues salio un viaje o se probo otro camion
function base_del_camion(indice){
    for(var i = indice; i >= 0; i--){
        if(pasos[i].tipo === "cargar") return pasos[i].a;
        if(pasos[i].tipo !== "factible") return -1;
    }
    return -1;
}

// Base que se quedo sin suministros en el simulacro actual (el C++ pidio un viaje de mas para ella)
function base_sin_suministros(indice, viajesPermitidos){
    for(var i = indice; i >= 0; i--){
        if(pasos[i].tipo === "probar" || pasos[i].tipo === "respuesta") return -1;
        if(pasos[i].tipo === "nuevo_viaje" && pasos[i].a > viajesPermitidos) return pasos[i].b;
    }
    return -1;
}

function simulacro_en_curso(indice){ return indice >= 0 && PASOS_DE_SIMULACRO.indexOf(pasos[indice].tipo) !== -1; }

// Camion que esta en la ruta: el asignado, o el que el intendente saco del garaje (mid) mientras se prueba
function camion_en_mision(estado, indice){
    if(estado.respuesta !== null) return estado.respuesta;
    if(estado.mid !== null && (pasos[indice].tipo === "probar" || simulacro_en_curso(indice))) return estado.mid;
    return null;
}

// ---------- Posiciones ----------

function posicion_base_mision(base, cantidadBases){
    var separacion = cantidadBases > 1 ? 760 / (cantidadBases - 1) : 0;
    return { x: (cantidadBases > 1 ? 190 : 560) + base * separacion, y: base % 2 === 0 ? 130 : 300 };
}

// El camion va por el camino, entre las dos filas de bases
function posicion_camion(base, cantidadBases){
    if(base === -1) return { x: DEPOSITO_MISION.x + 60, y: DEPOSITO_MISION.y };
    var posicion = posicion_base_mision(base, cantidadBases);
    return { x: posicion.x, y: posicion.y + (base % 2 === 0 ? 55 : -55) };
}

// ---------- Dibujo ----------

function dibujar_mision(estado, indice){
    capaMision.innerHTML = "";
    crear_elemento_svg("path", { d: "M0 340 L90 210 L150 260 L240 110 L330 250 L420 160 L520 290 L610 100 L700 240 L790 150 L880 270 L960 120 L1000 190 L1000 340 Z",
        "class": "montanas" }, capaMision);
    dibujar_camino(estado.cantidadBases);
    dibujar_icono(capaMision, "deposito", DEPOSITO_MISION.x, DEPOSITO_MISION.y, "var(--texto)", 60);
    crear_texto_svg("Depósito", { x: DEPOSITO_MISION.x, y: DEPOSITO_MISION.y + 52, "class": "mision-nombre", fill: "var(--texto)" }, capaMision);

    var sinSuministros = indice >= 0 ? base_sin_suministros(indice, estado.viajesPermitidos) : -1;
    var masPesada = indice >= 0 && pasos[indice].tipo === "limites" ? cargasEjecutadas.indexOf(pasos[indice].a) : -1;
    for(var base = 0; base < estado.cantidadBases; base++) dibujar_base_mision(estado, indice, base, sinSuministros, masPesada);
    dibujar_garaje(estado, indice);
    dibujar_tablero(estado, indice);
    dibujar_camion_mision(estado, indice);
    bitacora.mostrar(indice);
    narrar(estado, indice);
}

function dibujar_camino(cantidadBases){
    var puntos = [];
    for(var base = -1; base < cantidadBases; base++){
        var posicion = posicion_camion(base, cantidadBases);
        puntos.push(posicion.x + "," + posicion.y);
    }
    crear_elemento_svg("polyline", { points: puntos.join(" "), "class": "camino" }, capaMision);
    crear_elemento_svg("polyline", { points: puntos.join(" "), "class": "camino-linea" }, capaMision);
}

function dibujar_base_mision(estado, indice, base, sinSuministros, masPesada){
    var posicion = posicion_base_mision(base, estado.cantidadBases);
    var arriba = base % 2 === 0;
    var numeroViaje = simulacro_en_curso(indice) ? estado.viajeDeBase[base] : null;
    var color = numeroViaje === null ? "var(--texto-suave)" : color_viaje(numeroViaje);
    if(base === masPesada || (simulacro_en_curso(indice) && base === estado.baseActual)) color = "var(--activo)";
    if(base === sinSuministros) color = "var(--aislada)";

    dibujar_icono(capaMision, tipo_base(base), posicion.x, posicion.y, color, 54);
    crear_texto_svg(nombre_base(base), { x: posicion.x, y: arriba ? posicion.y - 66 : posicion.y + 70, "class": "mision-nombre", fill: color }, capaMision);
    var yCarga = arriba ? posicion.y - 42 : posicion.y + 48;
    if(base === sinSuministros){
        crear_texto_svg("sin suministros", { x: posicion.x, y: yCarga, "class": "mision-carga", fill: "var(--aislada)", "text-anchor": "middle" }, capaMision);
        return;
    }
    dibujar_icono(capaMision, "caja", posicion.x - 24, yCarga - 6, color, 18);
    var textoCarga = cargasEjecutadas[base] + " t" + (numeroViaje === null ? "" : " · viaje " + numeroViaje);
    crear_texto_svg(textoCarga, { x: posicion.x - 12, y: yCarga, "class": "mision-carga", fill: color, "text-anchor": "start" }, capaMision);
}

// Garaje: un camion por cada capacidad posible, de limiteInferior a limiteSuperior.
// Los que quedan fuera de izq..der estan apagados; el de mid sale de la fila.
function dibujar_garaje(estado, indice){
    var inicio = 40, fin = 960, y = FILA_GARAJE;
    crear_texto_svg("Garaje", { x: inicio, y: y - 40, "class": "mision-rotulo" }, capaMision);
    if(estado.limiteInferior === null){
        crear_texto_svg("Los camiones llegan al ejecutar", { x: (inicio + fin) / 2, y: y + 8, "class": "mision-vacio" }, capaMision);
        return;
    }
    var paso = pasos[indice];
    var minimo = estado.limiteInferior, maximo = estado.limiteSuperior;
    var cantidad = maximo - minimo + 1, ancho = (fin - inicio) / cantidad;
    function x_de(capacidad){ return inicio + (capacidad - minimo + 0.5) * ancho; }
    function situacion(capacidad){
        if(estado.respuesta !== null) return capacidad === estado.respuesta ? "elegido" : "apagado";
        return capacidad >= estado.izq && capacidad <= estado.der ? "vivo" : "apagado";
    }
    var probando = estado.respuesta === null && estado.mid !== null && (paso.tipo === "probar" || simulacro_en_curso(indice));

    // La mitad que se acaba de descartar se apaga con un destello
    var apagadoDesde = null, apagadoHasta = null;
    if(paso.tipo === "mover_der"){ apagadoDesde = paso.c + 1; apagadoHasta = estado_hasta(indice - 1).der; }
    if(paso.tipo === "mover_izq"){ apagadoDesde = estado_hasta(indice - 1).izq; apagadoHasta = paso.a - 1; }

    if(cantidad <= CAMIONES_CON_ICONO){
        var tamanio = Math.min(46, ancho * 0.92);
        for(var capacidad = minimo; capacidad <= maximo; capacidad++){
            if(probando && capacidad === estado.mid){
                crear_elemento_svg("rect", { x: x_de(capacidad) - tamanio / 2, y: y - tamanio / 2, width: tamanio, height: tamanio, "class": "garaje-hueco" }, capaMision);
                continue;
            }
            var estadoCamion = situacion(capacidad);
            var color = estadoCamion === "elegido" ? "var(--conectada)" : (estadoCamion === "vivo" ? "var(--texto)" : "var(--sola)");
            var icono = dibujar_icono(capaMision, "camion", x_de(capacidad), y, color, tamanio);
            if(estadoCamion === "apagado"){
                var recien = apagadoDesde !== null && capacidad >= apagadoDesde && capacidad <= apagadoHasta;
                icono.classList.add(recien ? "garaje-apagandose" : "garaje-apagado");
            }
            if(ancho >= 30) crear_texto_svg(String(capacidad), { x: x_de(capacidad), y: y + 40, "class": "mision-capacidad", fill: color }, capaMision);
        }
    } else {
        crear_elemento_svg("rect", { x: inicio, y: y - 16, width: fin - inicio, height: 32, "class": "garaje-franja garaje-apagado" }, capaMision);
        if(estado.respuesta === null){
            crear_elemento_svg("rect", { x: x_de(estado.izq) - ancho / 2, y: y - 16, width: (estado.der - estado.izq + 1) * ancho, height: 32, "class": "garaje-franja" }, capaMision);
        } else {
            crear_elemento_svg("rect", { x: x_de(estado.respuesta) - 3, y: y - 20, width: 6, height: 40, fill: "var(--conectada)" }, capaMision);
        }
        if(probando) crear_elemento_svg("rect", { x: x_de(estado.mid) - 3, y: y - 20, width: 6, height: 40, fill: "var(--activo)" }, capaMision);
        if(apagadoDesde !== null){
            crear_elemento_svg("rect", { x: x_de(apagadoDesde) - ancho / 2, y: y - 16, width: (apagadoHasta - apagadoDesde + 1) * ancho, height: 32,
                "class": "garaje-franja garaje-apagandose" }, capaMision);
        }
    }
    // Con muchos camiones solo se rotulan los extremos de la fila que sigue encendida
    if(ancho < 30){
        var rotulos = estado.respuesta !== null ? [estado.respuesta] : [estado.izq, estado.der];
        for(var r = 0; r < rotulos.length; r++){
            crear_texto_svg(rotulos[r] + " t", { x: x_de(rotulos[r]), y: y + 40, "class": "mision-capacidad", fill: "var(--texto)" }, capaMision);
        }
    }
    if(paso.tipo === "limites"){
        crear_texto_svg("cabe la base más pesada", { x: x_de(minimo) - ancho / 2, y: y + 64, "class": "mision-nota", "text-anchor": "start" }, capaMision);
        crear_texto_svg("todo en 1 viaje", { x: x_de(maximo) + ancho / 2, y: y + 64, "class": "mision-nota", "text-anchor": "end" }, capaMision);
    }
    if(probando && paso.tipo === "probar"){ // Despues el camion ya esta en la ruta y en la fila queda el hueco
        dibujar_icono(capaMision, "camion", x_de(estado.mid), y - 62, "var(--activo)", 56);
        crear_texto_svg(estado.mid + " t", { x: x_de(estado.mid), y: y - 98, "class": "mision-camion-texto" }, capaMision);
    }
}

// Tablero de la operacion: camion, viaje y carga del simulacro actual
function dibujar_tablero(estado, indice){
    var asignado = estado.respuesta !== null;
    var capacidadCamion = indice < 0 ? null : camion_en_mision(estado, indice);
    var enCurso = simulacro_en_curso(indice);
    var viajes = estado.viajes.length;
    var ultimoViaje = viajes > 0 ? estado.viajes[viajes - 1] : null;
    var tarjetas = [
        [asignado ? "Camión asignado" : "Camión en prueba", capacidadCamion === null ? "–" : capacidadCamion + " t", asignado ? "var(--conectada)" : "var(--activo)"],
        ["Viaje", enCurso && viajes > 0 ? viajes + " de " + estado.viajesPermitidos : "–", enCurso && viajes > estado.viajesPermitidos ? "var(--aislada)" : "var(--texto)"],
        ["Carga a bordo", enCurso && ultimoViaje !== null ? ultimoViaje.carga + " de " + estado.capacidad + " t" : "–", "var(--texto)"]
    ];
    for(var i = 0; i < tarjetas.length; i++){
        var x = 97 + i * 275; // Tres tarjetas centradas en el mapa
        crear_elemento_svg("rect", { x: x, y: 600, width: 255, height: 78, "class": "tablero-tarjeta" }, capaMision);
        crear_texto_svg(tarjetas[i][0], { x: x + 14, y: 626, "class": "tablero-rotulo" }, capaMision);
        crear_texto_svg(tarjetas[i][1], { x: x + 14, y: 664, "class": "tablero-valor", fill: tarjetas[i][2] }, capaMision);
    }
}

function duracion_movimiento(){
    var velocidad = Number(document.querySelector('[data-control="velocidad"]').value);
    return Math.min(600, 0.75 * 900 / velocidad); // Un poco menos que lo que dura cada paso del reproductor
}

function dibujar_camion_mision(estado, indice){
    camionRuta.innerHTML = "";
    var enRuta = indice >= 0 && (estado.respuesta !== null || simulacro_en_curso(indice));
    if(!enRuta){
        camionRuta.style.visibility = "hidden";
        baseDelCamionDibujado = null;
        return;
    }
    camionRuta.style.visibility = "";
    dibujar_icono(camionRuta, "camion", 0, 0, estado.respuesta !== null ? "var(--conectada)" : "var(--activo)", 50);

    // Si avanza a la base siguiente, el CSS lo desliza por el camino; si no (vuelve, retrocede, salta), aparece directo
    var base = base_del_camion(indice);
    var destino = posicion_camion(base, estado.cantidadBases);
    var avanza = baseDelCamionDibujado !== null && base === baseDelCamionDibujado + 1;
    camionRuta.style.transitionDuration = duracion_movimiento() + "ms";
    camionRuta.classList.toggle("sin-transicion", !avanza);
    camionRuta.style.transform = "translate(" + destino.x + "px, " + destino.y + "px)";
    if(!avanza) camionRuta.getBoundingClientRect(); // Aplica el salto antes de volver a activar la transicion
    baseDelCamionDibujado = base;
}

// Al cambiar de pestana o de datos, el camion no debe deslizarse desde una posicion vieja
function reiniciar_camion_mision(){ baseDelCamionDibujado = null; }

function narrar(estado, indice){
    if(indice < 0){
        narracion.innerHTML = "Operación Suministro lista. Presiona <b>Ejecutar en C++</b> para empezar.";
        parteSituacion.hidden = true;
        return;
    }
    var ultimo = bitacora.ultimo(indice);
    narracion.innerHTML = ultimo === null ? "" : '<span class="bitacora-hora">' + ultimo.hora + "</span> " + ultimo.texto;
    var final = indice === pasos.length - 1 && estado.respuesta !== null;
    parteSituacion.hidden = !final;
    if(final) parteSituacion.innerHTML = "<h3>Parte de situación</h3><p>" + parte_de_situacion(estado) + "</p>";
}

// "Camion asignado: 14 t. Viaje 1: Illimani y Sajama (12 t). ..." con el reparto del ultimo simulacro
function parte_de_situacion(estado){
    var texto = "<b>Camión asignado: " + estado.respuesta + " t.</b>";
    for(var v = 0; v < estado.viajes.length; v++){
        var bases = [];
        for(var t = 0; t < estado.viajes[v].tramos.length; t++) bases.push(nombre_base(estado.viajes[v].tramos[t].base));
        texto += " Viaje " + estado.viajes[v].numero + ": " + lista_con_y(bases) + " (" + estado.viajes[v].carga + " t).";
    }
    return texto;
}
