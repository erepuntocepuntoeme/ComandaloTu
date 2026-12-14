// Registro de pasos que comparten los tres modulos.
// Cada algoritmo llama a registrar_paso(...) en una linea y la web
// reproduce esa lista para animar la ejecucion real del C++.
#ifndef PASOS_H
#define PASOS_H

#include <iostream>
#include <vector>
#include <string>

using namespace std;

struct Paso{
    string tipo;      // que paso ocurrio: "visitar", "unir", "mid", "descartar", ...
    double valorA;    // datos del paso; su significado depende del tipo
    double valorB;
    double valorC;
};

vector<Paso> pasos;

void registrar_paso(string tipo, double valorA, double valorB, double valorC){
    Paso nuevoPaso = {tipo, valorA, valorB, valorC};
    pasos.push_back(nuevoPaso);
}

#endif
