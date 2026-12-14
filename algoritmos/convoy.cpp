// Problema 2: convoy de abastecimiento.
// Las bases se abastecen en orden. En cada viaje el camion lleva la carga de
// varias bases seguidas, sin pasarse de su capacidad, y la carga de una base
// no se divide entre dos viajes. Se busca la capacidad minima del camion para
// abastecer todas las bases sin usar mas viajes de los permitidos.
#include <iostream>
#include <vector>
#include "pasos.h"

using namespace std;

vector<int> cargaBase;   // Carga que necesita cada base, en el orden del recorrido
vector<int> viajeDeBase; // En que viaje se abastece cada base (ultima capacidad probada)
int totalViajes;         // Viajes permitidos

// Con esta capacidad, ¿alcanzan los viajes? Se llena el camion con las bases
// en orden y se empieza un viaje nuevo cuando la siguiente carga ya no cabe.
bool factibilidad(int capacidad){
    int viajesUsados = 1;
    int cargaEnCamion = 0;
    viajeDeBase.assign(cargaBase.size(), -1);
    registrar_paso("nuevo_viaje", viajesUsados, 0, capacidad);
    for(int base=0;base<(int)cargaBase.size();base++){
        if(cargaEnCamion + cargaBase[base] > capacidad){
            viajesUsados++;
            cargaEnCamion = 0;
            registrar_paso("nuevo_viaje", viajesUsados, base, capacidad);
            if(viajesUsados > totalViajes){
                registrar_paso("factible", capacidad, viajesUsados, 0);
                return false;
            }
        }
        cargaEnCamion += cargaBase[base];
        viajeDeBase[base] = viajesUsados;
        registrar_paso("cargar", base, cargaEnCamion, viajesUsados);
    }
    registrar_paso("factible", capacidad, viajesUsados, 1);
    return true;
}

// Busqueda binaria en la respuesta: igual que el codigo del profe.
// Si mid alcanza, la respuesta es mid o menor; si no alcanza, es mayor que mid.
int obtener_respuesta(int limiteInferior, int limiteSuperior){
    int izq = limiteInferior, der = limiteSuperior;
    registrar_paso("limites", izq, der, 0);
    while(izq < der){
        int mid = (izq+der)/2;
        registrar_paso("probar", izq, mid, der);
        if(factibilidad(mid)){
            der = mid;
            registrar_paso("mover_der", izq, mid, der);
        } else {
            izq = mid + 1;
            registrar_paso("mover_izq", izq, mid, der);
        }
    }
    return izq;
}

// Prepara los limites, busca la capacidad minima y muestra el reparto final
int capacidad_minima_convoy(vector<int> cargas, int viajesPermitidos){
    pasos.clear();
    cargaBase = cargas;
    totalViajes = viajesPermitidos;
    int cargaMayor = 0, cargaTotal = 0;
    for(int carga : cargaBase){
        if(carga > cargaMayor) cargaMayor = carga;
        cargaTotal += carga;
    }
    registrar_paso("inicializar", cargaBase.size(), totalViajes, 0);
    // Menos que la carga mayor: esa base nunca cabe. La carga total: alcanza con 1 viaje
    int capacidadMinima = obtener_respuesta(cargaMayor, cargaTotal);
    registrar_paso("respuesta", capacidadMinima, 0, 0);
    factibilidad(capacidadMinima); // Deja en viajeDeBase el reparto con la respuesta
    return capacidadMinima;
}
