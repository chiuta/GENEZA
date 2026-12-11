# Note de traducere (0.1.0)

Toate traducerile, în afară de română și engleză, sunt asistate de IA și nerevizuite de vorbitori nativi. Mai jos, termenii de care traducătorii s-au îndoit, pe limbi. Corecturile sunt binevenite (deschideți o problemă sau o cerere de integrare).

Cel mai puțin sigure, după spusele traducătorilor: rmy, crh, rue; apoi yi, la, eo.

## Interfața aplicațiilor

Din 11 decembrie 2026 și interfața celor două aplicații este în 27 de limbi. Româna este sursa, engleza este încorporată în
pagină, iar celelalte 25 sunt pachete (`i18n/<cod>.json` → `lang/3d-<cod>.js` și `lang/clasic-<cod>.js`) încărcate la cerere.
Un text care lipsește dintr-un pachet apare în engleză. `python3 unelte/verifica_traduceri.py` verifică doar forma
(chei, marcaje `$1`/`$T2`, spații), nu calitatea.

Ce au semnalat traducătorii, în toate limbile:

- **Acordul cu numerele.** Ca să evite cazurile și pluralul, multe șabloane au forma „etichetă: număr”; se citesc sec, iar unele
  sunt greșite pentru 1 sau pentru 2–4 (limbile slave).
- **Acordul cuvintelor înlocuite.** Numele de planete și adjectivele de zonă intră în propoziții fără flexiune.
- **Termeni ghiciți**, fără echivalent consacrat: „ridicare stelară”, „carotă”, „căsuțe” (demonul lui Maxwell), „naturi moarte”,
  „pliază curba”, stadiul „Spațiu”.
- **Ghilimelele** sunt “ ” peste tot, nu cele native.
- Încrederea declarată: scăzută pentru rmy, crh și rue; medie-scăzută pentru mk, sq, yi (termeni tehnici) și la; medie sau bună
  pentru celelalte. Niciuna nu a fost revizuită de un vorbitor nativ.

Ghidul de utilizare (`docs/GUIDE.<cod>.md`) este tradus în aceleași limbi; în idiș, săgețile dintre epoci sunt întoarse pentru
scrierea de la dreapta la stânga.

## Pagina de prezentare și README

## fr

AI-assisted translation, not reviewed by a native speaker. Least certain choices:

- **Game of Life** → "Jeu de la vie" (established). App name "Life 3D / Viața 3D" → "Vie 3D": my choice; the app UI itself only exists in Romanian and English, so a reviewer may prefer to keep the original name.
- **glider** → "planeur" (established in French Life literature; "vaisseau" is the broader term for spaceships).
- **soup** → "soupe (aléatoire)": literal calque, used informally by French-speaking Life hobbyists; fairly confident.
- **shearing grid** → "grille cisaillée"; shear → "cisaillement". The physics term is right, the pairing with "grille" is a guess.
- **core (sample)** in "mystery portrait and core" → "carotte" (drilling core). Guess: I assumed a core sample, not a planetary core ("noyau").
- **clean-room** → kept in English, as in the source ("salle blanche" is used in French but mostly for hardware).
- **seed (of the day)** → "graine (du jour)"; "germe" or the English "seed" are also common among programmers.
- **predict-then-run lessons** → "leçons « prédire puis exécuter »": improvised.
- **headless Chrome** → "Chrome sans interface graphique (headless)" in prose, "Chrome headless" in the code comment.
- **Kirkwood gaps** → "lacunes de Kirkwood" (standard). **undo** → "annulation". **Build** (nav) → "Compilation".
- Register: "vous" throughout, although the Romanian uses the informal "tu".
- Numbers: space as thousands separator (16 200, 5 440, 8 000); ordinary spaces were used, a reviewer may want non-breaking ones.

## it

AI-assisted translation, not reviewed by a native speaker. Least certain choices:

- **Game of Life** → "Gioco della vita" (established). App name "Life 3D" → "Vita 3D": my choice; the app UI exists only in Romanian and English, so a reviewer may prefer the original name.
- **glider** → "aliante" (the usual Italian term in Life articles).
- **soup** → "zuppa (casuale)": a literal calque; I am not sure Italian Life hobbyists use it rather than the English "soup" or "brodo". Guess.
- **shearing grid** → "griglia in scorrimento"; shear → "scorrimento". The stricter physics term would be "taglio" / "sforzo di taglio" (or "shear"); I picked the more readable one. Please review r3 first.
- **core (sample)** in "mystery portrait and core" → "carota" (drilling core, "carotaggio"). Guess: I assumed a core sample, not a planetary core ("nucleo"); "carota" also reads as "carrot" out of context.
- **clean-room** → kept in English.
- **seed (of the day)** → "seme (del giorno)"; programmers often leave "seed" in English.
- **Maxwell's demon** → "diavoletto di Maxwell" (the traditional Italian form; "demone di Maxwell" is also used).
- **Kirkwood gaps** → "lacune di Kirkwood"; **asteroid belt** → "fascia degli asteroidi"; **Jupiter** → "Giove".
- **predict-then-run lessons** → "lezioni «prevedi e poi esegui»": improvised.
- **Play** (ctl_play) → "Avvia"; "Riproduci" is the alternative. **mock-ups** → "bozzetti" (could be "mockup").
- Numbers use the dot as thousands separator (16.200, 5.440, 8.000). Informal "tu", as in the Romanian.

## es

AI-assisted translation, not reviewed by a native speaker. Neutral/European Spanish, informal "tú". Least certain choices:

- **Game of Life** → "Juego de la vida" (established). App name "Life 3D" → "Vida 3D": my choice; the app UI exists only in Romanian and English, so a reviewer may prefer the original name.
- **glider** → "planeador" (established; "deslizador" also exists).
- **soup** → "sopa (aleatoria)": literal calque, fairly common in Spanish Life texts but partly a guess.
- **shearing grid** → "rejilla con cizalladura"; shear → "cizalladura" ("cizalla" is the Latin American preference). The pairing with "rejilla" is a guess; "malla" or "cuadrícula" are alternatives for grid.
- **core (sample)** in "mystery portrait and core" → "testigo" (drilling core). Guess: I assumed a core sample, not a planetary core ("núcleo"); "testigo" alone may be read as "witness", a reviewer might prefer "testigo de sondeo".
- **clean-room** → kept in English ("sala limpia" exists but is not used for software).
- **seed (of the day)** → "semilla (del día)" (standard in programming).
- **Kirkwood gaps** → "huecos de Kirkwood" (also "lagunas de Kirkwood").
- **WebAssembly target** → "destino WebAssembly" ("target" is often left in English).
- **predict-then-run lessons** → "lecciones de «predice y luego ejecuta»": improvised.
- **undo** → "deshacer"; **trackers** → "rastreadores"; **tests** → "pruebas".
- Numbers follow RAE style: space for five digits and up (16 200), none for four (5440, 8000); percentages with a space (75 %).

## pt

AI-assisted translation, not reviewed by a native speaker. Least certain choices:

- **Variant**: I wrote European Portuguese (autómato, ficheiro, telemóvel, demónio, grelha, cintura de asteroides, batota). This was my decision, not a given; a Brazilian reader would expect autômato, arquivo, celular, demônio, grade, cinturão, trapaça. Please confirm which variant is wanted.
- **Game of Life** → "Jogo da Vida" (established). App name "Life 3D" → "Vida 3D": my choice; the app UI exists only in Romanian and English.
- **glider** → "planador" (established).
- **soup** → "sopa (aleatória)": literal calque; guess.
- **shearing grid** → "grelha com cisalhamento"; shear → "cisalhamento" ("corte" is also used in pt-PT physics). The pairing is a guess.
- **core (sample)** in "mystery portrait and core" → "testemunho de sondagem". Guess: I assumed a drilling core, not a planetary core ("núcleo"); "carote" is another pt-PT option.
- **clean-room** → kept in English.
- **seed (of the day)** → "semente (do dia)".
- **Kirkwood gaps** → "lacunas de Kirkwood" ("falhas de Kirkwood" also exists).
- **WebAssembly target** → "alvo WebAssembly"; **undo** → "anular"; **Language** (nav) → "Língua" ("Idioma" is equally possible).
- **predict-then-run lessons** → "lições de «prever e depois executar»": improvised.
- Register: formal/impersonal ("pode", "encontre"), whereas the Romanian uses informal "tu".
- Numbers: space for five digits and up (16 200), none for four (5440, 8000).

## de

AI-assisted translation, not reviewed by a native speaker. Informal "du", as in the Romanian. Least certain choices:

- **Game of Life** → "Spiel des Lebens" (established; many German texts also keep "Game of Life"). App name "Life 3D" → "Leben 3D": my choice; the app UI exists only in Romanian and English, so the original name may be preferable.
- **glider** → "Gleiter" (established).
- **soup** → "(zufällige) Suppe": literal calque; German hobbyists may simply say "Soup" or "Zufallsmuster". Guess.
- **shearing grid** → "scherendes Gitter"; shear → "Scherung". The physics term is right; the participle with "Gitter" is a guess ("geschertes Gitter" is the alternative).
- **core (sample)** in "mystery portrait and core" → "Rätselbohrkern" (Bohrkern = drilling core). Guess: I assumed a core sample, not a planetary core ("Kern"), and the compound is my own coinage.
- **clean-room** → "Clean-Room" (English kept, German capitalisation and hyphenated compounds).
- **seed (of the day)** → "Seed (des Tages)": left in English, as German programmers do; "Startwert" or "Saat" are alternatives.
- **Maxwell's demon** → "Maxwell'scher Dämon" (also "Maxwellscher Dämon").
- **Kirkwood gaps** → "Kirkwood-Lücken"; **habitable zone** → "habitable Zone".
- **census of systems** → "Bestandsaufnahme von Systemen" ("Zensus" possible).
- **Build** → "Bauen"; **mock-ups** → "Attrappen" ("Mock-ups" possible); **undo** → "Rückgängig".
- **predict-then-run lessons** → "Lektionen nach dem Muster „erst vorhersagen, dann ausführen“": improvised.
- "die crowded" (stage1) → "im Gedränge", a loose rendering of the Romanian "sufocate". Numbers use the dot (16.200, 5.440, 8.000).

## hu

AI-assisted translation, not reviewed by a native speaker. Least certain choices:
- Game of Life -> "Életjáték" (established). The app name "Life 3D" was rendered "Élet 3D" by analogy with the Romanian "Viața 3D".
- glider -> "sikló" (used in Hungarian Life texts, but "glider" untranslated is also common).
- soup -> "leves" (literal; a guess, may be unfamiliar jargon).
- oscillator -> "oszcillátor".
- shearing grid -> "nyíródó rács"; shear -> "nyírás" (physics term; the adjective form is a guess).
- core sample (README, "mystery ... core") -> "fúrómag".
- seed of the day -> "Napi mag" ("daily seed"); I avoided "a nap magja" because it also reads as "the Sun's core".
- clean-room -> left in English.
- build -> "Fordítás" (i.e. "compile"); "buildelés" is the colloquial alternative.
- habitable zone -> "lakható zóna"; Kirkwood gaps -> "Kirkwood-rések"; transits -> "átvonulások".
- predict-then-run lessons -> a descriptive phrase in quotes; no set term.
- Numbers: 16 200 with a non-breaking space, four-digit numbers ungrouped (5440, 8000).

## uk

AI-assisted translation, not reviewed by a native speaker.

- Game of Life: гра «Життя» (the usual Ukrainian name). The app "Life 3D" is rendered «Життя 3D».
- glider: "глайдер". "планер" is also used in Ukrainian texts; I am not sure which is more common.
- soup: «суп» in quotes, a literal calque; no established term known to me.
- shearing grid: "зсувна сітка", shear = "зсув". A guess based on the physics term.
- core (sample) in "mystery portrait and core": "керн" (drill core). I assumed "core sample" is meant.
- seed / seed of the day: "зерно" / "зерно дня" (as in random seed); "сід" is the slang alternative.
- clean-room: left in Latin script, as in the Romanian original.
- Kirkwood gaps: "люки Кірквуда" (astronomy term); habitable zone: "придатна для життя зона" ("зона, придатна для життя" is the usual order; "населена зона" is also seen).
- trackers: "трекери"; emergent: "емерджентний" ("емергентний" is also used).
- Thousands are separated with a no-break space (16 200).

## rmy

- Variety/orthography: Kalderash-leaning Vlax Romani as spoken in Romania, in the pan-Vlax Latin spelling (č, š, ž, čh, kh, ph, th, x, rr), NOT the Courthiade/Romanian school alphabet (ć, ś, ź, θ, q). A reviewer may want to convert it.
- Game of Life: "Khelimos le Trajosko" — no established name exists; "trajo" (Vlax) chosen over "dživipen".
- glider: "planoro" (loan from Romanian "planor"). soup: "zumi" (the inherited word for soup; a calque). oscillator: "oscilatoro".
- shearing grid: "e grila kaj thavdel" (the grid that flows); shear: "forfekimos" (from Romanian "forfecare") — a guess.
- core sample: "karota" with a gloss in brackets (Romanian loan) — a guess. seed: "sumburr" — unsure; it may be read as "kernel/bud" by some speakers.
- gaps: "šuše thana" (empty places). clean-room: left in English. page: "patrin"; build: "vazdimos"; translation: "amboldimos"; sound: "suneto" (loan).
- Technical vocabulary is largely Romanian/international loans with Romani endings (-o, -a, -urja, -imos), as speakers in Romania tend to do.
- Case agreement, oblique forms and genitive agreement were written from general knowledge of Vlax grammar and are likely to contain errors.
- Overall confidence: LOW. This is the weakest of the four; it needs a full read by a native speaker before being presented as more than a draft.

## tr

AI-assisted translation, not reviewed by a native speaker.

- Game of Life: "Hayat Oyunu" (established; "Yaşam Oyunu" is also in use). The pun "Life within Life" is kept as "Hayat içinde Hayat", but ordinary "life" elsewhere is "yaşam".
- "Life 3D" (app name) is left in English because the app UI only exists in Romanian and English; a reviewer may prefer "Hayat 3B".
- 3D as an adjective: "3B" (e.g. "3B kural"). Mixed with "Life 3D" this may look inconsistent.
- glider: "planör" (used in Turkish Life texts; fairly confident). oscillator: "osilatör".
- soup: "çorba" — literal calque, a guess; no established Turkish term that I know of.
- shearing grid: "kayan (kesmeli) ızgara"; shear: "kesme" (the mechanics term). Unsure this reads naturally.
- core sample ("mystery ... core"): "karot" (the drilling term) — a guess from context.
- clean-room: left as "clean-room", glossed once in the README as "temiz oda".
- seed of the day: "Günün tohumu"; emergent: "beliren" (rather than "emerjan").
- Maxwell's demon: "Maxwell cini" (standard in Turkish physics texts); Kirkwood gaps: "Kirkwood boşlukları".
- Address form is informal "sen" throughout, matching the Romanian original.

## crh

AI-assisted translation, not reviewed by a native speaker. **Overall confidence: low to moderate** — this is the least reliable of the set and should be read in full by a speaker.

- Orthography: the Latin alphabet adopted in Crimea in 1992/1997 (â, ç, ğ, ı, ñ, ö, q, ş, ü), with literary-standard (central dialect) forms: no initial h ("ayat", "er", "üceyre"), -nen for "with", "degil", "ola/ete" present tense. Confident about the alphabet, less about individual spellings (e.g. "simulâtsiya", "ostsillâtor", "litsenziya", "potentsial" follow the ts-for-ц convention; some writers use "c"-less variants).
- Game of Life: "Ayat Oyunı" — my own rendering; I know of no established Crimean Tatar name. "Yaşayış Oyunı" would be an alternative.
- "Life 3D" (app name) and "3D" are left as in English.
- glider: "planer" (Russian-style loan) — a guess. soup: "şorba" — literal calque, a guess. oscillator: "ostsillâtor".
- shearing grid: "qayğan ağ" (literally "sliding net"); shear: "qayma". A guess; no technical term known to me.
- core sample: "kern" (Russian drilling loan) — a guess. clean-room: left in English.
- seed of the day: "Künniñ urluğı"; cell: "üceyre"; app: "programma" (not "qullanım"); browser: "brauzer"; repository: "repozitoriy"; build: "quruv".
- Maxwell's demon: "Maxwell cını"; Kirkwood gaps: "Kirkwood boşluqları" (names kept in original spelling; Cyrillic-influenced usage would write Maksvell/Kirkvud); Jupiter: "Yupiter"; moons: "yoldaşlar" (satellites).
- Date written "2026 s. dekabr 11" (year–month–day order); a reviewer may prefer "2026 senesi dekabrniñ 11-i". Number grouping uses a no-break space.
- Vowel harmony in suffixes and several verb forms ("kötelire", "kenişletti", "teşkere") are unverified.

## ru

AI-assisted translation, not reviewed by a native speaker.

- Game of Life: игра «Жизнь» (established name). "Life 3D" is rendered «Жизнь 3D».
- glider: "планер" (the term used by Russian Wikipedia); "глайдер" is equally common among hobbyists.
- soup: «суп» in quotes, a calque; hobbyists use it, but it is informal.
- shearing grid: "сдвиговая сетка", shear = "сдвиг". A guess; the Romanian says "the grid that flows".
- core (sample): "керн". I assumed a drill core is meant in "mystery portrait and core".
- seed / seed of the day: "зерно" / "зерно дня"; "сид" is the common jargon alternative.
- clean-room: left in Latin script.
- Kirkwood gaps: "люки Кирквуда" (standard; "щели Кирквуда" also exists). Habitable zone: "обитаемая зона".
- "predict-then-run lessons": «сначала предскажи, потом запусти» — free rendering.
- Thousands are separated with a no-break space (16 200).

## sr

AI-assisted translation, not reviewed by a native speaker. Ekavian standard, Cyrillic script.

- Game of Life: "Игра живота" (name used on Serbian Wikipedia). "Life 3D": "Живот 3D".
- glider: "једрилица". I believe this is the term used in Serbian descriptions of the game, but "глајдер" also occurs; moderately confident.
- soup: „супа“ in quotes — a literal calque, a guess.
- shearing grid: "смичућа решетка", shear = "смицање" (mechanics term). The participle form is a guess and may sound unnatural.
- core (sample): "језгро (узорак)" — I added "(узорак)" to signal a core sample; a guess.
- seed / seed of the day: "семе" / "семе дана". A guess.
- clean-room: left in Latin script. Latin names get Serbian case endings with a hyphen (Rust-у, Chrome-у).
- universe: "свемир" (alternatives: "универзум", "васиона"); habitable zone: "настањива зона"; trackers: "пратиоци" (uncertain; "трекери" is the alternative).
- "кôд" is written with a circumflex to distinguish it from the preposition "код"; a reviewer may prefer plain "код".
- Numbers use a dot for thousands (16.200); the date is "11. децембар 2026."

## sk

AI-assisted translation, not reviewed by a native speaker. Least certain choices:
- Game of Life -> "Hra života" (established). App name "Life 3D" -> "Život 3D", following the Romanian "Viața 3D".
- glider -> "klzák" (calque parallel to Czech "kluzák"; I am not sure it is the settled Slovak term).
- soup -> "polievka" (literal; a guess).
- shearing grid -> "šmyková mriežka", shear -> "šmyk" (mechanics term; a guess in this context).
- core sample -> "vrtné jadro".
- seed of the day -> "Semienko dňa" ("semienko" for a random seed is informal; "seed" is often left in English).
- clean-room -> left in English.
- build -> "Zostavenie"; undo -> "krok späť".
- cellular automaton -> "celulárny automat" ("bunkový automat" also exists).
- butterfly effect -> "efekt motýlích krídel"; reversible -> "vratný".
- stat1-stat4 follow a number; the genitive plural used may not agree with every number (e.g. "2 ... aplikácie" vs "45 ... kontrol") - please check against the actual figures on the page.
- GENEZA is treated as grammatically feminine ("je napísaná").

## bg

AI-assisted translation, not reviewed by a native speaker.

- Game of Life: „Игра на живот“ (the name used on Bulgarian Wikipedia; „Играта на живота“ also occurs). "Life 3D": „Живот 3D“.
- glider: "глайдер" (transliteration; "планер" is a possible alternative). Not sure which is preferred.
- soup: „супи“ in quotes — a literal calque, a guess.
- shearing grid: "срязващата се решетка", shear = "срязване" (mechanics term). Least confident item; may read oddly.
- core (sample): "сондажна ядка". I assumed a drill core is meant; if it is just "nucleus", use "ядро".
- seed / seed of the day: "семе" / "семе на деня". A guess; programmers often just say "seed" or "сийд".
- clean-room: left in Latin script.
- Kirkwood gaps: "празнини на Къркууд" — the transliteration Къркууд follows current rules, but "Кирквуд" is also found. Conway = "Конуей", Maxwell = "Максуел".
- trackers: "тракери" (colloquial); emergent: "емерджентен".
- Thousands are separated with a no-break space (16 200).

## hr

AI-assisted translation, not reviewed by a native speaker. Least certain choices:
- Game of Life -> "Igra života" (established). App name "Life 3D" -> "Život 3D", following the Romanian "Viața 3D".
- glider -> "jedrilica" (a guess; Croatian texts often keep "glider").
- soup -> "juha" (literal; a guess).
- shearing grid -> "smična rešetka", shear -> "smicanje" (mechanics term; a guess in this context).
- core sample -> "jezgra bušotine" (unsure; "uzorak jezgre" is an alternative).
- seed of the day -> "Sjeme dana" (literal; a guess for a random seed).
- clean-room -> left in English (declined once as "clean-rooma").
- cellular automaton -> "stanični automat" ("celularni automat" is also used).
- Kirkwood gaps -> "Kirkwoodove pukotine"; habitable zone -> "nastanjiva zona"; butterfly effect -> "leptirov učinak".
- "annihilate" -> "se poništi" (plain wording rather than "anihilira").
- licence -> "licencija" (standard), "licenca" is the colloquial form.
- Numbers use the dot as thousands separator (16.200); dates end with a full stop ("11. prosinca 2026.").
- stat1-stat4 follow a number; case forms may not agree with every number - check against the figures on the page.

## el

AI-assisted translation, not reviewed by a native speaker.

- Game of Life: "Παιχνίδι της Ζωής" (established). GENEZA is treated as neuter ("Το GENEZA").
- "Life 3D" (app name) is left in English, since the app UI exists only in Romanian and English; "3D rules" is "τρισδιάστατοι κανόνες".
- glider: "ανεμόπτερο" — used in some Greek texts on Life, but many simply write "glider"; moderately confident.
- soup: "σούπα" — literal calque, a guess. oscillator: "ταλαντωτής" (confident).
- shearing grid: "διατμητικό πλέγμα"; shear: "διάτμηση" (the physics term). Correct technically; may sound stiff.
- core sample ("mystery ... core"): "πυρήνας δειγματοληψίας" — a guess from context; "καρότο" is the drilling jargon.
- clean-room: left in English. cellular automaton: "κυτταρικό αυτόματο" ("κυψελωτό αυτόματο" also exists).
- Names transliterated: Κόνγουεϊ, Μάξγουελ, Κέρκγουντ ("διάκενα του Κέρκγουντ"); Jupiter is "Δίας".
- probe: "διαστημική βολίδα"; trackers: "ιχνηλάτες"; bits left as "bit"; "headless Chrome" left in English.
- annihilate: "καταλήγουν σε αλληλοεξόντωση" — "εξαϋλώνονται" would be the physics word; reviewer's choice.
- seed of the day: "Ο σπόρος της ημέρας". Address form is informal singular; "μόνος σου" in "Build it yourself" is masculine by default.

## yi

- Variety/orthography: Standard Yiddish in YIVO orthography with full pointing (אַ אָ פּ פֿ ייִ ײַ וו כּ תּ בֿ), maqaf (־) in compounds; text is right-to-left with Latin-script names embedded.
- Game of Life: "שפּיל פֿון לעבן" — a literal rendering; I know of no established Yiddish name. Life 3D → "לעבן 3D".
- cell: "קעמערל" (the YIVO biological term), so cellular automaton = "קעמערל־אויטאָמאַט"; a reviewer might prefer "צעלולאַרער אויטאָמאַט".
- glider: "גליידער" (loan, plural "גליידערס"). soup: "זופּ". oscillator: "אָסצילאַטאָר".
- shearing grid: "די נעץ ... וואָס פֿליסט און שערט זיך"; shear: "דאָס שערן" — a guess; no technical term known to me.
- core sample: "בויערקערן" (calque of German Bohrkern) — a guess. seed of the day: "זוימען פֿון טאָג". clean-room: left in English.
- Kirkwood gaps: "קירקוווּד־בלויזן"; Maxwell's demon: "מאַקסוועלס שד"; butterfly effect: "פֿלאַטערל־עפֿעקט"; browser: "בלעטערער"; file: "טעקע"; command line: "באַפֿעל־שורה"; score: "חשבון".
- Address form: polite/plural "איר". Negation spelled "נישט".
- Bidirectional text: lines mixing Hebrew script with Latin names (Rust, HashLife, CLEANROOM.md) should be checked visually in the rendered page.
- Overall confidence: medium for grammar and spelling, medium-low for computing and cellular-automaton terms.

## cs

AI-assisted translation, not reviewed by a native speaker. Least certain choices:
- Game of Life -> "Hra života" (established). App name "Life 3D" -> "Život 3D", following the Romanian "Viața 3D".
- glider -> "kluzák" (used in Czech Life texts; fairly confident).
- soup -> "polévka" (literal; a guess).
- shearing grid -> "smyková mřížka", shear -> "smyk" (mechanics term; a guess in this context).
- core sample -> "vrtné jádro".
- seed of the day -> "Semínko dne" (informal for a random seed; "seed" is often left in English).
- clean-room -> left in English.
- build -> "Sestavení"; undo -> "krok zpět"; reversible -> "vratný".
- cellular automaton -> "celulární automat" ("buněčný automat" is the other common form).
- red giant -> "rudý obr"; butterfly effect -> "motýlí efekt".
- stat1-stat4 follow a number; the case forms may not agree with every number (e.g. "2 ... aplikace" vs "45 ... kontrol") - check against the figures shown on the page.
- GENEZA is treated as grammatically feminine ("je napsána").

## pl

AI-assisted translation, not reviewed by a native speaker. Least certain choices:
- Game of Life -> "Gra w życie" (established). App name "Life 3D" -> "Życie 3D", following the Romanian "Viața 3D".
- glider -> "szybowiec" (established in Polish Life texts).
- soup -> "zupa" (literal; a guess, may read as odd jargon).
- shearing grid -> "ścinana siatka", shear -> "ścinanie" (mechanics term; the participle is a guess).
- core sample -> "rdzeń wiertniczy".
- seed of the day -> "Ziarno dnia" ("ziarno" is used for random seeds in Polish).
- clean-room -> left in English.
- build -> "Budowanie"; headless Chrome -> "Chrome w trybie headless".
- habitable zone -> "ekosfera" (the standard astronomical term; "strefa zamieszkiwalna" is the alternative).
- asteroid belt -> "pas planetoid"; Jupiter -> "Jowisz"; Kirkwood gaps -> "przerwy Kirkwooda".
- "solar systems" in the generic sense (p3d) -> "układy planetarne".
- stat1-stat4 follow a number; case forms may not agree with every number - check against the figures on the page.
- GENEZA is treated as feminine ("została napisana").

## hy

AI-assisted translation, not reviewed by a native speaker. Eastern Armenian, reformed (Republic of Armenia) orthography.

- Game of Life: «Կյանք» խաղ (the form used by Armenian Wikipedia, as far as I know); fairly confident.
- "Life 3D" (app name) left in English; "3D rules" is "եռաչափ կանոն".
- glider: "գլայդեր" (transliteration) — a guess; "սահորդ" or "պլաներ" are possible alternatives.
- soup: «ապուր», in guillemets — literal calque, a guess. oscillator: "օսցիլյատոր".
- shearing grid: "սահքային ցանց"; shear: "սահք" (mechanics term). Unsure it reads naturally.
- core sample: "հորատանմուշ" — a coined-looking compound; a guess. "emergent": "էմերջենտ" (loanword; "ինքնածին" may be better).
- clean-room: left in English. licence: "արտոնագիր" ("լիցենզիա" is equally common). AI: "ԱԲ".
- sound vs voice: "հնչյունները" for the sound, "ձայնը" for the narrator's voice, to avoid repeating "ձայն".
- Names: Քոնուեյ, Մաքսվել, Քիրքվուդ, Յուպիտեր. Number grouping uses a space (16 200).
- Punctuation: Armenian full stop "։", "՝" before enumerations, and "․" (U+2024) where the source has a colon or semicolon between clauses — please check these choices.
- seed of the day: "Օրվա սերմը"; Play button: "Գործարկել" (literally "run"; "Նվագարկել" is the media-player word).

## rue

AI-assisted translation, not reviewed by a native speaker. Of the six languages in this batch this is the one I trust least.

- Variety: I aimed at the Prešov (Slovakia) codified standard and its orthography (ы, ї after soft consonants, ё, ґ, the reflexive "ся" written separately, month names such as "децембер"). Confidence is low to moderate: some forms are probably influenced by Ukrainian or Slovak, and gender/case agreement may be wrong in places. It is not Pannonian (Vojvodina) Rusyn and not Lemko.
- lang_name: "Русиньскый" (the task example gave "Русинська", which is the Ukrainian-style form; "Русиньскый язык" is the Prešov self-name). Please confirm.
- Game of Life: "Гра жывота" — a guess; no established Rusyn name known to me.
- glider: "планер"; soup: «полівка» (the everyday word for soup); both guesses.
- shearing grid: "сітка, што ся зсувать", shear = "зсув" — borrowed from Ukrainian usage, a guess.
- core (sample): "керн"; seed of the day: "зерно дня" — guesses.
- cell: "клітка" (Prešov Rusyn may prefer "бунька"); cellular automaton: "клітковый автомат".
- Words modelled on Slovak: "заряджіня" (device), "жрідловый код" (source code), "приказовый рядок" (command line), "обывательна зона" (habitable zone), "переглядач" (browser), "умела інтеліґенція" (AI), "скоре" (score).
- clean-room left in Latin script. Thousands use a no-break space; the date is "11. децембра 2026".

## sq

AI-assisted translation, not reviewed by a native speaker. Standard Albanian (Tosk-based standard).

- Game of Life: "Loja e Jetës" — I believe this is the usual name, but usage is thin; "Lojë e Jetës" appears in indefinite form in the tagline.
- "Life 3D" (app name) left in English, since the app UI exists only in Romanian and English.
- glider: "planer" (plural "planerë") — a guess by analogy with the aircraft; no established Albanian Life term that I know of.
- soup: "supë" — literal calque, a guess. oscillator: "oshilator" (confident).
- shearing grid: "rrjeta me prerje"; shear: "prerje" (as in "sforcim prerës"). Least sure of this one; "rrëshqitje" is an alternative.
- core sample ("mystery ... core"): "karota" (drilling loanword) — a guess; a reviewer may prefer "mostër bërthame".
- clean-room: left in English. seed of the day: "Fara e ditës". emergent: "emergjente".
- Names kept in original spelling with Albanian case endings: "Conway-t", "Kirkwood-it", "Maxwell-it"; older texts transliterate (Maksuell). Jupiter: "Jupiteri".
- "planetë" used as plural of "planet" (the standard also accepts "planete"); "tingulli" is used for the sound and "zëri" for the narrator's voice.
- trackers: "gjurmues"; undo: "zhbërje"; browser: "shfletues"; number grouping uses a dot (16.200).

## mk

AI-assisted translation, not reviewed by a native speaker.

- Game of Life: „Игра на животот“. I believe this is the established name, but I am not certain („Игра на живот“ is possible). "Life 3D": „Живот 3D“.
- glider: "едрилица". A guess by analogy with Serbian; "глајдер" is the alternative.
- soup: „супи“ in quotes — a literal calque, a guess.
- shearing grid: "решетка со смолкнување", shear = "смолкнување" (mechanics term). Low confidence that this reads naturally.
- core (sample): "јадро (примерок)" — a guess; I assumed a core sample is meant.
- seed / seed of the day: "семе" / "семе на денот". A guess.
- clean-room: left in Latin script.
- universe: "универзум" (alternative: "вселена"); habitable zone: "настанлива зона"; trackers: "следачи"; browser: "прелистувач"; repository: "складиште".
- Kirkwood gaps: "Кирквудови празнини"; Conway = "Конвеј"; Maxwell's demon = "Максвелов демон".
- Numbers use a dot for thousands (16.200); the date is "11 декември 2026 г."

## eo

- Variety/orthography: standard Fundamento-based Esperanto with full diacritics (ĉ ĝ ĥ ĵ ŝ ŭ); no x-system.
- Game of Life: "Ludo de Vivo" (established; "Vivo 3D" for the app name Life 3D).
- glider: "glisilo" (the usual Esperanto term). soup: "supo" (literal calque, used as jargon). oscillator: "oscilanto".
- still life (not needed in the strings): would be "senmova vivo" — a guess.
- shearing grid: "tonde fluanta krado" / shear = "tondo" — a paraphrase combining the RO "grid that flows" and EN "shearing"; a physicist may prefer another term.
- core sample (mystery core): "borkerno" — transparent compound, not attested by me in this sense.
- clean-room: left in English. seed of the day: "semo de la tago". Kirkwood gaps: "breĉoj de Kirkwood".
- habitable zone: "vivebla zono"; asteroid belt: "asteroida zono"; browser: "retumilo"; licence: "permesilo"; headless: "senkapa (headless)".
- Thousands are written with a space (16 200), decimal-comma convention.
- Overall confidence: high for grammar and general vocabulary, medium for the cellular-automaton jargon.

## la

- Variety/orthography: neo-Latin in classical spelling (i/u/v, no j, no macrons), with modern vocabulary broadly as on Vicipaedia.
- Game of Life: "Ludus Vitae" (used on Vicipaedia); app name Life 3D → "Vita 3D".
- glider: "figura labens" (a paraphrase, "gliding figure"; there is no established Latin term — my choice).
- soup: "mixtura fortuita" (paraphrase, "random mixture"). still life (not needed): would be "figura immota" — a guess.
- shearing grid: "craticula fluens" (follows the Romanian "grid that flows"); shear itself is paraphrased as "dispar anulorum cursus" (unequal motion of the rings). No technical Latin word for shear was found.
- core sample: "specimen terebratum" (a guess). seed of the day: "semen diei". clean-room: left in English.
- app: "programma"; file: "fasciculus"; browser: "navigatrum"; command line: "linea iussorum"; probe: "sonda" (loan); Romanian: "Dacoromanice / Dacoromanica".
- "bitorum" (bits), "calibratio", "civilizatio", "potentiale" are modern formations. Names: Conwayi, Kirkwoodianae, Maxwellianus, Iuppiter/Iove.
- Date given as "die 11 Decembris 2026" to keep the numeral, rather than the Roman calendar form.
- Overall confidence: medium. Grammar should be sound; the modern technical vocabulary is partly my own choice and a Latinist may want other words.

## Căutarea după țintă (adăugată după 0.1.0 inițial)

Cele 20 de texte noi (17 etichete, 3 șabloane) sunt traduse de IA, nerevizuite. Fraza „Caută un sistem cu … 5 planete și … 2 giganți”
este lipită din patru controale, deci în limbile cu cazuri (cs, hu, hy, la, el, hr, de, pl, ru, uk, sk, sr) numele sunt puse
la cazul cerut de „cu”; la romani, tătara crimeeană, rusină și idiș gramatica este ghicită.
