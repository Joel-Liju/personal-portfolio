import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const RECIPE_CATEGORIES = [
  'Mains',
  'Curries and biriyani',
  'Pasta',
  'Burgers and sandwiches',
  'Breakfast',
  'Baking, dips and drinks',
] as const;

export const GAME_STATUSES = ['Owned', 'Played', 'Want to play'] as const;

export const MOVIE_STATUSES = ['Watched', 'Want to watch'] as const;

// "work" entries live in src/content/work/*.md
// Each file's `id` is derived from its filename, e.g. studio-os.md -> "studio-os",
// which becomes the URL at /work/studio-os.
const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string().max(160),
      role: z.string(),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      url: z.url().optional(),
      repo: z.url().optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

// "writing" posts live in src/content/writing/*.md and appear at /writing/<filename>.
// Drafts show in `astro dev` only.
const writing = defineCollection({
  loader: glob({ base: './src/content/writing', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(160),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const recipes = defineCollection({
  loader: glob({ base: './src/content/recipe', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string().max(160),
      date: z.coerce.date(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      url: z.url().optional(),
      repo: z.url().optional(),
      category: z.enum(RECIPE_CATEGORIES),
      prepTime: z.string(),
      servings: z.int(),
      cookTime: z.string(),
      rating: z.number().min(0).max(5).optional(),
      description: z.array(z.string()).default([]),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

const boardGames = defineCollection({
  loader: glob({ base: './src/content/board-game', pattern: '**/*.md' }),
  schema: z
    .object({
      title: z.string(),
      summary: z.string().max(160),
      date: z.coerce.date(),
      minPlayers: z.int().positive(),
      /** Leave out when there is no upper limit. */
      maxPlayers: z.int().positive().optional(),
      playTime: z.string().optional(),
      complexity: z.string().optional(),
      status: z.enum(GAME_STATUSES).optional(),
      whyILikeIt: z.string().max(200).optional(),
      tags: z.array(z.string()).default([]),
      url: z.url().optional(),
      draft: z.boolean().default(false),
    })
    .refine((game) => game.maxPlayers === undefined || game.maxPlayers >= game.minPlayers, {
      message: 'Maximum players must be at least the minimum players.',
      path: ['maxPlayers'],
    }),
});

const wines = defineCollection({
  loader: glob({ base: './src/content/wine', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(160),
    date: z.coerce.date(),
    producer: z.string(),
    varietal: z.string().optional(),
    colour: z.enum(['Red', 'White', 'Rosé']).optional(),
    sweetness: z.enum(['Dry', 'Off-dry', 'Semi-sweet', 'Sweet']).optional(),
    tasting: z.array(z.string()).default([]),
    region: z.string(),
    vintage: z.int().positive().optional(),
    rating: z.number().min(0).max(5).optional(),
    tags: z.array(z.string()).default([]),
    url: z.url().optional(),
    draft: z.boolean().default(false),
  }),
});

const movies = defineCollection({
  loader: glob({ base: './src/content/movie', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(160),
    year: z.int().positive(),
    status: z.enum(MOVIE_STATUSES),
    directors: z.array(z.string()).default([]),
    genres: z.array(z.string()).default([]),
    duration: z.string().optional(),
    /** Your own rating out of 10. */
    rating: z.number().min(0).max(10).optional(),
    /** Shows a warning above your thoughts. */
    spoilers: z.boolean().default(false),
    url: z.url().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work, writing, recipes, boardGames, wines, movies };
