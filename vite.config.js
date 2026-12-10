import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import fs from 'node:fs';

// O endereço do site fica num lugar só (src/site.json). No HTML e nos arquivos de public/,
// as marcas __URL__, __DATA__ e __DATA_ISO__ viram o valor certo, no build e no npm run dev.
const raiz = import.meta.dirname;
const lerSite = () => JSON.parse(fs.readFileSync(resolve(raiz, 'src/site.json'), 'utf8'));
const trocar = (texto, s) => texto
  .replaceAll('__URL__', s.url)
  .replaceAll('__DATA_ISO__', s.dataIso)
  .replaceAll('__DATA__', s.data);

const enderecoDoSite = {
  name: 'fervo-endereco',
  transformIndexHtml: { order: 'pre', handler: html => trocar(html, lerSite()) },
  closeBundle() {
    const s = lerSite();
    for (const arq of ['robots.txt', 'sitemap.xml']) {
      const p = resolve(raiz, 'dist', arq);
      if (fs.existsSync(p)) fs.writeFileSync(p, trocar(fs.readFileSync(p, 'utf8'), s));
    }
    // trava: nenhuma marca pode sobrar no site publicado
    for (const arq of fs.readdirSync(resolve(raiz, 'dist'))) {
      if (!/\.(html|txt|xml|webmanifest)$/.test(arq)) continue;
      if (/__[A-Z_]+__|\{\{/.test(fs.readFileSync(resolve(raiz, 'dist', arq), 'utf8'))) {
        throw new Error(`Sobrou uma marca a trocar em dist/${arq}.`);
      }
    }
  },
  handleHotUpdate({ file, server }) { if (file.endsWith('site.json')) server.ws.send({ type: 'full-reload' }); }
};

export default defineConfig({
  base: '/',
  plugins: [enderecoDoSite],
  build: {
    outDir: 'dist',
    assetsDir: 'build',
    target: 'es2020',
    rollupOptions: {
      input: {
        index: resolve(raiz, 'index.html'),
        acessibilidade: resolve(raiz, 'acessibilidade.html'),
        privacidade: resolve(raiz, 'privacidade.html'),
        bio: resolve(raiz, 'bio.html'),
        404: resolve(raiz, '404.html')
      }
    }
  }
});
