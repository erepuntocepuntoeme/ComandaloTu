# make test   -> compila y corre todas las pruebas de pruebas/ (g++)
# make web    -> compila web/puente.cpp a WebAssembly dentro de docs/ (emcc)
# make servir -> abre un servidor local en http://localhost:8000
# make limpiar

CXX = g++
CXXFLAGS = -std=c++17 -Wall -Wextra
EMCC = em++
EMFLAGS = -O2 -sSINGLE_FILE=1 -sENVIRONMENT=web -sEXPORTED_RUNTIME_METHODS=ccall

PRUEBAS = $(wildcard pruebas/prueba_*.cpp)

.PHONY: test web servir limpiar

test:
	@mkdir -p compilado
	@for prueba in $(PRUEBAS); do \
		nombre=$$(basename $$prueba .cpp); \
		$(CXX) $(CXXFLAGS) $$prueba -o compilado/$$nombre || exit 1; \
		./compilado/$$nombre || exit 1; \
	done

web:
	$(EMCC) web/puente.cpp $(EMFLAGS) -o docs/js/comandalotu.js
	@echo "Listo: docs/js/comandalotu.js (abre docs/index.html o usa make servir)"

servir:
	python3 -m http.server 8000 --directory docs

limpiar:
	rm -rf compilado
