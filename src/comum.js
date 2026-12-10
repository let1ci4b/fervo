// Comportamento de todas as páginas (veio do site-modelo). O número e a mensagem do WhatsApp ficam no <body>.
import { iniciarAcessibilidade } from './acessibilidade.js';

iniciarAcessibilidade();

const d = document.documentElement;
// movimento reduzido: preferência do aparelho ou "Parar animações" do menu (que recarrega a página)
export const parado = () => d.classList.contains('reduzido') || matchMedia('(prefers-reduced-motion: reduce)').matches;
// pausa da abertura: para só os movimentos que se repetem sozinhos (bolhas, flutuação, ondas)
export const pausado = () => d.classList.contains('pausa') || parado();

// WhatsApp: todo link .js-whats usa o número e a mensagem do <body>
const num = document.body.dataset.whats;
const msg = document.body.dataset.msg || '';
export const linkWhats = texto => `https://wa.me/${num}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
document.querySelectorAll('.js-whats').forEach(a => { a.href = linkWhats(msg); });

// Barra do topo: some ao descer e volta ao subir. Com movimento reduzido, fica parada.
const topo = document.querySelector('.topo');
if (topo && !parado()) {
  let ultimo = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - ultimo) < 8) return;
    topo.classList.toggle('escondido', y > ultimo && y > 200 && !document.querySelector('.menu-celular:not([hidden])'));
    ultimo = y;
  }, { passive: true });
}

// Menu do celular: tela cheia; Esc fecha; o foco fica dentro enquanto está aberto
const botaoMenu = document.querySelector('.topo-menu');
const menu = document.querySelector('#menu-celular');
if (botaoMenu && menu) {
  const fechar = (devolver = true) => {
    menu.hidden = true; botaoMenu.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (devolver) botaoMenu.focus();
  };
  const abrir = () => {
    menu.hidden = false; botaoMenu.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    menu.querySelector('a').focus();
  };
  botaoMenu.addEventListener('click', () => (menu.hidden ? abrir() : fechar()));
  menu.querySelector('.menu-fechar').addEventListener('click', () => fechar());
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => fechar(false)));
  menu.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); fechar(); return; }
    if (e.key !== 'Tab') return;
    const f = [...menu.querySelectorAll('a,button')];
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
    else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
  });
  matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches && !menu.hidden) fechar(false); });
}

// Se o aparelho mudar a preferência de movimento, recarrega para todos os módulos seguirem a nova escolha
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => location.reload());

// Ano do rodapé
document.querySelectorAll('.js-ano').forEach(e => { e.textContent = new Date().getFullYear(); });
