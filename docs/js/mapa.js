// Mapa tactico compartido: fondo, curvas de nivel y cuadricula con coordenadas (A-J, 1-7).
// Mide 1000 x 700 unidades SVG; cada casilla es de 100 x 100.
var SVG_NS = "http://www.w3.org/2000/svg";
var ANCHO_MAPA = 1000;
var ALTO_MAPA = 700;

function crear_elemento_svg(nombre, atributos, padre){
    var elemento = document.createElementNS(SVG_NS, nombre);
    for(var clave in atributos) elemento.setAttribute(clave, atributos[clave]);
    if(padre) padre.appendChild(elemento);
    return elemento;
}

function crear_texto_svg(texto, atributos, padre){
    var elemento = crear_elemento_svg("text", atributos, padre);
    elemento.textContent = texto;
    return elemento;
}

function dibujar_fondo_mapa(svg){
    svg.setAttribute("viewBox", "0 0 " + ANCHO_MAPA + " " + ALTO_MAPA);
    var fondo = crear_elemento_svg("g", { "aria-hidden": "true" }, svg);
    crear_elemento_svg("rect", { x: 0, y: 0, width: ANCHO_MAPA, height: ALTO_MAPA, "class": "mapa-fondo" }, fondo);

    // Curvas de nivel (decorativas): elevaciones del terreno
    var curvas = [
        "M-20 140 C 120 90, 260 170, 380 120 S 620 40, 760 110 S 960 160, 1020 120",
        "M-20 600 C 150 560, 300 640, 470 590 S 760 520, 1020 590",
        "M 640 420 C 700 360, 820 370, 850 430 S 800 540, 720 520 S 600 470, 640 420 Z",
        "M 670 430 C 710 395, 790 400, 810 440 S 770 505, 720 495 S 645 465, 670 430 Z",
        "M 110 330 C 160 270, 270 280, 280 340 S 220 440, 150 420 S 70 380, 110 330 Z"
    ];
    for(var i = 0; i < curvas.length; i++){
        crear_elemento_svg("path", { d: curvas[i], "class": "mapa-curva" }, fondo);
    }

    var letras = "ABCDEFGHIJ";
    for(var columna = 0; columna <= 10; columna++){
        crear_elemento_svg("line", { x1: columna * 100, y1: 0, x2: columna * 100, y2: ALTO_MAPA, "class": "mapa-cuadricula" }, fondo);
        if(columna < 10) crear_texto_svg(letras[columna], { x: columna * 100 + 8, y: 20, "class": "mapa-coordenada" }, fondo);
    }
    for(var fila = 0; fila <= 7; fila++){
        crear_elemento_svg("line", { x1: 0, y1: fila * 100, x2: ANCHO_MAPA, y2: fila * 100, "class": "mapa-cuadricula" }, fondo);
        if(fila > 0 && fila <= 7) crear_texto_svg(String(fila), { x: 6, y: fila * 100 - 8, "class": "mapa-coordenada" }, fondo);
    }
}

// Convierte un clic (pixeles de pantalla) a coordenadas del mapa (0-1000, 0-700)
function punto_del_clic(svg, evento){
    var punto = svg.createSVGPoint();
    punto.x = evento.clientX;
    punto.y = evento.clientY;
    return punto.matrixTransform(svg.getScreenCTM().inverse());
}
