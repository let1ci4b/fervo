import { dancar, parar } from './mascotes.js';
// 3.2 Sabores: "a lata que troca de sabor".
// Três modos: lista (sem JavaScript, só CSS), abas (movimento reduzido ou celular com texto grande) e trilha (rolagem).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SABORES } from './dados.js';
import { parado } from './comum.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => 1 - Math.pow(1 - t, 3);           // power3.out
const suaveIO = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function iniciarSabores({ lata }) {
  const secao = document.querySelector('#sabores');
  const trilha = secao.querySelector('.sabores-trilha');
  const palco = secao.querySelector('.sabores-palco');
  const alvo = secao.querySelector('.lata-alvo');
  const botoes = [...secao.querySelectorAll('.seletor-botao')];
  const artigos = [...secao.querySelectorAll('.sabor')];
  const camadas = [...secao.querySelectorAll('.camada')];
  const nomes = [...secao.querySelectorAll('.nome-gigante')];
  const grupos = [...secao.querySelectorAll('.frutas')];
  const mascotes = [...secao.querySelectorAll('.palco-mascote')];
  const imgs = [...alvo.querySelectorAll('.lata-img')];
  const fs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs')) || 1;
  const celular = matchMedia('(max-width: 767px)').matches;
  const modo = parado() || (celular && fs > 1.25) ? 'abas' : 'trilha';
  secao.classList.add(`modo-${modo}`);

  // frutas: posição de cada uma (x, y em % do palco), de src/dados.js
  SABORES.forEach((s, i) => s.frutas.forEach((f, n) => {
    const img = grupos[i].children[n];
    if (img) { img.style.left = `${f.x}%`; img.style.top = `${f.y}%`; }
  }));

  let ativo = -1;
  function marcar(i, { animar = false } = {}) {
    if (i === ativo) return;
    const antes = ativo;
    ativo = i;
    const s = SABORES[i];
    palco.style.setProperty('--sabor', `var(--${s.id})`);
    secao.querySelector('.palco-cena').dataset.id = s.id;
    botoes.forEach((b, k) => {
      if (modo === 'abas') { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; }
      else b.setAttribute('aria-current', String(k === i));
    });
    artigos.forEach((a, k) => { a.classList.toggle('ativo', k === i); a.inert = k !== i; });
    imgs.forEach((im, k) => im.classList.toggle('ativa', k === i));
    if (modo === 'abas') {
      nomes.forEach((n, k) => n.classList.toggle('ativo', k === i));
      grupos.forEach((g, k) => g.classList.toggle('ativo', k === i));
      mascotes.forEach((m, k) => m.classList.toggle('ativo', k === i));
      lata?.sabor(s.id, false);
      return;
    }
    // trilha: mascote e cartaz do sabor entram (sem scrub)
    const m = mascotes[i], art = artigos[i];
    if (antes >= 0) {
      gsap.to(mascotes[antes], { autoAlpha: 0, duration: 0.2, overwrite: true }); parar(mascotes[antes].querySelector('.mascote'));
      // o cartaz anterior sai de vez (senão, ao voltar a rolagem, o cartaz de baixo fica por cima do novo)
      gsap.set(artigos[antes], { autoAlpha: 0, overwrite: true });
    }
    if (animar) {
      gsap.fromTo(m, { autoAlpha: 0, scale: 0.2, y: 80, rotation: 20 }, { autoAlpha: 1, scale: 1, y: 0, rotation: 0, duration: 0.6, ease: 'back.out(1.7)', overwrite: true,
        onComplete: () => dancar(m.querySelector('.mascote'), 0) });
      gsap.fromTo(art, { rotation: -2.5, y: 40, scale: 1.03, autoAlpha: 0 }, { rotation: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
      gsap.fromTo(art.querySelectorAll('.fita'), { scale: 0 }, { scale: 1, duration: 0.3, delay: 0.35, stagger: 0.08, ease: 'back.out(2)', overwrite: true });
    } else {
      gsap.set(m, { autoAlpha: 1, scale: 1, y: 0, rotation: 0 });
    }
  }

  // ---------- abas ----------
  if (modo === 'abas') {
    const lista = secao.querySelector('.seletor ul');
    lista.setAttribute('role', 'tablist');
    lista.setAttribute('aria-label', 'Sabores');
    lista.querySelectorAll('li').forEach(li => li.setAttribute('role', 'presentation'));
    botoes.forEach((b, i) => {
      b.setAttribute('role', 'tab');
      b.id = `aba-${SABORES[i].id}`;
      artigos[i].setAttribute('role', 'tabpanel');
      artigos[i].setAttribute('aria-labelledby', b.id);
      artigos[i].tabIndex = 0;
      b.addEventListener('click', () => marcar(i));
      b.addEventListener('keydown', e => {
        const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        let n = null;
        if (d) n = (i + d + botoes.length) % botoes.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = botoes.length - 1;
        if (n === null) return;
        e.preventDefault(); marcar(n); botoes[n].focus();
      });
    });
    if (lata) {
      const ok = lata.mover(alvo);
      lata.pose.giro = -0.18; lata.pose.inclX = 0.06;
      lata.ligar();
    }
    marcar(0);
    return;
  }

  // ---------- trilha ----------
  const largura = () => innerWidth;
  const lado = SABORES.map(s => s.frutas.map(f => (f.x < 50 ? -1 : 1)));
  const fundo = [30, 70, 130];
  let pAtual = 0;

  function cena(p) {
    pAtual = p;
    const total = p * SABORES.length;
    const n = Math.min(SABORES.length - 1, Math.floor(total));
    const t = total - n;                     // 0..1 dentro do trecho do sabor n
    const e = suaveIO(clamp(t / 0.25));      // troca
    // camadas de cor
    camadas.forEach((c, k) => {
      const y = k < n || k === 0 ? 0 : k === n ? (1 - e) * 112 : 112;   // o primeiro sabor já começa com o fundo dele
      c.style.transform = `translateY(${y}%)`;
    });
    // nomes gigantes: letras entram de baixo e saem para cima, uma depois da outra
    nomes.forEach((nm, k) => {
      const letras = nm.children;
      for (let i = 0; i < letras.length; i++) {
        const ei = suave(clamp((t / 0.25 - i * 0.04) / 0.7));
        let y = 115;
        if (k === n) y = (1 - ei) * 115;
        else if (k === n - 1) y = -115 * ei;
        else if (k < n - 1) y = -115;
        letras[i].style.transform = `translateY(${y}%)`;
      }
    });
    // frutas: entram pelo lado mais perto e andam em paralaxe; as do sabor anterior saem
    grupos.forEach((g, k) => {
      [...g.children].forEach((img, j) => {
        let dx = 1.2, rot = 40, dy = 0;
        const sd = lado[k][j];
        if (k === n) {
          dx = (1 - e) * 0.7; rot = (1 - e) * 40;
          dy = -fundo[j] * clamp((t - 0.25) / 0.6);
        } else if (k === n - 1) {
          dx = e * 0.7; rot = e * 40; dy = -fundo[j];
        }
        const gira = Math.sin((t + j) * 2) * 8;
        img.style.transform = `translate(${sd * dx * largura()}px, ${dy}px) rotate(${sd * rot + (k === n ? gira : 0)}deg)`;
      });
    });
    // lata: meia volta por troca; o rótulo troca quando ela está de lado
    if (lata && lata.alvo === alvo) {
      lata.pose.giro = Math.PI * (n + e);
      const metade = e < 0.5 ? n - 1 : n;
      const id = SABORES[Math.max(0, metade)].id;
      const virado = ((n + (e < 0.5 ? 0 : 1)) % 2) === 1;
      lata.sabor(id, virado);
      lata.sujar();
    } else {
      imgs.forEach((im, k) => im.classList.toggle('ativa', k === (e < 0.5 ? Math.max(0, n - 1) : n)));
    }
    // sabor "ativo" (seletor, cartaz e mascote) depois da metade da troca
    const ativoAgora = t >= 0.12 || n === 0 ? n : n - 1;
    if (ativoAgora !== ativo) marcar(ativoAgora, { animar: true });
  }

  // a lata 3D muda da abertura para o palco dos sabores quando o palco encosta no topo
  ScrollTrigger.create({
    trigger: trilha, start: 'top 45%', end: 'bottom top',
    onToggle: self => {
      if (!lata) return;
      if (self.isActive) { lata.mover(alvo); lata.pose.inclX = 0.05; lata.pose.inclZ = 0; lata.pose.y = 0; cena(pAtual); }
      else if (self.direction < 0) document.dispatchEvent(new CustomEvent('fervo:lata-abertura'));
    }
  });
  ScrollTrigger.create({
    trigger: trilha, start: 'top top', end: 'bottom bottom', scrub: 0.6,
    onUpdate: self => cena(self.progress),
    onRefresh: self => cena(self.progress)
  });

  // seletor: leva a rolagem até o sabor
  botoes.forEach((b, i) => b.addEventListener('click', () => {
    const r = trilha.getBoundingClientRect();
    const inicio = scrollY + r.top;
    const curso = trilha.offsetHeight - innerHeight;
    const destino = inicio + curso * ((i + 0.5) / SABORES.length);
    scrollTo({ top: destino, behavior: 'smooth' });
    setTimeout(() => artigos[i].querySelector('.botao')?.focus({ preventScroll: true }), 900);
  }));

  if (lata) lata.precarregar(SABORES.map(s => s.id));
  cena(0);
}
