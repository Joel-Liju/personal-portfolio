import type { APIRoute } from 'astro';
import { SITE } from '@/site.config';
import { getPublishedPosts } from '@/utils/writing';

// Serves /rss.xml, and only once a post is published.
export async function getStaticPaths() {
  const posts = await getPublishedPosts();
  return posts.length > 0 ? [{ params: { feed: 'rss' } }] : [];
}

const escapeXml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPublishedPosts();
  const url = (path: string) => new URL(path, site).href;

  const items = posts.map(
    ({ id, data }) => `
    <item>
      <title>${escapeXml(data.title)}</title>
      <link>${url(`/writing/${id}/`)}</link>
      <guid>${url(`/writing/${id}/`)}</guid>
      <description>${escapeXml(data.description)}</description>
      <pubDate>${data.date.toUTCString()}</pubDate>${data.tags
        .map((tag) => `\n      <category>${escapeXml(tag)}</category>`)
        .join('')}
    </item>`
  );

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`Writing · ${SITE.name}`)}</title>
    <link>${url('/writing/')}</link>
    <description>${escapeXml(`Writing by ${SITE.name}`)}</description>
    <language>${SITE.locale}</language>
    <atom:link href="${url('/rss.xml')}" rel="self" type="application/rss+xml" />${items.join('')}
  </channel>
</rss>
`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } }
  );
};
