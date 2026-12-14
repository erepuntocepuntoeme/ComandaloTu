// Prueba el puente con g++ (sin Emscripten): revisa que el JSON que recibe la web sea correcto
#include <iostream>
#include <string>
#include "../web/puente.cpp"

using namespace std;

int pruebasFallidas = 0;

void verificar(bool condicion, string nombrePrueba){
    if(condicion) cout << "  PASA   " << nombrePrueba << endl;
    else{
        cout << "  FALLA  " << nombrePrueba << endl;
        pruebasFallidas++;
    }
}

bool contiene(string texto, string buscado){
    return texto.find(buscado) != string::npos;
}

int main(){
    cout << "Puente C++ -> JSON" << endl;

    string respuesta = ejecutar_union_find("10 9\n1 2\n3 4\n0 1\n2 3\n5 6\n6 7\n4 0\n7 3\n8 9\n");
    verificar(contiene(respuesta, "{\"pasos\":[{\"tipo\":\"inicializar\",\"a\":10,\"b\":0,\"c\":0}"), "union find: el JSON empieza con el paso inicializar");
    verificar(contiene(respuesta, "\"conectada\":[1,1,1,1,1,1,1,1,0,0]}"), "union find: el JSON termina con las unidades conectadas");
    verificar(contiene(respuesta, "{\"tipo\":\"comprimir\",\"a\":0,\"b\":4,\"c\":0}"), "union find: aparece la compresion de 0 hacia 4");

    verificar(contiene(ejecutar_union_find("3"), "\"error\""), "union find: entrada incompleta da error");
    verificar(contiene(ejecutar_union_find("3 1\n0 7"), "Unidad fuera de rango"), "union find: unidad fuera de rango da error");

    respuesta = ejecutar_convoy("7 3\n4 8 3 6 5 2 7\n");
    verificar(contiene(respuesta, "{\"pasos\":[{\"tipo\":\"inicializar\",\"a\":7,\"b\":3,\"c\":0}"), "convoy: el JSON empieza con el paso inicializar");
    verificar(contiene(respuesta, "\"capacidad\":14,\"viajeDeBase\":[1,1,2,2,2,3,3]}"), "convoy: el JSON termina con la capacidad y el reparto");
    verificar(contiene(respuesta, "{\"tipo\":\"probar\",\"a\":8,\"b\":21,\"c\":35}"), "convoy: el primer mid es 21 entre 8 y 35");

    verificar(contiene(ejecutar_convoy("3 2\n4 5"), "Faltan cargas"), "convoy: faltan cargas da error");
    verificar(contiene(ejecutar_convoy("2 0\n4 5"), "\"error\""), "convoy: cero viajes da error");
    verificar(contiene(ejecutar_convoy("2 1\n4 0"), "mayor que 0"), "convoy: carga 0 da error");

    respuesta = ejecutar_territorio("4\n0 5\n0 0\n5 0\n5 5\n");
    verificar(contiene(respuesta, "\"puntos\":[[0,0,1],[0,5,0],[5,0,2],[5,5,3]]"), "territorio: puntos ordenados con su numero original");
    verificar(contiene(respuesta, "\"cadenaInferior\":[0,2,3]"), "territorio: cadena inferior en el JSON");
    verificar(contiene(respuesta, "\"cadenaSuperior\":[3,1,0],\"poligono\":[0,2,3,1],\"area\":25}"), "territorio: el JSON termina con la cadena superior, el poligono y el area");
    verificar(contiene(ejecutar_territorio("3\n0 0\n3 0\n0 3\n"), "\"area\":4.5}"), "territorio: un area con decimales sale como 4.5");
    verificar(contiene(ejecutar_territorio("2\n0 0\n1 1"), "al menos 3"), "territorio: menos de 3 avistamientos da error");
    verificar(contiene(ejecutar_territorio("3\n0 0\n1 1"), "Faltan"), "territorio: faltan avistamientos da error");

    if(pruebasFallidas == 0) cout << "Todas las pruebas pasaron" << endl;
    else cout << pruebasFallidas << " prueba(s) fallaron" << endl;
    return pruebasFallidas;
}
