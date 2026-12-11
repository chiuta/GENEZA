# GENEZA — uživatelská příručka

[Română](GHID.md) · [English](GUIDE.en.md)

Verze: 0.1.0 · Poslední aktualizace: 11. prosince 2026

## Ve zkratce

GENEZA má dvě stránky. Obě fungují bez internetu: můžete si je uložit a otevřít z disku.

- **Život 3D** ukazuje sluneční soustavu jako celulární automat. Není to fyzika: je to symbolický model.
- **Hra života** je klasický Conwayův automat na ploché mřížce.

Jazyk se vybírá ze seznamu v horní části stránky.

## Život 3D

### První kroky

1. Nechte běžet scénu “Naše soustava” nebo skočte na epochu z řady pod scénou.
2. Tažením scénu otáčíte. Kolečko myši nebo posuvník “Přiblížení” ji přiblíží.
3. Klepněte na planetu: uvidíte její povrch, oblohu a vrtné jádro.
4. “Emergentní soustava” + “Nové semínko” vám dá pokaždé jinou soustavu.

### Scény

| Scéna | Co vidíte |
|---|---|
| Naše soustava | osm planet, umístěných na svá místa; prach, Slunce a pás vycházejí z automatu |
| Emergentní soustava | planety vznikají samy; každé semínko dá jinou soustavu |
| Vratný čas | oblak, který lze pustit pozpátku až do počátečního stavu |
| Rozpínající se prostor | mřížka se roztahuje, dokud vesmír nezamrzne |
| 3D kluzák | skutečné kluzáky 3D automatu na krychlové mřížce |

### Epochy

Mlhovina → disk → Slunce se zažehne → stabilní soustava → rudý obr → bílý trpaslík. Epochy nepřicházejí
v pevně daných generacích: Slunce se zažehne, jakmile nasbírá dost hmoty, a soustava se stane stabilní, jakmile se disk vyčistí.

### Planety a život

- Pravidlo povrchu závisí na zóně: horká, mírná (Conwayovo pravidlo) nebo zamrzlá.
- Na mírných planetách život stoupá po stupních: Buňka, Tvor, Kmen, Civilizace, Vesmír.
- Nejrychleji stoupá, když jsou na povrchu vzory, které **přetrvávají a pohybují se**. Zamrzlý povrch stoupá sotva;
  chaotický také. Údaj “složitost” pod glóbem ukazuje, kde jste (nejlepší je kolem 0,25).
- Kreslete na mapu planety nebo vložte vzor RLE. “Proroctví” vám řekne osud vzoru.

### Kód vesmíru

`E-4600` znamená emergentní scénu, semínko 4600. `-T` zapíná relativistický čas, `-V` kalibrovanou rozmanitost,
`-P3` vybere třetí planetu. Stejný kód dá stejný vesmír na každém zařízení. “Přehratelný vesmír” přidává vaše
zásahy; “Portrét” je ukryje do obrázku.

### Laboratoř

| Pokus | Co děláte |
|---|---|
| Semínko dne | stejný vesmír pro všechny; cílem je stupeň Vesmír za co nejméně generací; skóre se ověřuje opětovným přehráním |
| Předpovězte, pak spusťte | šest otázek; nejprve odpovíte, pak to automat ověří |
| Motýlí efekt | tentýž vesmír dvakrát, s jedinou změněnou buňkou |
| Observatoř | skrytá soustava; spočítejte planety ze světelné křivky a najděte periodu jejím složením |
| Záhadný portrét a vrtné jádro | přečtěte historii soustavy nebo planety z jediného obrázku |
| Démon, kterého řídíte | ve scéně “Vratný čas” přesouváte buňky s rozpočtem 600 bitů |
| Stěna portrétů | mnoho soustav vedle sebe; klepnutím některou navštívíte |
| Atlas srážek | vyberte reakci mezi dvěma kluzáky a podívejte se na ni |
| Atlas pravidel | klepněte na 3D pravidlo a uvidíte jeho kluzák |

### Zvuk a hlas

“Zvuk” mění zrody a oběhy na tóny. “Poslechnout si pás” přehraje prstence pásu. “Vypravěč” čte události
nahlas hlasem prohlížeče. Nic z toho zatím nikdo neověřil poslechem.

## Klasická Hra života

- Tažením po mřížce kreslíte nebo mažete buňky; “Přehrát” spouští, “Krok” postoupí o jednu generaci, “Zpět” vrátí krok.
- “Pravidlo” přijme jakékoli pravidlo v zápisu B/S (například `B36/S23`).
- “Importovat RLE” a “Exportovat RLE” vyměňují vzory s jinými programy.
- “Skok na neohraničené rovině” používá HashLife: milion generací v okamžiku, bez okrajů mřížky.

## Časté otázky

**Proč má moje soustava jiný počet planet, než uvádí sčítání?** Sčítání počítá na začátku
stabilní fáze; poté mohou být planety pohlceny.

**Proč se neobjeví žádná civilizace?** Život potřebuje planetu v obyvatelné zóně a aktivní povrch. Nakreslete
na ni několik kluzáků.

**Funguje to na telefonu?** Stránka se přizpůsobí úzkým obrazovkám, ale na skutečném telefonu nebyla vyzkoušena.
