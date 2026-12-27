// SPDX-License-Identifier: Apache-2.0
//! Căutare clean-room de planoare într-un automat celular 3D pe grilă cubică
//! (26 de vecini). Implicit regula „Life 5766” a lui Carter Bays: o celulă vie
//! supraviețuiește cu 5–7 vecini, una moartă se naște cu exact 6.
//!
//! Metoda: supe aleatoare mici, lăsate să evolueze; fiecare rămășiță izolată
//! este mutată într-un univers gol și testată: dacă își reia forma în alt loc,
//! este un planor.
//!
//! Utilizare: planor3d [--incercari N] [--samanta S] [--regula 5766] [--fire T] [--toate]
//!           [--atlas FIȘIER.csv]   (aceeași căutare peste 250 de reguli; --incercari este atunci pe regulă)
//!           [--polar R] [--generatii G]   (caută pe grila polară cu forfecare kepleriană din Viața 3D, în jurul
//!           inelului R; tiparele sunt judecate abia după G generații, ca forfecarea să apuce să conteze)

use std::collections::{BTreeSet, HashSet};
use std::{env, process, thread};

const N: usize = 20;
const V: usize = N * N * N;

#[derive(Clone, Copy)]
struct Regula {
    s_lo: u8,
    s_hi: u8,
    b_lo: u8,
    b_hi: u8,
}

fn idx(x: usize, y: usize, z: usize) -> usize {
    (z * N + y) * N + x
}

/// O generație pe tor, cu numărarea vecinilor prin trei sume separabile.
fn pas(c: &[u8], r: Regula, a: &mut [u8], b: &mut [u8]) -> Vec<u8> {
    for z in 0..N {
        for y in 0..N {
            for x in 0..N {
                a[idx(x, y, z)] =
                    c[idx((x + N - 1) % N, y, z)] + c[idx(x, y, z)] + c[idx((x + 1) % N, y, z)];
            }
        }
    }
    for z in 0..N {
        for y in 0..N {
            for x in 0..N {
                b[idx(x, y, z)] =
                    a[idx(x, (y + N - 1) % N, z)] + a[idx(x, y, z)] + a[idx(x, (y + 1) % N, z)];
            }
        }
    }
    let mut out = vec![0u8; V];
    for z in 0..N {
        for y in 0..N {
            for x in 0..N {
                let i = idx(x, y, z);
                let n = b[idx(x, y, (z + N - 1) % N)] + b[i] + b[idx(x, y, (z + 1) % N)] - c[i];
                out[i] = if c[i] == 1 {
                    (n >= r.s_lo && n <= r.s_hi) as u8
                } else {
                    (n >= r.b_lo && n <= r.b_hi) as u8
                };
            }
        }
    }
    out
}

fn vii(c: &[u8]) -> Vec<(i32, i32, i32)> {
    let mut v = Vec::new();
    for z in 0..N {
        for y in 0..N {
            for x in 0..N {
                if c[idx(x, y, z)] == 1 {
                    v.push((x as i32, y as i32, z as i32));
                }
            }
        }
    }
    v
}

type Forma = BTreeSet<(i32, i32, i32)>;

fn normalizeaza(v: &[(i32, i32, i32)]) -> (Forma, (i32, i32, i32)) {
    let m = (
        v.iter().map(|c| c.0).min().unwrap(),
        v.iter().map(|c| c.1).min().unwrap(),
        v.iter().map(|c| c.2).min().unwrap(),
    );
    (
        v.iter()
            .map(|c| (c.0 - m.0, c.1 - m.1, c.2 - m.2))
            .collect(),
        m,
    )
}

/// Distanța pe tor, cu semn, pe o axă.
fn delta(a: i32, b: i32) -> i32 {
    let n = N as i32;
    let d = (a - b).rem_euclid(n);
    if d > n / 2 {
        d - n
    } else {
        d
    }
}

/// Grupează celulele vii în insule (două celule sunt legate dacă stau la cel mult 2 pași).
fn insule(v: &[(i32, i32, i32)]) -> Vec<Vec<(i32, i32, i32)>> {
    let mut vazut = vec![false; v.len()];
    let mut out = Vec::new();
    for s in 0..v.len() {
        if vazut[s] {
            continue;
        }
        vazut[s] = true;
        // coordonate desfăcute de pe tor, relative la prima celulă
        let mut comp = vec![(0, 0, 0)];
        let mut coada = vec![(s, (0, 0, 0))];
        while let Some((i, p)) = coada.pop() {
            for j in 0..v.len() {
                if vazut[j] {
                    continue;
                }
                let d = (
                    delta(v[j].0, v[i].0),
                    delta(v[j].1, v[i].1),
                    delta(v[j].2, v[i].2),
                );
                if d.0.abs() <= 2 && d.1.abs() <= 2 && d.2.abs() <= 2 {
                    vazut[j] = true;
                    let q = (p.0 + d.0, p.1 + d.1, p.2 + d.2);
                    comp.push(q);
                    coada.push((j, q));
                }
            }
        }
        out.push(comp);
    }
    out
}

/// Testează o insulă singură într-un univers gol: (perioadă, deplasare) dacă e planor.
fn e_planor(
    comp: &[(i32, i32, i32)],
    r: Regula,
    a: &mut [u8],
    b: &mut [u8],
) -> Option<(usize, (i32, i32, i32), Forma)> {
    let (forma, _) = normalizeaza(comp);
    let intindere = forma.iter().map(|c| c.0.max(c.1).max(c.2)).max().unwrap() + 1;
    if intindere > 7 {
        return None;
    }
    let mut c = vec![0u8; V];
    let o = (N as i32 - intindere) / 2;
    for p in &forma {
        c[idx((p.0 + o) as usize, (p.1 + o) as usize, (p.2 + o) as usize)] = 1;
    }
    for per in 1..=8 {
        c = pas(&c, r, a, b);
        let v = vii(&c);
        if v.is_empty() {
            return None;
        }
        if v.len() != forma.len() {
            continue;
        }
        let (f2, m) = normalizeaza(&v);
        if f2 == forma {
            let d = (m.0 - o, m.1 - o, m.2 - o);
            return if d == (0, 0, 0) {
                None
            } else {
                Some((per, d, forma))
            };
        }
    }
    None
}

struct Rng(u64);
impl Rng {
    fn next(&mut self) -> u64 {
        self.0 ^= self.0 << 13;
        self.0 ^= self.0 >> 7;
        self.0 ^= self.0 << 17;
        self.0
    }
}

#[allow(clippy::type_complexity)]
fn cauta(seed: u64, incercari: u64, r: Regula) -> Vec<(u64, usize, (i32, i32, i32), Forma)> {
    let mut rng = Rng(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1);
    let (mut a, mut b) = (vec![0u8; V], vec![0u8; V]);
    let mut gasite = Vec::new();
    for t in 0..incercari {
        let latura = 5 + (rng.next() % 4) as usize;
        let dens = 25 + rng.next() % 30;
        let mut c = vec![0u8; V];
        let o = (N - latura) / 2;
        for z in 0..latura {
            for y in 0..latura {
                for x in 0..latura {
                    if rng.next() % 100 < dens {
                        c[idx(o + x, o + y, o + z)] = 1;
                    }
                }
            }
        }
        for g in 0..36 {
            c = pas(&c, r, &mut a, &mut b);
            if g % 6 != 5 {
                continue;
            }
            let v = vii(&c);
            if v.is_empty() || v.len() > 400 {
                break;
            }
            for comp in insule(&v) {
                if comp.len() < 4 || comp.len() > 40 {
                    continue;
                }
                if let Some((per, d, forma)) = e_planor(&comp, r, &mut a, &mut b) {
                    gasite.push((t, per, d, forma));
                }
            }
            if !gasite.is_empty() {
                break;
            }
        }
    }
    gasite
}

// ---------- Atlasul regulilor: aceeași căutare, peste o familie întreagă de reguli ----------

/// Cele 48 de rotații și oglindiri ale cubului, aplicate unei forme și readuse la origine.
fn orientari(f: &Forma) -> Vec<Vec<(i32, i32, i32)>> {
    const PERM: [[usize; 3]; 6] = [
        [0, 1, 2],
        [0, 2, 1],
        [1, 0, 2],
        [1, 2, 0],
        [2, 0, 1],
        [2, 1, 0],
    ];
    let mut out = Vec::with_capacity(48);
    for p in PERM {
        for semne in 0..8 {
            let v: Vec<(i32, i32, i32)> = f
                .iter()
                .map(|c| {
                    let a = [c.0, c.1, c.2];
                    let q = [a[p[0]], a[p[1]], a[p[2]]];
                    (
                        if semne & 1 == 1 { -q[0] } else { q[0] },
                        if semne & 2 == 2 { -q[1] } else { q[1] },
                        if semne & 4 == 4 { -q[2] } else { q[2] },
                    )
                })
                .collect();
            out.push(normalizeaza(&v).0.into_iter().collect());
        }
    }
    out
}

/// Forma canonică a unui planor: cea mai mică, lexicografic, dintre toate fazele și toate orientările lui.
/// Două planoare cu aceeași formă canonică sunt aceeași specie.
fn canonica(
    forma: &Forma,
    per: usize,
    r: Regula,
    a: &mut [u8],
    b: &mut [u8],
) -> Vec<(i32, i32, i32)> {
    let mut c = vec![0u8; V];
    let o = (N as i32 - 7) / 2;
    for p in forma {
        c[idx((p.0 + o) as usize, (p.1 + o) as usize, (p.2 + o) as usize)] = 1;
    }
    let mut best: Option<Vec<(i32, i32, i32)>> = None;
    for _ in 0..per {
        let (f, _) = normalizeaza(&vii(&c));
        for v in orientari(&f) {
            if best.as_ref().is_none_or(|x| v < *x) {
                best = Some(v);
            }
        }
        c = pas(&c, r, a, b);
    }
    best.unwrap_or_default()
}

/// Parcurge regulile cu supraviețuire s_lo..s_hi (lățime cel mult 4) și naștere b_lo..b_hi (lățime cel mult 2)
/// și scrie, pentru fiecare, câte specii de planoare au ieșit din supe aleatoare.
fn atlas(cale: &str, incercari: u64, samanta: u64, fire: usize) -> std::io::Result<()> {
    use std::io::Write;
    let mut reguli = Vec::new();
    for s_lo in 2..=8u8 {
        for s_hi in s_lo..=(s_lo + 3).min(9) {
            for b_lo in 4..=8u8 {
                for b_hi in b_lo..=(b_lo + 1).min(9) {
                    reguli.push(Regula {
                        s_lo,
                        s_hi,
                        b_lo,
                        b_hi,
                    });
                }
            }
        }
    }
    let randuri: Vec<String> = thread::scope(|sc| {
        let h: Vec<_> = (0..fire)
            .map(|t| {
                let reguli = &reguli;
                sc.spawn(move || {
                    let (mut a, mut b) = (vec![0u8; V], vec![0u8; V]);
                    let mut out = Vec::new();
                    for (k, &r) in reguli.iter().enumerate().skip(t).step_by(fire) {
                        let gasite = cauta(samanta + k as u64, incercari, r);
                        // specii distincte, cu cea mai mică păstrată ca exemplu
                        #[allow(clippy::type_complexity)]
                        let mut specii: Vec<(
                            Vec<(i32, i32, i32)>,
                            usize,
                            (i32, i32, i32),
                            Forma,
                        )> = Vec::new();
                        for (_, per, d, forma) in &gasite {
                            let c = canonica(forma, *per, r, &mut a, &mut b);
                            if !specii.iter().any(|s| s.0 == c) {
                                specii.push((c, *per, *d, forma.clone()));
                            }
                        }
                        specii.sort_by_key(|s| s.0.len());
                        let ex = specii.first().map_or(String::from(",,,,,"), |s| {
                            let f: Vec<String> =
                                s.3.iter()
                                    .map(|c| format!("{}.{}.{}", c.0, c.1, c.2))
                                    .collect();
                            format!(
                                "{},{},{},{},{},{}",
                                s.3.len(),
                                s.1,
                                s.2 .0,
                                s.2 .1,
                                s.2 .2,
                                f.join(" ")
                            )
                        });
                        out.push((
                            k,
                            format!(
                                "{}{}{}{},{},{},{},{}",
                                r.s_lo,
                                r.s_hi,
                                r.b_lo,
                                r.b_hi,
                                incercari,
                                gasite.len(),
                                specii.len(),
                                ex
                            ),
                        ));
                        eprintln!(
                            "regula {}{}{}{}: {} specii",
                            r.s_lo,
                            r.s_hi,
                            r.b_lo,
                            r.b_hi,
                            specii.len()
                        );
                    }
                    out
                })
            })
            .collect();
        let mut tot: Vec<(usize, String)> = h
            .into_iter()
            .flat_map(|x| x.join().expect("fir căzut"))
            .collect();
        tot.sort();
        tot.into_iter().map(|x| x.1).collect()
    });
    let mut f = std::fs::File::create(cale)?;
    writeln!(
        f,
        "regula,incercari,intalniri,specii,celule,perioada,dx,dy,dz,forma"
    )?;
    for r in &randuri {
        writeln!(f, "{r}")?;
    }
    println!(
        "atlas: {} reguli, {} cu planoare → {cale}",
        randuri.len(),
        randuri
            .iter()
            .filter(|r| r.split(',').nth(3) != Some("0"))
            .count()
    );
    Ok(())
}

// ---------- Grila polară cu forfecare (ca în Viața 3D) ----------
const PR: usize = 7; // inele în fereastră
const PS: usize = 32; // sectoare în fereastră (marginile sunt moarte)
const PZ: usize = 11;

fn pidx(k: usize, z: usize, j: usize) -> usize {
    (k * PZ + z) * PS + j
}

/// O generație pe fereastra polară; `sh[k]` = decalajul în sectoare al inelului k față de inelul central.
fn pas_polar(c: &[u8], r: Regula, sh: &[i32; PR]) -> Vec<u8> {
    let mut out = vec![0u8; PR * PZ * PS];
    for k in 0..PR {
        for z in 0..PZ {
            for j in 0..PS {
                let mut n = 0u8;
                for dk in -1i32..=1 {
                    let kk = k as i32 + dk;
                    if kk < 0 || kk >= PR as i32 {
                        continue;
                    }
                    // aceeași poziție unghiulară în inelul vecin
                    let jc = j as i32 + sh[k] - sh[kk as usize];
                    for dz in -1i32..=1 {
                        let zz = z as i32 + dz;
                        if zz < 0 || zz >= PZ as i32 {
                            continue;
                        }
                        for dj in -1i32..=1 {
                            let jj = jc + dj;
                            if jj < 0 || jj >= PS as i32 || (dk == 0 && dz == 0 && dj == 0) {
                                continue;
                            }
                            n += c[pidx(kk as usize, zz as usize, jj as usize)];
                        }
                    }
                }
                let i = pidx(k, z, j);
                out[i] = if c[i] == 1 {
                    (n >= r.s_lo && n <= r.s_hi) as u8
                } else {
                    (n >= r.b_lo && n <= r.b_hi) as u8
                };
            }
        }
    }
    out
}

/// Întoarce (naturi moarte, oscilatoare, planoare) găsite și primul planor, dacă există.
fn cauta_polar(
    seed: u64,
    incercari: u64,
    r: Regula,
    r0: usize,
    generatii: u32,
) -> (u64, u64, u64, Option<String>, u64) {
    let mut rng = Rng(seed.wrapping_mul(0x9E37_79B9_7F4A_7C15) | 1);
    let om: Vec<f64> = (0..PR)
        .map(|k| 7.4 / ((r0 + k - 3 + 2) as f64).powf(1.5))
        .collect();
    let (mut still, mut osc, mut glid, mut first) = (0u64, 0u64, 0u64, None);
    let mut un_inel = 0u64; // naturi moarte care stau într-un singur inel
    for _ in 0..incercari {
        let dens = 30 + rng.next() % 35;
        let (wk, wz, wj) = (
            1 + (rng.next() % 3) as usize,
            2 + (rng.next() % 3) as usize,
            3 + (rng.next() % 4) as usize,
        );
        let mut c = vec![0u8; PR * PZ * PS];
        for k in 0..wk {
            for z in 0..wz {
                for j in 0..wj {
                    if rng.next() % 100 < dens {
                        c[pidx(3 - wk / 2 + k, 4 + z, 13 + j)] = 1;
                    }
                }
            }
        }
        #[allow(clippy::type_complexity)]
        let mut istoric: Vec<(Vec<(i32, i32, i32)>, (i32, i32, i32))> = Vec::new();
        let mut viu = false;
        for t in 0..=generatii {
            let mut sh = [0i32; PR];
            for k in 0..PR {
                sh[k] = ((om[k] - om[3]) * t as f64 + 0.5).floor() as i32;
            }
            // semnătura în coordonate unghiulare comune: (inel, strat, sector + decalaj)
            let mut v = Vec::new();
            for k in 0..PR {
                for z in 0..PZ {
                    for j in 0..PS {
                        if c[pidx(k, z, j)] == 1 {
                            v.push((k as i32, z as i32, j as i32 + sh[k]));
                        }
                    }
                }
            }
            if v.is_empty() || v.len() > 150 {
                viu = false;
                break;
            }
            viu = true;
            let m = (
                v.iter().map(|p| p.0).min().unwrap(),
                v.iter().map(|p| p.1).min().unwrap(),
                v.iter().map(|p| p.2).min().unwrap(),
            );
            let mut f: Vec<_> = v
                .iter()
                .map(|p| (p.0 - m.0, p.1 - m.1, p.2 - m.2))
                .collect();
            f.sort();
            // abia la ultima generație se judecă: tiparul trebuie să fi supraviețuit forfecării până la capăt
            if t == generatii {
                if let Some(pos) = istoric.iter().rposition(|h| h.0 == f) {
                    let (per, vechi) = (istoric.len() - pos, istoric[pos].1);
                    if vechi != m {
                        glid += 1;
                        if first.is_none() {
                            first = Some(format!(
                                "{} celule, perioadă {per}, deplasare {:?}: {:?}",
                                f.len(),
                                (m.0 - vechi.0, m.1 - vechi.1, m.2 - vechi.2),
                                f
                            ));
                        }
                    } else if per == 1 {
                        still += 1;
                        if f.iter().all(|c| c.0 == 0) {
                            un_inel += 1;
                        }
                    } else {
                        osc += 1;
                    }
                }
                break;
            }
            istoric.push((f, m));
            if istoric.len() > 16 {
                istoric.remove(0);
            }
            c = pas_polar(&c, r, &sh);
        }
        let _ = viu;
    }
    (still, osc, glid, first, un_inel)
}

fn main() {
    if let Some(cod) = actualizare::din_argumente(env!("CARGO_PKG_VERSION")) {
        process::exit(cod);
    }
    let (mut incercari, mut samanta, mut fire, mut toate) = (4000u64, 1u64, 4usize, false);
    let mut polar = None::<usize>;
    let mut generatii = 40u32;
    let mut atlas_cale = None::<String>;
    let mut r = Regula {
        s_lo: 5,
        s_hi: 7,
        b_lo: 6,
        b_hi: 6,
    };
    let mut args = env::args().skip(1);
    let fail = |m: &str| -> ! {
        eprintln!("eroare: {m}\nutilizare: planor3d [--incercari N] [--samanta S] [--regula 5766] [--fire T] [--toate]\n           planor3d check-update");
        process::exit(2)
    };
    while let Some(arg) = args.next() {
        let mut val = || args.next().unwrap_or_else(|| fail("valoare lipsă"));
        match arg.as_str() {
            "--incercari" => incercari = val().parse().unwrap_or_else(|_| fail("număr invalid")),
            "--samanta" => samanta = val().parse().unwrap_or_else(|_| fail("număr invalid")),
            "--fire" => {
                fire = val()
                    .parse::<usize>()
                    .unwrap_or_else(|_| fail("număr invalid"))
                    .max(1)
            }
            "--toate" => toate = true,
            "--atlas" => atlas_cale = Some(val()),
            "--generatii" => generatii = val().parse().unwrap_or_else(|_| fail("număr invalid")),
            "--polar" => {
                polar = Some(
                    val()
                        .parse::<usize>()
                        .unwrap_or_else(|_| fail("număr invalid"))
                        .clamp(3, 36),
                )
            }
            "--regula" => {
                let d: Vec<u8> = val()
                    .bytes()
                    .filter(|c| c.is_ascii_digit())
                    .map(|c| c - b'0')
                    .collect();
                if d.len() != 4 {
                    fail("regula se scrie cu patru cifre: supraviețuire minim, maxim, naștere minim, maxim");
                }
                r = Regula {
                    s_lo: d[0],
                    s_hi: d[1],
                    b_lo: d[2],
                    b_hi: d[3],
                };
            }
            _ => fail(&format!("argument necunoscut: {arg}")),
        }
    }
    if let Some(cale) = atlas_cale {
        if let Err(e) = atlas(&cale, incercari, samanta, fire) {
            fail(&format!("nu pot scrie {cale}: {e}"));
        }
        return;
    }
    if let Some(r0) = polar {
        let parti: Vec<_> = thread::scope(|sc| {
            let h: Vec<_> = (0..fire)
                .map(|t| {
                    sc.spawn(move || {
                        cauta_polar(
                            samanta + t as u64 * 1000,
                            incercari / fire as u64,
                            r,
                            r0,
                            generatii,
                        )
                    })
                })
                .collect();
            h.into_iter()
                .map(|x| x.join().expect("fir căzut"))
                .collect()
        });
        let (s, o, g) = parti
            .iter()
            .fold((0, 0, 0), |a, p| (a.0 + p.0, a.1 + p.1, a.2 + p.2));
        let singure: u64 = parti.iter().map(|p| p.4).sum();
        println!("grilă polară în jurul inelului {r0} · regula {}{}{}{} · {} încercări · {generatii} generații", r.s_lo, r.s_hi, r.b_lo, r.b_hi, incercari);
        println!("naturi moarte: {s} (dintre care {singure} într-un singur inel) · oscilatoare: {o} · planoare: {g}");
        if let Some(p) = parti.iter().find_map(|p| p.3.clone()) {
            println!("primul planor: {p}");
        }
        return;
    }
    let rezultate: Vec<_> = thread::scope(|sc| {
        let h: Vec<_> = (0..fire)
            .map(|t| sc.spawn(move || cauta(samanta + t as u64 * 1000, incercari / fire as u64, r)))
            .collect();
        h.into_iter()
            .flat_map(|x| x.join().expect("fir căzut"))
            .collect()
    });
    let mut vazute: HashSet<Vec<(i32, i32, i32)>> = HashSet::new();
    println!(
        "regula {}{}{}{} · {} încercări · {} planoare întâlnite",
        r.s_lo,
        r.s_hi,
        r.b_lo,
        r.b_hi,
        incercari,
        rezultate.len()
    );
    for (_, per, d, forma) in &rezultate {
        // aceeași formă în altă orientare apare ca formă diferită; păstrăm câte una din fiecare
        let cheie: Vec<_> = forma.iter().copied().collect();
        if !vazute.insert(cheie.clone()) {
            continue;
        }
        println!(
            "{} celule, perioadă {per}, deplasare {:?}: {:?}",
            forma.len(),
            d,
            cheie
        );
        if !toate {
            break;
        }
    }
}
