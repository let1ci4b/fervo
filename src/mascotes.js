// Mascotes articulados: o CSS tem as danças; aqui só se liga e desliga a classe .danca.
import { parado } from './comum.js';

// dança por um tempo (ms) ou sem parar (ms = 0)
export function dancar(svg, ms = 4000) {
  if (!svg || parado()) return;
  clearTimeout(svg._fim);
  svg.classList.add('danca');
  if (ms) svg._fim = setTimeout(() => svg.classList.remove('danca'), ms);
}
export function parar(svg) {
  if (!svg) return;
  clearTimeout(svg._fim);
  svg.classList.remove('danca');
}

// fora da tela, nada se mexe (poupa bateria)
export function iniciarMascotes() {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('fora', !e.isIntersecting)));
  document.querySelectorAll('.mascote, .logo-vivo').forEach(m => io.observe(m));
}
