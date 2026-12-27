import { getCollection, type CollectionEntry } from 'astro:content';

type Post = CollectionEntry<'writing'>;

const newestFirst = (a: Post, b: Post) => b.data.date.valueOf() - a.data.date.valueOf();

/** Posts that are live. Use for the nav, homepage and RSS feed. */
export async function getPublishedPosts() {
  return (await getCollection('writing', ({ data }) => !data.draft)).sort(newestFirst);
}

/** Posts that get a page: published ones, plus drafts while running `astro dev`. */
export async function getVisiblePosts() {
  return import.meta.env.DEV
    ? (await getCollection('writing')).sort(newestFirst)
    : getPublishedPosts();
}

export function readingTime(markdown = '') {
  const words = markdown.split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 220))} min read`;
}
