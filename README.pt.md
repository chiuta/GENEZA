# GENEZA

**Um sistema solar crescido a partir de um Jogo da Vida — duas aplicações que funcionam offline, um único núcleo em Rust, um laboratório de experiências.**

<!-- langbar -->
[Română](README.md) · [English](README.en.md) · [Français](README.fr.md) · [Italiano](README.it.md) · [Español](README.es.md) · Português · [Deutsch](README.de.md) · [Magyar](README.hu.md) · [Українська](README.uk.md) · [Romani čhib](README.rmy.md) · [Türkçe](README.tr.md) · [Qırımtatarca](README.crh.md) · [Русский](README.ru.md) · [Српски](README.sr.md) · [Slovenčina](README.sk.md) · [Български](README.bg.md) · [Hrvatski](README.hr.md) · [Ελληνικά](README.el.md) · [ייִדיש](README.yi.md) · [Čeština](README.cs.md) · [Polski](README.pl.md) · [Հայերեն](README.hy.md) · [Русинська](README.rue.md) · [Shqip](README.sq.md) · [Македонски](README.mk.md) · [Esperanto](README.eo.md) · [Latina](README.la.md)
<!-- /langbar -->

Versão: 0.1.1 · Última atualização: 26 de dezembro de 2026 · [geneza.chiuta.ro](https://geneza.chiuta.ro/pt/)

GENEZA parte da regra de Conway e leva-a para três dimensões: uma nuvem de células junta-se num disco,
acende um sol, dá à luz os seus planetas e, no fim, perde-os. Em cada planeta corre outro Jogo da Vida.
É uma implementação *clean-room*, escrita de raiz, e um **modelo simbólico, não uma simulação física**.

- **Vida 3D · O Sistema Solar** — [abrir](https://geneza.chiuta.ro/app/viata3d.html) · um único ficheiro HTML, funciona offline
- **Jogo da Vida clássico** — [abrir](https://geneza.chiuta.ro/app/jocul-vietii.html) · um único ficheiro HTML, funciona offline
- **Ferramentas Rust de linha de comandos**: um censo de sistemas, uma procura de planadores 3D, um atlas de colisões, HashLife

Nada procura sozinho uma versão nova. Só a seu pedido: o botão «Procurar nova versão» nas páginas (contacta geneza.chiuta.ro) ou o comando `check-update` das ferramentas (contacta api.github.com); o servidor contactado vê o seu endereço IP.

> Estado: `0.1.1`. Verificado automaticamente num Chrome sem interface gráfica (headless). **Não verificado:** o som, a voz do narrador e
> o comportamento num telemóvel real.

## O que faz

- **Um sistema solar a partir de um autómato celular**: uma grelha polar com 26 vizinhas, anéis que rodam a velocidades keplerianas, um potencial local no lugar da gravidade.
- **Sistemas emergentes**: o número, o lugar e o tamanho dos planetas saem do autómato; impactos gigantes, migração, cometas, luas.
- **Vida dentro da Vida**: cada planeta tem um Jogo da Vida cuja regra depende da sua zona térmica; a vida sobe por cinco etapas, impulsionada pela complexidade da superfície.
- **A cintura à escala real**: as lacunas de Kirkwood aparecem sozinhas em 4:1, 3:1, 5:2, 7:3 e 2:1, e podem ser ouvidas.
- **Um universo repetível**: `E-4600` é o mesmo sistema em todo o lado; o código leva também as suas intervenções, como texto, como código QR ou escondido numa imagem.
- **Tempo reversível**: um autómato exatamente reversível e um demónio de Maxwell com um orçamento de bits.
- **Um laboratório**: semente do dia, lições de «prever e depois executar», o efeito borboleta, o observatório, o retrato e o testemunho de sondagem misteriosos, a parede de retratos.
- **Atlas**: 16 200 encontros entre planadores da regra Life 5766; 250 regras 3D pesquisadas à procura de planadores.
- **O jogo clássico**: regras B/S, RLE, anular, seleção, HashLife num plano ilimitado.
- **Um único núcleo**: a poeira e os planetas correm em Rust, na página através de WebAssembly e na linha de comandos.

## Compilação

```bash
git clone https://github.com/chiuta/GENEZA
cd GENEZA
make          # o núcleo WebAssembly e as duas páginas, em dist/
make test     # testes Rust, igualdade JavaScript = Rust, as páginas num Chrome headless
```

É preciso Rust com o alvo `wasm32-unknown-unknown`, Python 3 e, para os testes, Node.js (a versão mais recente; pelo menos a 24)
e Playwright para Python com um Chromium.

## O que descobrimos pelo caminho

- De 16 200 encontros entre dois planadores da regra Life 5766, 5440 são colisões: 75% aniquilam-se,
  10% deixam um único planador, e nenhuma dá dois.
- De 250 regras 3D, 21 têm planadores; a maioria pertence à família com nascimento com exatamente 4 vizinhas.
- Na grelha com cisalhamento do sistema solar não encontrámos nenhum planador nem nenhum oscilador.
- A calibração automática alargou a variedade de sistemas apenas modestamente: de 6–8 planetas para 8–13.

## Limites conhecidos

- O som e a síntese de voz não estão cobertos por testes; o comportamento num telemóvel real também não.
- As aplicações, este README, o guia do utilizador e a página de apresentação estão em 27 línguas; as traduções, com exceção do romeno e do inglês,
  são assistidas por IA e não foram revistas por falantes nativos. Nas aplicações, uma mensagem sem tradução aparece em inglês.
- A sonda no sistema solar segue regras simples; não é um planador do autómato.

## Licença e proveniência

Apache-2.0 — ver [LICENSE](LICENSE) e [NOTICE](NOTICE). As regras clean-room e tudo o que foi consultado estão em
[CLEANROOM.md](CLEANROOM.md) (em romeno). A documentação completa está no [README em romeno](README.md) e no
[guia do utilizador](docs/GUIDE.pt.md).

GENEZA faz parte da família de aplicações de [chiuta.ro](https://chiuta.ro).
