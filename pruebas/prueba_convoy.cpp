// Pruebas de consola del convoy (busqueda binaria en la respuesta).
// Los valores esperados estan resueltos a mano en apuntes/commit2-busqueda-binaria.md
#include <iostream>
#include <vector>
#include <string>
#include "../algoritmos/convoy.cpp"

using namespace std;

int pruebasFallidas = 0;

void verificar(bool condicion, string nombrePrueba){
    if(condicion) cout << "  PASA   " << nombrePrueba << endl;
    else{
        cout << "  FALLA  " << nombrePrueba << endl;
        pruebasFallidas++;
    }
}

vector<int> crear_lista(int cantidad, int datos[]){
    vector<int> lista;
    for(int i=0;i<cantidad;i++) lista.push_back(datos[i]);
    return lista;
}

bool listas_iguales(vector<int> obtenida, vector<int> esperada){
    if(obtenida.size() != esperada.size()) return false;
    for(int i=0;i<(int)obtenida.size();i++){
        if(obtenida[i] != esperada[i]) return false;
    }
    return true;
}

// Capacidades que probo la busqueda binaria (los mid), en orden
vector<int> capacidades_probadas(){
    vector<int> probadas;
    for(Paso paso : pasos){
        if(paso.tipo == "probar") probadas.push_back((int)paso.valorB);
    }
    return probadas;
}

int main(){
    cout << "Busqueda binaria - convoy de abastecimiento" << endl;

    // Ejemplo precargado de la web: 7 bases, 3 viajes
    int cargasEjemplo[7] = {4, 8, 3, 6, 5, 2, 7};
    int respuesta = capacidad_minima_convoy(crear_lista(7, cargasEjemplo), 3);
    verificar(respuesta == 14, "ejemplo: la capacidad minima es 14");
    int probadasEsperadas[4] = {21, 14, 11, 13};
    verificar(listas_iguales(capacidades_probadas(), crear_lista(4, probadasEsperadas)), "ejemplo: se prueban 21, 14, 11 y 13");
    int viajesEsperados[7] = {1, 1, 2, 2, 2, 3, 3};
    verificar(listas_iguales(viajeDeBase, crear_lista(7, viajesEsperados)), "ejemplo: reparto final 4+8 | 3+6+5 | 2+7");
    verificar(factibilidad(14) && !factibilidad(13), "ejemplo: 14 alcanza y 13 no");

    // Tantos viajes como bases: basta la carga mayor
    int cargasSueltas[3] = {5, 9, 2};
    verificar(capacidad_minima_convoy(crear_lista(3, cargasSueltas), 3) == 9, "un viaje por base: la respuesta es la carga mayor");
    verificar(capacidad_minima_convoy(crear_lista(3, cargasSueltas), 10) == 9, "mas viajes que bases: sigue siendo la carga mayor");

    // Un solo viaje: el camion lleva todo
    verificar(capacidad_minima_convoy(crear_lista(3, cargasSueltas), 1) == 16, "un viaje: la respuesta es la carga total");

    // Una sola base
    int cargaUnica[1] = {7};
    verificar(capacidad_minima_convoy(crear_lista(1, cargaUnica), 2) == 7, "una base: la respuesta es su carga");

    // Cargas iguales: 5 5 5 5 en 2 viajes = 10 + 10
    int cargasIguales[4] = {5, 5, 5, 5};
    verificar(capacidad_minima_convoy(crear_lista(4, cargasIguales), 2) == 10, "cargas iguales: 4 bases de 5 en 2 viajes dan 10");

    // El orden importa: 1 1 1 10 en 2 viajes = 3 | 10
    int cargasOrden[4] = {1, 1, 1, 10};
    verificar(capacidad_minima_convoy(crear_lista(4, cargasOrden), 2) == 10, "orden: 1 1 1 10 en 2 viajes da 10");

    if(pruebasFallidas == 0) cout << "Todas las pruebas pasaron" << endl;
    else cout << pruebasFallidas << " prueba(s) fallaron" << endl;
    return pruebasFallidas;
}
