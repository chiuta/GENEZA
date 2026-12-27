// SPDX-License-Identifier: Apache-2.0
//! Atlasul ciocnirilor: toate întâlnirile dintre două planoare ale regulii Life 5766
//! (supraviețuire 5–7, naștere 6, 26 de vecini), pe o grilă nemărginită.
//!
//! Primul planor stă în origine, în faza 0. Al doilea trece prin toate cele 48 de orientări,
//! prin toate fazele și prin toate decalajele laterale dintr-o fereastră. Fiecare întâlnire este
//! rulată până se liniștește și apoi clasată: ratare, anihilare, resturi stabile, planoare care pleacă.
//!
//! Utilizare: ciocniri [--fereastra L] [--generatii G] [--json FIȘIER] [--fire T]

use std::collections::BTreeMap;
use std::{env, process, thread};

type P = (i32, i32, i32);

/// Planorul de 10 celule găsit de `planor3d` (aceeași formă ca în pagina HTML).
const PLANOR: [P; 10] = [
    (0, 0, 0),
    (0, 1, 0),
    (1, 0, 0),
    (1, 0, 2),
    (1, 1, 0),
    (1, 1, 2),
    (2, 0, 0),
    (2, 0, 1),
    (2, 1, 0),
    (2, 1, 1),
];

fn cheie(p: P) -> u64 {
    (((p.0 + 2048) as u64) << 24 | ((p.1 + 2048) as u64) << 12 | (p.2 + 2048) as u64) << 1
}
fn din_cheie(k: u64) -> P {
    let k = k >> 1;
    (
        ((k >> 24) & 4095) as i32 - 2048,
        ((k >> 12) & 4095) as i32 - 2048,
        (k & 4095) as i32 - 2048,
    )
}

/// O generație pe o grilă nemărginită: fiecare celulă vie își anunță cei 26 de vecini, apoi se numără anunțurile.
fn pas(vii: &[P], tampon: &mut Vec<u64>) -> Vec<P> {
    tampon.clear();
    for &(x, y, z) in vii {
        for dx in -1..=1 {
            for dy in -1..=1 {
                for dz in -1..=1 {
                    let k = cheie((x + dx, y + dy, z + dz));
                    // bitul 0 marchează celula însăși; restul sunt anunțuri către vecini
                    tampon.push(if dx == 0 && dy == 0 && dz == 0 {
                        k | 1
                    } else {
                        k
                    });
                }
            }
        }
    }
    tampon.sort_unstable();
    let mut out = Vec::with_capacity(vii.len());
    let mut i = 0;
    while i < tampon.len() {
        let k = tampon[i] >> 1;
        let (mut n, mut viu) = (0, false);
        while i < tampon.len() && tampon[i] >> 1 == k {
            if tampon[i] & 1 == 1 {
                viu = true;
            } else {
                n += 1;
            }
            i += 1;
        }
        if (viu && (5..=7).contains(&n)) || (!viu && n == 6) {
            out.push(din_cheie(k << 1));
        }
    }
    out
}

fn normalizeaza(v: &[P]) -> (Vec<P>, P) {
    let m = (
        v.iter().map(|c| c.0).min().unwrap(),
        v.iter().map(|c| c.1).min().unwrap(),
        v.iter().map(|c| c.2).min().unwrap(),
    );
    let mut f: Vec<P> = v
        .iter()
        .map(|c| (c.0 - m.0, c.1 - m.1, c.2 - m.2))
        .collect();
    f.sort_unstable();
    (f, m)
}

/// Insule: celule la cel mult 3 pași una de alta (peste această distanță nu se pot influența într-o generație sau două).
fn insule(v: &[P]) -> Vec<Vec<P>> {
    let mut vazut = vec![false; v.len()];
    let mut out = Vec::new();
    for s in 0..v.len() {
        if vazut[s] {
            continue;
        }
        vazut[s] = true;
        let (mut comp, mut coada) = (vec![v[s]], vec![s]);
        while let Some(i) = coada.pop() {
            for j in 0..v.len() {
                if !vazut[j]
                    && (v[j].0 - v[i].0).abs() <= 3
                    && (v[j].1 - v[i].1).abs() <= 3
                    && (v[j].2 - v[i].2).abs() <= 3
                {
                    vazut[j] = true;
                    comp.push(v[j]);
                    coada.push(j);
                }
            }
        }
        out.push(comp);
    }
    out
}

/// O insulă luată singură: Some(deplasare) dacă își reia forma în cel mult 8 generații (zero = rest stabil).
fn soarta(comp: &[P], tampon: &mut Vec<u64>) -> Option<P> {
    let (f0, m0) = normalizeaza(comp);
    let mut c = comp.to_vec();
    for _ in 0..8 {
        c = pas(&c, tampon);
        if c.is_empty() {
            return None;
        }
        if c.len() == f0.len() {
            let (f, m) = normalizeaza(&c);
            if f == f0 {
                return Some((m.0 - m0.0, m.1 - m0.1, m.2 - m0.2));
            }
        }
    }
    None
}

fn transforma(v: &[P], perm: [usize; 3], semne: u8) -> Vec<P> {
    v.iter()
        .map(|c| {
            let a = [c.0, c.1, c.2];
            let q = [a[perm[0]], a[perm[1]], a[perm[2]]];
            (
                if semne & 1 == 1 { -q[0] } else { q[0] },
                if semne & 2 == 2 { -q[1] } else { q[1] },
                if semne & 4 == 4 { -q[2] } else { q[2] },
            )
        })
        .collect()
}

#[derive(Clone, PartialEq, Eq, PartialOrd, Ord, Debug)]
enum Rezultat {
    Ratare,
    Anihilare,
    Resturi(usize),
    /// (planoare care pleacă, celule de resturi stabile)
    Planoare(usize, usize),
    Nelamurit,
}
impl Rezultat {
    fn nume(&self) -> String {
        match self {
            Rezultat::Ratare => "trec fără să se atingă".into(),
            Rezultat::Anihilare => "anihilare completă".into(),
            Rezultat::Resturi(n) => format!("doar resturi stabile ({n} celule)"),
            Rezultat::Planoare(g, 0) => format!(
                "{g} planor{} și nimic altceva",
                if *g == 1 { "" } else { "e" }
            ),
            Rezultat::Planoare(g, n) => format!(
                "{g} planor{} și resturi stabile ({n} celule)",
                if *g == 1 { "" } else { "e" }
            ),
            Rezultat::Nelamurit => "încă activ la sfârșitul rulării".into(),
        }
    }
}

/// Întoarce rezultatul și, dacă a rămas exact un planor fără resturi, viteza lui pe perioadă.
fn ruleaza(
    a: &[P],
    b: &[P],
    va: P,
    vb: P,
    generatii: u32,
    tampon: &mut Vec<u64>,
) -> (Rezultat, Option<P>, Option<P>) {
    let mut c: Vec<P> = a.iter().chain(b.iter()).copied().collect();
    c.sort_unstable();
    c.dedup();
    for t in 1..=generatii {
        c = pas(&c, tampon);
        if c.is_empty() {
            return (Rezultat::Anihilare, None, None);
        }
        if c.len() > 400 {
            return (Rezultat::Nelamurit, None, None);
        }
        if t < 40 || t % 4 != 0 {
            continue;
        }
        // zbor liber: unde ar fi cele două planoare dacă nu s-ar fi întâlnit
        let k = (t / 4) as i32;
        let mut liber: Vec<P> = a
            .iter()
            .map(|p| (p.0 + k * va.0, p.1 + k * va.1, p.2 + k * va.2))
            .chain(
                b.iter()
                    .map(|p| (p.0 + k * vb.0, p.1 + k * vb.1, p.2 + k * vb.2)),
            )
            .collect();
        liber.sort_unstable();
        if liber == c {
            return (Rezultat::Ratare, None, None);
        }
        let (mut planoare, mut resturi, mut gata, mut viteza) = (0, 0, true, None::<P>);
        for ins in insule(&c) {
            match soarta(&ins, tampon) {
                Some((0, 0, 0)) => resturi += ins.len(),
                Some(v) => {
                    planoare += 1;
                    viteza = Some(v);
                }
                None => {
                    gata = false;
                    break;
                }
            }
        }
        if gata {
            if planoare == 1 && resturi == 0 {
                // deplasarea supraviețuitorului față de zborul liber al planorului cu aceeași viteză, dacă are aceeași formă în aceeași fază
                let zbor = |g: &[P], v: P| -> Vec<P> {
                    g.iter()
                        .map(|p| (p.0 + k * v.0, p.1 + k * v.1, p.2 + k * v.2))
                        .collect()
                };
                let (fc, mc) = normalizeaza(&c);
                let de = |g: &[P], v: P| {
                    let (ff, mf) = normalizeaza(&zbor(g, v));
                    if ff == fc {
                        Some((mc.0 - mf.0, mc.1 - mf.1, mc.2 - mf.2))
                    } else {
                        None
                    }
                };
                let dep = if viteza == Some(va) {
                    de(a, va)
                } else {
                    de(b, vb)
                };
                return (
                    Rezultat::Planoare(1, 0),
                    viteza,
                    dep.or(Some((i32::MAX, 0, 0))),
                );
            }
            return if planoare == 0 {
                (Rezultat::Resturi(resturi), None, None)
            } else {
                (Rezultat::Planoare(planoare, resturi), None, None)
            };
        }
    }
    (Rezultat::Nelamurit, None, None)
}

fn main() {
    if let Some(cod) = actualizare::din_argumente(env!("CARGO_PKG_VERSION")) {
        process::exit(cod);
    }
    let (mut fereastra, mut generatii, mut fire, mut json) = (5i32, 200u32, 2usize, None::<String>);
    let mut args = env::args().skip(1);
    let fail = |m: &str| -> ! {
        eprintln!("eroare: {m}\nutilizare: ciocniri [--fereastra L] [--generatii G] [--json FIȘIER] [--fire T]\n           ciocniri check-update");
        process::exit(2)
    };
    while let Some(a) = args.next() {
        let mut val = || args.next().unwrap_or_else(|| fail("valoare lipsă"));
        match a.as_str() {
            "--fereastra" => fereastra = val().parse().unwrap_or_else(|_| fail("număr invalid")),
            "--generatii" => generatii = val().parse().unwrap_or_else(|_| fail("număr invalid")),
            "--fire" => {
                fire = val()
                    .parse::<usize>()
                    .unwrap_or_else(|_| fail("număr invalid"))
                    .max(1)
            }
            "--json" => json = Some(val()),
            _ => fail(&format!("argument necunoscut: {a}")),
        }
    }
    let mut tampon = Vec::new();
    // fazele planorului de bază și viteza lui pe perioadă
    let mut faze = vec![PLANOR.to_vec()];
    for _ in 0..3 {
        let urm = pas(faze.last().unwrap(), &mut tampon);
        faze.push(urm);
    }
    let dupa = pas(faze.last().unwrap(), &mut tampon);
    let (f0, m0) = normalizeaza(&PLANOR);
    let (f4, m4) = normalizeaza(&dupa);
    if f0 != f4 {
        fail("forma de bază nu este un planor de perioadă 4");
    }
    let v0 = (m4.0 - m0.0, m4.1 - m0.1, m4.2 - m0.2);
    println!("Planorul de bază: 10 celule, perioadă 4, viteză {v0:?} pe perioadă.");

    const PERM: [[usize; 3]; 6] = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ];
    // (orientare, fază) distincte ale celui de-al doilea planor, cu viteza fiecăreia
    let mut variante: Vec<(Vec<P>, P)> = Vec::new();
    for perm in PERM {
        for semne in 0..8u8 {
            let vb = transforma(&[v0], perm, semne)[0];
            for faza in &faze {
                let (f, _) = normalizeaza(&transforma(faza, perm, semne));
                if !variante.iter().any(|x| x.0 == f && x.1 == vb) {
                    variante.push((f, vb));
                }
            }
        }
    }
    let a: Vec<P> = PLANOR.to_vec();
    let mut cazuri: Vec<(usize, P)> = Vec::new();
    let mut paralele = 0usize;
    for (k, (_, vb)) in variante.iter().enumerate() {
        let u = (vb.0 - v0.0, vb.1 - v0.1, vb.2 - v0.2);
        if u == (0, 0, 0) {
            paralele += 1;
            continue;
        }
        // axa pe care se apropie cel mai repede: acolo decalajul doar mută momentul întâlnirii
        let um = [u.0.abs(), u.1.abs(), u.2.abs()];
        let ax = (0..3).max_by_key(|&i| um[i]).unwrap();
        for d0 in -fereastra..=fereastra {
            for d1 in -fereastra..=fereastra {
                for d2 in 0..um[ax] {
                    let mut lat = [0i32; 3];
                    lat[ax] = d2;
                    lat[(ax + 1) % 3] = d0;
                    lat[(ax + 2) % 3] = d1;
                    // al doilea planor pornește la trei perioade distanță, pe direcția din care vine
                    cazuri.push((k, (lat[0] - 3 * u.0, lat[1] - 3 * u.1, lat[2] - 3 * u.2)));
                }
            }
        }
    }
    println!("{} variante ale celui de-al doilea planor ({} merg paralel cu primul și sunt sărite), {} întâlniri de rulat.", variante.len(), paralele, cazuri.len());

    #[allow(clippy::type_complexity)]
    let rezultate: Vec<(usize, P, Rezultat, Option<P>, Option<P>)> = thread::scope(|sc| {
        let h: Vec<_> = (0..fire)
            .map(|t| {
                let (cazuri, variante, a) = (&cazuri, &variante, &a);
                sc.spawn(move || {
                    let mut tampon = Vec::new();
                    cazuri
                        .iter()
                        .skip(t)
                        .step_by(fire)
                        .map(|&(k, d)| {
                            let b: Vec<P> = variante[k]
                                .0
                                .iter()
                                .map(|p| (p.0 + d.0, p.1 + d.1, p.2 + d.2))
                                .collect();
                            {
                                let (r, v, dp) =
                                    ruleaza(a, &b, v0, variante[k].1, generatii, &mut tampon);
                                (k, d, r, v, dp)
                            }
                        })
                        .collect::<Vec<_>>()
                })
            })
            .collect();
        h.into_iter()
            .flat_map(|x| x.join().expect("fir căzut"))
            .collect()
    });

    // tabelul reacțiilor, pe unghiul dintre direcțiile de mers
    let unghi = |vb: P| -> i32 {
        let dot = (vb.0 * v0.0 + vb.1 * v0.1 + vb.2 * v0.2) as f64;
        let n = ((v0.0 * v0.0 + v0.1 * v0.1 + v0.2 * v0.2) as f64).sqrt()
            * ((vb.0 * vb.0 + vb.1 * vb.1 + vb.2 * vb.2) as f64).sqrt();
        (dot / n).clamp(-1.0, 1.0).acos().to_degrees().round() as i32
    };
    let mut tabel: BTreeMap<i32, BTreeMap<Rezultat, usize>> = BTreeMap::new();
    let mut exemple: BTreeMap<Rezultat, (usize, P)> = BTreeMap::new();
    for (k, d, r, _, _) in &rezultate {
        *tabel
            .entry(unghi(variante[*k].1))
            .or_default()
            .entry(r.clone())
            .or_default() += 1;
        // exemplul păstrat este cel mai apropiat de o ciocnire frontală (decalaj lateral minim)
        let marime = |d: &P| d.0.abs() + d.1.abs() + d.2.abs();
        if exemple.get(r).is_none_or(|e| marime(d) < marime(&e.1)) {
            exemple.insert(r.clone(), (*k, *d));
        }
    }
    let total = rezultate.len().max(1);
    let atinse = rezultate.iter().filter(|x| x.2 != Rezultat::Ratare).count();
    println!("\nDin {total} întâlniri, {atinse} sunt ciocniri adevărate. Clasarea lor:");
    let mut pe_fel: BTreeMap<String, usize> = BTreeMap::new();
    for (_, _, r, _, _) in &rezultate {
        let fel = match r {
            Rezultat::Ratare => continue,
            Rezultat::Anihilare => "anihilare completă".to_string(),
            Rezultat::Resturi(_) => "doar resturi stabile".to_string(),
            Rezultat::Planoare(g, 0) => format!("{g} planor(e), fără resturi"),
            Rezultat::Planoare(g, _) => format!("{g} planor(e) și resturi"),
            Rezultat::Nelamurit => "încă activ".to_string(),
        };
        *pe_fel.entry(fel).or_default() += 1;
    }
    for (fel, n) in &pe_fel {
        println!(
            "  {:<32} {:>6}  ({:.1}%)",
            fel,
            n,
            *n as f64 / atinse.max(1) as f64 * 100.0
        );
    }
    println!(
        "\nPe unghiul dintre direcții (grade): ciocniri / anihilări / cu cel puțin un planor rămas"
    );
    for (u, m) in &tabel {
        let c: usize = m
            .iter()
            .filter(|x| *x.0 != Rezultat::Ratare)
            .map(|x| *x.1)
            .sum();
        let an = m.get(&Rezultat::Anihilare).copied().unwrap_or(0);
        let pl: usize = m
            .iter()
            .filter(|x| matches!(x.0, Rezultat::Planoare(..)))
            .map(|x| *x.1)
            .sum();
        println!("  {u:>4}°  {c:>6} / {an:>6} / {pl:>6}");
    }
    println!("\nReacții distincte: {}", exemple.len());
    for (r, (k, d)) in &exemple {
        println!("  {:<48} exemplu: varianta {k}, decalaj {d:?}", r.nume());
    }
    // un singur planor fără resturi: continuă unul dintre cei doi, se întoarce înapoi sau pleacă pe altă direcție (redirecționare)
    let neg = |v: P| (-v.0, -v.1, -v.2);
    let fel = |k: usize, v: P, dp: Option<P>| -> &'static str {
        let vb = variante[k].1;
        let fara = if v == v0 {
            "planorul de bază"
        } else if v == vb {
            "al doilea planor"
        } else if v == neg(v0) || v == neg(vb) {
            return "se întoarce înapoi";
        } else {
            return "pleacă pe altă direcție";
        };
        match (fara, dp) {
            ("planorul de bază", Some((0, 0, 0))) => "continuă planorul de bază neatins",
            ("al doilea planor", Some((0, 0, 0))) => "continuă al doilea planor neatins",
            (_, Some((x, _, _))) if x == i32::MAX => {
                "continuă un planor cu altă fază (întârziat sau avansat)"
            }
            ("planorul de bază", _) => "planorul de bază continuă deplasat",
            _ => "al doilea planor continuă deplasat",
        }
    };
    let mut pe_fel_unul: BTreeMap<&str, usize> = BTreeMap::new();
    for (k, _, _, v, dp) in &rezultate {
        if let Some(v) = v {
            *pe_fel_unul.entry(fel(*k, *v, *dp)).or_default() += 1;
        }
    }
    println!("\nCiocniri care lasă exact un planor și nimic altceva:");
    for (f, n) in &pe_fel_unul {
        println!("  {f:<32} {n}");
    }
    if let Some(cale) = json {
        // pentru pagina HTML: câte un exemplu din fiecare reacție, cu celulele celor două planoare
        let mut s = format!("{{\"total\":{total},\"ciocniri\":{atinse},\"reactii\":[");
        for (i, (r, (k, d))) in exemple
            .iter()
            .filter(|e| *e.0 != Rezultat::Ratare)
            .enumerate()
        {
            let b: Vec<String> = variante[*k]
                .0
                .iter()
                .map(|p| format!("[{},{},{}]", p.0 + d.0, p.1 + d.1, p.2 + d.2))
                .collect();
            let n = rezultate.iter().filter(|x| x.2 == *r).count();
            s += &format!(
                "{}{{\"n\":\"{}\",\"c\":{},\"b\":[{}]}}",
                if i > 0 { "," } else { "" },
                r.nume(),
                n,
                b.join(",")
            );
        }
        // pentru fiecare fel de rezultat cu un singur planor, până la 6 exemple cu decalaj mic și viteze rezultate diferite
        s += "],\"reflectoare\":{\"fel\":[";
        let mut primul = true;
        for (f, n) in &pe_fel_unul {
            if !primul {
                s += ",";
            }
            primul = false;
            #[allow(clippy::type_complexity)]
            let mut ex: Vec<&(usize, P, Rezultat, Option<P>, Option<P>)> = rezultate
                .iter()
                .filter(|x| x.3.is_some_and(|v| fel(x.0, v, x.4) == *f))
                .collect();
            ex.sort_by_key(|x| (x.1 .0.abs() + x.1 .1.abs() + x.1 .2.abs(), x.0));
            let mut vazute: Vec<P> = Vec::new();
            let mut lista: Vec<String> = Vec::new();
            for x in ex {
                let v = x.3.unwrap();
                if vazute.contains(&v) {
                    continue;
                }
                vazute.push(v);
                let b: Vec<String> = variante[x.0]
                    .0
                    .iter()
                    .map(|p| format!("[{},{},{}]", p.0 + x.1 .0, p.1 + x.1 .1, p.2 + x.1 .2))
                    .collect();
                lista.push(format!(
                    "{{\"v\":[{},{},{}],\"b\":[{}]}}",
                    v.0,
                    v.1,
                    v.2,
                    b.join(",")
                ));
                if lista.len() == 6 {
                    break;
                }
            }
            s += &format!("{{\"n\":\"{f}\",\"c\":{n},\"ex\":[{}]}}", lista.join(","));
        }
        s += "]}}";
        if let Err(e) = std::fs::write(&cale, s) {
            fail(&format!("nu pot scrie {cale}: {e}"));
        }
    }
}
