// Problema 1: red de comunicaciones.
// Se instalan enlaces de radio entre unidades, uno por uno. Al final
// se sabe que unidades quedaron conectadas al Cuartel General (unidad 0)
// y cuales quedaron aisladas.
#include <iostream>
#include <vector>
#include "pasos.h"

using namespace std;

struct Enlace{
    int unidadA, unidadB;
};

vector<int> representante, rango, tamanio;

void inicializar(int cantidadUnidades){
    representante.clear();
    rango.clear();
    tamanio.clear();
    for(int i=0;i<cantidadUnidades;i++){
        representante.push_back(i); // Cada unidad empieza sola: es su propio representante
        rango.push_back(0);
        tamanio.push_back(1);
    }
    registrar_paso("inicializar", cantidadUnidades, 0, 0);
}

int buscar(int unidad){
    registrar_paso("visitar", unidad, representante[unidad], 0);
    if(unidad == representante[unidad]) return unidad;
    else{
        int raiz = buscar(representante[unidad]);
        // Compresion de caminos: la unidad apunta directo a la raiz
        if(representante[unidad] != raiz) registrar_paso("comprimir", unidad, raiz, 0);
        representante[unidad] = raiz;
        return representante[unidad];
    }
}

void colgar(int raizHija, int raizPadre){
    representante[raizHija] = raizPadre;
    tamanio[raizPadre] += tamanio[raizHija];
    registrar_paso("unir", raizHija, raizPadre, tamanio[raizPadre]);
}

void unir(int unidadA, int unidadB){
    int raizA = buscar(unidadA);
    int raizB = buscar(unidadB);
    if(raizA == raizB){
        registrar_paso("ya_conectadas", unidadA, unidadB, raizA);
        return;
    }
    if(rango[raizA] > rango[raizB]){
        colgar(raizB, raizA);
    } else if(rango[raizA] < rango[raizB]){
        colgar(raizA, raizB);
    } else { // Mismo rango: gana la raiz de numero mayor y su rango sube en 1
        if(raizA > raizB){
            colgar(raizB, raizA);
            rango[raizA]++;
            registrar_paso("subir_rango", raizA, rango[raizA], 0);
        } else {
            colgar(raizA, raizB);
            rango[raizB]++;
            registrar_paso("subir_rango", raizB, rango[raizB], 0);
        }
    }
}

// Devuelve, para cada unidad, 1 si quedo conectada al Cuartel General y 0 si quedo aislada
vector<int> conectadas_al_cuartel(int cantidadUnidades, vector<Enlace> enlaces){
    pasos.clear();
    inicializar(cantidadUnidades);
    int numeroEnlace = 0;
    for(Enlace enlace : enlaces){
        registrar_paso("enlace", numeroEnlace, enlace.unidadA, enlace.unidadB);
        unir(enlace.unidadA, enlace.unidadB);
        numeroEnlace++;
    }
    int raizCuartel = buscar(0);
    registrar_paso("verificar", raizCuartel, 0, 0);
    vector<int> conectada;
    for(int unidad=0;unidad<cantidadUnidades;unidad++){
        if(buscar(unidad) == raizCuartel) conectada.push_back(1);
        else conectada.push_back(0);
        registrar_paso("resultado", unidad, conectada[unidad], 0);
    }
    return conectada;
}
