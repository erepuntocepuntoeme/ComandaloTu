// Vista Mision de la red: "Operacion Enlace".
// Dibuja los MISMOS pasos del C++ que la vista Algoritmo (usa estado_hasta de red.js),
// contados como una operacion de comunicaciones: cada unidad con su icono y nombre clave,
// los ingenieros instalan radios, cada grupo comparte un canal coordinado por su representante
// y los mensajes suben por la cadena de mando. Aqui no se decide nada del algoritmo:
// solo se leen los pasos (enlace, visitar, comprimir, unir, ya_conectadas, resultado...).
var TIPOS_UNIDAD = ["infanteria", "blindados", "artilleria", "sanidad"];
var NOMBRES_TIPO = { infanteria: "Infantería", blindados: "Blindados", artilleria: "Artillería", sanidad: "Sanidad" };

var mapaMision = document.getElementById("mapa-mision");
var narracion = document.getElementById("narracion");
var parteSituacion = document.getElementById("parte");
var bitacora = crear_bitacora(document.getElementById("bitacora"));
var capaMision = null;
var movimientoReducido = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function tipo_unidad(unidad){ return TIPOS_UNIDAD[(unidad - 1) % TIPOS_UNIDAD.length]; }

// "CG" para el Cuartel General; para las demas, nombre clave con su numero: "Cóndor 1", "Puma 2"...
function nombre_mision(unidad){ return unidad === 0 ? "CG" : nombre_clave(unidad - 1, unidad); }

// Para la bitacora: "el CG" en medio de la frase y "El CG" al inicio
function en_frase(unidad){ return unidad === 0 ? "el CG" : nombre_mision(unidad); }
function al_inicio(unidad){ return unidad === 0 ? "El CG" : nombre_mision(unidad); }

function preparar_mision(){
    dibujar_fondo_mapa(mapaMision);
    var definiciones = crear_elemento_svg("defs", {}, mapaMision); // Fuera de capaMision: no se borra en cada paso
    var flecha = crear_elemento_svg("marker", { id: "flecha-mando", viewBox: "0 0 10 10", refX: 9, refY: 5,
        markerWidth: 5, markerHeight: 5, orient: "auto" }, definiciones);
    crear_elemento_svg("path", { d: "M0 0 L10 5 L0 10 z", fill: "#f2b33d" }, flecha);
    capaMision = crear_elemento_svg("g", {}, mapaMision);
    var leyenda = document.getElementById("leyenda-mision");
    var elementos = [["infanteria", "Infantería"], ["blindados", "Blindados"], ["artilleria", "Artillería"],
                     ["sanidad", "Sanidad"], ["antena", "Coordina el canal"]];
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
    if(paso.tipo === "inicializar") return "Operación Enlace en marcha: " + a + " unidades en el terreno, cada una en su propia frecuencia.";
    if(paso.tipo === "enlace") return "Los ingenieros instalan la radio entre <b>" + en_frase(b) + "</b> y <b>" + en_frase(c) + "</b>.";
    if(paso.tipo === "visitar"){
        if(a === b) return al_inicio(a) + " coordina su canal: el mensaje llegó al jefe.";
        return al_inicio(a) + " pasa el mensaje a " + en_frase(b) + ".";
    }
    if(paso.tipo === "comprimir") return al_inicio(a) + " anota la frecuencia directa de " + en_frase(b) + ".";
    if(paso.tipo === "unir") return "<b>Canal unificado:</b> el grupo de " + en_frase(a) + " pasa a la frecuencia de " + en_frase(b) + " (" + c + " unidades).";
    if(paso.tipo === "subir_rango") return "El canal de " + en_frase(a) + " suma un nivel de mando.";
    if(paso.tipo === "ya_conectadas") return "Enlace de respaldo entre " + en_frase(a) + " y " + en_frase(b) + ": ya estaban en el mismo canal.";
    if(paso.tipo === "verificar") return "Radios instaladas. El CG llama a cada unidad.";
    if(paso.tipo === "resultado"){
        if(a === 0) return null;
        if(b === 1) return nombre_mision(a) + ": <b>en línea</b> con el CG.";
        return nombre_mision(a) + ": <b>sin señal</b>.";
    }
    return null;
}

function mensajes_de_mision(){
    var mensajes = [];
    for(var i = 0; i < pasos.length; i++) mensajes.push(mensaje_de_mision(pasos[i], estado_hasta(i)));
    return mensajes;
}

// ---------- Lectura de los pasos (sin decidir nada) ----------

// Mensajes que subieron por la cadena de mando desde el ultimo enlace o la ultima consulta del CG:
// cada "visitar(unidad, representante)" es un tramo unidad -> representante
function tramos_de_mando(indice){
    var tramos = [];
    for(var i = indice; i >= 0; i--){
        var tipo = pasos[i].tipo;
        if(tipo === "visitar" && pasos[i].a !== pasos[i].b) tramos.push([pasos[i].a, pasos[i].b]);
        else if(tipo === "enlace" || tipo === "verificar" || tipo === "resultado" || tipo === "inicializar") break;
    }
    return tramos;
}

// ---------- Dibujo ----------

function dibujar_mision(estado, indice){
    capaMision.innerHTML = "";
    var paso = indice >= 0 ? pasos[indice] : null;

    // Enlaces planeados (modo edicion) y enlaces ya procesados por el C++
    for(var p = 0; p < estado.planeados.length; p++) dibujar_tramo(estado, estado.planeados[p][0], estado.planeados[p][1], "enlace-plan", null);
    for(var e = 0; e < estado.enlaces.length; e++){
        var enlace = estado.enlaces[e];
        if(enlace.situacion === "unido") dibujar_tramo(estado, enlace.unidadA, enlace.unidadB, "radio-enlace", color_unidad(estado, enlace.unidadA));
        if(enlace.situacion === "redundante") dibujar_tramo(estado, enlace.unidadA, enlace.unidadB, "radio-respaldo", null);
        if(enlace.situacion === "activo") dibujar_enlace_en_obra(estado, enlace);
    }

    // Cadena de mando: el mensaje sube de unidad en unidad hasta el que coordina el canal
    if(indice >= 0){
        var tramos = tramos_de_mando(indice);
        for(var t = 0; t < tramos.length; t++) dibujar_tramo(estado, tramos[t][0], tramos[t][1], "radio-mando", null, true);
        if(paso.tipo === "comprimir") dibujar_tramo(estado, paso.a, paso.b, "radio-directa", null, true);
    }

    for(var unidad = 0; unidad < estado.cantidad; unidad++) dibujar_unidad_mision(estado, unidad);
    if(paso !== null && paso.tipo === "comprimir"){
        var desde = posicion_unidad(paso.a, estado.cantidad), hasta = posicion_unidad(paso.b, estado.cantidad);
        crear_texto_svg("frecuencia directa", { x: (desde.x + hasta.x) / 2, y: (desde.y + hasta.y) / 2 - 12, "class": "mision-nota" }, capaMision);
    }
    bitacora.mostrar(indice);
    narrar(estado, indice);
}

function dibujar_tramo(estado, unidadA, unidadB, clase, color, conFlecha){
    var desde = posicion_unidad(unidadA, estado.cantidad), hasta = posicion_unidad(unidadB, estado.cantidad);
    var atributos = { x1: desde.x, y1: desde.y, x2: hasta.x, y2: hasta.y, "class": "enlace " + clase };
    if(color) atributos.stroke = color;
    if(conFlecha){ // Recortada para que la flecha no quede tapada por el icono de destino
        var distancia = Math.hypot(hasta.x - desde.x, hasta.y - desde.y) || 1;
        atributos.x2 = hasta.x - (hasta.x - desde.x) / distancia * 44;
        atributos.y2 = hasta.y - (hasta.y - desde.y) / distancia * 44;
        atributos["marker-end"] = "url(#flecha-mando)";
    }
    crear_elemento_svg("line", atributos, capaMision);
}

// Enlace que se esta instalando: ingenieros con la antena a mitad de camino y un pulso de senal
function dibujar_enlace_en_obra(estado, enlace){
    var desde = posicion_unidad(enlace.unidadA, estado.cantidad), hasta = posicion_unidad(enlace.unidadB, estado.cantidad);
    dibujar_tramo(estado, enlace.unidadA, enlace.unidadB, "enlace-activo", null);
    dibujar_icono(capaMision, "antena", (desde.x + hasta.x) / 2, (desde.y + hasta.y) / 2, "var(--activo)", 34);
    if(movimientoReducido) return;
    var pulso = crear_elemento_svg("circle", { r: 9, "class": "pulso-senal" }, capaMision);
    crear_elemento_svg("animateMotion", { dur: "1.2s", repeatCount: "indefinite",
        path: "M" + desde.x + " " + desde.y + " L" + hasta.x + " " + hasta.y }, pulso);
}

function dibujar_unidad_mision(estado, unidad){
    var posicion = posicion_unidad(unidad, estado.cantidad);
    var resaltada = estado.camino.indexOf(unidad) !== -1 || unidad === unidadSeleccionada;
    var color = resaltada ? "var(--activo)" : color_unidad(estado, unidad);
    var grupo = crear_elemento_svg("g", { "class": "unidad", tabindex: 0, role: "button",
        "aria-label": unidad === 0 ? "Cuartel General" : nombre_mision(unidad) + ", " + NOMBRES_TIPO[tipo_unidad(unidad)] }, capaMision);

    if(unidad === 0){ // Cuartel General: marco grande con asta de bandera
        crear_elemento_svg("rect", { x: posicion.x - 42, y: posicion.y - 28, width: 84, height: 56, "class": "unidad-marco", stroke: color }, grupo);
        crear_elemento_svg("line", { x1: posicion.x - 42, y1: posicion.y - 28, x2: posicion.x - 42, y2: posicion.y + 58, stroke: color, "stroke-width": 3 }, grupo);
        crear_texto_svg("CG", { x: posicion.x, y: posicion.y + 8, "class": "unidad-numero", fill: color }, grupo);
    } else {
        dibujar_icono(grupo, tipo_unidad(unidad), posicion.x, posicion.y, color, 58);
        crear_texto_svg(nombre_mision(unidad), { x: posicion.x, y: posicion.y + 46, "class": "mision-nombre", fill: color }, grupo);
    }

    // La raiz de un grupo coordina la frecuencia de todo el canal
    var coordina = estado.representante[unidad] === unidad && estado.tamanio[unidad] > 1 && estado.resultado[unidad] === null;
    if(coordina) dibujar_icono(grupo, "antena", posicion.x + (unidad === 0 ? 58 : 40), posicion.y - 34, color_unidad(estado, unidad), 30);

    if(estado.resultado[unidad] === 0){ // Estatica de radio
        crear_elemento_svg("path", { d: "M" + (posicion.x - 30) + " " + (posicion.y - 40) + " l8 -8 l8 8 l8 -8 l8 8 l8 -8 l8 8 l8 -8",
            "class": "estatica" }, grupo);
        crear_texto_svg("sin señal", { x: posicion.x, y: posicion.y + 68, "class": "mision-carga", fill: "var(--aislada)", "text-anchor": "middle" }, grupo);
    }
    if(estado.resultado[unidad] === 1 && unidad !== 0){
        crear_texto_svg("en línea", { x: posicion.x, y: posicion.y + 68, "class": "mision-carga", fill: "var(--conectada)", "text-anchor": "middle" }, grupo);
    }

    grupo.addEventListener("click", function(){ tocar_unidad(unidad); });
    grupo.addEventListener("keydown", function(evento){
        if(evento.key === "Enter"){ evento.preventDefault(); tocar_unidad(unidad); }
    });
}

function narrar(estado, indice){
    if(indice < 0){
        narracion.innerHTML = "Operación Enlace lista. Toca dos unidades para planear una radio o presiona <b>Ejecutar en C++</b>.";
        parteSituacion.hidden = true;
        return;
    }
    var ultimo = bitacora.ultimo(indice);
    narracion.innerHTML = ultimo === null ? "" : '<span class="bitacora-hora">' + ultimo.hora + "</span> " + ultimo.texto;
    var final = indice === pasos.length - 1;
    parteSituacion.hidden = !final;
    if(final) parteSituacion.innerHTML = "<h3>Parte de situación</h3><p>" + parte_de_situacion(estado) + "</p>";
}

// "En linea: 8 unidades (con el CG). Sin senal: Llama 8 y Quirquincho 9."
function parte_de_situacion(estado){
    var enLinea = 0, sinSenal = [];
    for(var unidad = 0; unidad < estado.cantidad; unidad++){
        if(estado.resultado[unidad] === 1) enLinea++;
        else sinSenal.push(nombre_mision(unidad));
    }
    var texto = "<b>En línea: " + enLinea + " unidad" + (enLinea === 1 ? "" : "es") + " (con el CG).</b>";
    if(sinSenal.length === 0) return texto + " Toda la red está comunicada.";
    return texto + " Sin señal: " + lista_con_y(sinSenal) + ".";
}
