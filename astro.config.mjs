// @ts-check
import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Depois de gerar o site:
// 1. Troca links que começam com "/" por links relativos em cada página,
//    para o site funcionar na raiz do domínio ou numa subpasta (ex.: XAMPP).
// 2. Faz os links externos abrirem em uma nova aba.
const linksRelativos = () => ({
  name: 'links-relativos',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const raiz = fileURLToPath(dir);
      const listar = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true })).map((e) => {
        const p = join(d, e.name);
        return e.isDirectory() ? listar(p) : [p];
      }))).flat();
      for (const arquivo of (await listar(raiz)).filter((f) => f.endsWith('.html'))) {
        let html = await readFile(arquivo, 'utf8');
        html = html.replace(/<a\s([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/g, (tag, antes, url, depois) => {
          if (url.startsWith('https://kaete.eco.br') || /\starget=/.test(antes + depois)) return tag;
          return `<a ${antes}href="${url}"${depois} target="_blank" rel="noopener noreferrer">`;
        });
        if (relative(raiz, arquivo) === '404.html') { await writeFile(arquivo, html); continue; } // a 404 pode aparecer em qualquer endereço
        const ate = relative(dirname(arquivo), raiz).split(sep).join('/');
        const prefixo = ate ? ate + '/' : './';
        const novo = html.replace(/(\s(?:href|src)=")\/(?!\/)([^"]*)"/g, (_m, attr, caminho) => `${attr}${prefixo}${caminho}"`);
        await writeFile(arquivo, novo);
      }
    },
  },
});

// https://astro.build/config
export default defineConfig({
  site: 'https://kaete.eco.br',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [linksRelativos()],
});
