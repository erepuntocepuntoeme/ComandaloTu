// Conexion con el C++ compilado (comandalotu.js, generado por "make web").
// Este archivo debe cargarse ANTES que comandalotu.js.
var motorListo = false;
var funcionesAlEstarListo = [];

var Module = {
    onRuntimeInitialized: function(){
        motorListo = true;
        for(var i = 0; i < funcionesAlEstarListo.length; i++) funcionesAlEstarListo[i]();
    }
};

function al_estar_listo_el_motor(funcion){
    if(motorListo) funcion();
    else funcionesAlEstarListo.push(funcion);
}

// Llama a una funcion extern "C" de web/puente.cpp y devuelve su JSON ya convertido
function ejecutar_en_cpp(nombreFuncion, textoEntrada){
    try{
        var textoJson = Module.ccall(nombreFuncion, "string", ["string"], [textoEntrada]);
        return JSON.parse(textoJson);
    } catch(problema){
        // Pasa si docs/js/comandalotu.js se compilo antes de agregar esta funcion al puente
        return { error: "el C++ compilado no tiene " + nombreFuncion + ". Ejecuta make web y recarga." };
    }
}

function motor_no_encontrado(){
    var aviso = document.getElementById("aviso-motor");
    if(aviso) aviso.hidden = false;
}
