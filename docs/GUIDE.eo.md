# GENEZA — gvidilo por uzantoj

[Română](GHID.md) · [English](GUIDE.en.md)

Versio: 0.1.0 · Laste ĝisdatigita: la 11-an de decembro 2026

## Mallonge

GENEZA havas du paĝojn. Ambaŭ funkcias sen interreto: vi povas konservi ilin kaj malfermi ilin de la disko.

- **Vivo 3D** montras sunsistemon kiel ĉelan aŭtomaton. Ĝi ne estas fiziko: ĝi estas simbola modelo.
- **Ludo de Vivo** estas la klasika aŭtomato de Conway, sur plata krado.

La lingvon oni elektas el la listo supre en la paĝo.

## Vivo 3D

### Unuaj paŝoj

1. Lasu la scenon “Nia sistemo” ruliĝi, aŭ saltu al epoko el la vico sub la sceno.
2. Trenu la scenon por turni ĝin. La rado aŭ la ŝovilo “Zomo” proksimigas ĝin.
3. Tuŝu planedon: vi vidas ĝian surfacon, ĝian ĉielon kaj ĝian borkernon.
4. “Emerĝa sistemo” + “Nova semo” donas al vi ĉiufoje alian sistemon.

### La scenoj

| Sceno | Kion vi vidas |
|---|---|
| Nia sistemo | la ok planedoj, metitaj sur siajn lokojn; polvo, Suno kaj asteroida zono rezultas el la aŭtomato |
| Emerĝa sistemo | la planedoj aperas per si mem; ĉiu semo donas alian sistemon |
| Inversigebla tempo | nubo, kiun oni povas ruli malantaŭen ĝis ĝia komenca stato |
| Ekspansianta spaco | la krado dilatiĝas, ĝis la universo frostiĝas |
| 3D-a glisilo | veraj glisiloj de 3D-a aŭtomato sur kuba krado |

### La epokoj

Nebulozo → disko → la Suno ekbrulas → stabila sistemo → ruĝa giganto → blanka nano. La epokoj ne venas je fiksaj generacioj:
la Suno ekbrulas, kiam ĝi kolektis sufiĉe da maso, kaj la sistemo fariĝas stabila, kiam la disko puriĝis.

### Planedoj kaj vivo

- La regulo de la surfaco dependas de la zono: varmega, modera (regulo de Conway) aŭ frosta.
- Sur moderaj planedoj la vivo grimpas tra ŝtupoj: Ĉelo, Estaĵo, Tribo, Civilizo, Kosmo.
- Ĝi grimpas plej rapide, kiam la surfaco havas motivojn, kiuj **daŭras kaj moviĝas**. Rigidiĝinta surfaco apenaŭ grimpas;
  same ĥaosa. La cifero “komplekseco” sub la globo montras, kie vi estas (ĉirkaŭ 0,25 estas plej bone).
- Desegnu sur la mapo de la planedo aŭ algluu RLE-motivon. “Profetaĵo” diras al vi la sorton de la motivo.

### La kodo de la universo

`E-4600` signifas la emerĝan scenon, semon 4600. `-T` ŝaltas la relativecan tempon, `-V` la kalibritan diversecon,
`-P3` elektas la trian planedon. La sama kodo donas la saman universon sur ĉiu aparato. “Reludebla universo” aldonas viajn
intervenojn; “Portreto” kaŝas ilin en bildo.

### La laboratorio

| Eksperimento | Kion vi faras |
|---|---|
| Semo de la tago | la sama universo por ĉiuj; la celo estas la ŝtupo Kosmo post kiel eble plej malmultaj generacioj; la poentaro estas kontrolata per reludo |
| Unue antaŭdiru, poste rulu | ses demandoj; vi respondas unue, poste la aŭtomato kontrolas |
| La papilia efiko | la sama universo dufoje, kun unu sola ĉelo ŝanĝita |
| La observatorio | kaŝita sistemo; nombru la planedojn laŭ la lumkurbo kaj trovu periodon per faldado |
| Mistera portreto kaj mistera borkerno | legu la historion de sistemo aŭ de planedo el unu sola bildo |
| La demono, kiun vi gvidas | en “Inversigebla tempo”, movu ĉelojn per buĝeto de 600 bitoj |
| La muro de portretoj | multaj sistemoj unu apud la alia; tuŝu unu por viziti ĝin |
| La atlaso de kolizioj | elektu reakcion inter du glisiloj kaj rigardu ĝin |
| La atlaso de reguloj | tuŝu 3D-an regulon por vidi ĝian glisilon |

### Sono kaj voĉo

“Sono” faras notojn el naskiĝoj kaj orbitoj. “Aŭskulti la asteroidan zonon” ludas la ringojn de la asteroida zono. “Rakontanto” laŭtlegas
la okazaĵojn per la voĉo de la retumilo. Neniu el ili estas ĝis nun kontrolita per aŭskultado.

## Klasika Ludo de Vivo

- Trenu sur la krado por desegni aŭ forviŝi ĉelojn; “Ruli” rulas, “Paŝo” antaŭeniras je unu generacio, “Reen” malfaras.
- “Regulo” akceptas ĉiun regulon en la B/S-notacio (ekzemple `B36/S23`).
- “Importi RLE” kaj “Eksporti RLE” interŝanĝas motivojn kun aliaj programoj.
- “Salto sur senlima ebeno” uzas HashLife: miliono da generacioj en unu momento, sen la randoj de la krado.

## Oftaj demandoj

**Kial mia sistemo havas alian nombron de planedoj ol diras la censo?** La censo nombras ĉe la komenco de
la stabila fazo; poste planedoj povas esti englutitaj.

**Kial aperas neniu civilizo?** La vivo bezonas planedon en la vivebla zono kaj aktivan surfacon. Desegnu sur ĝi kelkajn
glisilojn.

**Ĉu ĝi funkcias sur telefono?** La paĝo adaptiĝas al mallarĝaj ekranoj, sed ĝi ne estis provita sur reala telefono.
