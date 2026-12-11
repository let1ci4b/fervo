<!-- README no padrão de 02_PADROES\SITES\padrao-readme.md -->
<div align="center">

<img src="public/compartilhar.jpg" alt="Cinco latas da Fervo em leque, uma de cada cor, sobre papel claro, com o logo FERVO e a frase Tá no fervo?" width="720">

# Fervo

Site de uma página para uma marca de kombucha em lata: a lata 3D troca de sabor com a rolagem, a cor sobe como líquido, as frutas entram e o mascote de cada sabor sai da lata. No fim, a pessoa monta a caixa e manda o pedido pelo WhatsApp.

[Ver o site](https://fervo-85e.pages.dev/) · [Declaração de acessibilidade](https://fervo-85e.pages.dev/acessibilidade) · [Privacidade](https://fervo-85e.pages.dev/privacidade)

![Status: no ar](https://img.shields.io/badge/status-no%20ar-F6C531)
![WCAG 2.2 AA: axe sem violações](https://img.shields.io/badge/WCAG%202.2%20AA-axe%20sem%20viola%C3%A7%C3%B5es-1A1614)
![Vite, three.js e GSAP](https://img.shields.io/badge/Vite%20%C2%B7%20three.js%20%C2%B7%20GSAP-n%C3%ADvel%203D-F24E62)

</div>

> [!NOTE]
> **Exemplo fictício de portfólio.** A Fervo não existe: marca, sabores, mascotes, preços e entrega são inventados. **As frutas são imagens ilustrativas geradas por IA** (Gemini) e a lata é 3D feita em código. O WhatsApp leva à Letícia Beatriz, autora do site. Fica **fora do Google** (`noindex`).

## Sobre o projeto
- **Identidade:** cartaz lambe-lambe de festa. Papel de cor chapada, tinta preta, letra de madeira (Archivo em três larguras), fita de cola, faixas pretas e sombra deslocada. Texto sempre em tinta: contraste de pelo menos 5,2:1 em todas as cores.
- **Seções:** abertura "Hoje tem Fervo", sabores (trilha com palco fixo), quiz "Qual é o seu fervo?", a turma das bolhas, como a kombucha é feita, monte sua caixa, dúvidas e rodapé.
- **Ação principal:** "Montar minha caixa" → caixa de 6 ou 12 latas → mensagem pronta no WhatsApp com a lista e o preço.
- **Acessibilidade:** menu de acessibilidade padrão (com "Parar animações"), versão parada completa (os sabores viram abas), lata em imagem quando não há WebGL, tudo navegável pelo teclado.

## Como rodar
Precisa do Node.js 22.

```bash
npm install
npm run dev       # site em http://localhost:5173
npm run build     # gera dist/ (o que vai para o Cloudflare Pages)
npm run preview   # confere o dist/ em http://localhost:4173
```

No Cloudflare Pages: comando de build `npm run build`, pasta de saída `dist`.

## Onde mexer
| O quê | Arquivo |
|---|---|
| Sabores (nome, cor, mascote, fala, posição das frutas) | `src/dados.js` **e** o texto em `index.html` |
| Preços e tamanhos da caixa | `src/dados.js` e `index.html` (seção da caixa) |
| Perguntas e pontos do quiz | `src/dados.js` e `index.html` (seção do quiz) |
| Textos, dúvidas | `index.html` |
| Número e mensagem do WhatsApp | `index.html` (`data-whats` e `data-msg` no `<body>`) |
| Endereço do site (card, canonical, sitemap) | `src/site.json` |
| Cores e fonte | `src/estilo.css` (bloco 1) |
| Rótulos da lata 3D | `public/rotulos/rotulo-<sabor>.webp` (gerados dos SVG em `03_CLIENTES\fervo\marca\`) |
| Imagens paradas da lata | `public/img/lata-<sabor>.webp`: abrir `npm run dev` e usar `ferramentas/render-latas.html` |
| Mascotes e logo | `public/marca/*.svg` |
| Frutas | `public/img/frutas/<sabor>-<1 a 3>.webp` |

## Ferramentas
Faixa **Alto padrão com three.js** (nível 3D). Vite 8, three.js 0.180 (lata em código: torno, rótulo, tampa e anel; sem arquivo 3D), GSAP 3.15 com ScrollTrigger. Sem Lenis e sem outra biblioteca. Peso total: cerca de 2,2 MB; o JavaScript comprimido tem cerca de 190 KB.

## Créditos
Site, marca, mascotes e lata 3D: [Letícia Beatriz](https://portfolio-85x.pages.dev/). Fonte Archivo (Omnibus-Type, licença OFL). Frutas geradas por IA (Gemini), recortadas com rembg.
