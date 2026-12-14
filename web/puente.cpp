// Puente entre el C++ y la pagina web (unico archivo con Emscripten).
// JavaScript manda la entrada como texto, aqui se lee igual que por consola,
// se ejecuta el algoritmo y se devuelve la lista de pasos como JSON.
#ifdef __EMSCRIPTEN__
#include <emscripten.h>
#else
#define EMSCRIPTEN_KEEPALIVE // Compilado con g++ (pruebas): la marca no hace nada
#endif

#include <iostream>
#include <sstream>
#include <string>
#include <vector>
#include "../algoritmos/pasos.h"
#include "../algoritmos/union_find.cpp"
#include "../algoritmos/convoy.cpp"
#include "../algoritmos/territorio.cpp"

using namespace std;

string respuestaJson; // Global: el texto debe seguir vivo cuando JavaScript lo lea

string pasos_a_json(){
    ostringstream salida;
    salida << "[";
    for(int i=0;i<(int)pasos.size();i++){
        if(i > 0) salida << ",";
        salida << "{\"tipo\":\"" << pasos[i].tipo << "\""
               << ",\"a\":" << pasos[i].valorA
               << ",\"b\":" << pasos[i].valorB
               << ",\"c\":" << pasos[i].valorC << "}";
    }
    salida << "]";
    return salida.str();
}

string lista_a_json(vector<int> valores){
    ostringstream salida;
    salida << "[";
    for(int i=0;i<(int)valores.size();i++){
        if(i > 0) salida << ",";
        salida << valores[i];
    }
    salida << "]";
    return salida.str();
}

// Puntos ya ordenados: [x, y, numero de avistamiento original]
string puntos_a_json(){
    ostringstream salida;
    salida << "[";
    for(int i=0;i<(int)puntos.size();i++){
        if(i > 0) salida << ",";
        salida << "[" << puntos[i].x << "," << puntos[i].y << "," << numeroAvistamiento[i] << "]";
    }
    salida << "]";
    return salida.str();
}

// ostringstream escribe 2770 o 2770.5 (to_string escribiria 2770.000000)
string numero_a_json(double valor){
    ostringstream salida;
    salida << valor;
    return salida.str();
}

string error_json(string mensaje){
    return "{\"error\":\"" + mensaje + "\"}";
}

extern "C" {

// Entrada: "N M" y luego M lineas "a b" (igual que un ejercicio de consola)
EMSCRIPTEN_KEEPALIVE
const char* ejecutar_union_find(const char* textoEntrada){
    istringstream entrada(textoEntrada);
    int cantidadUnidades, cantidadEnlaces;
    if(!(entrada >> cantidadUnidades >> cantidadEnlaces) || cantidadUnidades < 1 || cantidadEnlaces < 0){
        respuestaJson = error_json("Entrada incompleta");
        return respuestaJson.c_str();
    }
    vector<Enlace> enlaces;
    for(int i=0;i<cantidadEnlaces;i++){
        Enlace enlace;
        if(!(entrada >> enlace.unidadA >> enlace.unidadB)){
            respuestaJson = error_json("Faltan enlaces");
            return respuestaJson.c_str();
        }
        if(enlace.unidadA < 0 || enlace.unidadA >= cantidadUnidades || enlace.unidadB < 0 || enlace.unidadB >= cantidadUnidades){
            respuestaJson = error_json("Unidad fuera de rango");
            return respuestaJson.c_str();
        }
        enlaces.push_back(enlace);
    }
    vector<int> conectada = conectadas_al_cuartel(cantidadUnidades, enlaces);
    respuestaJson = "{\"pasos\":" + pasos_a_json() + ",\"conectada\":" + lista_a_json(conectada) + "}";
    return respuestaJson.c_str();
}

// Entrada: "N K" y luego las N cargas de las bases en orden (K = viajes permitidos)
EMSCRIPTEN_KEEPALIVE
const char* ejecutar_convoy(const char* textoEntrada){
    istringstream entrada(textoEntrada);
    int cantidadBases, viajesPermitidos;
    if(!(entrada >> cantidadBases >> viajesPermitidos) || cantidadBases < 1 || viajesPermitidos < 1){
        respuestaJson = error_json("Entrada incompleta");
        return respuestaJson.c_str();
    }
    vector<int> cargas;
    for(int i=0;i<cantidadBases;i++){
        int carga;
        if(!(entrada >> carga)){
            respuestaJson = error_json("Faltan cargas");
            return respuestaJson.c_str();
        }
        if(carga < 1){
            respuestaJson = error_json("Cada carga debe ser mayor que 0");
            return respuestaJson.c_str();
        }
        cargas.push_back(carga);
    }
    int capacidadMinima = capacidad_minima_convoy(cargas, viajesPermitidos);
    respuestaJson = "{\"pasos\":" + pasos_a_json() + ",\"capacidad\":" + to_string(capacidadMinima)
                  + ",\"viajeDeBase\":" + lista_a_json(viajeDeBase) + "}";
    return respuestaJson.c_str();
}

// Entrada: "N" y luego N lineas "x y" con los avistamientos
EMSCRIPTEN_KEEPALIVE
const char* ejecutar_territorio(const char* textoEntrada){
    istringstream entrada(textoEntrada);
    int cantidadAvistamientos;
    if(!(entrada >> cantidadAvistamientos) || cantidadAvistamientos < 3){
        respuestaJson = error_json("Se necesitan al menos 3 avistamientos");
        return respuestaJson.c_str();
    }
    vector<Punto> avistamientos;
    for(int i=0;i<cantidadAvistamientos;i++){
        Punto avistamiento;
        if(!(entrada >> avistamiento.x >> avistamiento.y)){
            respuestaJson = error_json("Faltan avistamientos");
            return respuestaJson.c_str();
        }
        avistamientos.push_back(avistamiento);
    }
    territorio_enemigo(avistamientos);
    respuestaJson = "{\"pasos\":" + pasos_a_json() + ",\"puntos\":" + puntos_a_json()
                  + ",\"cadenaInferior\":" + lista_a_json(cadenaInferior)
                  + ",\"cadenaSuperior\":" + lista_a_json(cadenaSuperior)
                  + ",\"poligono\":" + lista_a_json(verticesTerritorio)
                  + ",\"area\":" + numero_a_json(areaTerritorio) + "}";
    return respuestaJson.c_str();
}

}
