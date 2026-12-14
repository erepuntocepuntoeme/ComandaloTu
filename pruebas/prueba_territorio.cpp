// Pruebas del Convex Hull (commit 3: ordenar y cadena inferior).
// El ejemplo esta resuelto a mano en apuntes/commit3-convex-hull-inferior.md
#include <iostream>
#include <vector>
#include <string>
#include "../algoritmos/territorio.cpp"

using namespace std;

int pruebasFallidas = 0;

void verificar(bool condicion, string nombrePrueba){
    if(condicion) cout << "  PASA   " << nombrePrueba << endl;
    else{
        cout << "  FALLA  " << nombrePrueba << endl;
        pruebasFallidas++;
    }
}

vector<Punto> crear_puntos(int cantidad, double datos[][2]){
    vector<Punto> lista;
    for(int i=0;i<cantidad;i++){
        Punto punto = {datos[i][0], datos[i][1]};
        lista.push_back(punto);
    }
    return lista;
}

// Compara la cadena (posiciones en puntos) con las coordenadas esperadas
bool cadena_es(vector<int> cadena, int cantidad, double esperados[][2]){
    if((int)cadena.size() != cantidad) return false;
    for(int i=0;i<cantidad;i++){
        if(puntos[cadena[i]].x != esperados[i][0] || puntos[cadena[i]].y != esperados[i][1]) return false;
    }
    return true;
}

int contar_pasos(string tipo, double valorC, bool revisarValorC){
    int cantidad = 0;
    for(Paso paso : pasos){
        if(paso.tipo == tipo && (!revisarValorC || paso.valorC == valorC)) cantidad++;
    }
    return cantidad;
}

int main(){
    cout << "Convex Hull - territorio enemigo (cadena inferior)" << endl;

    // Orientacion, igual que en Intro-Geo.cpp del profe
    Punto origen = {0,0}, derecha = {4,0}, arriba = {4,3}, abajo = {4,-3}, enLinea = {8,0};
    verificar(orientacion(origen, derecha, arriba) == 1, "orientacion: giro a la izquierda es antihorario (1)");
    verificar(orientacion(origen, derecha, abajo) == -1, "orientacion: giro a la derecha es horario (-1)");
    verificar(orientacion(origen, derecha, enLinea) == 0, "orientacion: puntos en linea son colineales (0)");

    // Ejemplo precargado de la web: 11 avistamientos en el orden en que se reportan
    double datosEjemplo[11][2] = {{40,30},{10,20},{65,4},{30,50},{80,18},{55,55},{25,8},{90,40},{45,6},{70,35},{50,10}};
    territorio_enemigo(crear_puntos(11, datosEjemplo));
    verificar(puntos[0].x == 10 && puntos[10].x == 90, "ordenar: el primero es (10,20) y el ultimo (90,40)");
    verificar(numeroAvistamiento[0] == 1 && numeroAvistamiento[1] == 6, "ordenar: se recuerda el numero de avistamiento original");
    double inferiorEsperada[5][2] = {{10,20},{25,8},{65,4},{80,18},{90,40}};
    verificar(cadena_es(cadenaInferior, 5, inferiorEsperada), "ejemplo: cadena inferior (10,20) (25,8) (65,4) (80,18) (90,40)");
    verificar(contar_pasos("descartar", 0, false) == 6, "ejemplo: se descartan 6 puntos");
    verificar(contar_pasos("giro", 0, true) == 1, "ejemplo: (45,6) se descarta por ser colineal");
    verificar(contar_pasos("agregar", 0, false) == 11, "ejemplo: cada punto entra una vez a la cadena");
    verificar(cadenaSuperior.size() == 0, "la cadena superior queda para el commit 4");

    // Todos en una linea: solo quedan los extremos
    double datosLinea[4][2] = {{3,3},{1,1},{4,4},{2,2}};
    territorio_enemigo(crear_puntos(4, datosLinea));
    double lineaEsperada[2][2] = {{1,1},{4,4}};
    verificar(cadena_es(cadenaInferior, 2, lineaEsperada), "colineales: la cadena solo guarda los extremos");

    // Mismo x: sort desempata por y
    double datosMismoX[4][2] = {{0,5},{0,0},{5,0},{5,5}};
    territorio_enemigo(crear_puntos(4, datosMismoX));
    double cuadradoEsperado[3][2] = {{0,0},{5,0},{5,5}};
    verificar(cadena_es(cadenaInferior, 3, cuadradoEsperado), "cuadrado: cadena inferior (0,0) (5,0) (5,5)");

    if(pruebasFallidas == 0) cout << "Todas las pruebas pasaron" << endl;
    else cout << pruebasFallidas << " prueba(s) fallaron" << endl;
    return pruebasFallidas;
}
