// Problema 3: territorio enemigo (Convex Hull, cadena monotona de Andrew).
// Los exploradores reportan puntos de avistamiento. El poligono convexo que
// los encierra a todos es la zona que probablemente controla el enemigo.
// Commit 3: ordenar los puntos y construir la cadena inferior.
// Commit 4: cadena superior, unir las dos cadenas y calcular el area.
#include <iostream>
#include <vector>
#include <algorithm>
#include "pasos.h"

using namespace std;

struct Punto{
    double x, y;
};

vector<Punto> puntos;           // Avistamientos ya ordenados por x (y por y si empatan)
vector<int> numeroAvistamiento; // Posicion que tenia cada punto antes de ordenar
vector<int> cadenaInferior, cadenaSuperior; // Posiciones (en puntos) de cada cadena

double producto_cruz(Punto A, Punto B){
    return (A.x * B.y) - (A.y * B.x);
}

int orientacion(Punto A, Punto B, Punto C){
    Punto vectorAB = {B.x - A.x, B.y - A.y};
    Punto vectorAC = {C.x - A.x, C.y - A.y};
    double cruz = producto_cruz(vectorAB, vectorAC);
    if(cruz < 0) return -1; // Sentido horario
    else if(cruz > 0) return 1; // Sentido antihorario
    else return 0; // Colineales
}

// Ordena de izquierda a derecha. Igual que en Kruskal, sort ordena pares
// comparando primero .first (x, y) y luego .second (numero de avistamiento).
void ordenar_puntos(vector<Punto> avistamientos){
    vector< pair< pair<double,double>, int > > orden;
    for(int i=0;i<(int)avistamientos.size();i++){
        orden.push_back(make_pair(make_pair(avistamientos[i].x, avistamientos[i].y), i));
    }
    sort(orden.begin(), orden.end());
    puntos.clear();
    numeroAvistamiento.clear();
    for(int posicion=0;posicion<(int)orden.size();posicion++){
        Punto punto = {orden[posicion].first.first, orden[posicion].first.second};
        puntos.push_back(punto);
        numeroAvistamiento.push_back(orden[posicion].second);
        registrar_paso("ordenar", posicion, orden[posicion].second, 0);
    }
}

// Recorre los puntos de izquierda a derecha. La cadena funciona como una pila:
// mientras los dos ultimos puntos y el actual no giren en sentido antihorario,
// el ultimo queda dentro del territorio y se descarta.
vector<int> construir_cadena_inferior(){
    vector<int> cadena;
    registrar_paso("fase", 1, 0, 0);
    for(int actual=0;actual<(int)puntos.size();actual++){
        registrar_paso("probar", actual, 0, 0);
        while(cadena.size() >= 2){
            int penultimo = cadena[cadena.size()-2];
            int ultimo = cadena[cadena.size()-1];
            int giro = orientacion(puntos[penultimo], puntos[ultimo], puntos[actual]);
            registrar_paso("giro", penultimo, ultimo, giro);
            if(giro == 1) break; // Giro antihorario: el ultimo punto se queda
            cadena.pop_back();
            registrar_paso("descartar", ultimo, 0, 0);
        }
        cadena.push_back(actual);
        registrar_paso("agregar", actual, 0, 0);
    }
    registrar_paso("cadena_lista", 1, cadena.size(), 0);
    return cadena;
}

// COMMIT 4 (Ernesto): mismo recorrido que construir_cadena_inferior, pero de derecha
// a izquierda (actual desde puntos.size()-1 hasta 0) y con registrar_paso("fase", 2, 0, 0)
// y registrar_paso("cadena_lista", 2, ...). La web ya dibuja los pasos de la fase 2.
vector<int> construir_cadena_superior(){
    vector<int> cadena;
    return cadena;
}

void territorio_enemigo(vector<Punto> avistamientos){
    pasos.clear();
    registrar_paso("inicializar", avistamientos.size(), 0, 0);
    ordenar_puntos(avistamientos);
    cadenaInferior = construir_cadena_inferior();
    cadenaSuperior = construir_cadena_superior();
    // COMMIT 4 (Ernesto): unir cadenaInferior y cadenaSuperior en el poligono
    // (sin repetir los extremos) y calcular su area como en Poligono.cpp del profe.
}
