// SPDX-License-Identifier: Apache-2.0
//! `check-update`: verificarea manuală a unei versiuni noi.
//!
//! Rulează numai când utilizatorul o cere: niciodată la pornire, niciodată în fundal.
//! Citește lista versiunilor publicate pe GitHub prin programul `curl` al sistemului;
//! nu descarcă și nu instalează nimic.

use std::cmp::Ordering;
use std::io::ErrorKind;
use std::process::Command;

const API: &str = "https://api.github.com/repos/chiuta/GENEZA";
const PAGINA: &str = "https://github.com/chiuta/GENEZA/releases";

/// Dacă primul argument al programului este `check-update`, face verificarea și
/// întoarce codul de ieșire; altfel întoarce `None`, fără niciun acces la rețea.
pub fn din_argumente(versiune: &str) -> Option<i32> {
    let mut args = std::env::args_os().skip(1);
    if args.next()?.to_str() != Some("check-update") {
        return None;
    }
    if args.next().is_some() {
        eprintln!("eroare: check-update nu primește alte argumente");
        return Some(2);
    }
    Some(ruleaza(versiune))
}

fn ruleaza(versiune: &str) -> i32 {
    println!("Se contactează api.github.com (serverul vede adresa ta IP)…");
    let agent = format!("GENEZA-check-update/{versiune}");
    match verifica(versiune, |url| cere(url, &agent)) {
        Ok(Rezultat::Noua(v)) => println!("Există versiunea {v}: {PAGINA} (ai {versiune})."),
        Ok(Rezultat::LaZi) => println!("Ai cea mai nouă versiune ({versiune})."),
        Ok(Rezultat::FaraVersiuni) => println!("Nu există încă o versiune publicată: {PAGINA}"),
        Err(e) => {
            eprintln!("Nu s-a putut verifica: {e}.");
            return 1;
        }
    }
    0
}

#[derive(Debug, PartialEq)]
enum Rezultat {
    LaZi,
    Noua(String),
    FaraVersiuni,
}

/// `cere` primește o adresă și întoarce corpul JSON al unui răspuns 200.
fn verifica(
    curenta: &str,
    mut cere: impl FnMut(&str) -> Result<String, String>,
) -> Result<Rezultat, String> {
    let curenta = Versiune::citeste(curenta).ok_or("versiunea locală nu poate fi citită")?;
    let lansari = lista(&cere(&format!("{API}/releases?per_page=20"))?)?;
    let mut ultima = cea_mai_noua(&lansari, "tag_name");
    if ultima.is_none() {
        let etichete = lista(&cere(&format!("{API}/tags?per_page=30"))?)?;
        ultima = cea_mai_noua(&etichete, "name");
    }
    Ok(match ultima {
        None => Rezultat::FaraVersiuni,
        Some(v) if v.compara(&curenta) == Ordering::Greater => Rezultat::Noua(v.text),
        Some(_) => Rezultat::LaZi,
    })
}

fn lista(corp: &str) -> Result<Vec<Json>, String> {
    match Json::citeste(corp) {
        Some(Json::Lista(l)) => Ok(l),
        _ => Err("răspuns neașteptat de la api.github.com".into()),
    }
}

/// Cea mai nouă versiune dintr-o listă; ciornele și etichetele care nu sunt versiuni se sar.
fn cea_mai_noua(lista: &[Json], camp: &str) -> Option<Versiune> {
    lista
        .iter()
        .filter(|o| !matches!(o.camp("draft"), Some(Json::Logic(true))))
        .filter_map(|o| match o.camp(camp) {
            Some(Json::Sir(s)) => Versiune::citeste(s),
            _ => None,
        })
        .max_by(|a, b| a.compara(b))
}

fn cere(url: &str, agent: &str) -> Result<String, String> {
    let r = Command::new("curl")
        .args([
            "--silent",
            "--show-error",
            "--location",
            "--proto",
            "=https",
        ])
        .args(["--connect-timeout", "10", "--max-time", "20"])
        .args(["--user-agent", agent])
        .args(["--header", "Accept: application/vnd.github+json"])
        .args(["--write-out", "\n%{http_code}"])
        .arg(url)
        .output()
        .map_err(|e| match e.kind() {
            ErrorKind::NotFound => "programul „curl” nu este instalat".to_string(),
            _ => format!("nu pot porni curl: {e}"),
        })?;
    if !r.status.success() {
        let mesaj = String::from_utf8_lossy(&r.stderr);
        return Err(format!(
            "fără răspuns de la api.github.com, poate nu există conexiune ({})",
            mesaj.lines().next().unwrap_or("").trim()
        ));
    }
    let text = String::from_utf8_lossy(&r.stdout);
    let (corp, cod) = text
        .rsplit_once('\n')
        .ok_or("răspuns neașteptat de la curl")?;
    match cod.trim() {
        "200" => Ok(corp.to_string()),
        "403" | "429" => Err(
            "GitHub a refuzat cererea (probabil prea multe cereri de la această adresă IP; încearcă mai târziu)"
                .into(),
        ),
        cod => Err(format!("api.github.com a răspuns cu codul HTTP {cod}")),
    }
}

// ---------- versiuni ----------

/// O parte din sufixul de pre-lansare: numerele se compară numeric și vin înaintea textului.
#[derive(Debug, PartialEq, Eq, PartialOrd, Ord)]
enum Parte {
    Numar(u64),
    Text(String),
}

#[derive(Debug)]
struct Versiune {
    numere: Vec<u64>,
    pre: Vec<Parte>,
    text: String,
}

impl Versiune {
    /// Acceptă `v?<cifră>…`, de exemplu `0.2.0`, `v1.0.0-alpha.10`; restul (`engine-v1`) dă `None`.
    fn citeste(eticheta: &str) -> Option<Versiune> {
        let text = eticheta.strip_prefix('v').unwrap_or(eticheta);
        let fara_build = text.split('+').next()?;
        let (baza, sufix) = match fara_build.split_once('-') {
            Some((b, s)) => (b, Some(s)),
            None => (fara_build, None),
        };
        let numere = baza
            .split('.')
            .map(|p| {
                if !p.is_empty() && p.bytes().all(|c| c.is_ascii_digit()) {
                    p.parse::<u64>().ok()
                } else {
                    None
                }
            })
            .collect::<Option<Vec<_>>>()?;
        let pre = match sufix {
            None => Vec::new(),
            Some(s) => s
                .split('.')
                .map(|p| {
                    let valid =
                        !p.is_empty() && p.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-');
                    valid.then(|| match p.parse::<u64>() {
                        Ok(n) => Parte::Numar(n),
                        Err(_) => Parte::Text(p.to_string()),
                    })
                })
                .collect::<Option<Vec<_>>>()?,
        };
        Some(Versiune {
            numere,
            pre,
            text: text.to_string(),
        })
    }

    fn compara(&self, alta: &Versiune) -> Ordering {
        for i in 0..self.numere.len().max(alta.numere.len()) {
            let a = self.numere.get(i).copied().unwrap_or(0);
            let b = alta.numere.get(i).copied().unwrap_or(0);
            if a != b {
                return a.cmp(&b);
            }
        }
        // o versiune finală este mai nouă decât pre-lansările ei
        match (self.pre.is_empty(), alta.pre.is_empty()) {
            (true, true) => Ordering::Equal,
            (true, false) => Ordering::Greater,
            (false, true) => Ordering::Less,
            (false, false) => self.pre.cmp(&alta.pre),
        }
    }
}

// ---------- JSON, strictul necesar ----------

#[derive(Debug, PartialEq)]
enum Json {
    Nul,
    Logic(bool),
    Numar,
    Sir(String),
    Lista(Vec<Json>),
    Obiect(Vec<(String, Json)>),
}

impl Json {
    fn camp(&self, nume: &str) -> Option<&Json> {
        match self {
            Json::Obiect(o) => o.iter().find(|(k, _)| k == nume).map(|(_, v)| v),
            _ => None,
        }
    }

    fn citeste(text: &str) -> Option<Json> {
        let mut c = Cititor {
            s: text.as_bytes(),
            i: 0,
            adancime: 0,
        };
        let v = c.valoare()?;
        c.spatii();
        (c.i == c.s.len()).then_some(v)
    }
}

struct Cititor<'a> {
    s: &'a [u8],
    i: usize,
    adancime: u32,
}

impl Cititor<'_> {
    fn spatii(&mut self) {
        while matches!(self.s.get(self.i), Some(b' ' | b'\t' | b'\r' | b'\n')) {
            self.i += 1;
        }
    }

    fn inghite(&mut self, c: u8) -> bool {
        self.spatii();
        let da = self.s.get(self.i) == Some(&c);
        if da {
            self.i += 1;
        }
        da
    }

    fn valoare(&mut self) -> Option<Json> {
        self.spatii();
        match *self.s.get(self.i)? {
            b'"' => self.sir().map(Json::Sir),
            b'[' | b'{' => self.compus(),
            b'n' => self.cuvant("null", Json::Nul),
            b't' => self.cuvant("true", Json::Logic(true)),
            b'f' => self.cuvant("false", Json::Logic(false)),
            b'-' | b'0'..=b'9' => {
                while matches!(
                    self.s.get(self.i),
                    Some(b'-' | b'+' | b'.' | b'e' | b'E' | b'0'..=b'9')
                ) {
                    self.i += 1;
                }
                Some(Json::Numar)
            }
            _ => None,
        }
    }

    fn cuvant(&mut self, cuvant: &str, v: Json) -> Option<Json> {
        self.s[self.i..].starts_with(cuvant.as_bytes()).then(|| {
            self.i += cuvant.len();
            v
        })
    }

    fn compus(&mut self) -> Option<Json> {
        let obiect = self.s[self.i] == b'{';
        let sfarsit = if obiect { b'}' } else { b']' };
        self.i += 1;
        self.adancime += 1;
        if self.adancime > 64 {
            return None;
        }
        let (mut lista, mut campuri) = (Vec::new(), Vec::new());
        if !self.inghite(sfarsit) {
            loop {
                if obiect {
                    self.spatii();
                    let cheie = self.sir()?;
                    if !self.inghite(b':') {
                        return None;
                    }
                    campuri.push((cheie, self.valoare()?));
                } else {
                    lista.push(self.valoare()?);
                }
                if self.inghite(sfarsit) {
                    break;
                }
                if !self.inghite(b',') {
                    return None;
                }
            }
        }
        self.adancime -= 1;
        Some(if obiect {
            Json::Obiect(campuri)
        } else {
            Json::Lista(lista)
        })
    }

    fn sir(&mut self) -> Option<String> {
        if self.s.get(self.i) != Some(&b'"') {
            return None;
        }
        self.i += 1;
        let mut out = Vec::new();
        loop {
            let c = *self.s.get(self.i)?;
            self.i += 1;
            match c {
                b'"' => return Some(String::from_utf8_lossy(&out).into_owned()),
                b'\\' => {
                    let e = *self.s.get(self.i)?;
                    self.i += 1;
                    let ch = match e {
                        b'"' | b'\\' | b'/' => e as char,
                        b'b' => '\u{8}',
                        b'f' => '\u{c}',
                        b'n' => '\n',
                        b'r' => '\r',
                        b't' => '\t',
                        b'u' => self.unicod()?,
                        _ => return None,
                    };
                    out.extend_from_slice(ch.encode_utf8(&mut [0; 4]).as_bytes());
                }
                _ => out.push(c),
            }
        }
    }

    fn hex4(&mut self) -> Option<u32> {
        let h = self.s.get(self.i..self.i + 4)?;
        self.i += 4;
        u32::from_str_radix(std::str::from_utf8(h).ok()?, 16).ok()
    }

    fn unicod(&mut self) -> Option<char> {
        let mut cod = self.hex4()?;
        if (0xD800..0xDC00).contains(&cod) && self.s[self.i..].starts_with(b"\\u") {
            self.i += 2;
            let jos = self.hex4()?;
            cod = 0x10000 + ((cod - 0xD800) << 10) + (jos.checked_sub(0xDC00)? & 0x3FF);
        }
        Some(char::from_u32(cod).unwrap_or('\u{FFFD}'))
    }
}

#[cfg(test)]
mod teste {
    use super::*;

    fn v(t: &str) -> Versiune {
        Versiune::citeste(t).unwrap_or_else(|| panic!("versiune necitită: {t}"))
    }

    #[test]
    fn ordinea_semver() {
        let sir = [
            "0.9.0",
            "1.0.0-alpha",
            "1.0.0-alpha.1",
            "1.0.0-alpha.9",
            "1.0.0-alpha.10",
            "1.0.0-alpha.beta",
            "1.0.0-beta",
            "1.0.0-beta.2",
            "1.0.0-beta.11",
            "1.0.0-rc.1",
            "v1.0.0",
            "1.0.1",
            "1.2",
            "1.10.0",
        ];
        for p in sir.windows(2) {
            assert_eq!(v(p[0]).compara(&v(p[1])), Ordering::Less, "{p:?}");
            assert_eq!(v(p[1]).compara(&v(p[0])), Ordering::Greater, "{p:?}");
        }
        assert_eq!(v("v1.2").compara(&v("1.2.0+abc")), Ordering::Equal);
    }

    #[test]
    fn etichete_care_nu_sunt_versiuni() {
        for t in ["", "v", "engine-v1.0.0", "nightly", "1..2", "1.x", "v1.0-"] {
            assert!(Versiune::citeste(t).is_none(), "{t}");
        }
    }

    const LANSARI: &str = r#"[
      {"tag_name":"v9.0.0","draft":true,"prerelease":false},
      {"tag_name":"engine-v5.0.0","draft":false,"prerelease":false},
      {"tag_name":"v0.2.0-beta.1","draft":false,"prerelease":true,"body":"a \"b\" \ud83d\ude00\n"},
      {"tag_name":"v0.1.0","draft":false,"prerelease":false,"id":123,"author":{"login":"x","site_admin":false},"assets":[]}
    ]"#;

    #[test]
    fn lansari_fara_ciorne_cu_pre_lansari() {
        let r = verifica("0.1.0", |url| {
            assert!(url.ends_with("/releases?per_page=20"), "{url}");
            Ok(LANSARI.to_string())
        });
        assert_eq!(r, Ok(Rezultat::Noua("0.2.0-beta.1".into())));
    }

    #[test]
    fn local_la_zi_sau_inaintea_lansarilor() {
        for local in ["0.2.0", "0.2.0-beta.1", "1.0.0"] {
            let r = verifica(local, |_| Ok(LANSARI.to_string()));
            assert_eq!(r, Ok(Rezultat::LaZi), "{local}");
        }
    }

    #[test]
    fn fara_lansari_se_citesc_etichetele() {
        let mut cereri = Vec::new();
        let r = verifica("0.1.0", |url| {
            cereri.push(url.to_string());
            Ok(if url.contains("/tags") {
                r#"[{"name":"engine-v3","commit":{}},{"name":"v0.1.1"}]"#.into()
            } else {
                "[]".into()
            })
        });
        assert_eq!(r, Ok(Rezultat::Noua("0.1.1".into())));
        assert_eq!(cereri.len(), 2);
        assert!(cereri[1].ends_with("/tags?per_page=30"));
        let r = verifica("0.1.0", |_| Ok("[]".into()));
        assert_eq!(r, Ok(Rezultat::FaraVersiuni));
    }

    #[test]
    fn erorile_ajung_la_utilizator() {
        assert_eq!(
            verifica("0.1.0", |_| Err("fără rețea".into())),
            Err("fără rețea".to_string())
        );
        assert!(verifica("0.1.0", |_| Ok(r#"{"message":"Not Found"}"#.into())).is_err());
        assert!(verifica("0.1.0", |_| Ok("<html>".into())).is_err());
    }

    #[test]
    fn json_stricat_sau_prea_adanc() {
        for t in ["", "[", "[1,]", "{\"a\" 1}", "\"a", "[] x", "tru"] {
            assert!(Json::citeste(t).is_none(), "{t}");
        }
        assert!(Json::citeste(&"[".repeat(100_000)).is_none());
        assert_eq!(
            Json::citeste(r#" { "a" : [ null , -1.5e+3 , "ă\u0103" ] } "#),
            Some(Json::Obiect(vec![(
                "a".into(),
                Json::Lista(vec![Json::Nul, Json::Numar, Json::Sir("ăă".into())])
            )]))
        );
    }
}
