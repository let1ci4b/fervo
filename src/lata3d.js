// Lata 3D da Fervo (three.js): lata fina de 310 ml (58 × 146 mm), feita em código (degrau 1 dos objetos 3D).
// Um renderer só, movido entre a abertura e os sabores. Desenha só quando algo muda e para fora da tela.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, LatheGeometry, CylinderGeometry, Mesh, MeshStandardMaterial,
  MeshPhysicalMaterial, MeshBasicMaterial, Vector2, DoubleSide, TextureLoader, SRGBColorSpace, RepeatWrapping, PMREMGenerator,
  DirectionalLight, Shape, Path, ExtrudeGeometry, CircleGeometry, RingGeometry, NeutralToneMapping, AmbientLight, CanvasTexture
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const ALTURA = 1.46;

function perfil() {
  // raio, altura (de baixo para cima)
  const p = [[0, 0.012], [0.21, 0.012], [0.25, 0.004], [0.272, 0.012], [0.286, 0.028], [0.29, 0.05],
    [0.29, 1.29], [0.284, 1.325], [0.266, 1.37], [0.252, 1.405], [0.25, 1.43], [0.262, 1.44], [0.264, 1.455], [0.252, 1.462], [0.246, 1.452]];
  return p.map(([r, y]) => new Vector2(r, y));
}

function anel() {
  const s = new Shape();
  s.absarc(0, 0.035, 0.06, Math.PI * 0.05, Math.PI * 0.95, false);
  s.lineTo(-0.035, -0.08);
  s.absarc(0, -0.08, 0.035, Math.PI, 0, false);
  s.lineTo(0.06 * Math.cos(Math.PI * 0.05), 0.035 + 0.06 * Math.sin(Math.PI * 0.05));
  const furo = new Path();
  furo.absellipse(0, 0.03, 0.032, 0.026, 0, Math.PI * 2, true);
  s.holes.push(furo);
  return new ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false, curveSegments: 24 });
}

// lata gelada: gotinhas de condensação desenhadas num canvas (relevo + brilho), sem baixar nada
function gotas(seed = 7) {
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const W = 1024, H = 1024;
  const relevo = document.createElement('canvas'); relevo.width = W; relevo.height = H;
  const aspereza = document.createElement('canvas'); aspereza.width = W; aspereza.height = H;
  const r = relevo.getContext('2d'), a = aspereza.getContext('2d');
  r.fillStyle = '#000'; r.fillRect(0, 0, W, H);
  a.fillStyle = '#7a7a7a'; a.fillRect(0, 0, W, H);   // rótulo acetinado
  for (let i = 0; i < 1400; i++) {
    const x = rnd() * W, y = rnd() * H;
    const raio = 1.2 + rnd() ** 3 * 7;
    const g = r.createRadialGradient(x - raio * 0.3, y - raio * 0.3, 0, x, y, raio);
    g.addColorStop(0, '#fff'); g.addColorStop(0.7, '#999'); g.addColorStop(1, 'rgba(0,0,0,0)');
    r.fillStyle = g;
    r.beginPath(); r.ellipse(x, y, raio, raio * (1 + rnd() * 0.4), 0, 0, Math.PI * 2); r.fill();
    a.fillStyle = '#141414';
    a.beginPath(); a.ellipse(x, y, raio * 0.9, raio * (1 + rnd() * 0.4) * 0.9, 0, 0, Math.PI * 2); a.fill();
  }
  const t1 = new CanvasTexture(relevo), t2 = new CanvasTexture(aspereza);
  for (const t of [t1, t2]) { t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(3, 2); }
  return { relevo: t1, aspereza: t2 };
}

export function criarLata({ rotulos, cores = {}, aoCarregar, preservar = false } = {}) {
  let renderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: preservar });
  } catch {
    return null;
  }
  if (!renderer.getContext()) return null;
  const celular = matchMedia('(max-width: 767px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, celular ? 1.5 : 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');

  const cena = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  cena.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  cena.environmentIntensity = 0.9;
  cena.add(new AmbientLight(0xffffff, 0.15));
  // luz principal à esquerda, frente; duas luzes de recorte atrás desenham o brilho nas bordas do metal
  const luz = new DirectionalLight(0xfff6ea, 1.5);
  luz.position.set(-2.2, 2.4, 2.6);
  cena.add(luz);
  for (const [x, i] of [[3, 1.6], [-3, 1.0]]) {
    const recorte = new DirectionalLight(0xffffff, i);
    recorte.position.set(x, 1.2, -2.5);
    cena.add(recorte);
  }

  const camera = new PerspectiveCamera(28, 0.8, 0.1, 20);
  camera.position.set(0, 0, 3.9);

  // lata: corpo de alumínio escovado, rótulo impresso com verniz e gotinhas, tampa e anel
  const lata = new Group();
  const metal = new MeshPhysicalMaterial({ color: 0xdfe2e8, metalness: 1, roughness: 0.24, clearcoat: 0.3, clearcoatRoughness: 0.2 });
  const corpo = new Mesh(new LatheGeometry(perfil(), 96), metal);
  lata.add(corpo);

  const loader = new TextureLoader();
  const texturas = {};
  const gelo = gotas();
  const matRotulo = new MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0.15, roughness: 1, roughnessMap: gelo.aspereza,
    bumpMap: gelo.relevo, bumpScale: 1.2, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: 0.8
  });
  // impresso na lata inteira: o rótulo cobre o corpo reto e o ombro ganha a cor do sabor
  const rotulo = new Mesh(new CylinderGeometry(0.2915, 0.2915, 1.23, 128, 1, true), matRotulo);
  rotulo.position.y = 0.67;
  lata.add(rotulo);
  const matOmbro = new MeshPhysicalMaterial({ color: 0xf47a2e, metalness: 0.15, roughness: 0.45, bumpMap: gelo.relevo, bumpScale: 1.2, clearcoat: 0.8, clearcoatRoughness: 0.12 });
  const ombro = new Mesh(new LatheGeometry([[0.2915, 1.284], [0.2855, 1.325], [0.2675, 1.37], [0.2535, 1.404]].map(([r, y]) => new Vector2(r, y)), 96), matOmbro);
  lata.add(ombro);
  const tampa = new Mesh(new CircleGeometry(0.247, 64), new MeshStandardMaterial({ color: 0xc8ccd3, metalness: 1, roughness: 0.32 }));
  tampa.rotation.x = -Math.PI / 2;
  tampa.position.y = 1.448;
  lata.add(tampa);
  const sulco = new Mesh(new RingGeometry(0.2, 0.207, 64), new MeshBasicMaterial({ color: 0x8d9099, side: DoubleSide }));
  sulco.rotation.x = -Math.PI / 2;
  sulco.position.y = 1.449;
  lata.add(sulco);
  // anel com dobradiça no rebite: pose.abre (0 a 1) levanta o anel; a boca escura aparece na frente
  const dobradica = new Group();
  dobradica.position.set(0, 1.452, 0.06);
  const argola = new Mesh(anel(), metal);
  argola.rotation.x = -Math.PI / 2;
  dobradica.add(argola);
  lata.add(dobradica);
  const boca = new Mesh(new CircleGeometry(0.06, 32), new MeshBasicMaterial({ color: 0x15110f }));
  boca.rotation.x = -Math.PI / 2;
  boca.scale.set(1.1, 0.7, 1);
  boca.position.set(0, 1.4505, 0.165);
  boca.visible = false;
  lata.add(boca);
  lata.position.y = -ALTURA / 2;

  const pivo = new Group();   // gira e inclina a lata em volta do centro
  pivo.add(lata);
  cena.add(pivo);

  // pose controlada de fora (GSAP anima estes números)
  const pose = { giro: 0, inclX: 0, inclZ: 0, y: 0, escala: 1, flutua: 0, balanco: 0, abre: 0, topo: 0, tremor: 0 };
  let sujo = true;
  let ligado = false;
  let alvo = null;
  let saborAtual = null;

  function carregar(id) {
    if (texturas[id]) return texturas[id];
    texturas[id] = new Promise(ok => {
      loader.load(rotulos[id], t => {
        t.colorSpace = SRGBColorSpace;
        t.wrapS = RepeatWrapping;
        t.offset.x = 0.5; // a frente do cartaz (meio do rótulo) fica virada para a câmera com giro 0
        t.anisotropy = renderer.capabilities.getMaxAnisotropy();
        ok(t);
      }, undefined, () => ok(null));
    });
    return texturas[id];
  }

  // virado = a lata deu meia volta (giro perto de π, 3π...): a frente do rótulo passa para o outro lado da textura
  let viradoAtual = false;
  async function sabor(id, virado = viradoAtual) {
    saborAtual = id; viradoAtual = virado;
    const t = await carregar(id);
    if (saborAtual !== id || viradoAtual !== virado || !t) return;
    t.offset.x = virado ? 0 : 0.5;
    if (matRotulo.map !== t) { matRotulo.map = t; matRotulo.needsUpdate = true; }
    if (cores[id]) matOmbro.color.set(cores[id]);
    sujo = true;
  }

  function medir() {
    if (!alvo) return;
    const w = alvo.clientWidth, h = alvo.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // a lata ocupa ~84% da altura do alvo
    const alturaVisivel = ALTURA / 0.84;
    camera.position.z = alturaVisivel / (2 * Math.tan((camera.fov * Math.PI) / 360));
    camera.updateProjectionMatrix();
    sujo = true;
  }

  function desenhar() {
    pivo.rotation.set(pose.inclX + pose.topo, pose.giro + pose.balanco, pose.inclZ + pose.tremor);
    dobradica.rotation.x = pose.abre * 1.05;
    boca.visible = pose.abre > 0.45;
    pivo.position.y = pose.y + pose.flutua;
    pivo.scale.setScalar(pose.escala);
    renderer.render(cena, camera);
    sujo = false;
  }

  function quadro() {
    if (sujo) desenhar();
  }

  const ro = new ResizeObserver(medir);
  const visto = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => (e.isIntersecting ? visto.add(e.target) : visto.delete(e.target)));
    atualizarLaco();
  });
  function atualizarLaco() {
    const deve = ligado && alvo && visto.has(alvo) && !document.hidden;
    renderer.setAnimationLoop(deve ? quadro : null);
  }
  document.addEventListener('visibilitychange', atualizarLaco);

  return {
    canvas, pose,
    sujar() { sujo = true; },
    sabor,
    precarregar(ids) { ids.forEach(carregar); },
    mover(novoAlvo) {
      if (alvo === novoAlvo) return;
      if (alvo) ro.unobserve(alvo);
      alvo = novoAlvo;
      alvo.appendChild(canvas);
      ro.observe(alvo);
      io.observe(alvo);
      medir();
      atualizarLaco();
    },
    get alvo() { return alvo; },
    info() { return { id: saborAtual, virado: viradoAtual, off: matRotulo.map?.offset.x, img: matRotulo.map?.image?.src?.split('/').pop() }; },
    ligar() { ligado = true; atualizarLaco(); },
    desligar() { ligado = false; atualizarLaco(); },
    desenharJa() { medir(); desenhar(); },
    async pronto(id) { await sabor(id); aoCarregar?.(); }
  };
}
