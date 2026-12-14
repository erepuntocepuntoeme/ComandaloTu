// Pruebas del Convex Hull: ordenar, cadena inferior, cadena superior, poligono y area.
// El ejemplo esta resuelto a mano en apuntes/commit3-convex-hull-inferior.md
// y apuntes/commit4-convex-hull-superior.md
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

// Cuenta los pasos de un tipo dentro de una fase (1 = cadena inferior, 2 = superior)
int contar_pasos_de_fase(string tipo, int fase){
    int faseActual = 0, cantidad = 0;
    for(Paso paso : pasos){
        if(paso.tipo == "fase") faseActual = paso.valorA;
        if(faseActual == fase && paso.tipo == tipo) cantidad++;
    }
    return cantidad;
}

int main(){
    cout << "Convex Hull - territorio enemigo" << endl;

    // Orientacion, igual que en Intro-Geo.cpp del profe
    Punto origen = {0,0}, derecha = {4,0}, arriba = {4,3}, abajo = {4,-3}, enLinea = {8,0};
    verificar(orientacion(origen, derecha, arriba) == 1, "orientacion: giro a la izquierda es antihorario (1)");
    verificar(orientacion(origen, derecha, abajo) == -1, "orientacion: giro a la derecha es horario (-1)");
    verificar(orientacion(origen, derecha, enLinea) == 0, "orientacion: puntos en linea son colineales (0)");

    // area(), con el mismo poligono del main de Poligono.cpp del profe
    double datosProfe[7][2] = {{2,1},{4,0},{6,2},{5,5},{4,5},{2,4},{0,2}};
    verificar(area(crear_puntos(7, datosProfe)) == 17.5, "area: el poligono de Poligono.cpp mide 17.5");

    // Ejemplo precargado de la web: 11 avistamientos en el orden en que se reportan
    double datosEjemplo[11][2] = {{40,30},{10,20},{65,4},{30,50},{80,18},{55,55},{25,8},{90,40},{45,6},{70,35},{50,10}};
    territorio_enemigo(crear_puntos(11, datosEjemplo));
    verificar(puntos[0].x == 10 && puntos[10].x == 90, "ordenar: el primero es (10,20) y el ultimo (90,40)");
    verificar(numeroAvistamiento[0] == 1 && numeroAvistamiento[1] == 6, "ordenar: se recuerda el numero de avistamiento original");
    double inferiorEsperada[5][2] = {{10,20},{25,8},{65,4},{80,18},{90,40}};
    verificar(cadena_es(cadenaInferior, 5, inferiorEsperada), "ejemplo: cadena inferior (10,20) (25,8) (65,4) (80,18) (90,40)");
    verificar(contar_pasos_de_fase("descartar", 1) == 6, "ejemplo: la cadena inferior descarta 6 puntos");
    verificar(contar_pasos("giro", 0, true) == 1, "ejemplo: (45,6) se descarta por ser colineal");
    verificar(contar_pasos_de_fase("agregar", 1) == 11, "ejemplo: cada punto entra una vez a la cadena inferior");

    double superiorEsperada[4][2] = {{90,40},{55,55},{30,50},{10,20}};
    verificar(cadena_es(cadenaSuperior, 4, superiorEsperada), "ejemplo: cadena superior (90,40) (55,55) (30,50) (10,20)");
    verificar(cadenaSuperior[0] == 10 && cadenaSuperior[1] == 6 && cadenaSuperior[2] == 2 && cadenaSuperior[3] == 0, "ejemplo: cadena superior en posiciones P10 P6 P2 P0");
    verificar(contar_pasos_de_fase("descartar", 2) == 7, "ejemplo: la cadena superior descarta 7 puntos");
    verificar(contar_pasos_de_fase("giro", 2) == 14, "ejemplo: la cadena superior revisa 14 giros");
    verificar(contar_pasos_de_fase("agregar", 2) == 11, "ejemplo: cada punto entra una vez a la cadena superior");

    double poligonoEsperado[7][2] = {{10,20},{25,8},{65,4},{80,18},{90,40},{55,55},{30,50}};
    verificar(cadena_es(verticesTerritorio, 7, poligonoEsperado), "ejemplo: poligono (10,20) (25,8) (65,4) (80,18) (90,40) (55,55) (30,50)");
    verificar(contar_pasos("vertice", 0, false) == 7, "ejemplo: los extremos (10,20) y (90,40) no se repiten");
    verificar(contar_pasos("sumar_area", 0, false) == 7, "ejemplo: un producto cruz por cada lado del poligono");
    verificar(pasos[pasos.size()-2].tipo == "sumar_area" && pasos[pasos.size()-2].valorC == 5540, "ejemplo: la suma de productos cruz es 5540");
    verificar(areaTerritorio == 2770, "ejemplo: area = 5540 / 2 = 2770 km2");
    verificar(pasos.back().tipo == "area_total" && pasos.back().valorA == 2770, "ejemplo: el ultimo paso es area_total(2770)");
    verificar(pasos.size() == 118, "ejemplo: la animacion tiene 118 pasos");

    // Todos en una linea: solo quedan los extremos y el territorio no tiene area
    double datosLinea[4][2] = {{3,3},{1,1},{4,4},{2,2}};
    territorio_enemigo(crear_puntos(4, datosLinea));
    double lineaEsperada[2][2] = {{1,1},{4,4}};
    verificar(cadena_es(cadenaInferior, 2, lineaEsperada), "colineales: la cadena solo guarda los extremos");
    double lineaSuperior[2][2] = {{4,4},{1,1}};
    verificar(cadena_es(cadenaSuperior, 2, lineaSuperior), "colineales: la cadena superior va de (4,4) a (1,1)");
    verificar(cadena_es(verticesTerritorio, 2, lineaEsperada), "colineales: el poligono es el segmento (1,1) (4,4)");
    verificar(areaTerritorio == 0, "colineales: area 0");

    // Mismo x: sort desempata por y
    double datosMismoX[4][2] = {{0,5},{0,0},{5,0},{5,5}};
    territorio_enemigo(crear_puntos(4, datosMismoX));
    double cuadradoEsperado[3][2] = {{0,0},{5,0},{5,5}};
    verificar(cadena_es(cadenaInferior, 3, cuadradoEsperado), "cuadrado: cadena inferior (0,0) (5,0) (5,5)");
    double cuadradoSuperior[3][2] = {{5,5},{0,5},{0,0}};
    verificar(cadena_es(cadenaSuperior, 3, cuadradoSuperior), "cuadrado: cadena superior (5,5) (0,5) (0,0)");
    double cuadradoPoligono[4][2] = {{0,0},{5,0},{5,5},{0,5}};
    verificar(cadena_es(verticesTerritorio, 4, cuadradoPoligono), "cuadrado: poligono (0,0) (5,0) (5,5) (0,5)");
    verificar(areaTerritorio == 25, "cuadrado: area 25");

    // Cuadrado con un punto adentro y dos sobre los bordes: ninguno de esos es vertice
    double datosConBordes[7][2] = {{0,0},{10,0},{10,10},{0,10},{5,5},{10,4},{5,10}};
    territorio_enemigo(crear_puntos(7, datosConBordes));
    double conBordesPoligono[4][2] = {{0,0},{10,0},{10,10},{0,10}};
    verificar(cadena_es(verticesTerritorio, 4, conBordesPoligono), "cuadrado con bordes: (5,5), (10,4) y (5,10) quedan fuera del poligono");
    verificar(areaTerritorio == 100, "cuadrado con bordes: area 100");

    // Triangulo: los 3 puntos son vertices
    double datosTriangulo[3][2] = {{0,3},{4,0},{0,0}};
    territorio_enemigo(crear_puntos(3, datosTriangulo));
    double trianguloPoligono[3][2] = {{0,0},{4,0},{0,3}};
    verificar(cadena_es(verticesTerritorio, 3, trianguloPoligono), "triangulo: poligono (0,0) (4,0) (0,3)");
    verificar(areaTerritorio == 6, "triangulo: area 4 * 3 / 2 = 6");

    // Los puntos del profe: (2,1) esta sobre el lado de (0,2) a (4,0), asi que sale
    territorio_enemigo(crear_puntos(7, datosProfe));
    verificar(verticesTerritorio.size() == 6, "puntos de Poligono.cpp: (2,1) es colineal y no es vertice");
    verificar(areaTerritorio == 17.5, "puntos de Poligono.cpp: el area sigue siendo 17.5");

    if(pruebasFallidas == 0) cout << "Todas las pruebas pasaron" << endl;
    else cout << pruebasFallidas << " prueba(s) fallaron" << endl;
    return pruebasFallidas;
}
