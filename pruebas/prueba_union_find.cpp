// Pruebas de consola del Union Find. Los valores esperados estan resueltos a mano
// en apuntes/commit1-union-find.md
#include <iostream>
#include <vector>
#include <string>
#include "../algoritmos/union_find.cpp"

using namespace std;

int pruebasFallidas = 0;

void verificar(bool condicion, string nombrePrueba){
    if(condicion) cout << "  PASA   " << nombrePrueba << endl;
    else{
        cout << "  FALLA  " << nombrePrueba << endl;
        pruebasFallidas++;
    }
}

bool listas_iguales(vector<int> obtenida, vector<int> esperada){
    if(obtenida.size() != esperada.size()) return false;
    for(int i=0;i<(int)obtenida.size();i++){
        if(obtenida[i] != esperada[i]) return false;
    }
    return true;
}

vector<Enlace> crear_enlaces(int cantidad, int datos[][2]){
    vector<Enlace> enlaces;
    for(int i=0;i<cantidad;i++){
        Enlace enlace = {datos[i][0], datos[i][1]};
        enlaces.push_back(enlace);
    }
    return enlaces;
}

int contar_pasos(string tipo){
    int cantidad = 0;
    for(Paso paso : pasos){
        if(paso.tipo == tipo) cantidad++;
    }
    return cantidad;
}

int main(){
    cout << "Union Find - red de comunicaciones" << endl;

    // Ejemplo precargado de la web: 10 unidades, 9 enlaces
    int datosEjemplo[9][2] = {{1,2},{3,4},{0,1},{2,3},{5,6},{6,7},{4,0},{7,3},{8,9}};
    vector<int> conectada = conectadas_al_cuartel(10, crear_enlaces(9, datosEjemplo));
    int esperadoEjemplo[10] = {1,1,1,1,1,1,1,1,0,0};
    verificar(listas_iguales(conectada, vector<int>(esperadoEjemplo, esperadoEjemplo + 10)), "ejemplo: 0 a 7 conectadas, 8 y 9 aisladas");
    verificar(buscar(0) == 4, "ejemplo: la raiz del Cuartel General es la unidad 4");
    verificar(tamanio[4] == 8, "ejemplo: el grupo del Cuartel General tiene 8 unidades");
    verificar(rango[4] == 2, "ejemplo: el rango de la raiz 4 es 2");
    verificar(buscar(8) == 9 && tamanio[9] == 2, "ejemplo: 8 y 9 forman su propio grupo de 2");
    verificar(contar_pasos("ya_conectadas") == 1, "ejemplo: el enlace 4-0 es redundante");
    verificar(contar_pasos("unir") == 8, "ejemplo: hay 8 uniones reales");
    verificar(contar_pasos("comprimir") >= 1, "ejemplo: se registra compresion de caminos");

    // Sin enlaces: solo el Cuartel General esta conectado
    vector<Enlace> sinEnlaces;
    conectada = conectadas_al_cuartel(4, sinEnlaces);
    int esperadoSolo[4] = {1,0,0,0};
    verificar(listas_iguales(conectada, vector<int>(esperadoSolo, esperadoSolo + 4)), "sin enlaces: todas aisladas menos el Cuartel General");

    // Cadena 0-1-2-3-4: todas conectadas
    int datosCadena[4][2] = {{0,1},{1,2},{2,3},{3,4}};
    conectada = conectadas_al_cuartel(5, crear_enlaces(4, datosCadena));
    int esperadoCadena[5] = {1,1,1,1,1};
    verificar(listas_iguales(conectada, vector<int>(esperadoCadena, esperadoCadena + 5)), "cadena: todas conectadas");
    verificar(tamanio[buscar(0)] == 5, "cadena: el grupo tiene 5 unidades");

    // Enlace repetido y enlace de una unidad consigo misma
    int datosRepetidos[3][2] = {{1,2},{2,1},{3,3}};
    conectada = conectadas_al_cuartel(4, crear_enlaces(3, datosRepetidos));
    int esperadoRepetidos[4] = {1,0,0,0};
    verificar(listas_iguales(conectada, vector<int>(esperadoRepetidos, esperadoRepetidos + 4)), "repetidos: no cambian el resultado");
    verificar(contar_pasos("ya_conectadas") == 2, "repetidos: 2-1 y 3-3 se detectan como ya conectadas");

    if(pruebasFallidas == 0) cout << "Todas las pruebas pasaron" << endl;
    else cout << pruebasFallidas << " prueba(s) fallaron" << endl;
    return pruebasFallidas;
}
