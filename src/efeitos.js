import { dancar, parar } from './mascotes.js';
import { som } from './som.js';
// Movimentos menores: colagem dos cartazes, turma das bolhas, corte da lata em "Como ferve" e rodapé.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SABORES } from './dados.js';
import { pausado } from './comum.js';
import { iniciarBolhas } from './abertura.js';

export function iniciarEfeitos({ animado }) {
  // turma: setas do carrossel (celular) funcionam sempre, com ou sem movimento
  const lista = document.querySelector('.turma-lista');
  const passo = dir => {
    const c = lista.querySelector('.turma-cartaz');
    lista.scrollBy({ left: dir * (c.offsetWidth + 24), behavior: animado ? 'smooth' : 'auto' });
  };
  document.querySelector('.turma-ant')?.addEventListener('click', () => passo(-1));
  document.querySelector('.turma-prox')?.addEventListener('click', () => passo(1));

  if (!animado) return;

  // colagem: cada cartaz novo entra como papel colado por cima, com as fitas caindo depois
  const giros = [-1.2, 0.8, -0.6];
  gsap.utils.toArray('.colar').forEach((el, i) => {
    const giro = giros[i % giros.length];
    gsap.set(el, { rotation: giro });
    gsap.from(el, {
      rotation: -2.5, y: 48, scale: 1.03, opacity: 0, duration: 0.7, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true }
    });
    const fitas = el.querySelectorAll(':scope > .fita');
    if (fitas.length) gsap.from(fitas, { scale: 0, rotation: '+=20', duration: 0.3, delay: 0.45, stagger: 0.08, ease: 'back.out(2)',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  // turma: cada mascote dança ao aparecer, um depois do outro; e de novo ao passar o mouse ou focar
  document.querySelectorAll('.turma-cartaz').forEach((c, i) => {
    const m = c.querySelector('.mascote');
    ScrollTrigger.create({ trigger: c, start: 'top 80%', once: true, onEnter: () => setTimeout(() => dancar(m, 4000), 300 + i * 450) });
    c.addEventListener('pointerenter', () => dancar(m, 0));
    c.addEventListener('pointerleave', () => dancar(m, 1500));
  });
  // Hora do fervo!: a turma inteira dança junto e as luzes de pista acendem (para sozinho em 10 s)
  const hora = document.querySelector('.hora-fervo');
  if (hora && animado) {
    hora.hidden = false;
    const turma = document.querySelector('#turma');
    const todos = [...turma.querySelectorAll('.turma-cartaz .mascote')];
    let fim;
    const texto = hora.querySelector('.hora-texto');
    const desligar = () => {
      clearTimeout(fim); turma.classList.remove('festa'); hora.setAttribute('aria-pressed', 'false');
      texto.textContent = 'Hora do fervo!';
      todos.forEach(m => parar(m)); som.batida.parar();
    };
    hora.addEventListener('click', () => {
      if (hora.getAttribute('aria-pressed') === 'true') return desligar();
      turma.classList.add('festa'); hora.setAttribute('aria-pressed', 'true');
      texto.textContent = 'Parar o fervo';
      todos.forEach(m => dancar(m, 0)); som.batida.tocar();
      fim = setTimeout(desligar, 12000);
    });
  }
  gsap.from('.turma-cartaz', { y: 60, opacity: 0, rotation: (i) => (i % 2 ? 8 : -8), duration: 0.6, stagger: 0.08, ease: 'back.out(1.4)',
    scrollTrigger: { trigger: '.turma-lista', start: 'top 85%', once: true } });

  // como ferve: o líquido enche com a rolagem; as bolhas aumentam a cada passo; no passo 3, a cor vira a de um sabor
  const liquido = document.querySelector('.liquido');
  const onda = document.querySelector('.liquido-onda');
  const canvas = document.querySelector('.corte-bolhas');
  const passos = document.querySelectorAll('.passo');
  const quantas = [0, 6, 18, 10];
  document.querySelector('.como')?.classList.add('como-sincronizado');
  gsap.fromTo(liquido, { scaleY: 0.3 }, { scaleY: 0.92, ease: 'none', scrollTrigger: { trigger: '.passos', start: 'top 70%', end: 'bottom 70%', scrub: 0.5 } });
  const ondaLoop = gsap.to(onda, { xPercent: -50, duration: 4, ease: 'none', repeat: -1 });
  let bolhas = null, ciclo = null;
  passos.forEach((p, i) => ScrollTrigger.create({
    trigger: p, start: 'top 55%', end: 'bottom 45%',
    onToggle: self => {
      p.classList.toggle('ativo', self.isActive);
      if (!self.isActive) return;
      canvas.dataset.n = quantas[i];
      document.querySelector('.corte').dataset.passo = String(i + 1);
      if (quantas[i] && !bolhas) bolhas = iniciarBolhas(canvas, { quantidade: 18 });
      canvas.style.opacity = quantas[i] ? String(Math.min(1, quantas[i] / 12)) : '0';
      if (i === 2 && !ciclo) {
        let k = 0;
        ciclo = setInterval(() => { if (!pausado()) liquido.style.setProperty('--liquido', `var(--${SABORES[k++ % SABORES.length].id})`); }, 2000);
      }
      if (i !== 2 && ciclo) { clearInterval(ciclo); ciclo = null; liquido.style.removeProperty('--liquido'); }
    }
  }));
  document.addEventListener('fervo:pausa', e => (e.detail ? ondaLoop.pause() : ondaLoop.play()));
  if (pausado()) ondaLoop.pause();

  // rodapé: o FERVO sobe quando o rodapé entra
  gsap.fromTo('.rodape-logo', { yPercent: 15 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top bottom', end: 'top 45%', scrub: 0.5 } });
}
