// Reproductor compartido por los tres modulos.
// Recibe la cantidad de pasos y una funcion mostrarPaso(indice) que dibuja ese paso.
// Controles: reproducir/pausar, anterior, siguiente, reiniciar, velocidad y teclado.
function crear_reproductor(contenedor, mostrarPaso){
    var botonReproducir = contenedor.querySelector('[data-accion="reproducir"]');
    var botonAnterior = contenedor.querySelector('[data-accion="anterior"]');
    var botonSiguiente = contenedor.querySelector('[data-accion="siguiente"]');
    var botonReiniciar = contenedor.querySelector('[data-accion="reiniciar"]');
    var controlVelocidad = contenedor.querySelector('[data-control="velocidad"]');
    var textoVelocidad = contenedor.querySelector('[data-texto="velocidad"]');
    var contador = contenedor.querySelector('[data-texto="contador"]');
    var barraProgreso = contenedor.querySelector('[data-barra="progreso"]');

    var cantidadPasos = 0;
    var indiceActual = 0;
    var reproduciendo = false;
    var temporizador = null;
    var milisegundosBase = 900;

    function velocidad(){ return Number(controlVelocidad.value); }

    function actualizar_controles(){
        var hayPasos = cantidadPasos > 0;
        botonReproducir.disabled = !hayPasos;
        botonAnterior.disabled = !hayPasos || indiceActual === 0;
        botonSiguiente.disabled = !hayPasos || indiceActual === cantidadPasos - 1;
        botonReiniciar.disabled = !hayPasos;
        botonReproducir.textContent = reproduciendo ? "Pausar" : "Reproducir";
        contador.textContent = hayPasos ? "Paso " + (indiceActual + 1) + " de " + cantidadPasos : "Sin pasos";
        barraProgreso.style.width = hayPasos ? ((indiceActual + 1) / cantidadPasos * 100) + "%" : "0";
        textoVelocidad.textContent = velocidad() + "x";
    }

    function ir_a(indice){
        if(cantidadPasos === 0) return;
        indiceActual = Math.max(0, Math.min(indice, cantidadPasos - 1));
        mostrarPaso(indiceActual);
        actualizar_controles();
    }

    function pausar(){
        reproduciendo = false;
        clearTimeout(temporizador);
        actualizar_controles();
    }

    function avanzar_solo(){
        if(!reproduciendo) return;
        if(indiceActual >= cantidadPasos - 1){ pausar(); return; }
        ir_a(indiceActual + 1);
        temporizador = setTimeout(avanzar_solo, milisegundosBase / velocidad());
    }

    function reproducir(){
        if(cantidadPasos === 0) return;
        if(indiceActual >= cantidadPasos - 1) ir_a(0);
        reproduciendo = true;
        actualizar_controles();
        temporizador = setTimeout(avanzar_solo, milisegundosBase / velocidad());
    }

    botonReproducir.addEventListener("click", function(){ reproduciendo ? pausar() : reproducir(); });
    botonAnterior.addEventListener("click", function(){ pausar(); ir_a(indiceActual - 1); });
    botonSiguiente.addEventListener("click", function(){ pausar(); ir_a(indiceActual + 1); });
    botonReiniciar.addEventListener("click", function(){ pausar(); ir_a(0); });
    controlVelocidad.addEventListener("input", actualizar_controles);

    // Teclado para la exposicion: espacio = reproducir/pausar, flechas = paso a paso
    document.addEventListener("keydown", function(evento){
        var etiqueta = evento.target.tagName;
        if(etiqueta === "INPUT" || etiqueta === "TEXTAREA" || cantidadPasos === 0) return;
        if(evento.key === " "){ evento.preventDefault(); reproduciendo ? pausar() : reproducir(); }
        if(evento.key === "ArrowRight"){ pausar(); ir_a(indiceActual + 1); }
        if(evento.key === "ArrowLeft"){ pausar(); ir_a(indiceActual - 1); }
    });

    actualizar_controles();

    return {
        cargar: function(nuevaCantidad){
            pausar();
            cantidadPasos = nuevaCantidad;
            ir_a(0);
            actualizar_controles();
        },
        vaciar: function(){
            pausar();
            cantidadPasos = 0;
            indiceActual = 0;
            actualizar_controles();
        },
        reproducir: reproducir
    };
}
