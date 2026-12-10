// Página principal da Fervo. Um teste de movimento no início (parado); "Parar animações" no menu recarrega a página.
import { parado as estaParado } from './comum.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SABORES } from './dados.js';
import { criarLata } from './lata3d.js';
import { iniciarAbertura } from './abertura.js';
import { iniciarSabores } from './sabores.js';
import { iniciarQuiz } from './quiz.js';
import { iniciarCaixa } from './caixa.js';
import { iniciarEfeitos } from './efeitos.js';
import { iniciarMascotes } from './mascotes.js';
import { iniciarSom } from './som.js';

const parado = estaParado();
const animado = !parado;
gsap.registerPlugin(ScrollTrigger);
const d = document.documentElement;

// Lata 3D: só com WebGL. Sem ele (ou se falhar), ficam as imagens paradas da lata.
const rotulos = Object.fromEntries(SABORES.map(s => [s.id, `/rotulos/rotulo-${s.id}.webp`]));
let lata = null;
const cores = Object.fromEntries(SABORES.map(s => [s.id, s.cor]));
try { lata = criarLata({ rotulos, cores }); } catch { lata = null; }
const alvoAbertura = document.querySelector('#abertura .lata-alvo');
if (lata) {
  d.classList.add('tem-3d', 'carregando-3d');
  lata.mover(alvoAbertura);
  lata.pose.giro = parado ? -0.18 : 0;
  lata.pose.inclX = parado ? 0.06 : 0;
  lata.sabor('caju').then(() => { lata.desenharJa(); d.classList.remove('carregando-3d'); });
  lata.ligar();
  // ao voltar para a abertura, a lata volta para lá, de frente
  document.addEventListener('fervo:lata-abertura', () => {
    lata.mover(alvoAbertura);
    lata.pose.giro = 0; lata.pose.inclX = 0; lata.pose.inclZ = 0;
    lata.sabor('caju', false);
    lata.sujar();
  });
}

iniciarAbertura({ lata, animado });
iniciarSabores({ lata: parado ? null : lata });
iniciarQuiz();
iniciarCaixa();
iniciarEfeitos({ animado });
iniciarMascotes();
iniciarSom();

// com movimento reduzido, a lata da abertura fica parada; nos sabores, as imagens paradas fazem o papel dela
if (parado && lata) { lata.desenharJa(); }

// as fontes mudam a altura das seções: recalcula as trilhas quando chegarem
document.fonts?.ready.then(() => ScrollTrigger.refresh());
