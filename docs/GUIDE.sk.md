# GENEZA — používateľská príručka

[Română](GHID.md) · [English](GUIDE.en.md)

Verzia: 0.1.0 · Posledná aktualizácia: 11. decembra 2026

## V skratke

GENEZA má dve stránky. Obe fungujú bez internetu: môžete si ich uložiť a otvoriť z disku.

- **Život 3D** ukazuje slnečnú sústavu ako celulárny automat. Nie je to fyzika: je to symbolický model.
- **Hra života** je klasický Conwayov automat na plochej mriežke.

Jazyk sa vyberá zo zoznamu v hornej časti stránky.

## Život 3D

### Prvé kroky

1. Nechajte bežať scénu “Naša sústava” alebo skočte na epochu z radu pod scénou.
2. Ťahaním scénu otáčate. Koliesko myši alebo posuvník “Priblíženie” ju priblíži.
3. Ťuknite na planétu: uvidíte jej povrch, oblohu a vrtné jadro.
4. “Emergentná sústava” + “Nové semienko” vám dá zakaždým inú sústavu.

### Scény

| Scéna | Čo vidíte |
|---|---|
| Naša sústava | osem planét, umiestnených na svoje miesta; prach, Slnko a pás vychádzajú z automatu |
| Emergentná sústava | planéty vznikajú samy; každé semienko dá inú sústavu |
| Vratný čas | oblak, ktorý možno pustiť dozadu až do počiatočného stavu |
| Rozpínajúci sa priestor | mriežka sa rozťahuje, až kým vesmír nezamrzne |
| 3D klzák | skutočné klzáky 3D automatu na kubickej mriežke |

### Epochy

Hmlovina → disk → Slnko sa zapáli → stabilná sústava → červený obor → biely trpaslík. Epochy neprichádzajú
v pevne daných generáciách: Slnko sa zapáli, keď nazbiera dosť hmoty, a sústava sa stane stabilnou, keď sa disk vyčistí.

### Planéty a život

- Pravidlo povrchu závisí od zóny: horúca, mierna (Conwayovo pravidlo) alebo zamrznutá.
- Na miernych planétach život stúpa po stupňoch: Bunka, Tvor, Kmeň, Civilizácia, Vesmír.
- Najrýchlejšie stúpa, keď sú na povrchu vzory, ktoré **pretrvávajú a pohybujú sa**. Zamrznutý povrch stúpa sotva;
  chaotický tiež. Údaj “zložitosť” pod glóbusom ukazuje, kde ste (najlepšie je okolo 0,25).
- Kreslite na mapu planéty alebo vložte vzor RLE. “Proroctvo” vám povie osud vzoru.

### Kód vesmíru

`E-4600` znamená emergentnú scénu, semienko 4600. `-T` zapína relativistický čas, `-V` kalibrovanú rozmanitosť,
`-P3` vyberie tretiu planétu. Rovnaký kód dá rovnaký vesmír na každom zariadení. “Prehrateľný vesmír” pridáva vaše
zásahy; “Portrét” ich ukryje do obrázka.

### Laboratórium

| Pokus | Čo robíte |
|---|---|
| Semienko dňa | rovnaký vesmír pre všetkých; cieľom je stupeň Vesmír za čo najmenej generácií; skóre sa overuje opätovným prehratím |
| Predpovedajte, potom spustite | šesť otázok; najprv odpoviete, potom to automat overí |
| Efekt motýlích krídel | ten istý vesmír dvakrát, s jedinou zmenenou bunkou |
| Observatórium | skrytá sústava; spočítajte planéty zo svetelnej krivky a nájdite periódu jej zložením |
| Záhadný portrét a vrtné jadro | prečítajte históriu sústavy alebo planéty z jediného obrázka |
| Démon, ktorého riadite | v scéne “Vratný čas” presúvate bunky s rozpočtom 600 bitov |
| Stena portrétov | veľa sústav vedľa seba; ťuknutím niektorú navštívite |
| Atlas zrážok | vyberte reakciu medzi dvoma klzákmi a pozrite si ju |
| Atlas pravidiel | ťuknite na 3D pravidlo a uvidíte jeho klzák |

### Zvuk a hlas

“Zvuk” mení zrody a obehy na tóny. “Vypočuť si pás” prehrá prstence pásu. “Rozprávač” číta udalosti
nahlas hlasom prehliadača. Nič z toho zatiaľ nikto neoveril sluchom.

## Klasická Hra života

- Ťahaním po mriežke kreslíte alebo mažete bunky; “Prehrať” spúšťa, “Krok” postúpi o jednu generáciu, “Späť” vráti krok.
- “Pravidlo” prijme akékoľvek pravidlo v zápise B/S (napríklad `B36/S23`).
- “Importovať RLE” a “Exportovať RLE” vymieňajú vzory s inými programami.
- “Skok na neohraničenej rovine” používa HashLife: milión generácií v okamihu, bez okrajov mriežky.

## Časté otázky

**Prečo má moja sústava iný počet planét, než uvádza sčítanie?** Sčítanie počíta na začiatku
stabilnej fázy; potom môžu byť planéty pohltené.

**Prečo sa neobjaví žiadna civilizácia?** Život potrebuje planétu v obývateľnej zóne a aktívny povrch. Nakreslite
na ňu niekoľko klzákov.

**Funguje to na telefóne?** Stránka sa prispôsobí úzkym obrazovkám, ale na skutočnom telefóne nebola vyskúšaná.
