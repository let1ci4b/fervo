// 3.1 Abertura: entrada, lata que flutua e segue o mouse, bolhas e botão de pausa.
import { gsap } from 'gsap';
import { som } from './som.js';
import { pausado } from './comum.js';

// bolhas de contorno que sobem e estouram (canvas 2D, só enquanto a abertura está na tela)
export function iniciarBolhas(canvas, { quantidade = 28 } = {}) {
  const ctx = canvas.getContext('2d');
  const tinta = getComputedStyle(document.documentElement).getPropertyValue('--tinta').trim() || '#1A1614';
  let w = 0, h = 0, dpr = 1, bolhas = [], visivel = true, ultimo = 0, rodando = false;
  const nova = (inicio) => ({ x: Math.random() * w, y: inicio ? Math.random() * h : h + 20, r: 4 + Math.random() * 14,
    v: 20 + Math.random() * 40, fase: Math.random() * 6.28, estouro: 0 });
  let jorro = [];   // bolhas que espirram da lata aberta (somem depois)
  function medir() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    if (!bolhas.length) bolhas = Array.from({ length: quantidade }, () => nova(true));
  }
  function desenhar(t) {
    const dt = Math.min(0.05, (t - ultimo) / 1000 || 0); ultimo = t;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = tinta; ctx.lineWidth = 2;
    for (const b of bolhas) {
      if (b.estouro) {
        b.estouro += dt / 0.2;
        if (b.estouro >= 1) { Object.assign(b, nova(false)); continue; }
        ctx.globalAlpha = 1 - b.estouro;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (1 + 0.4 * b.estouro), 0, 6.283); ctx.stroke();
        ctx.globalAlpha = 1;
        continue;
      }
      b.y -= b.v * dt; b.fase += dt * 2;
      const x = b.x + Math.sin(b.fase) * 6;
      if (b.y < h * 0.15) b.estouro = 0.01;
      ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, 6.283); ctx.stroke();
    }
    jorro = jorro.filter(b => b.vida > 0);
    for (const b of jorro) {
      b.vida -= dt; b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      ctx.globalAlpha = Math.min(1, b.vida * 2);
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (b.vida < 0.15 ? 1.4 : 1), 0, 6.283); ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  function laco(t) {
    if (!rodando) return;
    desenhar(t);
    requestAnimationFrame(laco);
  }
  function atualizar() {
    const deve = visivel && !pausado() && !document.hidden;
    if (deve && !rodando) { rodando = true; ultimo = performance.now(); requestAnimationFrame(laco); }
    if (!deve) rodando = false;
  }
  medir();
  new ResizeObserver(medir).observe(canvas);
  new IntersectionObserver(es => { visivel = es[0].isIntersecting; atualizar(); }).observe(canvas);
  document.addEventListener('visibilitychange', atualizar);
  // espirra n bolhas de um ponto (em px dentro do canvas)
  function espirrar(x, y, n = 36) {
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.3;
      const vel = 220 + Math.random() * 380;
      jorro.push({ x, y, r: 3 + Math.random() * 10, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, vida: 0.9 + Math.random() * 0.8 });
    }
    atualizar();
  }
  return { atualizar, espirrar };
}

export function iniciarAbertura({ lata, animado }) {
  const secao = document.querySelector('#abertura');
  const bolhas = animado ? iniciarBolhas(secao.querySelector('.bolhas'), { quantidade: innerWidth < 768 ? 10 : 24 }) : null;

  // pausar: fica no menu de acessibilidade ("Parar animações"), que vale para o site inteiro
  const loops = [];

  if (!animado) return { loops };

  // entrada
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.abertura-faixa', { x: -40, autoAlpha: 0, duration: 0.5 })
    .from('.abertura-logo', { yPercent: 40, clipPath: 'inset(100% 0 0 0)', duration: 0.8, ease: 'expo.out', clearProps: 'clipPath' }, 0.1)
    .from(['.abertura-corpo', '.abertura-botoes'], { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.08 }, 0.35)
    .from('.abertura-eco', { autoAlpha: 0, duration: 1 }, 0)
    .from('.abertura-frutas .af', { scale: 0.2, autoAlpha: 0, duration: 0.9, stagger: 0.1, ease: 'back.out(1.6)' }, 0.5)
    .from('.abertura-balao', { scale: 0, rotation: -20, duration: 0.45, ease: 'back.out(2)' }, 0.9);
  if (lata) {
    tl.fromTo(lata.pose, { y: -1.2, giro: -Math.PI * 1.7 }, { y: 0, giro: 0, duration: 1.4, ease: 'expo.out', onUpdate: lata.sujar }, 0.2);
    // parado: flutua e balança de leve (repete; para com a pausa)
    loops.push(gsap.to(lata.pose, { flutua: 0.03, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: lata.sujar }));
    loops.push(gsap.fromTo(lata.pose, { balanco: -0.18 }, { balanco: 0.18, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1, onUpdate: lata.sujar }));
    // mouse: inclina até 10° na direção do cursor, com atraso suave (só com mouse)
    if (matchMedia('(pointer: fine)').matches) {
      const alvo = { x: 0, z: 0 };
      secao.addEventListener('pointermove', e => {
        const r = secao.getBoundingClientRect();
        alvo.x = ((e.clientY - r.top) / r.height - 0.5) * 0.35;
        alvo.z = -((e.clientX - r.left) / r.width - 0.5) * 0.35;
        palco.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        palco.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      const palco = secao.querySelector('.abertura-palco');
      secao.addEventListener('pointerleave', () => { alvo.x = 0; alvo.z = 0; palco.style.setProperty('--mx', 0); palco.style.setProperty('--my', 0); });
      gsap.ticker.add(() => {
        if (lata.alvo?.dataset.alvo !== 'abertura') return;
        const dx = alvo.x - lata.pose.inclX, dz = alvo.z - lata.pose.inclZ;
        if (Math.abs(dx) + Math.abs(dz) < 0.0005) return;
        lata.pose.inclX += dx * 0.08; lata.pose.inclZ += dz * 0.08; lata.sujar();
      });
    }
  }
  // clicar na lata abre o lacre: o anel levanta, a lata mostra o topo, espirra bolha e o balão diz PSST!
  // (é enfeite: não tem informação, por isso fica só no clique/toque)
  const lataAlvo = secao.querySelector('.lata-alvo');
  if (lata && lataAlvo) {
    const balao = secao.querySelector('.abertura-balao');
    const textoBalao = balao.textContent;
    let rodando = null;
    lataAlvo.addEventListener('click', () => {
      if (rodando || lata.alvo !== lataAlvo) return;
      setTimeout(() => som.psst(), 750);
      const canvas = secao.querySelector('.bolhas');
      const rc = canvas.getBoundingClientRect(), ra = lataAlvo.getBoundingClientRect();
      rodando = gsap.timeline({ onUpdate: lata.sujar, onComplete: () => { rodando = null; } });
      rodando
        .to(lata.pose, { topo: 0.55, duration: 0.5, ease: 'power2.out', onUpdate: lata.sujar })
        .to(lata.pose, { tremor: 0.06, duration: 0.05, yoyo: true, repeat: 5, ease: 'none', onUpdate: lata.sujar })
        .to(lata.pose, { abre: 1, duration: 0.25, ease: 'back.out(3)', onUpdate: lata.sujar })
        .add(() => {
          bolhas?.espirrar(ra.left - rc.left + ra.width / 2, ra.top - rc.top + ra.height * 0.12, 44);
          balao.textContent = 'PSST!';
          gsap.fromTo(balao, { scale: 0.4, rotation: -14 }, { scale: 1.15, rotation: 4, duration: 0.4, ease: 'back.out(3)' });
        })
        .to(lata.pose, { topo: 0, duration: 0.9, ease: 'power2.inOut', onUpdate: lata.sujar }, '+=0.6')
        .add(() => { balao.textContent = textoBalao; gsap.to(balao, { scale: 1, rotation: 4, duration: 0.3 }); }, '+=0.8')
        .to(lata.pose, { abre: 0, duration: 0.3, ease: 'power1.inOut', onUpdate: lata.sujar }, '+=0.2');
    });
  }

  // rolagem: o FERVO do fundo sobe e a lata desce e diminui
  gsap.to('.abertura-eco', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: secao, start: 'top top', end: 'bottom top', scrub: 0.6 } });
  gsap.to('#abertura .lata-alvo', { yPercent: 18, scale: 0.82, ease: 'none', scrollTrigger: { trigger: secao, start: 'top top', end: 'bottom top', scrub: 0.6 } });
  return { loops };
}
