# GENEZA — Jocul Vieții clasic și Viața 3D (Sistemul Solar)
# make          construiește nucleul WebAssembly și cele două pagini în dist/
# make test     toate verificările: teste Rust, egalitatea JavaScript = Rust, paginile într-un Chrome fără interfață
# make site     pagina de prezentare, în toate limbile (copiază și aplicațiile în site/app)
# make date     recalculează datele încorporate în pagină (durează zeci de minute)

.PHONY: all test date site clean

all:
	cargo build --release
	node unelte/sursa_traduceri.js
	python3 unelte/construieste.py

site: all
	python3 unelte/langbar.py
	python3 site/build.py --strict

test: all
	python3 unelte/verifica_traduceri.py
	cargo test --release
	node teste/egalitate.js
	python3 teste/test_pagini.py dist/viata3d.html dist/jocul-vietii.html
	python3 teste/test_scoruri.py dist/viata3d.html
	python3 unelte/verifica_scor.py scoruri/scoruri.txt dist/viata3d.html

date:
	cargo build --release
	./target/release/recensamant --seminte 400 --csv > date/census.csv
	./target/release/ciocniri --fereastra 7 --json date/ciocniri.json > date/ciocniri.txt
	./target/release/planor3d --atlas date/atlas.csv --incercari 8000
	./target/release/recensamant --calibreaza --seminte 100 > date/calibrare.txt
	./target/release/recensamant --seminte 100 --portrete date/zid-clasic.ppm > /dev/null

clean:
	cargo clean
	rm -rf dist
