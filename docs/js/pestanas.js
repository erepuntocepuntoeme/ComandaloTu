// Pestanas "Mision" y "Algoritmo" compartidas por los modulos.
// El contenedor es un elemento role="tablist" con botones role="tab". Cada boton lleva
// data-pestana="mision" | "algoritmo" y aria-controls con los id de TODO lo que muestra
// esa vista (separados por espacios). La primera pestana del HTML se abre al cargar.
// alCambiar(nombre) se llama cada vez que cambia la vista, para redibujar el paso actual.
function crear_pestanas(contenedor, alCambiar){
    var botones = contenedor.querySelectorAll('[role="tab"]');
    var pestanaActual = "";

    function elementos_de(boton){
        var ids = boton.getAttribute("aria-controls").split(" ");
        var elementos = [];
        for(var i = 0; i < ids.length; i++) elementos.push(document.getElementById(ids[i]));
        return elementos;
    }

    function elegir(nombre, enfocar){
        for(var i = 0; i < botones.length; i++){
            var activa = botones[i].getAttribute("data-pestana") === nombre;
            botones[i].setAttribute("aria-selected", activa ? "true" : "false");
            botones[i].tabIndex = activa ? 0 : -1; // Solo la pestana activa entra en el orden del Tab
            var elementos = elementos_de(botones[i]);
            for(var j = 0; j < elementos.length; j++) elementos[j].hidden = !activa;
            if(activa && enfocar) botones[i].focus();
        }
        if(nombre === pestanaActual) return;
        pestanaActual = nombre;
        alCambiar(nombre);
    }

    for(var i = 0; i < botones.length; i++){
        botones[i].addEventListener("click", function(evento){ elegir(evento.currentTarget.getAttribute("data-pestana"), false); });
        // Teclado (patron de pestanas de ARIA): flechas, Inicio y Fin
        botones[i].addEventListener("keydown", function(evento){
            var posicion = Array.prototype.indexOf.call(botones, evento.currentTarget);
            var destino = -1;
            if(evento.key === "ArrowRight") destino = (posicion + 1) % botones.length;
            if(evento.key === "ArrowLeft") destino = (posicion - 1 + botones.length) % botones.length;
            if(evento.key === "Home") destino = 0;
            if(evento.key === "End") destino = botones.length - 1;
            if(destino === -1) return;
            evento.preventDefault();
            evento.stopPropagation(); // Las flechas no deben mover tambien el reproductor
            elegir(botones[destino].getAttribute("data-pestana"), true);
        });
    }

    // Vista inicial: se muestra la primera sin llamar a alCambiar (el modulo todavia se esta armando)
    pestanaActual = botones[0].getAttribute("data-pestana");
    elegir(pestanaActual, false);

    return {
        actual: function(){ return pestanaActual; },
        elegir: function(nombre){ elegir(nombre, false); }
    };
}
