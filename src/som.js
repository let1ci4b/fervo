// Efeitos sonoros feitos no próprio navegador (Web Audio): nada para baixar.
// Só tocam depois de um clique ou toque da pessoa, e o botão "Som" do topo liga e desliga (fica lembrado).
const CHAVE = 'fervo-som';
let ctx = null;
let ligado = true;
try { ligado = localStorage.getItem(CHAVE) !== '0'; } catch { /* ok */ }

function audio() {
  if (!ligado) return null;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch { return null; }
}

function ruido(a, dur) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = buf; return s;
}
function tom(a, { freq = 440, ate = freq, dur = 0.15, tipo = 'sine', vol = 0.2, quando = 0 }) {
  const t = a.currentTime + quando;
  const o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(ate, 1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

export const som = {
  // lata abrindo: "tsss" de gás (ruído filtrado que cai)
  psst() {
    const a = audio(); if (!a) return;
    const t = a.currentTime, n = ruido(a, 0.9), f = a.createBiquadFilter(), g = a.createGain();
    f.type = 'bandpass'; f.frequency.setValueAtTime(6000, t); f.frequency.exponentialRampToValueAtTime(2500, t + 0.8); f.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    n.connect(f).connect(g).connect(a.destination); n.start(t);
    tom(a, { freq: 180, ate: 90, dur: 0.06, tipo: 'square', vol: 0.12 }); // o "clac" do anel
  },
  // bolha estourando (pôr na caixa, quiz)
  pop(alto = 1) {
    const a = audio(); if (!a) return;
    tom(a, { freq: 520 * alto, ate: 1400 * alto, dur: 0.08, vol: 0.25 });
  },
  // tirar da caixa
  tira() {
    const a = audio(); if (!a) return;
    tom(a, { freq: 900, ate: 300, dur: 0.1, vol: 0.18 });
  },
  // caixa fechada / resultado do quiz: três notas subindo
  festa() {
    const a = audio(); if (!a) return;
    [523, 659, 784, 1047].forEach((f, i) => tom(a, { freq: f, dur: 0.18, tipo: 'triangle', vol: 0.18, quando: i * 0.09 }));
  },
  // Hora do fervo!: batida simples em loop (bumbo, chimbal e baixo), 120 bpm
  batida: (() => {
    let timer = null, passo = 0;
    const baixo = [110, 110, 131, 147, 110, 110, 165, 147];
    function tique() {
      const a = audio(); if (!a) return parar();
      const t = 0;
      if (passo % 2 === 0) tom(a, { freq: 140, ate: 45, dur: 0.18, vol: 0.5, quando: t });            // bumbo
      if (passo % 2 === 1) { const n = ruido(a, 0.05), f = a.createBiquadFilter(), g = a.createGain();   // chimbal
        f.type = 'highpass'; f.frequency.value = 7000; g.gain.value = 0.12; n.connect(f).connect(g).connect(a.destination); n.start(); }
      if (passo % 4 === 2) { const n = ruido(a, 0.12), g = a.createGain(); g.gain.setValueAtTime(0.18, a.currentTime); // palma
        g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.12); n.connect(g).connect(a.destination); n.start(); }
      tom(a, { freq: baixo[passo % 8], dur: 0.22, tipo: 'sawtooth', vol: 0.06 });
      passo++;
    }
    function parar() { clearInterval(timer); timer = null; passo = 0; }
    return { tocar() { if (timer || !audio()) return; tique(); timer = setInterval(tique, 250); }, parar };
  })(),
  get ligado() { return ligado; },
  ligar(v) {
    ligado = v;
    try { localStorage.setItem(CHAVE, v ? '1' : '0'); } catch { /* ok */ }
    if (!v) som.batida.parar();
  }
};

// botão do topo
export function iniciarSom() {
  const b = document.querySelector('.topo-som');
  if (!b) return;
  const mostrar = () => {
    b.setAttribute('aria-pressed', String(ligado));
    b.querySelector('.som-texto').textContent = ligado ? 'Som ligado' : 'Som desligado';
  };
  b.hidden = false;
  mostrar();
  b.addEventListener('click', () => { som.ligar(!ligado); mostrar(); if (ligado) som.pop(); });
}
