import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const people = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    role: z.enum(['faculty', 'postdoc', 'phd', 'staff']),
    position: z.string(),
    order: z.number().default(100),
    photo: z.string().optional(),          // file in public/images/people/
    email: z.string().optional(),
    orcid: z.string().optional(),
    biblio: z.string().optional(),         // UGent Biblio person ID (used to fetch publications)
    profile: z.string().url().optional(),  // UGent Research Explorer page
    website: z.string().url().optional(),
    interests: z.array(z.string()).default([]),
    placeholder: z.boolean().default(false),
  }),
});

const themes = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/themes' }),
  schema: z.object({
    title: z.string(),
    question: z.string().optional(), // the guiding question shown with the theme
    summary: z.string(),
    order: z.number().default(100),
    members: z.array(z.string()).default([]), // slugs of people files
    keywords: z.array(z.string()).default([]), // used to pick example publications
  }),
});

const alumni = defineCollection({
  loader: file('./src/data/alumni.yaml'),
  schema: z.object({
    name: z.string(),
    role: z.string().optional(),   // role while in the lab
    years: z.string().optional(),  // e.g. "2015–2021"
    now: z.string().optional(),    // current position
    link: z.string().url().optional(),
  }),
});

export const collections = { people, themes, alumni };
