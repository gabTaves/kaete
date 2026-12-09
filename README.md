# Site Kaeté Educadora

Site estático feito com [Astro](https://astro.build), editado pelo [Pages CMS](https://pagescms.org) e publicado na FreeHostia por FTP.

## Como ver o site no seu computador

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://localhost:4321. Cada arquivo salvo atualiza a página sozinho.

Para gerar a versão final (pasta `dist/`):

```bash
npm run build
npm run preview
```

## Onde fica cada coisa

| O quê | Onde |
| --- | --- |
| Nome, PIX, contato, textos da página inicial, parceiros, página Apoie | `src/data/site.json` |
| Projetos | `src/content/projetos/` (um arquivo por projeto) |
| Diário da Floresta | `src/content/diario/` (um arquivo por notícia) |
| Agenda | `src/content/agenda/` (um arquivo por atividade) |
| Quem somos, Nossas Referências, Transparência, Privacidade | `src/content/paginas/` |
| Fotos | `public/images/` |
| Cores, fontes e formas | `src/styles/global.css` |

Atividades da agenda com data passada saem da lista de próximas sozinhas na próxima publicação. Itens com "rascunho: true" não aparecem no site.

## Fotos

- Sempre borrar o rosto das crianças antes de enviar. Rostos de adultos podem aparecer.
- Mandar fotos com no máximo 1400 px no lado maior (pesam uns 200 a 400 KB). O plano grátis da FreeHostia tem 250 MB de espaço.

## Publicação automática

1. Mover o arquivo `deploy.yml` (na raiz) para `.github/workflows/deploy.yml`.
1. Criar um repositório **privado** no GitHub e subir esta pasta.
2. Em *Settings > Secrets and variables > Actions*, criar os segredos:
   - `FTP_SERVER`: servidor FTP da FreeHostia (aparece no painel, em FTP Manager)
   - `FTP_USERNAME` e `FTP_PASSWORD`: a conta FTP do plano
   - `FTP_DIR`: a pasta do site no servidor, terminando em `/` (ex.: `/kaete.eco.br/`)
3. Cada envio para a branch `main` (inclusive pelo Pages CMS) gera o site e manda por FTP em 1 a 3 minutos. Dá para acompanhar na aba *Actions*.

O envio só troca os arquivos do site. Ele não mexe na zona DNS nem nos registros de e-mail do Zoho.

## Painel (Pages CMS)

1. Entrar em https://app.pagescms.org com a conta do GitHub dona do repositório e escolher o repositório.
2. O painel lê o arquivo `.pages.yml` e mostra: Diário, Agenda, Projetos, Páginas fixas e Configurações.
3. Para dar acesso a outras pessoas da Comunicação, usar *Settings > Collaborators* no Pages CMS e convidar por e-mail (elas não precisam de conta no GitHub).
