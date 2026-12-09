import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const foto = z.object({ imagem: z.string(), legenda: z.string().optional().default('') });

const projetos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projetos' }),
  schema: z.object({
    title: z.string(),
    nota: z.string().optional().default(''),
    resumo: z.string(),
    status: z.enum(['em andamento', 'realizado']).default('em andamento'),
    ordem: z.number().default(10),
    imagem: z.string().optional().default(''),
    imagem_alt: z.string().optional().default(''),
    com_quem: z.string().optional().default(''),
    onde: z.string().optional().default(''),
    quando: z.string().optional().default(''),
    etapas: z.array(z.object({ periodo: z.string(), nome: z.string() })).optional().default([]),
    galeria: z.array(foto).optional().default([]),
    chamada_titulo: z.string().optional().default(''),
    chamada_texto: z.string().optional().default(''),
  }),
});

const diario = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/diario' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    resumo: z.string().optional().default(''),
    imagem: z.string().optional().default(''),
    imagem_alt: z.string().optional().default(''),
    instagram: z.string().optional().default(''),
    galeria: z.array(foto).optional().default([]),
    rascunho: z.boolean().optional().default(false),
  }),
});

const agenda = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/agenda' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    horario: z.string().optional().default(''),
    local: z.string().optional().default(''),
    publico: z.string().optional().default(''),
    inscricao: z.string().optional().default(''),
    imagem: z.string().optional().default(''),
    imagem_alt: z.string().optional().default(''),
    diario: z.string().optional().default(''),
    rascunho: z.boolean().optional().default(false),
  }),
});

const paginas = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/paginas' }),
  schema: z.object({
    title: z.string(),
    nota: z.string().optional().default(''),
    intro: z.string().optional().default(''),
    imagem: z.string().optional().default(''),
    imagem_alt: z.string().optional().default(''),
    itens_titulo: z.string().optional().default(''),
    itens: z.array(z.object({ nome: z.string(), descricao: z.string().optional().default('') })).optional().default([]),
  }),
});

export const collections = { projetos, diario, agenda, paginas };
