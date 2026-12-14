// Bitacora de radio de la vista Mision, compartida por los modulos.
// El modulo le pasa UNA lista con un mensaje por paso (texto corto o null), armada con su
// funcion mensaje_de_mision(paso, estado). La bitacora muestra los mensajes de los pasos
// 0..indice: los ultimos MENSAJES_VISIBLES, el mas reciente resaltado, con una hora ficticia.
// Los mensajes narran la operacion; no explican el problema.
var MENSAJES_VISIBLES = 8;

// Hora ficticia del paso: el paso 0 es a las 06:00 y cada paso suma un minuto
function hora_ficticia(indicePaso){
    var minutos = 6 * 60 + indicePaso;
    var horas = Math.floor(minutos / 60) % 24;
    return (horas < 10 ? "0" : "") + horas + ":" + (minutos % 60 < 10 ? "0" : "") + (minutos % 60);
}

function crear_bitacora(elemento){
    var mensajes = [];

    function mostrar(indice){
        var visibles = [];
        for(var i = 0; i <= indice && i < mensajes.length; i++){
            if(mensajes[i] !== null) visibles.push({ hora: hora_ficticia(i), texto: mensajes[i] });
        }
        visibles = visibles.slice(-MENSAJES_VISIBLES);
        if(visibles.length === 0){
            elemento.innerHTML = '<li class="vacio">Radio en silencio. Presiona <b>Ejecutar en C++</b>.</li>';
            return;
        }
        var html = "";
        for(var j = 0; j < visibles.length; j++){
            var reciente = j === visibles.length - 1;
            html += "<li" + (reciente ? ' class="reciente"' : "") + '><span class="bitacora-hora">' + visibles[j].hora +
                "</span><span>" + visibles[j].texto + "</span></li>";
        }
        elemento.innerHTML = html;
    }

    return {
        cargar: function(nuevosMensajes){ mensajes = nuevosMensajes; },
        mostrar: mostrar,
        vaciar: function(){ mensajes = []; mostrar(-1); },
        // Ultimo mensaje hasta el paso indice, con su hora (para la narracion grande bajo los controles)
        ultimo: function(indice){
            for(var i = Math.min(indice, mensajes.length - 1); i >= 0; i--){
                if(mensajes[i] !== null) return { hora: hora_ficticia(i), texto: mensajes[i] };
            }
            return null;
        }
    };
}
