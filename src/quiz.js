import { dancar, parar } from './mascotes.js';
import { som } from './som.js';
// 3.3 Qual é o seu fervo? Três perguntas, pontos por sabor (src/dados.js), resultado com o mascote.
import { SABORES, QUIZ } from './dados.js';
import { parado } from './comum.js';

const FRASES = {
  caju: 'O azedinho do caju com o limão de sempre. Chega primeiro na festa.',
  acerola: 'Vermelha, azedinha e dançante. A pitanga dá o perfume.',
  maracuja: 'Calma e cheirosa. A hortelã refresca no fim.',
  jabuticaba: 'Escura, docinha, com cara de noite. A uva segura o corpo.',
  abacaxi: 'Abacaxi de praia com capim-santo. Bebe olhando o mar.'
};
const JEITO = { caju: 'Tito puxa a festa', acerola: 'Ceci não para de dançar', maracuja: 'Mara, a calma da turma', jabuticaba: 'Jabu, da noite', abacaxi: 'Capi vive na praia' };
const ALT = {
  caju: 'Tito, bolha laranja com topete de castanha de caju',
  acerola: 'Ceci, bolha vermelha com laço de folhas de pitanga',
  maracuja: 'Mara, bolha amarela de olhos fechados com folha de hortelã',
  jabuticaba: 'Jabu, bolha magenta com óculos de jabuticaba',
  abacaxi: 'Capi, bolha verde-lima com coroa de abacaxi'
};

export function iniciarQuiz() {
  const secao = document.querySelector('#quiz');
  const cartaz = secao.querySelector('.quiz-cartaz');
  const form = secao.querySelector('.quiz-form');
  const res = secao.querySelector('.quiz-resultado');
  const mascote = res.querySelector('.quiz-res-mascote');

  // ao marcar, uma bolha sobe da opção
  form.addEventListener('change', e => {
    const fs = e.target.closest('fieldset');
    fs.querySelector('.erro').hidden = true;
    fs.removeAttribute('aria-describedby');
    som.pop(1.3);
    if (parado()) return;
    const span = e.target.nextElementSibling;
    const b = document.createElement('span');
    b.className = 'bolha-sobe';
    b.setAttribute('aria-hidden', 'true');
    b.style.left = `${span.offsetLeft + span.offsetWidth - 30}px`;
    b.style.top = `${span.offsetTop - 4}px`;
    span.parentElement.style.position = 'relative';
    span.parentElement.append(b);
    b.addEventListener('animationend', () => b.remove());
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const dados = new FormData(form);
    let primeiroErro = null;
    for (const k of Object.keys(QUIZ)) {
      const fs = form.querySelector(`#q-${k}`);
      const erro = fs.querySelector('.erro');
      const falta = !dados.get(k);
      erro.hidden = !falta;
      if (falta) { fs.setAttribute('aria-describedby', erro.id); primeiroErro ??= fs; }
    }
    if (primeiroErro) { primeiroErro.querySelector('input').focus(); return; }
    const pontos = Object.fromEntries(SABORES.map(s => [s.id, 0]));
    for (const k of Object.keys(QUIZ)) for (const [id, p] of Object.entries(QUIZ[k][dados.get(k)])) pontos[id] += p;
    const vencedor = SABORES.reduce((a, s) => (pontos[s.id] > pontos[a.id] ? s : a), SABORES[0]);
    mostrar(vencedor);
  });

  function mostrar(s) {
    cartaz.dataset.id = s.id;
    mascote.setAttribute('aria-label', ALT[s.id]);
    mascote.querySelectorAll('.mascote').forEach(m => { m.toggleAttribute('hidden', !m.classList.contains(`m-${s.id}`)); parar(m); });
    res.querySelector('.quiz-res-lata').src = `/img/lata-${s.id}.webp`;
    res.querySelector('.quiz-res-nome').textContent = s.nome;
    res.querySelector('.quiz-res-com').textContent = s.com;
    res.querySelector('.quiz-res-jeito').textContent = JEITO[s.id];
    res.querySelector('.quiz-res-frase').textContent = FRASES[s.id];
    const por = res.querySelector('.js-por');
    por.dataset.id = s.id;
    por.innerHTML = `Pôr na caixa<span class="sr"> uma lata de ${s.nome} ${s.com}</span>`;
    form.hidden = true;
    res.hidden = false;
    res.focus();
    if (!parado()) {
      cartaz.animate([{ transform: 'rotate(-2.5deg) translateY(24px) scale(1.03)', opacity: .4 }, { transform: 'none', opacity: 1 }],
        { duration: 600, easing: 'cubic-bezier(.22,1,.36,1)' });
      dancar(mascote.querySelector(`.m-${s.id}`), 6000);
      som.festa();
    }
  }

  res.querySelector('.quiz-refazer').addEventListener('click', () => {
    form.reset();
    delete cartaz.dataset.id;
    res.hidden = true;
    form.hidden = false;
    form.querySelector('input').focus();
  });
}
