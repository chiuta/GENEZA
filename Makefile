# Viața — Jocul Vieții clasic și Viața 3D (Sistemul Solar)
# make          construiește nucleul WebAssembly și cele două pagini în dist/
# make test     toate verificările: teste Rust, egalitatea JavaScript = Rust, paginile într-un Chrome fără interfață
# make date     recalculează datele încorporate în pagină (durează zeci de minute)

.PHONY: all test date clean

all:
	cargo build --release
	python3 unelte/construieste.py

test: all
	cargo test --release
	node teste/egalitate.js
	python3 teste/test_pagini.py dist/viata3d.html dist/jocul-vietii.html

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
