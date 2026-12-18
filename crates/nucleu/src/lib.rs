// SPDX-License-Identifier: Apache-2.0
//! Același automat ca în recensământ, expus paginii HTML prin WebAssembly.
//! Fără wasm-bindgen: o singură funcție care întoarce rezultatul împachetat într-un întreg.

#[allow(dead_code)]
#[path = "../../recensamant/src/main.rs"]
mod recensamant;

/// Rulează scena emergentă pentru o sămânță până la faza stabilă.
/// Biții 0–3: planete; 4–7: giganți; 8: planetă în zona locuibilă; 9–15: impacturi.
#[no_mangle]
pub extern "C" fn ruleaza_samanta(seed: u32) -> u32 {
    let o = recensamant::run_cu(seed, var(), None);
    (o.planets() as u32 & 15)
        | ((o.giants() as u32 & 15) << 4)
        | ((o.habitable() as u32) << 8)
        | ((o.merges.min(127)) << 9)
}

// ---------- Parametrii de varietate și portretele ----------
static mut VAR: recensamant::Var = recensamant::CLASIC;
static mut PORTRET: Vec<u8> = Vec::new();

fn var() -> recensamant::Var {
    unsafe { *std::ptr::addr_of!(VAR) }
}

/// Alege parametrii de varietate pentru simulările următoare (core_new, ruleaza_samanta, port_run).
/// Un prag negativ readuce valorile clasice.
#[no_mangle]
pub extern "C" fn core_set_var(th_emb: f64, need_in: u32, need_out: u32) {
    let v = if th_emb < 0.0 {
        recensamant::CLASIC
    } else {
        recensamant::Var {
            th_emb,
            need_in: need_in as usize,
            need_out: need_out as usize,
        }
    };
    unsafe { *std::ptr::addr_of_mut!(VAR) = v };
}

/// Rulează o sămânță până la faza stabilă și îi păstrează portretul: 40 de octeți pe generație.
/// Întoarce rezultatul împachetat ca `ruleaza_samanta`; numărul de generații se citește cu `port_len`.
#[no_mangle]
pub extern "C" fn port_run(seed: u32) -> u32 {
    let p = unsafe { &mut *std::ptr::addr_of_mut!(PORTRET) };
    p.clear();
    let o = recensamant::run_cu(seed, var(), Some(p));
    (o.planets() as u32 & 15)
        | ((o.giants() as u32 & 15) << 4)
        | ((o.habitable() as u32) << 8)
        | ((o.merges.min(127)) << 9)
}
#[no_mangle]
pub extern "C" fn port_len() -> u32 {
    (unsafe { &*std::ptr::addr_of!(PORTRET) }.len() / 40) as u32
}
#[no_mangle]
pub extern "C" fn port_ptr() -> *const u8 {
    unsafe { &*std::ptr::addr_of!(PORTRET) }.as_ptr()
}

#[allow(dead_code)]
#[path = "../../viata/src/hashlife.rs"]
mod hashlife;

/// Starea punții HashLife: celulele trimise de pagină și rezultatul ultimei rulări.
struct Punte {
    intrare: Vec<(i64, i64)>,
    iesire: Vec<(u64, u64)>,
}
static mut PUNTE: Punte = Punte {
    intrare: Vec::new(),
    iesire: Vec::new(),
};

fn punte() -> &'static mut Punte {
    // pagina apelează dintr-un singur fir; nu există acces concurent
    unsafe { &mut *std::ptr::addr_of_mut!(PUNTE) }
}

#[no_mangle]
pub extern "C" fn hl_reset() {
    let p = punte();
    p.intrare.clear();
    p.iesire.clear();
}

#[no_mangle]
pub extern "C" fn hl_add(x: i32, y: i32) {
    punte().intrare.push((x as i64, y as i64));
}

/// Avansează tiparul trimis cu `generatii` pe un plan nemărginit; întoarce populația, sau -1 dacă tiparul
/// crește atât de mult încât calculul a fost oprit.
/// `nastere` și `supravietuire` sunt măști de biți pentru 0–8 vecini.
#[no_mangle]
pub extern "C" fn hl_run(nastere: u32, supravietuire: u32, generatii: f64) -> f64 {
    let p = punte();
    let masca = |m: u32| {
        let mut v = [false; 9];
        for (i, b) in v.iter_mut().enumerate() {
            *b = (m >> i) & 1 == 1;
        }
        v
    };
    let mut h = hashlife::HashLife::nou(&p.intrare, masca(nastere), masca(supravietuire));
    h.limita = 400_000;
    h.avanseaza(generatii.max(0.0) as u128);
    if h.depasit {
        // tiparul crește fără limită sub această regulă: pagina primește -1 în loc de un calcul fără sfârșit
        p.iesire.clear();
        return -1.0;
    }
    p.iesire = h.celule(50_000).unwrap_or_default();
    h.populatie() as f64
}

#[no_mangle]
pub extern "C" fn hl_out_len() -> u32 {
    punte().iesire.len() as u32
}
/// Coordonatele celulei `i` din rezultat, relative la colțul dreptunghiului minim; saturate la u32.
#[no_mangle]
pub extern "C" fn hl_out_x(i: u32) -> u32 {
    punte()
        .iesire
        .get(i as usize)
        .map_or(0, |c| c.0.min(u32::MAX as u64) as u32)
}
#[no_mangle]
pub extern "C" fn hl_out_y(i: u32) -> u32 {
    punte()
        .iesire
        .get(i as usize)
        .map_or(0, |c| c.1.min(u32::MAX as u64) as u32)
}

// ---------- Nucleul paginii: automatul de praf rulează aici, pagina conduce restul ----------
static mut SIM: Option<recensamant::Sim> = None;

fn sim() -> &'static mut recensamant::Sim {
    // pagina apelează dintr-un singur fir și creează simularea înainte de orice alt apel
    unsafe {
        (*std::ptr::addr_of_mut!(SIM))
            .as_mut()
            .expect("core_new nu a fost apelat")
    }
}

/// Simulare nouă: nebuloasa inițială este umplută cu același generator ca în pagină.
#[no_mangle]
pub extern "C" fn core_new(seed: u32) {
    let mut s = recensamant::Sim::new(seed);
    s.var = var();
    unsafe { *std::ptr::addr_of_mut!(SIM) = Some(s) };
}
#[no_mangle]
pub extern "C" fn core_cur_ptr() -> *const u8 {
    sim().cur.as_ptr()
}
#[no_mangle]
pub extern "C" fn core_cnt_ptr() -> *const u8 {
    sim().cnt.as_ptr()
}
#[no_mangle]
pub extern "C" fn core_phi_ptr() -> *const f32 {
    sim().phi.as_ptr()
}
#[no_mangle]
pub extern "C" fn core_off_ptr() -> *const f64 {
    sim().off.as_ptr()
}
/// Un octet pe inel, 0 sau 1; pagina scrie aici doar aceste două valori.
#[no_mangle]
pub extern "C" fn core_debris_ptr() -> *mut bool {
    sim().debris.as_mut_ptr()
}
#[no_mangle]
pub extern "C" fn core_births_ptr() -> *const u16 {
    sim().births.as_ptr()
}
/// Generatorul de numere este unul singur, în nucleu; pagina îl folosește prin această funcție.
#[no_mangle]
pub extern "C" fn core_rnd() -> f64 {
    sim().rng.next()
}
/// Un pas al automatului de praf. Întoarce câte celule a înghițit Soarele.
#[no_mangle]
pub extern "C" fn core_step(
    g: u32,
    age: f64,
    ign_age: f64,
    sr: f64,
    hz: f64,
    rel: u32,
    rule: u32,
) -> u32 {
    let s = sim();
    s.phi_src.clear();
    for b in &s.bodies {
        if b.alive {
            s.phi_src.push((b.r, b.j, b.w));
        }
    }
    s.core_step(&recensamant::CoreParams {
        g,
        age,
        ign_age,
        sr,
        hz,
        rel: rel != 0,
        rule,
    })
}

/// O planetă din „Sistemul nostru”; suprafața ei este însămânțată cu generatorul comun.
#[no_mangle]
pub extern "C" fn core_add_scripted(r: u32, j: u32, w: u32, size: f64) {
    let s = sim();
    let b = recensamant::Body::nou(r as usize, j as usize, w as usize, true, size, &mut s.rng);
    s.bodies.push(b);
}
/// Genomul regulii locale al planetei `i` (folosit doar cu „fizici locale”).
#[no_mangle]
pub extern "C" fn core_body_rule(i: u32, g_b: u32, g_s: u32) {
    if let Some(b) = sim().bodies.get_mut(i as usize) {
        b.g_b = g_b;
        b.g_s = g_s;
    }
}
/// Tot ce ține de planete într-o generație: apariție, acreție, suprafețe, impacturi, migrație, centuri.
#[no_mangle]
pub extern "C" fn core_after(gen: u32, sr: f64, hz: f64, emergent: u32, phys: u32) {
    sim().after_bodies(&recensamant::AfterParams {
        gen,
        sr,
        hz,
        emergent: emergent != 0,
        phys: phys != 0,
    });
}
/// Doar suprafețele, când ceasul epocilor așteaptă.
#[no_mangle]
pub extern "C" fn core_boards_only(hz: f64, phys: u32) {
    sim().boards_only(hz, phys != 0);
}
#[no_mangle]
pub extern "C" fn core_nbodies() -> u32 {
    sim().bodies.len() as u32
}
/// Câmpul `f` al planetei `i`: 0 inel, 1 sector, 2 zonă de influență, 3 masă, 4 în viață,
/// 5 cauza dispariției, 6 celule vii pe suprafață, 7 celule schimbate la ultimul pas.
#[no_mangle]
pub extern "C" fn core_body_f(i: u32, f: u32) -> f64 {
    match sim().bodies.get(i as usize) {
        None => -1.0,
        Some(b) => match f {
            0 => b.r as f64,
            1 => b.j as f64,
            2 => b.w as f64,
            3 => b.mass as f64,
            4 => b.alive as u32 as f64,
            5 => b.dead as f64,
            6 => b.alive_n as f64,
            _ => b.act as f64,
        },
    }
}
#[no_mangle]
pub extern "C" fn core_board_ptr(i: u32) -> *mut u8 {
    sim().bodies[i as usize].board.as_mut_ptr()
}
