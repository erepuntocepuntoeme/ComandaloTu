// Iconos SVG dibujados en codigo (sin imagenes externas), compartidos por las misiones.
// Uso: dibujar_icono(padre, "camion", x, y, color, tamanio) agrega un <g> al svg padre.
// Cada icono se dibuja en una caja de 48 x 48 centrada en (0, 0) y se escala a "tamanio".
// Estilo: relleno del panel, trazo del color pedido, como los simbolos del resto del sitio.
// Los simbolos de unidades siguen la idea de los simbolos militares: rectangulo = fuerza propia,
// rombo = fuerza enemiga (igual que los avistamientos del territorio).

function trazo_icono(grupo, nombre, atributos, color){
    atributos.fill = atributos.fill || "var(--panel)";
    atributos.stroke = color;
    atributos["stroke-width"] = atributos["stroke-width"] || 3;
    atributos["stroke-linejoin"] = "round";
    atributos["stroke-linecap"] = "round";
    return crear_elemento_svg(nombre, atributos, grupo);
}

function marco_propio(grupo, color){ trazo_icono(grupo, "rect", { x: -22, y: -15, width: 44, height: 30 }, color); }
function marco_enemigo(grupo, color){ trazo_icono(grupo, "path", { d: "M0 -23 L23 0 L0 23 L-23 0 Z" }, color); }

var ICONOS = {
    // ---------- Convoy ----------
    camion: function(grupo, color){
        trazo_icono(grupo, "rect", { x: -23, y: -14, width: 28, height: 20 }, color);          // caja de carga
        trazo_icono(grupo, "path", { d: "M5 -6 H15 L22 2 V6 H5 Z" }, color);                    // cabina
        trazo_icono(grupo, "path", { d: "M9 -3 H14 L18 1 H9 Z", fill: color, "stroke-width": 1 }, color); // ventana
        trazo_icono(grupo, "circle", { cx: -14, cy: 11, r: 5 }, color);
        trazo_icono(grupo, "circle", { cx: 13, cy: 11, r: 5 }, color);
    },
    caja: function(grupo, color){
        trazo_icono(grupo, "rect", { x: -14, y: -14, width: 28, height: 28 }, color);
        trazo_icono(grupo, "path", { d: "M-14 -4 H14 M-4 -14 V14", fill: "none", "stroke-width": 2 }, color);
    },
    deposito: function(grupo, color){
        trazo_icono(grupo, "path", { d: "M-22 20 V-4 L0 -19 L22 -4 V20 Z" }, color);
        trazo_icono(grupo, "rect", { x: -9, y: 4, width: 18, height: 16 }, color);
        trazo_icono(grupo, "path", { d: "M-9 10 H9 M-9 15 H9", fill: "none", "stroke-width": 2 }, color);
    },
    puesto_montana: function(grupo, color){
        trazo_icono(grupo, "path", { d: "M-23 20 L-6 -8 L3 6 L10 -3 L23 20 Z" }, color);
        trazo_icono(grupo, "path", { d: "M-11 0 L-6 -8 L-1 0", fill: "none", "stroke-width": 2 }, color);   // nieve
        trazo_icono(grupo, "path", { d: "M-6 -8 V-23 L6 -19 L-6 -15", "stroke-width": 2.5, fill: color }, color); // bandera
    },
    hospital_campana: function(grupo, color){
        trazo_icono(grupo, "path", { d: "M-23 19 L0 -19 L23 19 Z" }, color);
        trazo_icono(grupo, "path", { d: "M0 0 V14 M-7 7 H7", fill: "none", "stroke-width": 4 }, color);    // cruz
    },
    base_aerea: function(grupo, color){
        trazo_icono(grupo, "path", { d: "M0 -22 L4 -15 V-4 L22 6 V11 L4 5 V14 L10 19 V22 L0 19 L-10 22 V19 L-4 14 V5 L-22 11 V6 L-4 -4 V-15 Z",
            "stroke-width": 2.5 }, color);
    },

    // ---------- Red (unidades propias) ----------
    infanteria: function(grupo, color){
        marco_propio(grupo, color);
        trazo_icono(grupo, "path", { d: "M-22 -15 L22 15 M-22 15 L22 -15", fill: "none", "stroke-width": 2 }, color);
    },
    blindados: function(grupo, color){
        marco_propio(grupo, color);
        trazo_icono(grupo, "ellipse", { cx: 0, cy: 0, rx: 14, ry: 8, fill: "none", "stroke-width": 2.5 }, color);
    },
    artilleria: function(grupo, color){
        marco_propio(grupo, color);
        trazo_icono(grupo, "circle", { cx: 0, cy: 0, r: 5, fill: color, "stroke-width": 1 }, color);
    },
    sanidad: function(grupo, color){
        marco_propio(grupo, color);
        trazo_icono(grupo, "path", { d: "M0 -9 V9 M-9 0 H9", fill: "none", "stroke-width": 4 }, color);
    },
    antena: function(grupo, color){
        trazo_icono(grupo, "path", { d: "M0 -10 L-12 22 M0 -10 L12 22 M-7 8 H7 M-4 0 H4", fill: "none", "stroke-width": 2.5 }, color);
        trazo_icono(grupo, "circle", { cx: 0, cy: -12, r: 3, fill: color, "stroke-width": 1 }, color);
        trazo_icono(grupo, "path", { d: "M-7 -18 A9 9 0 0 1 7 -18 M-13 -23 A16 16 0 0 1 13 -23",
            fill: "none", "stroke-width": 2 }, color);                                           // ondas de radio
    },
    dron: function(grupo, color){
        trazo_icono(grupo, "path", { d: "M-15 -15 L15 15 M-15 15 L15 -15", fill: "none", "stroke-width": 3 }, color);
        trazo_icono(grupo, "rect", { x: -7, y: -7, width: 14, height: 14 }, color);
        trazo_icono(grupo, "circle", { cx: -16, cy: -16, r: 7, "stroke-width": 2 }, color);
        trazo_icono(grupo, "circle", { cx: 16, cy: -16, r: 7, "stroke-width": 2 }, color);
        trazo_icono(grupo, "circle", { cx: -16, cy: 16, r: 7, "stroke-width": 2 }, color);
        trazo_icono(grupo, "circle", { cx: 16, cy: 16, r: 7, "stroke-width": 2 }, color);
    },

    // ---------- Territorio (puestos enemigos) ----------
    enemigo_blindado: function(grupo, color){
        marco_enemigo(grupo, color);
        trazo_icono(grupo, "ellipse", { cx: 0, cy: 0, rx: 10, ry: 6, fill: "none", "stroke-width": 2.5 }, color);
    },
    enemigo_campamento: function(grupo, color){
        marco_enemigo(grupo, color);
        trazo_icono(grupo, "path", { d: "M-10 8 L0 -8 L10 8 Z M0 -8 V8", fill: "none", "stroke-width": 2.5 }, color);
    },
    enemigo_artilleria: function(grupo, color){
        marco_enemigo(grupo, color);
        trazo_icono(grupo, "circle", { cx: 0, cy: 0, r: 5, fill: color, "stroke-width": 1 }, color);
    },
    enemigo_observacion: function(grupo, color){
        marco_enemigo(grupo, color);
        trazo_icono(grupo, "path", { d: "M-12 0 Q0 -10 12 0 Q0 10 -12 0 Z", fill: "none", "stroke-width": 2.5 }, color); // ojo
        trazo_icono(grupo, "circle", { cx: 0, cy: 0, r: 3, fill: color, "stroke-width": 1 }, color);
    }
};

function dibujar_icono(padre, nombre, x, y, color, tamanio){
    var escala = (tamanio || 48) / 48;
    var grupo = crear_elemento_svg("g", { "class": "icono icono-" + nombre,
        transform: "translate(" + x + " " + y + ") scale(" + escala + ")" }, padre);
    ICONOS[nombre](grupo, color);
    return grupo;
}

// Icono suelto en un <svg> pequeno, para leyendas en HTML
function icono_en_svg(nombre, color){
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "-26 -26 52 52");
    svg.setAttribute("class", "icono-suelto");
    svg.setAttribute("aria-hidden", "true");
    dibujar_icono(svg, nombre, 0, 0, color, 48);
    return svg;
}
