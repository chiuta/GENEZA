// SPDX-License-Identifier: Apache-2.0
//! Recensământul nebuloaselor — rulează în paralel scena „Sistem emergent”
//! din Viața 3D pentru multe semințe și numără ce fel de sisteme ies.
//!
//! Port clean-room al automatului din pagina HTML (aceeași regulă, același
//! generator de numere), fără dependențe externe.
//!
//! Utilizare: recensamant [--seminte N] [--start S] [--fire T] [--csv]
//!           [--prag X] [--spatiu-int N] [--spatiu-ext N]   (parametrii de varietate)
//!           [--portrete FIȘIER.ppm]   (zidul portretelor)   [--calibreaza]
//!           [--planete N] [--giganti N]   (problema inversă: listează semințele care dau sistemul cerut)

use std::{env, process, thread};

pub const R: usize = 40;
const S: usize = 72;
const Z: usize = 11;
const ZH: i32 = 5;
const N: usize = R * Z * S;
const BW: usize = 48;
const BH: usize = 24;
const SNOW: f64 = 17.0;
const TH_EMB: f64 = 21.0;
const STOP: u32 = 480; // timp de fază: „astăzi”, sistemul este stabil
const M_IGN: u64 = 12100; // masa la care se aprinde Soarele
const D_CLR: u64 = 1500; // praful liber sub care discul trece drept curățat
const RES: [f64; 5] = [2.0, 1.5, 3.0, 2.5, 7.0 / 3.0];

pub struct Rng(u32);
impl Rng {
    /// mulberry32, identic bit cu bit cu varianta din JavaScript
    #[allow(clippy::should_implement_trait)]
    pub fn next(&mut self) -> f64 {
        self.0 = self.0.wrapping_add(0x6D2B_79F5);
        let a = self.0;
        let mut t = (a ^ (a >> 15)).wrapping_mul(1 | a);
        t = t.wrapping_add((t ^ (t >> 7)).wrapping_mul(61 | t)) ^ t;
        ((t ^ (t >> 14)) as f64) / 4294967296.0
    }
}

pub struct Body {
    pub r: usize,
    pub j: usize,
    pub w: usize,
    pub mass: u64,
    pub alive: bool,
    pub board: Vec<u8>,
    bn: Vec<u8>,
    /// planetă din „Sistemul nostru”: mărime fixă, fără creștere a zonei de influență
    pub scripted: bool,
    pub size: f64,
    /// 0 = în viață; 1 = înghițită de Soare; 2 + k = absorbită de corpul k
    pub dead: u32,
    /// genomul regulii locale (măști de naștere și supraviețuire), folosit doar cu „fizici locale”
    pub g_b: u32,
    pub g_s: u32,
    /// după ultimul pas al suprafeței: celule vii și celule schimbate
    pub alive_n: u32,
    pub act: u32,
}
impl Body {
    pub fn nou(r: usize, j: usize, w: usize, scripted: bool, size: f64, rng: &mut Rng) -> Self {
        let board: Vec<u8> = (0..BW * BH).map(|_| (rng.next() < 0.3) as u8).collect();
        Body {
            r,
            j,
            w,
            mass: 1,
            alive: true,
            board,
            bn: vec![0; BW * BH],
            scripted,
            size,
            dead: 0,
            g_b: 8,
            g_s: 12,
            alive_n: 0,
            act: 0,
        }
    }
    fn radius(&self, gen: u32) -> f64 {
        if self.scripted {
            let need = 60.0 * self.size * self.size * self.size;
            #[allow(clippy::manual_clamp)]
            let f = (self.mass as f64 / need)
                .max((gen as f64 - 200.0) / 260.0)
                .max(0.02)
                .min(1.0);
            return self.size * f.cbrt();
        }
        (0.3 + 0.0085 * (self.mass as f64).sqrt()).min(2.5)
    }
}

/// Parametrii pasului pentru planete, dați de cel care conduce simularea.
pub struct AfterParams {
    pub gen: u32,
    pub sr: f64,
    pub hz: f64,
    /// scena emergentă: planetele apar, se ciocnesc și migrează singure
    pub emergent: bool,
    pub phys: bool,
}

fn lerp(a: f64, b: f64, t: f64) -> f64 {
    a + (b - a) * t.clamp(0.0, 1.0)
}
fn js_round(x: f64) -> i32 {
    (x + 0.5).floor() as i32
}
fn mapj(j: usize, sh: i32) -> usize {
    (((j as i32 + sh) % S as i32) + S as i32) as usize % S
}
fn sun_radius(g: f64) -> f64 {
    if g < 80.0 {
        0.0
    } else if g < 200.0 {
        lerp(0.3, 2.2, (g - 80.0) / 120.0)
    } else {
        2.2
    }
}
/// 0 fără soare, 1 fierbinte, 2 rece, 3 temperat (valabil până la generația 760)
/// Zona termică a unei raze, pentru un centru dat al zonei locuibile (negativ = fără soare).
pub fn zone_la(rad: f64, hz: f64) -> u8 {
    if hz < 0.0 {
        0
    } else if rad < hz - 1.5 {
        1
    } else if rad > hz + 1.5 {
        2
    } else {
        3
    }
}
#[allow(dead_code)]
fn zone_of(rad: f64, g: f64) -> u8 {
    if g < 200.0 {
        0
    } else if rad < 11.0 - 1.5 {
        1
    } else if rad > 11.0 + 1.5 {
        2
    } else {
        3
    }
}

/// Parametrii unui pas, dați de cel care conduce simularea (recensământul sau pagina).
pub struct CoreParams {
    pub g: u32,
    pub age: f64,
    pub ign_age: f64,
    pub sr: f64,
    /// centrul zonei locuibile, sau o valoare negativă dacă Soarele nu s-a aprins
    pub hz: f64,
    pub rel: bool,
    pub rule: u32,
}

/// Parametrii de varietate: hotărăsc câte planete încap într-un disc. Valorile clasice sunt cele alese de mână;
/// `recensamant --calibreaza` caută altele, care dau universuri mai diferite între ele.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Var {
    /// pragul potențialului la care se aprinde sămânța unei planete
    pub th_emb: f64,
    /// distanța minimă, în inele, față de o planetă existentă: în interiorul liniei zăpezii
    pub need_in: usize,
    /// la fel, dincolo de linia zăpezii
    pub need_out: usize,
}
pub const CLASIC: Var = Var {
    th_emb: TH_EMB,
    need_in: 2,
    need_out: 3,
};

pub struct Sim {
    pub var: Var,
    pub cur: Vec<u8>,
    nxt: Vec<u8>,
    pub off: [f64; R],
    om: [f64; R],
    sh_dn: [i32; R],
    sh_up: [i32; R],
    pub phi: Vec<f32>,
    phi2: Vec<f32>,
    pub cnt: Vec<u8>,
    pub debris: [bool; R],
    gen: u32,
    pub bodies: Vec<Body>,
    pub rng: Rng,
    moves: Vec<usize>,
    merges: u32,
    migrations: u32,
    pub births: [u16; R],
    pub phi_src: Vec<(usize, usize, usize)>,
    age: u32,
    ign_age: f64,
    sun_mass: u64,
    waited: u32,
}

impl Sim {
    pub fn new(seed: u32) -> Self {
        let mut om = [0.0; R];
        for (r, o) in om.iter_mut().enumerate() {
            *o = 7.4 / ((r + 2) as f64).powf(1.5);
        }
        let mut s = Sim {
            var: CLASIC,
            cur: vec![0; N],
            nxt: vec![0; N],
            off: [0.0; R],
            om,
            sh_dn: [0; R],
            sh_up: [0; R],
            phi: vec![0.0; R * S],
            phi2: vec![0.0; R * S],
            cnt: vec![0; R * S],
            debris: [false; R],
            gen: 0,
            bodies: Vec::new(),
            rng: Rng(seed),
            moves: Vec::new(),
            merges: 0,
            migrations: 0,
            births: [0; R],
            phi_src: Vec::new(),
            age: 0,
            ign_age: 1e9,
            sun_mass: 0,
            waited: 0,
        };
        for r in 0..R {
            let p = 0.34 * (-(r as f64) / 45.0).exp();
            for z in 0..Z {
                for j in 0..S {
                    s.cur[(r * Z + z) * S + j] = (s.rng.next() < p) as u8;
                }
            }
        }
        s
    }

    fn neighbours(&self, i: usize, r: usize, z: usize, j: usize) -> i32 {
        let mut n = -(self.cur[i] as i32);
        for dr in -1i32..=1 {
            let rr = r as i32 + dr;
            if rr < 0 || rr >= R as i32 {
                continue;
            }
            let jc = match dr {
                0 => j,
                d if d < 0 => mapj(j, self.sh_dn[r]),
                _ => mapj(j, self.sh_up[r]),
            };
            let jl = if jc > 0 { jc - 1 } else { S - 1 };
            let jr = if jc == S - 1 { 0 } else { jc + 1 };
            for dz in -1i32..=1 {
                let zz = z as i32 + dz;
                if zz < 0 || zz >= Z as i32 {
                    continue;
                }
                let b = (rr as usize * Z + zz as usize) * S;
                n += (self.cur[b + jl] + self.cur[b + jc] + self.cur[b + jr]) as i32;
            }
        }
        n
    }

    fn relax_phi(&mut self) {
        self.cnt.iter_mut().for_each(|c| *c = 0);
        for r in 0..R {
            for z in 0..Z {
                let b = (r * Z + z) * S;
                for j in 0..S {
                    self.cnt[r * S + j] += self.cur[b + j];
                }
            }
        }
        for r in 0..R {
            let c = r * S;
            for j in 0..S {
                let mut a = self.phi[c + if j > 0 { j - 1 } else { S - 1 }] as f64
                    + self.phi[c + if j == S - 1 { 0 } else { j + 1 }] as f64;
                if r > 0 {
                    a += self.phi[c - S + mapj(j, self.sh_dn[r])] as f64;
                }
                if r < R - 1 {
                    a += self.phi[c + S + mapj(j, self.sh_up[r])] as f64;
                }
                self.phi2[c + j] = (0.22 * a + self.cnt[c + j] as f64) as f32;
            }
        }
        for &(br, bj, bw) in &self.phi_src {
            let k = br * S + bj;
            self.phi2[k] = (self.phi2[k] as f64 + 6.0 + 6.0 * bw as f64) as f32;
        }
        std::mem::swap(&mut self.phi, &mut self.phi2);
    }

    /// Pasul automatului de praf, comun recensământului și paginii HTML (prin WebAssembly).
    /// Întoarce câte celule a înghițit Soarele în acest pas.
    pub fn core_step(&mut self, p: &CoreParams) -> u32 {
        let (g, sr) = (p.g as f64, p.sr);
        for r in 0..R {
            self.sh_dn[r] = if r > 0 {
                js_round(self.off[r] - self.off[r - 1])
            } else {
                0
            };
            self.sh_up[r] = if r < R - 1 {
                js_round(self.off[r] - self.off[r + 1])
            } else {
                0
            };
        }
        self.relax_phi();
        self.births = [0; R];
        let h = if g < 80.0 {
            ZH as f64
        } else {
            lerp(ZH as f64, 1.0, (g - 80.0) / 110.0)
        };
        let rf = (p.age - p.ign_age) * 0.12;
        let rs = 10.0 + (g - 900.0) * 0.25;
        // regula 0 depinde de zonă; 1 și 2 sunt regulile fixe ale lui Bays (5766, 4555)
        let fixa: Option<(i32, i32, i32, i32)> = match p.rule {
            1 => Some((6, 6, 5, 7)),
            2 => Some((5, 5, 4, 5)),
            _ => None,
        };
        let mut eaten = 0u32;
        self.moves.clear();
        for r in 0..R {
            let rad = (r + 2) as f64;
            let deb = self.debris[r];
            let zt: u8 = if p.hz < 0.0 {
                0
            } else if rad < p.hz - 1.5 {
                1
            } else if rad > p.hz + 1.5 {
                2
            } else {
                3
            };
            let (b_lo, b_hi, s_lo, s_hi) = fixa.unwrap_or((
                if zt == 1 { 6 } else { 5 },
                if zt == 2 { 6 } else { 7 },
                3,
                if zt == 1 { 6 } else { 9 },
            ));
            for z in 0..Z {
                let dzc = (z as i32 - ZH).abs() as f64;
                for j in 0..S {
                    let i = (r * Z + z) * S + j;
                    let a = self.cur[i];
                    // timp relativist: lângă mase mari celula se actualizează mai rar
                    let mut per = 1u32;
                    if p.rel {
                        let ph = self.phi[r * S + j] as f64;
                        per += (ph > 14.0) as u32
                            + (ph > 30.0) as u32
                            + (sr > 0.0 && rad < sr * 2.5 + 3.0) as u32;
                    }
                    let mut v = if per > 1 && !(p.g + j as u32 + r as u32).is_multiple_of(per) {
                        a == 1
                    } else {
                        let n = self.neighbours(i, r, z, j);
                        if a == 1 {
                            n >= s_lo && n <= s_hi
                        } else {
                            n >= b_lo && n <= b_hi
                        }
                    };
                    if (80.0..200.0).contains(&g) {
                        if v && dzc > h && self.rng.next() < 0.3 {
                            v = false;
                            if self.rng.next() < 0.7 {
                                let zt2 = if (z as i32) < ZH { z + 1 } else { z - 1 };
                                self.moves.push((r * Z + zt2) * S + j);
                            }
                        } else if v && (1..12).contains(&r) && self.rng.next() < 0.04 {
                            v = false;
                            self.moves
                                .push(((r - 1) * Z + z) * S + mapj(j, self.sh_dn[r]));
                        }
                    }
                    if (200.0..900.0).contains(&g) {
                        if deb || zt == 3 {
                            if !v && dzc <= 1.0 && self.rng.next() < 0.004 {
                                v = true;
                            }
                            if v && (dzc > 2.0 || self.rng.next() < 0.01) {
                                v = false;
                            }
                        } else if (r as f64) < rf {
                            v = v && a == 1 && self.rng.next() >= 0.15;
                        }
                    }
                    if g >= 900.0 {
                        if (rad - rs).abs() < 1.6 && dzc <= 4.0 {
                            if self.rng.next() < 0.2 {
                                v = true;
                            }
                        } else if deb {
                            if !v && dzc <= 1.0 && self.rng.next() < 0.004 {
                                v = true;
                            }
                        } else {
                            v = v && a == 1 && self.rng.next() >= 0.25;
                        }
                    }
                    if g >= 80.0 && rad <= sr + 0.5 {
                        eaten += v as u32;
                        v = false;
                    }
                    if v && a == 0 {
                        self.births[r] += 1;
                    }
                    self.nxt[i] = v as u8;
                }
            }
        }
        for &m in &self.moves {
            self.nxt[m] = 1;
        }
        if (40.0..900.0).contains(&g) {
            for r in 1..R - 1 {
                let c = r * S;
                for z in 0..Z {
                    let b = (r * Z + z) * S;
                    for j in 0..S {
                        if self.nxt[b + j] == 0 || self.rng.next() >= 0.12 {
                            continue;
                        }
                        let jl = if j > 0 { j - 1 } else { S - 1 };
                        let jr = if j == S - 1 { 0 } else { j + 1 };
                        let jd = mapj(j, self.sh_dn[r]);
                        let ju = mapj(j, self.sh_up[r]);
                        let mut best = self.phi[c + j] as f64 + 2.0;
                        let mut t = usize::MAX;
                        for (ph, idx) in [
                            (self.phi[c + jl], b + jl),
                            (self.phi[c + jr], b + jr),
                            (self.phi[c - S + jd], ((r - 1) * Z + z) * S + jd),
                            (self.phi[c + S + ju], ((r + 1) * Z + z) * S + ju),
                        ] {
                            if ph as f64 > best {
                                best = ph as f64;
                                t = idx;
                            }
                        }
                        if t != usize::MAX && self.nxt[t] == 0 {
                            self.nxt[t] = 1;
                            self.nxt[b + j] = 0;
                        }
                    }
                }
            }
        }
        std::mem::swap(&mut self.cur, &mut self.nxt);
        for r in 0..R {
            self.off[r] += self.om[r];
        }
        eaten
    }

    fn step(&mut self) {
        self.phi_src.clear();
        for b in &self.bodies {
            if b.alive {
                self.phi_src.push((b.r, b.j, b.w));
            }
        }
        let g = self.gen;
        let p = CoreParams {
            g,
            age: self.age as f64,
            ign_age: self.ign_age,
            sr: sun_radius(g as f64),
            hz: if g < 200 { -99.0 } else { 11.0 },
            rel: false,
            rule: 0,
        };
        self.sun_mass += self.core_step(&p) as u64;
        if self.advance_clock() {
            self.after_step();
        } else {
            // faza așteaptă starea automatului; suprafețele planetelor trăiesc mai departe
            let hz = if self.gen < 200 { -99.0 } else { 11.0 };
            self.boards_only(hz, false);
        }
    }

    fn loose_dust(&self) -> u64 {
        let g = self.gen as f64;
        let mut c = 0u64;
        for r in 4..R {
            if self.debris[r] || zone_of((r + 2) as f64, g) == 3 {
                continue;
            }
            c += self.cur[r * Z * S..(r + 1) * Z * S]
                .iter()
                .map(|&x| x as u64)
                .sum::<u64>();
        }
        c
    }

    /// Ceasul epocilor: faza avansează doar când starea automatului o permite.
    fn advance_clock(&mut self) -> bool {
        self.age += 1;
        if self.gen == 199 && self.sun_mass < M_IGN && self.waited < 150 {
            self.waited += 1;
            return false;
        }
        if self.gen == 479 && self.waited < 150 && self.loose_dust() > D_CLR {
            self.waited += 1;
            return false;
        }
        if self.gen == 199 {
            self.waited = 0;
            self.ign_age = self.age as f64;
        }
        self.gen += 1;
        true
    }

    fn after_step(&mut self) {
        let gen = self.gen;
        let p = AfterParams {
            gen,
            sr: sun_radius(gen as f64),
            hz: if gen < 200 { -99.0 } else { 11.0 },
            emergent: true,
            phys: false,
        };
        self.after_bodies(&p);
    }

    /// Doar suprafețele planetelor (când ceasul epocilor așteaptă).
    pub fn boards_only(&mut self, hz: f64, phys: bool) {
        for k in 0..self.bodies.len() {
            if self.bodies[k].alive {
                let zone = zone_la((self.bodies[k].r + 2) as f64, hz);
                self.step_board(k, zone, phys);
            }
        }
    }

    /// Tot ce ține de planete într-o generație: apariție, acreție, suprafețe, impacturi, migrație, centuri.
    /// Comun recensământului și paginii HTML.
    pub fn after_bodies(&mut self, p: &AfterParams) {
        let (gen, sr) = (p.gen, p.sr);
        if p.emergent && (200..440).contains(&gen) && gen % 4 == 0 {
            let (mut bp, mut br, mut bj) = (self.var.th_emb, usize::MAX, 0);
            for r in 4..R - 1 {
                let need = if (r + 2) as f64 >= SNOW {
                    self.var.need_out
                } else {
                    self.var.need_in
                };
                if self
                    .bodies
                    .iter()
                    .any(|b| b.alive && b.r.abs_diff(r) <= need)
                {
                    continue;
                }
                for j in 0..S {
                    let ph = self.phi[r * S + j] as f64;
                    if ph > bp {
                        bp = ph;
                        br = r;
                        bj = j;
                    }
                }
            }
            if br != usize::MAX {
                let b = Body::nou(br, bj, 0, false, 1.0, &mut self.rng);
                self.bodies.push(b);
            }
        }
        for k in 0..self.bodies.len() {
            if !self.bodies[k].alive {
                continue;
            }
            let (br, bj, bw, scripted) = (
                self.bodies[k].r,
                self.bodies[k].j,
                self.bodies[k].w,
                self.bodies[k].scripted,
            );
            if ((br + 2) as f64) < sr + 0.5 {
                self.bodies[k].alive = false;
                self.bodies[k].dead = 1;
                continue;
            }
            if gen < 900 {
                let gain = if !scripted && (br + 2) as f64 >= SNOW {
                    2
                } else {
                    1
                };
                let mut mass = self.bodies[k].mass;
                for rr in br.saturating_sub(bw)..=(br + bw).min(R - 1) {
                    let pj = mapj(bj, js_round(self.off[br] - self.off[rr])) as i32;
                    for z in 0..Z {
                        let base = (rr * Z + z) * S;
                        for j in 0..S {
                            if self.cur[base + j] == 1 {
                                let mut d = (j as i32 - pj).abs();
                                if d > (S / 2) as i32 {
                                    d = S as i32 - d;
                                }
                                if self.rng.next() < if d <= 3 { 0.5 } else { 0.03 } {
                                    self.cur[base + j] = 0;
                                    mass += gain;
                                }
                            }
                        }
                    }
                }
                self.bodies[k].mass = mass;
                if !scripted {
                    self.bodies[k].w = if mass < 1500 {
                        0
                    } else if mass < 12000 {
                        1
                    } else {
                        2
                    };
                }
            }
            self.step_board(k, zone_la((br + 2) as f64, p.hz), p.phys);
        }
        if p.emergent {
            for a in 0..self.bodies.len() {
                for c in a + 1..self.bodies.len() {
                    let (x, y) = (&self.bodies[a], &self.bodies[c]);
                    if !x.alive || !y.alive {
                        continue;
                    }
                    let s = S as f64;
                    let mut d =
                        ((x.j as f64 + self.off[x.r] - y.j as f64 - self.off[y.r]) % s + s) % s;
                    if d > s / 2.0 {
                        d -= s;
                    }
                    if x.r.abs_diff(y.r) <= x.w + y.w + 1 && d.abs() <= 3.0 {
                        let (big, small) = if x.mass >= y.mass { (a, c) } else { (c, a) };
                        self.bodies[big].mass += self.bodies[small].mass;
                        self.bodies[small].alive = false;
                        self.bodies[small].dead = 2 + big as u32;
                        self.merges += 1;
                    }
                }
            }
            // migrație planetară: un gigant fără vecini spre interior alunecă spre Soare cât mai există disc
            if (260..440).contains(&gen) && gen % 25 == 0 {
                for k in 0..self.bodies.len() {
                    let (br, alive, w) = (self.bodies[k].r, self.bodies[k].alive, self.bodies[k].w);
                    if !alive || w < 2 || br <= 8 {
                        continue;
                    }
                    let blocked = self
                        .bodies
                        .iter()
                        .enumerate()
                        .any(|(i, o)| i != k && o.alive && o.r < br && br - o.r <= 4);
                    if !blocked {
                        self.bodies[k].j =
                            mapj(self.bodies[k].j, js_round(self.off[br] - self.off[br - 1]));
                        self.bodies[k].r = br - 1;
                        self.migrations += 1;
                    }
                }
            }
        }
        if gen >= 200 && gen % 10 == 0 {
            self.upd_debris(gen);
        }
    }

    fn step_board(&mut self, k: usize, zone: u8, phys: bool) {
        // temperat: B3/S23 (sau genomul local); fierbinte: B2/S (Semințe); altfel B3/S12345 (labirint)
        let (bm, sm) = match zone {
            3 if phys => (self.bodies[k].g_b, self.bodies[k].g_s),
            3 => (8, 12),
            1 => (4, 0),
            _ => (8, 62),
        };
        let (mut total, mut act) = (0u32, 0u32);
        {
            let b = &mut self.bodies[k];
            for y in 0..BH {
                let (u, m, d) = (((y + BH - 1) % BH) * BW, y * BW, ((y + 1) % BH) * BW);
                for x in 0..BW {
                    let (l, r) = ((x + BW - 1) % BW, (x + 1) % BW);
                    let c = &b.board;
                    let n = c[u + l]
                        + c[u + x]
                        + c[u + r]
                        + c[m + l]
                        + c[m + r]
                        + c[d + l]
                        + c[d + x]
                        + c[d + r];
                    let v = ((if c[m + x] == 1 { sm } else { bm }) >> n & 1) as u8;
                    act += (v != c[m + x]) as u32;
                    b.bn[m + x] = v;
                    total += v as u32;
                }
            }
        }
        if total == 0 && bm == 4 && sm == 0 {
            for _ in 0..6 {
                let idx = (self.rng.next() * (BW * BH) as f64).floor() as usize;
                self.bodies[k].bn[idx] = 1;
            }
        }
        let b = &mut self.bodies[k];
        std::mem::swap(&mut b.board, &mut b.bn);
        b.alive_n = total;
        b.act = act;
    }

    fn upd_debris(&mut self, gen: u32) {
        let mut big: Option<&Body> = None;
        for b in &self.bodies {
            if b.alive && big.is_none_or(|x| b.radius(gen) > x.radius(gen)) {
                big = Some(b);
            }
        }
        let big = big
            .filter(|b| b.radius(gen) > 1.2)
            .map(|b| (b.r + 2) as f64);
        for r in 0..R {
            let cov = r < 4
                || self
                    .bodies
                    .iter()
                    .any(|b| b.alive && b.r.abs_diff(r) <= b.w + 1);
            let mut res = false;
            if let (Some(rb), false) = (big, cov) {
                let rad = (r + 2) as f64;
                let ratio = (rb.max(rad) / rb.min(rad)).powf(1.5);
                res = RES.iter().any(|q| (ratio / q - 1.0).abs() < 0.02);
            }
            self.debris[r] = !cov && !res;
        }
    }
}

#[derive(Clone, Default)]
pub struct Outcome {
    seed: u32,
    rings: Vec<(usize, u64, usize)>,
    pub merges: u32,
    migrations: u32,
    belts: usize,
    age: u32,
}
impl Outcome {
    pub fn planets(&self) -> usize {
        self.rings.len()
    }
    pub fn giants(&self) -> usize {
        self.rings.iter().filter(|p| p.2 == 2).count()
    }
    pub fn habitable(&self) -> bool {
        self.rings
            .iter()
            .any(|p| ((p.0 + 2) as f64 - 11.0).abs() <= 1.5)
    }
    fn inner_giant(&self) -> bool {
        self.rings
            .iter()
            .any(|p| p.2 == 2 && ((p.0 + 2) as f64) < SNOW)
    }
    fn like_ours(&self) -> bool {
        self.planets() == 8 && self.habitable() && !self.inner_giant() && self.giants() >= 2
    }
}

pub fn run(seed: u32) -> Outcome {
    run_cu(seed, CLASIC, None)
}

/// Ca `run`, cu parametri de varietate aleși și, la cerere, cu portretul universului:
/// câte un rând de `R` octeți pe generație, praful de pe fiecare inel (ca în pagina HTML).
pub fn run_cu(seed: u32, var: Var, mut portret: Option<&mut Vec<u8>>) -> Outcome {
    let mut s = Sim::new(seed);
    s.var = var;
    while s.gen < STOP {
        s.step();
        if let Some(p) = portret.as_deref_mut() {
            for r in 0..R {
                let c: u32 = s.cnt[r * S..(r + 1) * S].iter().map(|&x| x as u32).sum();
                p.push((c / 3).min(255) as u8);
            }
        }
    }
    let mut rings: Vec<_> = s
        .bodies
        .iter()
        .filter(|b| b.alive)
        .map(|b| (b.r, b.mass, b.w))
        .collect();
    rings.sort();
    Outcome {
        seed,
        rings,
        merges: s.merges,
        migrations: s.migrations,
        age: s.age,
        belts: s.debris.iter().filter(|&&d| d).count(),
    }
}

/// Rulează semințele pe mai multe fire; cu `cu_portrete`, fiecare rezultat vine cu portretul lui.
fn recenseaza(
    seeds: &[u32],
    var: Var,
    threads: usize,
    cu_portrete: bool,
) -> Vec<(Outcome, Vec<u8>)> {
    let mut out: Vec<(Outcome, Vec<u8>)> = thread::scope(|sc| {
        let handles: Vec<_> = (0..threads)
            .map(|t| {
                sc.spawn(move || {
                    seeds
                        .iter()
                        .skip(t)
                        .step_by(threads)
                        .map(|&s| {
                            let mut p = Vec::new();
                            let o = run_cu(s, var, if cu_portrete { Some(&mut p) } else { None });
                            (o, p)
                        })
                        .collect::<Vec<_>>()
                })
            })
            .collect();
        handles
            .into_iter()
            .flat_map(|h| h.join().expect("fir căzut"))
            .collect()
    });
    out.sort_by_key(|o| o.0.seed);
    out
}

/// Entropia (în biți) a distribuției numărului de planete: 0 dacă toate sistemele au la fel de multe.
fn entropie_planete(rez: &[(Outcome, Vec<u8>)]) -> f64 {
    let mut hist = [0u32; 32];
    for (o, _) in rez {
        hist[o.planets().min(31)] += 1;
    }
    let n = rez.len().max(1) as f64;
    hist.iter()
        .filter(|&&c| c > 0)
        .map(|&c| -(c as f64 / n) * (c as f64 / n).log2())
        .sum()
}

/// Zidul portretelor: o imagine PPM cu câte un portret mic pe sămânță, timpul spre dreapta, Soarele sus.
fn scrie_zid(cale: &str, rez: &[(Outcome, Vec<u8>)]) -> std::io::Result<()> {
    use std::io::Write;
    const TW: usize = 128;
    const GOL: usize = 3;
    let pe_rand = 10.min(rez.len().max(1));
    let randuri = rez.len().div_ceil(pe_rand);
    let (w, h) = (pe_rand * (TW + GOL) + GOL, randuri * (R + GOL) + GOL);
    let mut px = vec![[5u8, 7, 12]; w * h];
    for (k, (_, p)) in rez.iter().enumerate() {
        let (x0, y0, gens) = (
            GOL + (k % pe_rand) * (TW + GOL),
            GOL + (k / pe_rand) * (R + GOL),
            p.len() / R,
        );
        for x in 0..TW {
            let g = x * gens / TW;
            for r in 0..R {
                let d = p.get(g * R + r).copied().unwrap_or(0);
                if d > 0 {
                    let v = (d as f64 / 110.0).min(1.0);
                    px[(y0 + r) * w + x0 + x] = [
                        (40.0 + 215.0 * v) as u8,
                        (30.0 + 130.0 * v) as u8,
                        (30.0 + 60.0 * v * v) as u8,
                    ];
                }
            }
        }
    }
    let mut f = std::io::BufWriter::new(std::fs::File::create(cale)?);
    write!(f, "P6\n{w} {h}\n255\n")?;
    for p in px {
        f.write_all(&p)?;
    }
    Ok(())
}

/// Caută parametrii de varietate care lărgesc cel mai mult distribuția numărului de planete,
/// păstrând o planetă în zona locuibilă în cel puțin jumătate dintre sisteme.
fn calibreaza(seeds: &[u32], threads: usize) {
    let scurt: Vec<u32> = seeds.iter().copied().take(12).collect();
    let mut candidati: Vec<(f64, f64, Var)> = Vec::new();
    println!(
        "Calibrare — pasul 1: {} combinații pe {} semințe",
        8 * 4 * 5,
        scurt.len()
    );
    for th in [12.0, 15.0, 18.0, 21.0, 25.0, 30.0, 36.0, 44.0] {
        for need_in in 1..=4 {
            for need_out in 2..=6 {
                let var = Var {
                    th_emb: th,
                    need_in,
                    need_out,
                };
                let rez = recenseaza(&scurt, var, threads, false);
                let loc = rez.iter().filter(|o| o.0.habitable()).count() as f64 / rez.len() as f64;
                candidati.push((entropie_planete(&rez), loc, var));
            }
        }
    }
    candidati.sort_by(|a, b| b.0.partial_cmp(&a.0).unwrap());
    println!("Pasul 2: primele 6 combinații cu zonă locuibilă în cel puțin jumătate din sisteme, pe {} semințe", seeds.len());
    println!(
        "{:>6} {:>4} {:>4}  {:>8}  {:>9}  planete (min–max)",
        "prag", "int", "ext", "entropie", "locuibile"
    );
    let mut best: Option<(f64, Var)> = None;
    for var in
        std::iter::once(CLASIC).chain(candidati.iter().filter(|c| c.1 >= 0.5).take(6).map(|c| c.2))
    {
        let rez = recenseaza(seeds, var, threads, false);
        let (e, loc) = (
            entropie_planete(&rez),
            rez.iter().filter(|o| o.0.habitable()).count() as f64 / rez.len() as f64,
        );
        let (mn, mx) = (
            rez.iter().map(|o| o.0.planets()).min().unwrap_or(0),
            rez.iter().map(|o| o.0.planets()).max().unwrap_or(0),
        );
        println!(
            "{:>6} {:>4} {:>4}  {:>8.3}  {:>8.1}%  {mn}–{mx}{}",
            var.th_emb,
            var.need_in,
            var.need_out,
            e,
            loc * 100.0,
            if var == CLASIC { "   (clasic)" } else { "" }
        );
        if var != CLASIC && loc >= 0.5 && best.is_none_or(|b| e > b.0) {
            best = Some((e, var));
        }
    }
    match best {
        Some((e, v)) => println!("\nCea mai lată distribuție: --prag {} --spatiu-int {} --spatiu-ext {}  (entropie {:.3} biți)", v.th_emb, v.need_in, v.need_out, e),
        None => println!("\nNicio combinație nu păstrează zona locuibilă în jumătate din sisteme."),
    }
}

fn main() {
    if let Some(cod) = actualizare::din_argumente(env!("CARGO_PKG_VERSION")) {
        process::exit(cod);
    }
    let (mut count, mut start, mut csv) = (200u32, 1u32, false);
    let (mut vrea_planete, mut vrea_giganti) = (None::<usize>, None::<usize>);
    let (mut var, mut zid, mut calib) = (CLASIC, None::<String>, false);
    let mut threads = thread::available_parallelism()
        .map(|n| n.get())
        .unwrap_or(4);
    let mut args = env::args().skip(1);
    let fail = |m: &str| -> ! {
        eprintln!("eroare: {m}\nutilizare: recensamant [--seminte N] [--start S] [--fire T] [--csv] [--planete N] [--giganti N]\n                   [--prag X] [--spatiu-int N] [--spatiu-ext N] [--portrete FIȘIER.ppm] [--calibreaza]\n           recensamant check-update");
        process::exit(2)
    };
    while let Some(a) = args.next() {
        if a == "--portrete" {
            zid = Some(
                args.next()
                    .unwrap_or_else(|| fail("lipsește numele fișierului")),
            );
            continue;
        }
        if a == "--prag" {
            var.th_emb = args
                .next()
                .and_then(|v| v.parse::<f64>().ok())
                .unwrap_or_else(|| fail("valoare numerică lipsă"));
            continue;
        }
        let mut num = || {
            args.next()
                .and_then(|v| v.parse::<u32>().ok())
                .unwrap_or_else(|| fail("valoare numerică lipsă"))
        };
        match a.as_str() {
            "--seminte" => count = num(),
            "--start" => start = num(),
            "--fire" => threads = num().max(1) as usize,
            "--csv" => csv = true,
            "--planete" => vrea_planete = Some(num() as usize),
            "--giganti" => vrea_giganti = Some(num() as usize),
            "--spatiu-int" => var.need_in = num() as usize,
            "--spatiu-ext" => var.need_out = num() as usize,
            "--calibreaza" => calib = true,
            _ => fail(&format!("argument necunoscut: {a}")),
        }
    }
    let seeds: Vec<u32> = (start..start.saturating_add(count)).collect();
    if calib {
        calibreaza(&seeds, threads);
        return;
    }
    let cu_portrete = recenseaza(&seeds, var, threads, zid.is_some());
    if let Some(cale) = &zid {
        match scrie_zid(cale, &cu_portrete) {
            Ok(()) => eprintln!("zidul portretelor: {cale} ({} sisteme)", cu_portrete.len()),
            Err(e) => fail(&format!("nu pot scrie {cale}: {e}")),
        }
    }
    let mut results: Vec<Outcome> = cu_portrete.into_iter().map(|o| o.0).collect();
    results.sort_by_key(|o| o.seed);
    if vrea_planete.is_some() || vrea_giganti.is_some() {
        // problema inversă: care semințe produc sistemul cerut
        let potrivite: Vec<&Outcome> = results
            .iter()
            .filter(|o| {
                vrea_planete.is_none_or(|p| o.planets() == p)
                    && vrea_giganti.is_none_or(|g| o.giants() == g)
            })
            .collect();
        println!(
            "{} din {} semințe se potrivesc:",
            potrivite.len(),
            results.len()
        );
        for o in potrivite {
            let inele: Vec<String> = o.rings.iter().map(|p| p.0.to_string()).collect();
            println!("  E-{}  inele: {}", o.seed, inele.join(" "));
        }
        return;
    }

    if csv {
        println!("samanta,planete,giganti,zona_locuibila,gigant_interior,impacturi,inele_cu_resturi,inele");
        for o in &results {
            let rings: Vec<String> = o.rings.iter().map(|p| p.0.to_string()).collect();
            println!(
                "{},{},{},{},{},{},{},{}",
                o.seed,
                o.planets(),
                o.giants(),
                o.habitable() as u8,
                o.inner_giant() as u8,
                o.merges,
                o.belts,
                rings.join(" ")
            );
        }
        return;
    }
    let n = results.len().max(1) as f64;
    println!(
        "Recensământul nebuloaselor — {} semințe ({}..{}), până la faza stabilă\n",
        results.len(),
        start,
        start + count - 1
    );
    println!("Număr de planete:");
    let max = results.iter().map(|o| o.planets()).max().unwrap_or(0);
    for k in 0..=max {
        let c = results.iter().filter(|o| o.planets() == k).count();
        if c > 0 {
            println!(
                "  {k:>2}  {:<50} {c} ({:.1}%)",
                "█".repeat((c as f64 / n * 50.0).ceil() as usize),
                c as f64 / n * 100.0
            );
        }
    }
    let pct =
        |f: &dyn Fn(&Outcome) -> bool| results.iter().filter(|o| f(o)).count() as f64 / n * 100.0;
    println!(
        "\nCu o planetă în zona locuibilă:        {:.1}%",
        pct(&|o| o.habitable())
    );
    println!(
        "Cu un gigant în interiorul liniei zăpezii: {:.1}%",
        pct(&|o| o.inner_giant())
    );
    println!(
        "Cu cel puțin un impact gigantic:       {:.1}%",
        pct(&|o| o.merges > 0)
    );
    println!(
        "Cu un gigant care a migrat:            {:.1}%",
        pct(&|o| o.migrations > 0)
    );
    println!(
        "Vârsta medie la care sistemul devine stabil: {:.0} generații",
        results.iter().map(|o| o.age as f64).sum::<f64>() / n
    );
    println!(
        "Fără niciun gigant:                    {:.1}%",
        pct(&|o| o.giants() == 0)
    );
    println!(
        "Asemănătoare cu al nostru*:            {:.1}%",
        pct(&|o| o.like_ours())
    );
    println!("\n* exact 8 planete, una în zona locuibilă, cel puțin doi giganți, toți dincolo de linia zăpezii.");
    println!("Codul fiecărui sistem pentru pagina HTML este E-<sămânță>.");
}

#[cfg(test)]
mod teste {
    use super::*;

    #[test]
    fn generatorul_este_cel_din_javascript() {
        // primele valori mulberry32(4600), calculate în Node
        let mut r = Rng(4600);
        let v: Vec<u32> = (0..3).map(|_| (r.next() * 1e9) as u32).collect();
        assert_eq!(v, include!("rng_4600.in"));
    }

    #[test]
    fn portretul_are_un_rand_pe_generatie_si_nu_schimba_rezultatul() {
        let mut p = Vec::new();
        let cu = run_cu(22, CLASIC, Some(&mut p));
        let fara = run(22);
        assert_eq!(p.len(), cu.age as usize * R);
        assert_eq!(cu.rings, fara.rings);
        assert!(p.iter().any(|&d| d > 0));
    }

    #[test]
    fn parametrii_de_varietate_schimba_sistemul() {
        let clasic = run(22);
        let des = run_cu(
            22,
            Var {
                th_emb: 12.0,
                need_in: 1,
                need_out: 2,
            },
            None,
        );
        assert!(
            des.planets() > clasic.planets(),
            "{} față de {}",
            des.planets(),
            clasic.planets()
        );
    }

    #[test]
    fn samanta_4600_da_acelasi_sistem_ca_pagina() {
        let o = run(4600);
        let rings: Vec<usize> = o.rings.iter().map(|p| p.0).collect();
        assert_eq!(rings, include!("rings_4600.in"));
    }
}
