// SPDX-License-Identifier: Apache-2.0
//! HashLife — implementare clean-room a ideii lui Bill Gosper: universul este un
//! arbore de pătrate (quadtree) în care nodurile identice sunt partajate, iar
//! rezultatul avansării fiecărui nod este memorat. Tiparele regulate pot fi
//! astfel avansate cu miliarde de generații.

use std::collections::HashMap;

#[derive(Clone, Copy)]
struct Nod {
    nw: u32,
    ne: u32,
    sw: u32,
    se: u32,
    nivel: u8,
    pop: u64,
}

pub struct HashLife {
    noduri: Vec<Nod>,
    index: HashMap<(u32, u32, u32, u32), u32>,
    memo: HashMap<(u32, u8), u32>,
    goale: Vec<u32>,
    nastere: [bool; 9],
    supravietuire: [bool; 9],
    radacina: u32,
    pub generatie: u128,
    /// Număr maxim de noduri; peste el calculul se oprește (tipar care crește fără limită).
    pub limita: usize,
    pub depasit: bool,
}

impl HashLife {
    /// Universul pornește cu celulele date (coordonate oarecare, pot fi negative).
    pub fn nou(celule: &[(i64, i64)], nastere: [bool; 9], supravietuire: [bool; 9]) -> Self {
        let frunza = |v: u64| Nod {
            nw: 0,
            ne: 0,
            sw: 0,
            se: 0,
            nivel: 0,
            pop: v,
        };
        let mut h = HashLife {
            noduri: vec![frunza(0), frunza(1)],
            index: HashMap::new(),
            memo: HashMap::new(),
            goale: vec![0],
            nastere,
            supravietuire,
            radacina: 0,
            generatie: 0,
            limita: usize::MAX,
            depasit: false,
        };
        let (x0, y0) = (
            celule.iter().map(|c| c.0).min().unwrap_or(0),
            celule.iter().map(|c| c.1).min().unwrap_or(0),
        );
        let intindere = celule
            .iter()
            .map(|c| (c.0 - x0).max(c.1 - y0))
            .max()
            .unwrap_or(0)
            + 1;
        let mut nivel = 3u8;
        while (1i64 << nivel) < intindere {
            nivel += 1;
        }
        let mut rad = h.gol(nivel);
        for &(x, y) in celule {
            rad = h.seteaza(rad, nivel, (x - x0) as u64, (y - y0) as u64);
        }
        h.radacina = rad;
        h
    }

    pub fn populatie(&self) -> u64 {
        self.noduri[self.radacina as usize].pop
    }
    pub fn numar_noduri(&self) -> usize {
        self.noduri.len()
    }

    fn uneste(&mut self, nw: u32, ne: u32, sw: u32, se: u32) -> u32 {
        if let Some(&id) = self.index.get(&(nw, ne, sw, se)) {
            return id;
        }
        let n = &self.noduri;
        let nod = Nod {
            nw,
            ne,
            sw,
            se,
            nivel: n[nw as usize].nivel + 1,
            pop: n[nw as usize].pop + n[ne as usize].pop + n[sw as usize].pop + n[se as usize].pop,
        };
        let id = self.noduri.len() as u32;
        if self.noduri.len() > self.limita {
            self.depasit = true;
        }
        self.noduri.push(nod);
        self.index.insert((nw, ne, sw, se), id);
        id
    }

    fn gol(&mut self, nivel: u8) -> u32 {
        while self.goale.len() <= nivel as usize {
            let e = *self.goale.last().unwrap();
            let nou = self.uneste(e, e, e, e);
            self.goale.push(nou);
        }
        self.goale[nivel as usize]
    }

    fn seteaza(&mut self, nod: u32, nivel: u8, x: u64, y: u64) -> u32 {
        if nivel == 0 {
            return 1;
        }
        let n = self.noduri[nod as usize];
        let jum = 1u64 << (nivel - 1);
        match (x < jum, y < jum) {
            (true, true) => {
                let c = self.seteaza(n.nw, nivel - 1, x, y);
                self.uneste(c, n.ne, n.sw, n.se)
            }
            (false, true) => {
                let c = self.seteaza(n.ne, nivel - 1, x - jum, y);
                self.uneste(n.nw, c, n.sw, n.se)
            }
            (true, false) => {
                let c = self.seteaza(n.sw, nivel - 1, x, y - jum);
                self.uneste(n.nw, n.ne, c, n.se)
            }
            (false, false) => {
                let c = self.seteaza(n.se, nivel - 1, x - jum, y - jum);
                self.uneste(n.nw, n.ne, n.sw, c)
            }
        }
    }

    /// Pătratul 4×4 de la nivelul 2, avansat o generație: întoarce centrul 2×2.
    fn baza(&mut self, nod: u32) -> u32 {
        let n = self.noduri[nod as usize];
        let mut g = [[0u8; 4]; 4];
        for (q, (ox, oy)) in [
            (n.nw, (0, 0)),
            (n.ne, (2, 0)),
            (n.sw, (0, 2)),
            (n.se, (2, 2)),
        ] {
            let c = self.noduri[q as usize];
            g[oy][ox] = c.nw as u8;
            g[oy][ox + 1] = c.ne as u8;
            g[oy + 1][ox] = c.sw as u8;
            g[oy + 1][ox + 1] = c.se as u8;
        }
        let mut rez = [0u32; 4];
        for (k, (x, y)) in [(1usize, 1usize), (2, 1), (1, 2), (2, 2)]
            .into_iter()
            .enumerate()
        {
            let mut v = 0usize;
            for dy in 0..3 {
                for dx in 0..3 {
                    if (dx, dy) != (1, 1) {
                        v += g[y + dy - 1][x + dx - 1] as usize;
                    }
                }
            }
            rez[k] = if g[y][x] == 1 {
                self.supravietuire[v]
            } else {
                self.nastere[v]
            } as u32;
        }
        self.uneste(rez[0], rez[1], rez[2], rez[3])
    }

    fn centru(&mut self, nod: u32) -> u32 {
        let n = self.noduri[nod as usize];
        let (a, b, c, d) = (
            self.noduri[n.nw as usize].se,
            self.noduri[n.ne as usize].sw,
            self.noduri[n.sw as usize].ne,
            self.noduri[n.se as usize].nw,
        );
        self.uneste(a, b, c, d)
    }

    /// Centrul nodului (un nivel mai jos), avansat cu 2^min(j, nivel-2) generații.
    fn pas(&mut self, nod: u32, j: u8) -> u32 {
        let n = self.noduri[nod as usize];
        if n.pop == 0 || self.depasit {
            return self.gol(n.nivel - 1);
        }
        let j = j.min(n.nivel - 2);
        if let Some(&r) = self.memo.get(&(nod, j)) {
            return r;
        }
        let rez = if n.nivel == 2 {
            self.baza(nod)
        } else {
            let (nw, ne, sw, se) = (
                self.noduri[n.nw as usize],
                self.noduri[n.ne as usize],
                self.noduri[n.sw as usize],
                self.noduri[n.se as usize],
            );
            let n01 = self.uneste(nw.ne, ne.nw, nw.se, ne.sw);
            let n10 = self.uneste(nw.sw, nw.se, sw.nw, sw.ne);
            let n11 = self.uneste(nw.se, ne.sw, sw.ne, se.nw);
            let n12 = self.uneste(ne.sw, ne.se, se.nw, se.ne);
            let n21 = self.uneste(sw.ne, se.nw, sw.se, se.sw);
            let noua = [n.nw, n01, n.ne, n10, n11, n12, n.sw, n21, n.se];
            let mut r = [0u32; 9];
            let viteza_maxima = j == n.nivel - 2;
            for k in 0..9 {
                // la viteză maximă prima fază avansează deja jumătate din drum; altfel doar taie centrul
                r[k] = if viteza_maxima {
                    self.pas(noua[k], j)
                } else {
                    self.centru(noua[k])
                };
            }
            let q0 = self.uneste(r[0], r[1], r[3], r[4]);
            let q1 = self.uneste(r[1], r[2], r[4], r[5]);
            let q2 = self.uneste(r[3], r[4], r[6], r[7]);
            let q3 = self.uneste(r[4], r[5], r[7], r[8]);
            let (a, b, c, d) = (
                self.pas(q0, j),
                self.pas(q1, j),
                self.pas(q2, j),
                self.pas(q3, j),
            );
            self.uneste(a, b, c, d)
        };
        self.memo.insert((nod, j), rez);
        rez
    }

    fn extinde(&mut self) {
        let n = self.noduri[self.radacina as usize];
        let e = self.gol(n.nivel - 1);
        let (a, b, c, d) = (
            self.uneste(e, e, e, n.nw),
            self.uneste(e, e, n.ne, e),
            self.uneste(e, n.sw, e, e),
            self.uneste(n.se, e, e, e),
        );
        self.radacina = self.uneste(a, b, c, d);
    }

    /// Avansează universul cu exact 2^j generații.
    fn salt(&mut self, j: u8) {
        // două extinderi garantează că tiparul rămâne în centrul care se păstrează
        self.extinde();
        self.extinde();
        while self.noduri[self.radacina as usize].nivel < j + 2 {
            self.extinde();
        }
        self.radacina = self.pas(self.radacina, j);
        self.generatie += 1u128 << j;
    }

    /// Avansează cu un număr oarecare de generații, descompus în puteri ale lui doi.
    pub fn avanseaza(&mut self, generatii: u128) {
        for j in 0..127u8 {
            if generatii >> j == 0 {
                break;
            }
            if (generatii >> j) & 1 == 1 && !self.depasit {
                self.salt(j);
            }
        }
    }

    /// Celulele vii, cu originea în colțul stânga-sus al dreptunghiului minim. `None` dacă sunt prea multe.
    pub fn celule(&self, maxim: u64) -> Option<Vec<(u64, u64)>> {
        if self.populatie() > maxim {
            return None;
        }
        let mut out = Vec::new();
        self.aduna(self.radacina, 0, 0, &mut out);
        let (x0, y0) = (
            out.iter().map(|c| c.0).min()?,
            out.iter().map(|c| c.1).min()?,
        );
        Some(
            out.into_iter()
                .map(|(x, y)| ((x - x0) as u64, (y - y0) as u64))
                .collect(),
        )
    }

    fn aduna(&self, nod: u32, x: u128, y: u128, out: &mut Vec<(u128, u128)>) {
        let n = self.noduri[nod as usize];
        if n.pop == 0 {
            return;
        }
        if n.nivel == 0 {
            out.push((x, y));
            return;
        }
        let jum = 1u128 << (n.nivel - 1);
        self.aduna(n.nw, x, y, out);
        self.aduna(n.ne, x + jum, y, out);
        self.aduna(n.sw, x, y + jum, out);
        self.aduna(n.se, x + jum, y + jum, out);
    }
}
