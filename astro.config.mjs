// @ts-check
import { defineConfig } from 'astro/config';
import { readdir, readFile, writeFile, rm, mkdir, rename, copyFile } from 'node:fs/promises';
import { join, relative, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

// Depois de gerar o site:
// 1. Troca links que começam com "/" por links relativos em cada página,
//    para o site funcionar na raiz do domínio ou numa subpasta (ex.: XAMPP).
// 2. Faz os links externos abrirem em uma nova aba.
// 3. Gera o sitemap.xml.
const linksRelativos = () => ({
  name: 'links-relativos',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const raiz = fileURLToPath(dir);
      const listar = async (d) => (await Promise.all((await readdir(d, { withFileTypes: true })).map((e) => {
        const p = join(d, e.name);
        return e.isDirectory() ? listar(p) : [p];
      }))).flat();
      const config = JSON.parse(await readFile(new URL('./src/data/site.json', import.meta.url), 'utf8'));
      // Páginas que podem ser ocultadas no CMS (chaves "Mostrar página ...").
      const ocultas = [['apoie', config.mostrar_apoie], ['transparencia', config.mostrar_transparencia]].filter(([, v]) => !v).map(([p]) => p);
      for (const p of ocultas) await rm(join(raiz, p), { recursive: true, force: true });
      // 5. Cada imagem ganha ?v=<impressão do conteúdo>: se a foto mudar, o endereço muda e o navegador baixa de novo.
      const impressoes = new Map();
      const versionar = async (html, pastaHtml) => {
        const re = /((?:src|href|content|srcset)=")([^"?#]+\.(?:jpe?g|png|webp|gif|svg|avif))(")/gi;
        const trocas = [];
        for (const m of html.matchAll(re)) {
          const ref = m[2];
          const local = ref.startsWith('https://kaete.eco.br/') ? join(raiz, ref.slice(21)) : /^[a-z]+:|^\/\//i.test(ref) ? null : ref.startsWith('/') ? join(raiz, ref) : join(pastaHtml, ref);
          if (!local) continue;
          if (!impressoes.has(local)) {
            try { impressoes.set(local, createHash('md5').update(await readFile(local)).digest('hex').slice(0, 8)); } catch { impressoes.set(local, null); }
          }
          const v = impressoes.get(local);
          if (v) trocas.push([m[0], `${m[1]}${ref}?v=${v}${m[3]}`]);
        }
        for (const [de, para] of trocas) html = html.split(de).join(para);
        return html;
      };
      const paginas = (await listar(raiz)).filter((f) => f.endsWith('.html'));
      // 3. Gera o sitemap.xml para os buscadores.
      const urls = paginas.filter((f) => !f.endsWith('404.html')).map((f) => {
        const caminho = relative(raiz, dirname(f)).split(sep).join('/');
        return `https://kaete.eco.br/${caminho ? caminho + '/' : ''}`;
      }).sort();
      await writeFile(join(raiz, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
      for (const arquivo of paginas) {
        let html = await readFile(arquivo, 'utf8');
        for (const p of ocultas) html = html.replace(new RegExp(`<a\\s[^>]*href="/${p}/?"[^>]*>(.*?)</a>`, 'gs'), '$1');
        html = html.replace(/<a\s([^>]*?)href="(https?:\/\/[^"]+)"([^>]*)>/g, (tag, antes, url, depois) => {
          if (url.startsWith('https://kaete.eco.br') || /\starget=/.test(antes + depois)) return tag;
          return `<a ${antes}href="${url}"${depois} target="_blank" rel="noopener noreferrer">`;
        });
        if (relative(raiz, arquivo) === '404.html') { await writeFile(arquivo, await versionar(html, raiz)); continue; } // a 404 pode aparecer em qualquer endereço
        const ate = relative(dirname(arquivo), raiz).split(sep).join('/');
        const prefixo = ate ? ate + '/' : './';
        const novo = html.replace(/(\s(?:href|src)=")\/(?!\/)([^"]*)"/g, (_m, attr, caminho) => `${attr}${prefixo}${caminho}"`);
        await writeFile(arquivo, await versionar(novo, dirname(arquivo)));
      }
      // 4. Modo "em construção" (chave no CMS): o site vai para /novo e a página provisória fica na raiz.
      if (config.em_construcao) {
        const itens = await readdir(raiz);
        await mkdir(join(raiz, 'novo'));
        for (const item of itens) await rename(join(raiz, item), join(raiz, 'novo', item));
        await copyFile(new URL('./src/em-construcao.html', import.meta.url), join(raiz, 'index.html'));
        for (const f of ['.htaccess', 'robots.txt', 'favicon.png']) await copyFile(join(raiz, 'novo', f), join(raiz, f));
        impressoes.clear();
        const provisoria = join(raiz, 'index.html');
        await writeFile(provisoria, await versionar(await readFile(provisoria, 'utf8'), raiz));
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
