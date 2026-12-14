// Vista Mision del territorio: "Operacion Niebla".
// Dibuja los MISMOS pasos del C++ que la vista Algoritmo (usa estado_hasta de territorio.js),
// contados como una operacion de reconocimiento: los exploradores reportan puestos enemigos,
// el analista los ordena de oeste a este y un dron recorre la linea de frente anotando en su
// registro las coordenadas que son frontera (la cadena es ese registro). Aqui no se decide nada
// del algoritmo: solo se leen los pasos (ordenar, fase, probar, giro, descartar, agregar...).
var TIPOS_PUESTO = ["enemigo_blindado", "enemigo_campamento", "enemigo_artilleria", "enemigo_observacion"];
var NOMBRES_PUESTO = ["un blindado", "un campamento", "una batería de artillería", "un puesto de observación"];
var NOMBRES_FRONTERA = { 1: "sur", 2: "norte" };

var mapaMision = document.getElementById("mapa-mision");
var narracion = document.getElementById("narracion");
var parteSituacion = document.getElementById("parte");
var registroDron = document.getElementById("registro-dron");
var tituloRegistro = document.getElementById("titulo-registro");
var bitacora = crear_bitacora(document.getElementById("bitacora"));
var capaMision = null, dronVuelo = null;
var dronVisible = false; // Si el dron ya estaba en el mapa, se desliza al punto nuevo; si no, aparece directo

function tipo_puesto(numeroOriginal){ return TIPOS_PUESTO[numeroOriginal % TIPOS_PUESTO.length]; }
function explorador(numeroOriginal){ return "Explorador " + nombre_clave(numeroOriginal); }
function coordenada(posicion){ return "(" + puntosOrdenados[posicion][0] + ", " + puntosOrdenados[posicion][1] + ")"; }

function preparar_mision(){
    dibujar_fondo_mapa(mapaMision);
    var definiciones = crear_elemento_svg("defs", {}, mapaMision); // Fuera de capaMision: no se borra en cada paso
    var filtro = crear_elemento_svg("filter", { id: "filtro-niebla", x: 0, y: 0, width: "100%", height: "100%" }, definiciones);
    crear_elemento_svg("feTurbulence", { type: "fractalNoise", baseFrequency: "0.011", numOctaves: 3, seed: 7 }, filtro);
    crear_elemento_svg("feColorMatrix", { type: "matrix", values: "0 0 0 0 0.72  0 0 0 0 0.78  0 0 0 0 0.84  0 0 0 0.75 -0.2" }, filtro);
    var rayado = crear_elemento_svg("pattern", { id: "rayado-hostil", width: 18, height: 18, patternUnits: "userSpaceOnUse",
        patternTransform: "rotate(45)" }, definiciones);
    crear_elemento_svg("line", { x1: 0, y1: 0, x2: 0, y2: 18, stroke: "#e4604e", "stroke-width": 5, opacity: 0.45 }, rayado);
    capaMision = crear_elemento_svg("g", {}, mapaMision);
    dronVuelo = crear_elemento_svg("g", { "class": "dron-vuelo" }, mapaMision); // Fuera de capaMision: no se borra, asi se puede animar

    var leyenda = document.getElementById("leyenda-mision");
    var elementos = [["enemigo_blindado", "Blindado"], ["enemigo_campamento", "Campamento"], ["enemigo_artilleria", "Artillería"],
                     ["enemigo_observacion", "Observación"], ["dron", "Dron"]];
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
    if(paso.tipo === "inicializar") return "Llegan " + a + " reportes de los exploradores. La zona está cubierta de niebla.";
    if(paso.tipo === "ordenar"){
        return "El analista ordena de oeste a este: <b>P" + a + "</b> es " + NOMBRES_PUESTO[b % NOMBRES_PUESTO.length] +
            " en " + coordenada(a) + ", según el " + explorador(b) + ".";
    }
    if(paso.tipo === "fase"){
        if(a === 1) return "Despega el dron: recorre la frontera sur, de oeste a este.";
        return "El dron vuelve por la frontera norte, de este a oeste.";
    }
    if(paso.tipo === "probar") return "El dron vuela hacia P" + a + " " + coordenada(a) + ".";
    if(paso.tipo === "giro"){
        if(c === 1) return "Giro a la izquierda en P" + b + ": es frontera, su coordenada se queda.";
        if(c === -1) return "Giro a la derecha en P" + b + ": queda adentro.";
        return "P" + b + " está en la misma línea que sus vecinos.";
    }
    if(paso.tipo === "descartar") return "El dron tacha " + coordenada(a) + " de su registro: P" + a + " quedó tras las líneas enemigas.";
    if(paso.tipo === "agregar") return "El dron anota " + coordenada(a) + " en su registro.";
    if(paso.tipo === "cadena_lista") return "<b>Frontera " + NOMBRES_FRONTERA[a] + " registrada:</b> " + b + " coordenadas.";
    if(paso.tipo === "unir_cadenas") return "El analista une el registro del sur con el del norte.";
    if(paso.tipo === "poligono_listo") return "<b>Zona hostil delimitada por " + a + " puestos.</b> La niebla se despeja.";
    return null;
}

function mensajes_de_mision(){
    var mensajes = [];
    for(var i = 0; i < pasos.length; i++) mensajes.push(mensaje_de_mision(pasos[i], estado_hasta(i)));
    return mensajes;
}

// ---------- Dibujo ----------

function puntos_svg(posiciones){
    var lista = [];
    for(var i = 0; i < posiciones.length; i++) lista.push(a_mapa_x(puntosOrdenados[posiciones[i]][0]) + "," + a_mapa_y(puntosOrdenados[posiciones[i]][1]));
    return lista.join(" ");
}

// estado.avistamientos solo existe en modo edicion (indice -1): los puntos tal como se escribieron
function dibujar_mision(estado, indice){
    capaMision.innerHTML = "";
    if(indice < 0){
        crear_elemento_svg("rect", { x: 0, y: 0, width: ANCHO_MAPA, height: ALTO_MAPA, "class": "niebla" }, capaMision);
        for(var i = 0; i < estado.avistamientos.length; i++){
            dibujar_puesto(estado.avistamientos[i][0], estado.avistamientos[i][1], "A" + (i + 1), "var(--aislada)", i);
        }
        ocultar_dron();
        dibujar_registro(null, -1);
        bitacora.mostrar(indice);
        narrar(estado, indice);
        return;
    }
    var paso = pasos[indice];
    if(estado.listo) dibujar_zona_hostil(estado);
    else crear_elemento_svg("rect", { x: 0, y: 0, width: ANCHO_MAPA, height: ALTO_MAPA, "class": "niebla" }, capaMision);

    // Ruta del dron: lo que ya tiene anotado en cada frontera
    if(!estado.listo){
        if(estado.fase === 3) crear_elemento_svg("polyline", { points: puntos_svg(estado.poligono), "class": "ruta-dron ruta-cerrada" }, capaMision);
        else {
            if(estado.fase === 2) crear_elemento_svg("polyline", { points: puntos_svg(estado.cadenas[1]), "class": "ruta-dron ruta-cerrada" }, capaMision);
            if(estado.fase >= 1) crear_elemento_svg("polyline", { points: puntos_svg(estado.cadenas[estado.fase]), "class": "ruta-dron" }, capaMision);
        }
    }
    if(estado.giro !== null && estado.probado !== -1) dibujar_giro_mision(estado);

    for(var posicion = 0; posicion < puntosOrdenados.length; posicion++){
        var punto = puntosOrdenados[posicion];
        var nombre = posicion < estado.ordenados ? "P" + posicion : "A" + (punto[2] + 1);
        dibujar_puesto(punto[0], punto[1], nombre, color_puesto(estado, posicion), punto[2]);
    }
    if(paso.tipo === "descartar") dibujar_tachado(paso.a);

    if(estado.fase === 1 || estado.fase === 2) mover_dron(estado);
    else ocultar_dron();
    dibujar_registro(estado, indice);
    bitacora.mostrar(indice);
    narrar(estado, indice);
}

function color_puesto(estado, posicion){
    if(posicion === estado.probado) return "var(--activo)";
    if(estado.listo) return estado.poligono.indexOf(posicion) !== -1 ? "var(--aislada)" : "var(--sola)";
    if(estado.fase === 3) return estado.poligono.indexOf(posicion) !== -1 ? "var(--conectada)" : "var(--sola)";
    if(estado.fase >= 1){
        if(estado.cadenas[estado.fase].indexOf(posicion) !== -1) return "var(--conectada)";
        if(estado.fase === 2 && estado.cadenas[1].indexOf(posicion) !== -1) return "var(--conectada)";
        if(estado.descartados[estado.fase].indexOf(posicion) !== -1) return "var(--sola)";
    }
    return "var(--aislada)";
}

// Puesto enemigo (rombo). Tocarlo lo borra, igual que en la vista Algoritmo
function dibujar_puesto(xKm, yKm, nombre, color, numeroOriginal){
    var x = a_mapa_x(xKm), y = a_mapa_y(yKm);
    var grupo = crear_elemento_svg("g", { "class": "avistamiento", tabindex: 0, role: "button",
        "aria-label": "Puesto " + nombre + " en (" + xKm + ", " + yKm + "). Enter para borrarlo" }, capaMision);
    dibujar_icono(grupo, tipo_puesto(numeroOriginal), x, y, color, 38);
    var atributosNombre = { x: x, y: yKm > ALTO_KM - 6 ? y + 42 : y - 26, fill: color, "class": "mision-nombre" };
    if(xKm < 4) atributosNombre.style = "text-anchor: start";
    if(xKm > ANCHO_KM - 4) atributosNombre.style = "text-anchor: end";
    crear_texto_svg(nombre, atributosNombre, grupo);
    grupo.addEventListener("click", function(evento){ evento.stopPropagation(); borrar_avistamiento(numeroOriginal); });
    grupo.addEventListener("keydown", function(evento){
        if(evento.key === "Enter"){ evento.preventDefault(); borrar_avistamiento(numeroOriginal); }
    });
}

// El dron comprueba el giro penultimo -> ultimo -> punto nuevo
function dibujar_giro_mision(estado){
    var color = estado.giro.valor === 1 ? "var(--conectada)" : (estado.giro.valor === -1 ? "var(--aislada)" : "var(--sola)");
    crear_elemento_svg("polyline", { points: puntos_svg([estado.giro.penultimo, estado.giro.ultimo, estado.probado]),
        "class": "giro-tramo", stroke: color }, capaMision);
    var texto = estado.giro.valor === 1 ? "izquierda: frontera" : (estado.giro.valor === -1 ? "derecha: adentro" : "en la misma línea");
    var ultimo = puntosOrdenados[estado.giro.ultimo];
    crear_texto_svg(texto, { x: a_mapa_x(ultimo[0]) + 18, y: a_mapa_y(ultimo[1]) + 40, fill: color, "class": "giro-texto" }, capaMision);
}

function dibujar_tachado(posicion){
    var x = a_mapa_x(puntosOrdenados[posicion][0]), y = a_mapa_y(puntosOrdenados[posicion][1]);
    crear_elemento_svg("path", { d: "M" + (x - 22) + " " + (y - 22) + " L" + (x + 22) + " " + (y + 22) + " M" + (x - 22) + " " + (y + 22) + " L" + (x + 22) + " " + (y - 22),
        "class": "tachado" }, capaMision);
}

// Zona hostil: poligono rayado con borde de alambre de puas; fuera de el, la niebla ya se despejo
function dibujar_zona_hostil(estado){
    var vertices = puntos_svg(estado.poligono);
    crear_elemento_svg("polygon", { points: vertices, "class": "zona-hostil" }, capaMision);
    crear_elemento_svg("polygon", { points: vertices, fill: "url(#rayado-hostil)", stroke: "none" }, capaMision);
    crear_elemento_svg("polygon", { points: vertices, "class": "alambre" }, capaMision);
    crear_elemento_svg("polygon", { points: vertices, "class": "alambre-puas" }, capaMision);
}

// El dron vuela al punto que se esta probando (o se queda sobre la ultima coordenada anotada)
function mover_dron(estado){
    var cadena = estado.cadenas[estado.fase];
    var destino = estado.probado !== -1 ? estado.probado : (cadena.length > 0 ? cadena[cadena.length - 1] : -1);
    if(destino === -1){ ocultar_dron(); return; }
    if(dronVuelo.childNodes.length === 0) dibujar_icono(dronVuelo, "dron", 0, -34, "var(--activo)", 44);
    var x = a_mapa_x(puntosOrdenados[destino][0]), y = a_mapa_y(puntosOrdenados[destino][1]);
    dronVuelo.style.visibility = "";
    dronVuelo.style.transitionDuration = duracion_vuelo() + "ms";
    dronVuelo.classList.toggle("sin-transicion", !dronVisible);
    dronVuelo.style.transform = "translate(" + x + "px, " + y + "px)";
    if(!dronVisible) dronVuelo.getBoundingClientRect(); // Aplica el salto antes de volver a activar la transicion
    dronVisible = true;
}

function ocultar_dron(){
    dronVuelo.style.visibility = "hidden";
    dronVisible = false;
}

// Al cambiar de pestana o de datos, el dron no debe deslizarse desde una posicion vieja
function reiniciar_dron_mision(){ dronVisible = false; }

function duracion_vuelo(){
    var velocidad = Number(document.querySelector('[data-control="velocidad"]').value);
    return Math.min(600, 0.75 * 900 / velocidad); // Un poco menos que lo que dura cada paso del reproductor
}

// Registro del dron: las coordenadas anotadas de la frontera actual; la recien tachada aparece tachada
function dibujar_registro(estado, indice){
    if(estado === null || estado.fase === 0){
        tituloRegistro.textContent = indice < 0 ? "El dron espera en la base." : "El analista ordena los reportes.";
        registroDron.innerHTML = "";
        return;
    }
    var posiciones, titulo;
    if(estado.fase === 3){
        posiciones = estado.poligono;
        titulo = estado.listo ? "Puestos que marcan la frontera de la zona hostil:" : "El analista une los dos registros:";
    } else {
        posiciones = estado.cadenas[estado.fase];
        titulo = "Frontera " + NOMBRES_FRONTERA[estado.fase] + (estado.listas[estado.fase] ? " (completa):" : ":");
    }
    tituloRegistro.textContent = titulo;
    var html = "";
    for(var i = 0; i < posiciones.length; i++) html += "<li>P" + posiciones[i] + " " + coordenada(posiciones[i]) + "</li>";
    var paso = pasos[indice];
    if(paso.tipo === "descartar") html += '<li class="tachada">P' + paso.a + " " + coordenada(paso.a) + "</li>";
    registroDron.innerHTML = html === "" ? '<li class="vacio">Sin coordenadas todavía</li>' : html;
}

function narrar(estado, indice){
    if(indice < 0){
        narracion.innerHTML = "Operación Niebla lista. Toca el mapa para marcar puestos enemigos o presiona <b>Ejecutar en C++</b>.";
        parteSituacion.hidden = true;
        return;
    }
    var ultimo = bitacora.ultimo(indice);
    narracion.innerHTML = ultimo === null ? "" : '<span class="bitacora-hora">' + ultimo.hora + "</span> " + ultimo.texto;
    var final = indice === pasos.length - 1 && estado.listo;
    parteSituacion.hidden = !final;
    if(final) parteSituacion.innerHTML = "<h3>Parte de situación</h3><p>" + parte_de_situacion(estado) + "</p>";
}

// "Zona hostil delimitada por 7 puestos. 4 puestos quedan dentro."
function parte_de_situacion(estado){
    var vertices = estado.poligono.length;
    var dentro = puntosOrdenados.length - vertices;
    if(vertices < 3){
        return "<b>Los puestos están en una misma línea:</b> la zona hostil es solo una franja de " +
            coordenada(estado.poligono[0]) + " a " + coordenada(estado.poligono[vertices - 1]) + ".";
    }
    var texto = "<b>Zona hostil delimitada por " + vertices + " puestos.</b> ";
    if(dentro === 0) return texto + "Todos los puestos marcan la frontera.";
    return texto + dentro + (dentro === 1 ? " puesto queda" : " puestos quedan") + " dentro.";
}
