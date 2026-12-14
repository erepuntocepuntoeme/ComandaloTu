// Nombres con sabor boliviano para las misiones. Son deterministas: el mismo indice
// siempre da el mismo nombre, asi la animacion se ve igual cada vez que se ejecuta.
var NOMBRES_CLAVE = ["Cóndor", "Puma", "Lince", "Jaguar", "Halcón", "Zorro", "Vicuña", "Llama",
                     "Quirquincho", "Tunki", "Jucumari", "Taruca"];
var NOMBRES_BASES = ["Illimani", "Sajama", "Huayna Potosí", "Tunari", "Chacaltaya", "Uyuni", "Titicaca",
                     "Mururata", "Licancabur", "Tata Sabaya", "Parinacota", "Ancohuma"];

// Nombre clave de una unidad o explorador: nombre_clave(0) = "Cóndor 1", nombre_clave(1) = "Puma 2".
// Con numero se elige el que acompana al nombre: nombre_clave(2, 8) = "Lince 8".
function nombre_clave(indice, numero){
    if(numero === undefined) numero = indice + 1;
    return NOMBRES_CLAVE[indice % NOMBRES_CLAVE.length] + " " + numero;
}

// Nombre de una base: nombre_base(0) = "Illimani". Si se acaban, se repiten con numero: "Illimani 2".
function nombre_base(indice){
    var vuelta = Math.floor(indice / NOMBRES_BASES.length);
    return NOMBRES_BASES[indice % NOMBRES_BASES.length] + (vuelta > 0 ? " " + (vuelta + 1) : "");
}
