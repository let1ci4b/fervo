// 3.6 Monte sua caixa: escolha das latas e mensagem pronta para o WhatsApp. Nada é enviado pelo site.
import { SABORES, CAIXAS } from './dados.js';
import { linkWhats, parado } from './comum.js';
import { dancar } from './mascotes.js';
import { som } from './som.js';

const secao = document.querySelector('#caixa');
const nomes = Object.fromEntries(SABORES.map(s => [s.id, `${s.nome} ${s.com}`]));
const estado = { tamanho: 6, ordem: [] }; // ordem: ids na ordem em que entraram na caixa
const conta = id => estado.ordem.filter(x => x === id).length;
const preco = () => CAIXAS.find(c => c.tamanho === estado.tamanho).preco;

const el = {
  papelao: secao.querySelector('.caixa-papelao'),
  espacos: secao.querySelector('.espacos'),
  resumo: secao.querySelector('.caixa-resumo'),
  preco: secao.querySelector('.caixa-preco'),
  botao: secao.querySelector('.caixa-botao'),
  falta: secao.querySelector('.caixa-falta'),
  barra: secao.querySelector('.caixa-barra'),
  barraResumo: secao.querySelector('.caixa-barra-resumo'),
  barraEspacos: secao.querySelector('.barra-espacos'),
  topo: document.querySelector('.topo-contagem')
};
const formatar = v => `R$ ${v}`;

function mensagem() {
  const itens = SABORES.filter(s => conta(s.id)).map(s => `${conta(s.id)} ${nomes[s.id]}`);
  const base = document.body.dataset.msg || '';
  return `${base} Montei esta caixa: ${itens.join(', ')} (caixa com ${estado.tamanho}, ${formatar(preco())}).`;
}

function desenharEspacos() {
  el.papelao.classList.toggle('doze', estado.tamanho === 12);
  el.espacos.replaceChildren(...Array.from({ length: estado.tamanho }, () => {
    const e = document.createElement('span'); e.className = 'espaco'; return e;
  }));
  estado.ordem.forEach((id, i) => colocarLata(id, i, false));
}

function colocarLata(id, i, animar) {
  const espaco = el.espacos.children[i];
  if (!espaco) return;
  const l = document.createElement('span');
  l.className = 'lata-topo'; l.dataset.id = id;
  espaco.append(l);
  if (animar && !parado()) {
    l.animate([{ transform: 'translateY(-60px) scale(.9) rotate(-20deg)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }],
      { duration: 350, easing: 'cubic-bezier(.34,1.8,.64,1)' });
    el.papelao.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 150, delay: 260 });
  }
}

// caixa fechada: os mascotes dos sabores escolhidos (até 3, os que têm mais latas) pulam para fora e dançam
function festa() {
  som.festa();
  const ids = SABORES.map(s => s.id).filter(conta).sort((a, b) => conta(b) - conta(a)).slice(0, 3);
  const palco = document.createElement('div');
  palco.className = 'caixa-festa';
  ids.forEach((id, i) => {
    const original = document.querySelector(`.turma-cartaz[data-id="${id}"] .mascote`);
    if (!original) return;
    const m = original.cloneNode(true);
    m.removeAttribute('role'); m.removeAttribute('aria-label'); m.setAttribute('aria-hidden', 'true');
    // ids únicos nos padrões do clone
    m.querySelectorAll('[id]').forEach(n => {
      const novo = `${n.id}-cx${i}`;
      m.querySelectorAll('*').forEach(x => ['fill', 'clip-path'].forEach(at => {
        const v = x.getAttribute(at);
        if (v === `url(#${n.id})`) x.setAttribute(at, `url(#${novo})`);
      }));
      n.id = novo;
    });
    m.classList.remove('fora');
    const w = document.createElement('span');
    w.className = 'caixa-festa-mascote';
    w.style.setProperty('--i', i);
    w.append(m);
    palco.append(w);
    w.animate([{ transform: 'translateY(90%) scale(.3)', opacity: 0 }, { transform: 'translateY(-14%) scale(1.05)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }],
      { duration: 550, delay: 250 + i * 160, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
    dancar(m, 0);
  });
  el.papelao.parentElement.querySelector('.caixa-festa')?.remove();
  el.papelao.parentElement.append(palco);
  setTimeout(() => {
    const sai = palco.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(30px)' }], { duration: 400, fill: 'forwards' });
    sai.onfinish = () => palco.remove();
  }, 4200);
}

function atualizar() {
  const n = estado.ordem.length, t = estado.tamanho;
  const cheia = n === t;
  SABORES.forEach(s => {
    const linha = secao.querySelector(`.linha-sabor[data-id="${s.id}"]`);
    const out = linha.querySelector('.contador-valor');
    if (out.textContent !== String(conta(s.id))) {
      out.textContent = conta(s.id);
      if (!parado()) { out.classList.remove('pula'); void out.offsetWidth; out.classList.add('pula'); }
    }
    linha.querySelector('.contador-menos').disabled = conta(s.id) === 0;
    const mais = linha.querySelector('.contador-mais');
    mais.disabled = cheia;
    mais.setAttribute('aria-label', cheia ? `Caixa cheia: não dá para pôr mais ${nomes[s.id]}` : `Pôr uma lata de ${nomes[s.id]}`);
  });
  el.resumo.textContent = cheia ? `${n} de ${t} latas. Caixa fechada!` : `${n} de ${t} latas. Faltam ${t - n}.`;
  el.preco.textContent = formatar(preco());
  el.botao.href = cheia ? linkWhats(mensagem()) : '#caixa';
  el.botao.classList.toggle('incompleta', !cheia);
  if (cheia) el.falta.textContent = '';
  el.barraResumo.textContent = `${n} de ${t}`;
  // a caixa em miniatura na barra de baixo (celular): uma bolinha por lata
  const antes = el.barraEspacos.querySelectorAll('i[data-id]').length;
  el.barraEspacos.replaceChildren(...Array.from({ length: t }, (_, k) => {
    const b = document.createElement('i');
    if (estado.ordem[k]) { b.dataset.id = estado.ordem[k]; if (k >= antes) b.className = 'nova'; }
    return b;
  }));
  el.topo.textContent = n ? String(n) : '';
  if (el.topo.textContent) el.topo.setAttribute('aria-label', `${n} ${n === 1 ? 'lata' : 'latas'} na caixa`); else el.topo.removeAttribute('aria-label');
  const estava = el.papelao.classList.contains('cheia');
  el.papelao.classList.toggle('cheia', cheia);
  if (cheia && !estava && !parado()) {
    el.papelao.querySelectorAll('.aba').forEach(a => a.animate([{ transform: 'none' }, { transform: a.classList.contains('aba-c') || a.classList.contains('aba-b') ? 'perspective(300px) rotateX(25deg)' : 'perspective(300px) rotateY(25deg)' }], { duration: 400, fill: 'forwards' }));
    festa();
    el.papelao.querySelector('.carimbo').animate([{ transform: 'translate(-50%,-50%) rotate(-8deg) scale(1.6)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-8deg) scale(1)', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.34,1.56,.64,1)' });
  }
  if (!cheia) el.papelao.querySelectorAll('.aba').forEach(a => a.getAnimations().forEach(x => x.cancel()));
}

export function adicionar(id) {
  if (estado.ordem.length >= estado.tamanho) return false;
  estado.ordem.push(id);
  som.pop(1 + estado.ordem.length * 0.06);
  colocarLata(id, estado.ordem.length - 1, true);
  atualizar();
  return true;
}

function remover(id) {
  const i = estado.ordem.lastIndexOf(id);
  if (i < 0) return;
  estado.ordem.splice(i, 1);
  som.tira();
  desenharEspacos();
  atualizar();
}

export function iniciarCaixa() {
  secao.addEventListener('click', e => {
    const mais = e.target.closest('.contador-mais'), menos = e.target.closest('.contador-menos');
    if (mais) adicionar(mais.dataset.id);
    if (menos) remover(menos.dataset.id);
  });
  secao.querySelectorAll('input[name="tamanho"]').forEach(r => r.addEventListener('change', () => {
    estado.tamanho = Number(r.value);
    if (estado.ordem.length > estado.tamanho) {
      estado.ordem.length = estado.tamanho;
      el.falta.textContent = `A caixa de ${estado.tamanho} ficou cheia: as últimas latas saíram.`;
    }
    desenharEspacos(); atualizar();
  }));
  el.botao.addEventListener('click', e => {
    const falta = estado.tamanho - estado.ordem.length;
    if (falta > 0) {
      e.preventDefault();
      el.falta.textContent = `Faltam ${falta} ${falta === 1 ? 'lata' : 'latas'} para fechar a caixa.`;
      const primeiro = secao.querySelector('.contador-mais:not(:disabled)');
      primeiro?.focus();
    }
  });
  el.botao.target = '_blank';
  // "Pôr na caixa" (sabores e quiz): põe 1 lata e leva até a caixa
  document.addEventListener('click', e => {
    const b = e.target.closest('.js-por');
    if (!b) return;
    e.preventDefault();
    const pos = adicionar(b.dataset.id);
    const texto = b.firstChild;
    const original = texto.textContent;
    texto.textContent = pos ? 'Na caixa!' : 'Caixa cheia';
    setTimeout(() => { texto.textContent = original; }, 1500);
    secao.scrollIntoView({ behavior: parado() ? 'auto' : 'smooth' });
    setTimeout(() => secao.querySelector(`.linha-sabor[data-id="${b.dataset.id}"] .contador-mais`)?.focus({ preventScroll: true }), parado() ? 0 : 600);
  });
  // barra fixa no celular enquanto a caixa está na tela
  new IntersectionObserver(es => {
    const v = es[0].isIntersecting;
    el.barra.classList.toggle('visivel', v);
    document.documentElement.classList.toggle('tem-barra', v && matchMedia('(max-width: 767px)').matches);
  }, { threshold: 0.05 }).observe(secao);
  desenharEspacos();
  atualizar();
}
