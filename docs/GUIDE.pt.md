# GENEZA — guia do utilizador

[Română](GHID.md) · [English](GUIDE.en.md)

Versão: 0.1.0 · Última atualização: 11 de dezembro de 2026

## Em resumo

GENEZA tem duas páginas. Ambas funcionam offline: pode guardá-las e abri-las a partir do disco.

- **Vida 3D** mostra um sistema solar como um autómato celular. Não é física: é um modelo simbólico.
- **Jogo da Vida** é o autómato clássico de Conway, numa grelha plana.

A língua escolhe-se na lista que está no topo da página.

## Vida 3D

### Primeiros passos

1. Deixe correr a cena “O nosso sistema” ou salte para uma época a partir da fila por baixo da cena.
2. Arraste a cena para a rodar. A roda do rato ou o cursor “Zoom” aproxima-a.
3. Toque num planeta: vê a sua superfície, o seu céu e o seu testemunho.
4. “Sistema emergente” + “Nova semente” dá-lhe um sistema diferente de cada vez.

### As cenas

| Cena | O que se vê |
|---|---|
| O nosso sistema | os oito planetas, postos nos seus lugares; a poeira, o Sol e a cintura saem do autómato |
| Sistema emergente | os planetas aparecem sozinhos; cada semente dá outro sistema |
| Tempo reversível | uma nuvem que pode ser percorrida para trás até ao estado inicial |
| Espaço em expansão | a grelha dilata-se até o universo congelar |
| Planador 3D | planadores genuínos de um autómato 3D numa grelha cúbica |

### As épocas

Nebulosa → disco → o Sol acende-se → sistema estável → gigante vermelha → anã branca. As épocas não chegam em gerações fixas:
o Sol acende-se quando reuniu massa suficiente, e o sistema torna-se estável quando o disco ficou limpo.

### Planetas e vida

- A regra da superfície depende da zona: quente, temperada (regra de Conway) ou congelada.
- Nos planetas temperados a vida sobe por etapas: Célula, Criatura, Tribo, Civilização, Espaço.
- Sobe mais depressa quando a superfície tem padrões que **persistem e se movem**. Uma superfície congelada quase não sobe;
  uma caótica também não. O valor “complexidade” por baixo do globo mostra onde está (cerca de 0,25 é o melhor).
- Desenhe no mapa do planeta ou cole um padrão RLE. “Profecia” diz-lhe o destino do padrão.

### O código do universo

`E-4600` significa a cena emergente, semente 4600. `-T` liga o tempo relativista, `-V` a variedade calibrada,
`-P3` escolhe o terceiro planeta. O mesmo código dá o mesmo universo em qualquer dispositivo. “Universo repetível” junta as suas
intervenções; “Retrato” esconde-as dentro de uma imagem.

### O laboratório

| Experiência | O que se faz |
|---|---|
| Semente do dia | o mesmo universo para toda a gente; o objetivo é a etapa Espaço no menor número possível de gerações; a pontuação é verificada por repetição |
| Prever e depois executar | seis perguntas; primeiro responde, depois o autómato verifica |
| O efeito borboleta | o mesmo universo duas vezes, com uma única célula alterada |
| O observatório | um sistema escondido; conte os planetas a partir da curva de luz e encontre um período dobrando-a |
| Retrato e testemunho mistério | leia a história de um sistema ou de um planeta a partir de uma única imagem |
| O demónio que se conduz | em “Tempo reversível”, mova células com um orçamento de 600 bits |
| A parede de retratos | muitos sistemas lado a lado; toque num para o visitar |
| O atlas das colisões | escolha uma reação entre dois planadores e veja-a |
| O atlas das regras | toque numa regra 3D para ver o seu planador |

### Som e voz

“Som” transforma nascimentos e órbitas em notas. “Ouvir a cintura” toca os anéis da cintura. “Narrador” lê os acontecimentos
em voz alta com a voz do navegador. Nada disto foi ainda verificado de ouvido.

## Jogo da Vida clássico

- Arraste na grelha para desenhar ou apagar células; “Reproduzir” põe a correr, “Passo” avança uma geração, “Recuar” anula.
- “Regra” aceita qualquer regra na notação B/S (por exemplo `B36/S23`).
- “Importar RLE” e “Exportar RLE” trocam padrões com outros programas.
- “Salto num plano ilimitado” usa o HashLife: um milhão de gerações num instante, sem as margens da grelha.

## Perguntas frequentes

**Porque é que o meu sistema tem um número de planetas diferente do que diz o recenseamento?** O recenseamento conta no início
da fase estável; depois disso os planetas podem ser engolidos.

**Porque é que não aparece nenhuma civilização?** A vida precisa de um planeta na zona habitável e de uma superfície ativa. Desenhe
nele alguns planadores.

**Funciona num telemóvel?** A página adapta-se a ecrãs estreitos, mas não foi experimentada num telemóvel real.
