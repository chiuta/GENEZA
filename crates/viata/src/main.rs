// SPDX-License-Identifier: Apache-2.0
//! Jocul Vieții al lui Conway — implementare clean-room.
//!
//! Scrisă exclusiv din regulile publice B3/S23, fără a consulta cod existent.
//! Fără dependențe externe; redare în terminal cu secvențe ANSI.
//!
//! Utilizare:
//!   viata [--latime N] [--inaltime N] [--generatii N] [--pauza MS]
//!         [--tipar planor|nava|pulsar|rpentomino|ghinda|tun|aleatoriu] [--samanta N]
//!         [--regula B3/S23] [--rle FIȘIER] [--exporta]

mod hashlife;

use std::io::{self, Write};
use std::time::Instant;
use std::{env, fs, process, thread, time::Duration};

/// Grilă toroidală: marginile opuse sunt lipite.
#[derive(Clone, PartialEq, Debug)]
pub struct Lume {
    latime: usize,
    inaltime: usize,
    celule: Vec<bool>,
    nastere: [bool; 9],
    supravietuire: [bool; 9],
}

/// Tipar citit dintr-un text RLE: celulele vii, dimensiunile și regula din antet (dacă există).
pub struct TiparRle {
    pub celule: Vec<(usize, usize)>,
    pub latime: usize,
    pub inaltime: usize,
    pub regula: Option<String>,
}

/// Notația B/S: cifrele după B nasc o celulă, cele după S o țin în viață.
pub fn citeste_regula(text: &str) -> Result<([bool; 9], [bool; 9]), String> {
    let t = text.trim().to_uppercase();
    let (b, s) = t
        .split_once('/')
        .ok_or_else(|| format!("regulă invalidă: {text}"))?;
    let cifre = |parte: &str, litera: char| -> Result<[bool; 9], String> {
        let rest = parte
            .trim()
            .strip_prefix(litera)
            .ok_or_else(|| format!("regulă invalidă: {text}"))?;
        let mut v = [false; 9];
        for c in rest.chars() {
            match c.to_digit(10) {
                Some(d) if d <= 8 => v[d as usize] = true,
                _ => return Err(format!("regulă invalidă: {text}")),
            }
        }
        Ok(v)
    };
    Ok((cifre(b, 'B')?, cifre(s, 'S')?))
}

/// Citește formatul RLE folosit de LifeWiki și Golly.
pub fn din_rle(text: &str) -> Result<TiparRle, String> {
    let (mut regula, mut corp) = (None, String::new());
    for linie in text.lines() {
        let t = linie.trim();
        if t.is_empty() || t.starts_with('#') {
            continue;
        }
        if t.starts_with('x') && t.contains('=') {
            if let Some(pos) = t.to_lowercase().find("rule") {
                regula = t[pos..].split('=').nth(1).map(|r| r.trim().to_string());
            }
            continue;
        }
        corp.push_str(t);
    }
    let (mut celule, mut x, mut y, mut n) = (Vec::new(), 0usize, 0usize, String::new());
    for ch in corp.chars() {
        if ch.is_ascii_digit() {
            n.push(ch);
            continue;
        }
        let k: usize = if n.is_empty() {
            1
        } else {
            n.parse()
                .map_err(|_| "număr prea mare în RLE".to_string())?
        };
        n.clear();
        match ch {
            'b' => x += k,
            'o' => {
                celule.extend((0..k).map(|i| (x + i, y)));
                x += k;
            }
            '$' => {
                y += k;
                x = 0;
            }
            '!' => break,
            c if c.is_whitespace() => {}
            c => return Err(format!("caracter neașteptat în RLE: {c}")),
        }
    }
    if celule.is_empty() {
        return Err("tiparul RLE nu conține nicio celulă vie".into());
    }
    let latime = celule.iter().map(|c| c.0 + 1).max().unwrap();
    let inaltime = celule.iter().map(|c| c.1 + 1).max().unwrap();
    Ok(TiparRle {
        celule,
        latime,
        inaltime,
        regula,
    })
}

impl Lume {
    pub fn noua(latime: usize, inaltime: usize) -> Self {
        assert!(latime > 0 && inaltime > 0, "grila trebuie să fie nevidă");
        let (mut nastere, mut supravietuire) = ([false; 9], [false; 9]);
        nastere[3] = true;
        supravietuire[2] = true;
        supravietuire[3] = true;
        Lume {
            latime,
            inaltime,
            celule: vec![false; latime * inaltime],
            nastere,
            supravietuire,
        }
    }

    pub fn cu_regula(mut self, text: &str) -> Result<Self, String> {
        let (b, s) = citeste_regula(text)?;
        self.nastere = b;
        self.supravietuire = s;
        Ok(self)
    }

    pub fn regula(&self) -> String {
        let cifre = |v: &[bool; 9]| {
            (0..9)
                .filter(|&i| v[i])
                .map(|i| i.to_string())
                .collect::<String>()
        };
        format!("B{}/S{}", cifre(&self.nastere), cifre(&self.supravietuire))
    }

    /// Scrie dreptunghiul minim care conține celulele vii, în format RLE.
    pub fn la_rle(&self) -> String {
        let vii: Vec<(usize, usize)> = (0..self.inaltime)
            .flat_map(|y| (0..self.latime).map(move |x| (x, y)))
            .filter(|&(x, y)| self.vie(x, y))
            .collect();
        if vii.is_empty() {
            return format!("x = 0, y = 0, rule = {}\n!", self.regula());
        }
        let (x0, x1) = (
            vii.iter().map(|c| c.0).min().unwrap(),
            vii.iter().map(|c| c.0).max().unwrap(),
        );
        let (y0, y1) = (
            vii.iter().map(|c| c.1).min().unwrap(),
            vii.iter().map(|c| c.1).max().unwrap(),
        );
        let mut out = String::new();
        let scrie = |out: &mut String, n: usize, ch: char| {
            if n > 1 {
                out.push_str(&n.to_string());
            }
            if n > 0 {
                out.push(ch);
            }
        };
        let mut goale = 0;
        for y in y0..=y1 {
            let ultim = (x0..=x1).rev().find(|&x| self.vie(x, y));
            let Some(ultim) = ultim else {
                goale += 1;
                continue;
            };
            if y > y0 {
                scrie(&mut out, goale + 1, '$');
            }
            goale = 0;
            let (mut run, mut ch) = (0, 'b');
            for x in x0..=ultim {
                let c = if self.vie(x, y) { 'o' } else { 'b' };
                if c == ch {
                    run += 1;
                } else {
                    scrie(&mut out, run, ch);
                    ch = c;
                    run = 1;
                }
            }
            scrie(&mut out, run, ch);
        }
        out.push('!');
        let linii: Vec<String> = out
            .as_bytes()
            .chunks(70)
            .map(|c| String::from_utf8_lossy(c).into_owned())
            .collect();
        format!(
            "x = {}, y = {}, rule = {}\n{}",
            x1 - x0 + 1,
            y1 - y0 + 1,
            self.regula(),
            linii.join("\n")
        )
    }

    pub fn vie(&self, x: usize, y: usize) -> bool {
        self.celule[y * self.latime + x]
    }

    /// Setează o celulă; coordonatele se înfășoară pe tor.
    pub fn seteaza(&mut self, x: i64, y: i64, vie: bool) {
        let x = x.rem_euclid(self.latime as i64) as usize;
        let y = y.rem_euclid(self.inaltime as i64) as usize;
        self.celule[y * self.latime + x] = vie;
    }

    pub fn populatie(&self) -> usize {
        self.celule.iter().filter(|&&c| c).count()
    }

    fn vecini(&self, x: usize, y: usize) -> u8 {
        let (w, h) = (self.latime, self.inaltime);
        let xs = [(x + w - 1) % w, x, (x + 1) % w];
        let ys = [(y + h - 1) % h, y, (y + 1) % h];
        let mut n = 0;
        for (j, &yy) in ys.iter().enumerate() {
            for (i, &xx) in xs.iter().enumerate() {
                if (i, j) != (1, 1) && self.celule[yy * w + xx] {
                    n += 1;
                }
            }
        }
        n
    }

    /// O generație: naștere la exact 3 vecini, supraviețuire la 2 sau 3.
    pub fn pas(&self) -> Lume {
        let mut urm = Lume::noua(self.latime, self.inaltime);
        urm.nastere = self.nastere;
        urm.supravietuire = self.supravietuire;
        for y in 0..self.inaltime {
            for x in 0..self.latime {
                let n = self.vecini(x, y) as usize;
                urm.celule[y * self.latime + x] = if self.vie(x, y) {
                    self.supravietuire[n]
                } else {
                    self.nastere[n]
                };
            }
        }
        urm
    }

    /// Plasează un tipar text ('O' = vie) cu colțul stânga-sus la (ox, oy).
    pub fn plaseaza(&mut self, tipar: &[&str], ox: i64, oy: i64) {
        for (y, rand) in tipar.iter().enumerate() {
            for (x, ch) in rand.chars().enumerate() {
                if ch == 'O' {
                    self.seteaza(ox + x as i64, oy + y as i64, true);
                }
            }
        }
    }

    pub fn plaseaza_centrat(&mut self, tipar: &[&str]) {
        let lt = tipar.iter().map(|r| r.chars().count()).max().unwrap_or(0) as i64;
        let ox = (self.latime as i64 - lt) / 2;
        let oy = (self.inaltime as i64 - tipar.len() as i64) / 2;
        self.plaseaza(tipar, ox, oy);
    }

    /// Umple aleator (xorshift64, determinist pentru aceeași sămânță).
    pub fn aleatoriu(&mut self, samanta: u64, densitate_la_suta: u64) {
        let mut s = samanta | 1;
        for c in self.celule.iter_mut() {
            s ^= s << 13;
            s ^= s >> 7;
            s ^= s << 17;
            *c = s % 100 < densitate_la_suta;
        }
    }

    /// Redare compactă: două rânduri de celule pe o linie de text.
    pub fn reda(&self) -> String {
        let mut out = String::with_capacity((self.latime + 1) * self.inaltime / 2 * 3);
        for y in (0..self.inaltime).step_by(2) {
            for x in 0..self.latime {
                let sus = self.vie(x, y);
                let jos = y + 1 < self.inaltime && self.vie(x, y + 1);
                out.push(match (sus, jos) {
                    (true, true) => '█',
                    (true, false) => '▀',
                    (false, true) => '▄',
                    (false, false) => ' ',
                });
            }
            out.push('\n');
        }
        out
    }
}

const PLANOR: &[&str] = &[".O.", "..O", "OOO"];
const NAVA: &[&str] = &[".O..O", "O....", "O...O", "OOOO."];
const RPENTOMINO: &[&str] = &[".OO", "OO.", ".O."];
const GHINDA: &[&str] = &[".O.....", "...O...", "OO..OOO"];
const PULSAR: &[&str] = &[
    "..OOO...OOO..",
    ".............",
    "O....O.O....O",
    "O....O.O....O",
    "O....O.O....O",
    "..OOO...OOO..",
    ".............",
    "..OOO...OOO..",
    "O....O.O....O",
    "O....O.O....O",
    "O....O.O....O",
    ".............",
    "..OOO...OOO..",
];
const TUN: &[&str] = &[
    "........................O...........",
    "......................O.O...........",
    "............OO......OO............OO",
    "...........O...O....OO............OO",
    "OO........O.....O...OO..............",
    "OO........O...O.OO....O.O...........",
    "..........O.....O.......O...........",
    "...........O...O....................",
    "............OO......................",
];

fn eroare(mesaj: &str) -> ! {
    eprintln!("eroare: {mesaj}");
    eprintln!(
        "utilizare: viata [--latime N] [--inaltime N] [--generatii N] [--pauza MS] \
         [--tipar planor|nava|pulsar|rpentomino|ghinda|tun|aleatoriu] [--samanta N] \
         [--regula B3/S23] [--rle FIȘIER] [--exporta] [--hashlife N]\n           viata check-update   (verifică manual, prin api.github.com, dacă există o versiune nouă)"
    );
    process::exit(2);
}

fn main() {
    if let Some(cod) = actualizare::din_argumente(env!("CARGO_PKG_VERSION")) {
        process::exit(cod);
    }
    let (mut latime, mut inaltime) = (80usize, 44usize);
    let (mut generatii, mut pauza, mut samanta) = (0u64, 80u64, 20261209u64);
    let mut tipar = String::from("tun");
    let (mut regula, mut fisier_rle, mut exporta) = (None::<String>, None::<String>, false);
    let mut hashlife_gen = None::<u128>;

    let mut args = env::args().skip(1);
    while let Some(a) = args.next() {
        let mut val = || {
            args.next()
                .unwrap_or_else(|| eroare(&format!("lipsește valoarea pentru {a}")))
        };
        let numar = |v: String| {
            v.parse::<u64>()
                .unwrap_or_else(|_| eroare(&format!("număr invalid: {v}")))
        };
        match a.as_str() {
            "--latime" => latime = numar(val()) as usize,
            "--inaltime" => inaltime = numar(val()) as usize,
            "--generatii" => generatii = numar(val()),
            "--pauza" => pauza = numar(val()),
            "--samanta" => samanta = numar(val()),
            "--tipar" => tipar = val(),
            "--regula" => regula = Some(val()),
            "--rle" => fisier_rle = Some(val()),
            "--exporta" => exporta = true,
            "--hashlife" => {
                let v = val();
                hashlife_gen = Some(
                    v.parse::<u128>()
                        .unwrap_or_else(|_| eroare(&format!("număr invalid: {v}"))),
                );
            }
            "-h" | "--help" => eroare("ajutor"),
            _ => eroare(&format!("argument necunoscut: {a}")),
        }
    }
    if latime == 0 || inaltime == 0 {
        eroare("lățimea și înălțimea trebuie să fie pozitive");
    }

    let rle = fisier_rle.map(|cale| {
        let text = fs::read_to_string(&cale)
            .unwrap_or_else(|e| eroare(&format!("nu pot citi {cale}: {e}")));
        din_rle(&text).unwrap_or_else(|e| eroare(&e))
    });
    if let Some(t) = &rle {
        latime = latime.max(t.latime + 4);
        inaltime = inaltime.max(t.inaltime + 4);
    }
    let mut lume = Lume::noua(latime, inaltime);
    let text_regula = regula.or_else(|| rle.as_ref().and_then(|t| t.regula.clone()));
    if let Some(r) = text_regula {
        lume = lume.cu_regula(&r).unwrap_or_else(|e| eroare(&e));
    }
    if let Some(t) = &rle {
        let (ox, oy) = ((latime - t.latime) / 2, (inaltime - t.inaltime) / 2);
        for &(x, y) in &t.celule {
            lume.seteaza((ox + x) as i64, (oy + y) as i64, true);
        }
        tipar = String::from("rle");
    }
    match tipar.as_str() {
        "rle" => {}
        "planor" => lume.plaseaza_centrat(PLANOR),
        "nava" => lume.plaseaza_centrat(NAVA),
        "pulsar" => lume.plaseaza_centrat(PULSAR),
        "rpentomino" => lume.plaseaza_centrat(RPENTOMINO),
        "ghinda" => lume.plaseaza_centrat(GHINDA),
        "tun" => lume.plaseaza(TUN, 2, 2),
        "aleatoriu" => lume.aleatoriu(samanta, 28),
        alt => eroare(&format!("tipar necunoscut: {alt}")),
    }

    if let Some(n) = hashlife_gen {
        // univers nemărginit: pornește de la celulele vii ale tiparului ales
        let celule: Vec<(i64, i64)> = (0..lume.inaltime)
            .flat_map(|y| (0..lume.latime).map(move |x| (x, y)))
            .filter(|&(x, y)| lume.vie(x, y))
            .map(|(x, y)| (x as i64, y as i64))
            .collect();
        let t = Instant::now();
        let mut h = hashlife::HashLife::nou(&celule, lume.nastere, lume.supravietuire);
        h.avanseaza(n);
        println!(
            "regula {} · generația {} · populație {} · {} noduri · {:.3} s",
            lume.regula(),
            h.generatie,
            h.populatie(),
            h.numar_noduri(),
            t.elapsed().as_secs_f64()
        );
        if exporta {
            match h.celule(200_000) {
                Some(c) if !c.is_empty() => {
                    let (w, hh) = (
                        c.iter().map(|p| p.0).max().unwrap() + 1,
                        c.iter().map(|p| p.1).max().unwrap() + 1,
                    );
                    if w.max(hh) <= 4000 {
                        let mut l = Lume::noua(w as usize, hh as usize)
                            .cu_regula(&lume.regula())
                            .unwrap();
                        for (x, y) in c {
                            l.seteaza(x as i64, y as i64, true);
                        }
                        println!("{}", l.la_rle());
                    } else {
                        println!("tiparul se întinde pe {w}×{hh} celule, prea mult pentru export");
                    }
                }
                _ => println!("prea multe celule (sau niciuna) pentru export"),
            }
        }
        return;
    }
    if exporta {
        for _ in 0..generatii {
            lume = lume.pas();
        }
        println!("{}", lume.la_rle());
        return;
    }
    let stdout = io::stdout();
    let mut out = stdout.lock();
    let _ = write!(out, "\x1b[2J\x1b[?25l"); // șterge ecranul, ascunde cursorul
    let mut g = 0u64;
    loop {
        let cadru = format!(
            "\x1b[H{}generația {g}  ·  celule vii {}  ·  Ctrl+C pentru ieșire\x1b[K\n",
            lume.reda(),
            lume.populatie()
        );
        if out
            .write_all(cadru.as_bytes())
            .and_then(|_| out.flush())
            .is_err()
        {
            break;
        }
        if generatii != 0 && g >= generatii {
            break;
        }
        thread::sleep(Duration::from_millis(pauza));
        lume = lume.pas();
        g += 1;
    }
    let _ = write!(out, "\x1b[?25h");
}

#[cfg(test)]
mod teste {
    use super::*;

    fn din(tipar: &[&str], w: usize, h: usize, ox: i64, oy: i64) -> Lume {
        let mut l = Lume::noua(w, h);
        l.plaseaza(tipar, ox, oy);
        l
    }

    #[test]
    fn blocul_este_stabil() {
        let l = din(&["OO", "OO"], 6, 6, 2, 2);
        assert_eq!(l.pas(), l);
    }

    #[test]
    fn semaforul_oscileaza_cu_perioada_2() {
        let oriz = din(&["OOO"], 5, 5, 1, 2);
        let vert = din(&["O", "O", "O"], 5, 5, 2, 1);
        assert_eq!(oriz.pas(), vert);
        assert_eq!(vert.pas(), oriz);
    }

    #[test]
    fn planorul_se_deplaseaza_diagonal_in_4_generatii() {
        let mut l = din(PLANOR, 12, 12, 1, 1);
        for _ in 0..4 {
            l = l.pas();
        }
        assert_eq!(l, din(PLANOR, 12, 12, 2, 2));
    }

    #[test]
    fn planorul_trece_peste_margine() {
        let mut l = din(PLANOR, 8, 8, 0, 0);
        for _ in 0..32 {
            l = l.pas();
        }
        assert_eq!(l, din(PLANOR, 8, 8, 0, 0));
    }

    #[test]
    fn pulsarul_are_perioada_3() {
        let l = din(PULSAR, 17, 17, 2, 2);
        let l3 = l.pas().pas().pas();
        assert_ne!(l.pas(), l);
        assert_eq!(l3, l);
    }

    #[test]
    fn tunul_produce_planoare() {
        let mut l = din(TUN, 80, 60, 2, 2);
        let initial = l.populatie();
        for _ in 0..60 {
            l = l.pas();
        }
        assert_eq!(initial, 36);
        assert_eq!(l.populatie(), 36 + 2 * 5); // două planoare emise la generația 60
    }

    #[test]
    fn rle_citeste_planorul_si_face_drum_intors() {
        let t = din_rle("#N Glider\nx = 3, y = 3, rule = B3/S23\nbob$2bo$3o!").unwrap();
        let mut l = Lume::noua(12, 12);
        for &(x, y) in &t.celule {
            l.seteaza(1 + x as i64, 1 + y as i64, true);
        }
        assert_eq!(l, din(PLANOR, 12, 12, 1, 1));
        assert_eq!(t.regula.as_deref(), Some("B3/S23"));
        let tun = din(TUN, 60, 30, 11, 7);
        let text = tun.la_rle();
        assert!(text.starts_with("x = 36, y = 9, rule = B3/S23\n24bo$22bobo$12b2o6b2o12b2o$"));
        let inapoi = din_rle(&text).unwrap();
        let mut l2 = Lume::noua(60, 30);
        for &(x, y) in &inapoi.celule {
            l2.seteaza(11 + x as i64, 7 + y as i64, true);
        }
        assert_eq!(l2, tun);
    }

    #[test]
    fn regula_highlife_naste_si_la_sase_vecini() {
        let l = Lume::noua(8, 8).cu_regula("b36/s23").unwrap();
        assert_eq!(l.regula(), "B36/S23");
        assert!(citeste_regula("B3S23").is_err());
        // sase vecini vii în jurul unei celule moarte: se naște doar în HighLife
        let forma = ["OOO", "O.O", "O.."];
        let mut hl = l.clone();
        hl.plaseaza(&forma, 2, 2);
        let mut conway = Lume::noua(8, 8);
        conway.plaseaza(&forma, 2, 2);
        assert!(hl.pas().vie(3, 3));
        assert!(!conway.pas().vie(3, 3));
    }

    fn hl(tipar: &[&str]) -> hashlife::HashLife {
        let l = din(tipar, 64, 64, 10, 10);
        let c: Vec<(i64, i64)> = (0..64)
            .flat_map(|y| (0..64).map(move |x| (x, y)))
            .filter(|&(x, y)| l.vie(x as usize, y as usize))
            .collect();
        hashlife::HashLife::nou(&c, l.nastere, l.supravietuire)
    }

    #[test]
    fn hashlife_r_pentomino_se_stabilizeaza_la_116() {
        // rezultat clasic: R-pentomino se liniștește după 1103 generații, cu 116 celule (planoare incluse)
        let mut h = hl(RPENTOMINO);
        h.avanseaza(1103);
        assert_eq!(h.populatie(), 116);
        h.avanseaza(1_000_000);
        assert_eq!(h.populatie(), 116);
    }

    #[test]
    fn hashlife_coincide_cu_motorul_simplu() {
        let mut naiv = din(RPENTOMINO, 200, 200, 100, 100);
        for pas in [1u128, 2, 5, 16, 37] {
            let mut h = hl(RPENTOMINO);
            let total: u128 = pas;
            h.avanseaza(total);
            let mut l = din(RPENTOMINO, 200, 200, 100, 100);
            for _ in 0..total {
                l = l.pas();
            }
            assert_eq!(
                h.populatie() as usize,
                l.populatie(),
                "la generația {total}"
            );
            naiv = l;
        }
        let c = hl(RPENTOMINO);
        let _ = (naiv, c);
    }

    #[test]
    fn hashlife_tunul_la_treizeci_de_miliarde() {
        // tunul emite un planor de 5 celule la fiecare 30 de generații
        let mut h = hl(TUN);
        h.avanseaza(3000);
        assert_eq!(h.populatie(), 36 + 5 * 100);
        let mut h = hl(TUN);
        h.avanseaza(30_000_000_000);
        assert_eq!(h.populatie(), 36 + 5 * 1_000_000_000);
    }

    #[test]
    fn celula_singura_moare() {
        let l = din(&["O"], 4, 4, 1, 1);
        assert_eq!(l.pas().populatie(), 0);
    }
}
