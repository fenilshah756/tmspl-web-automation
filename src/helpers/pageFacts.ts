import { APIRequestContext } from '@playwright/test';

// Reads the basic facts of a page straight from its HTML (no browser: fast, for checking many pages).
// READ ONLY: a normal GET request, like a search engine reading the page.
export type PageFacts = {
  status: number;
  lang: string;
  title: string; // <title> (the blue link in Google)
  robots: string; // <meta name="robots"> (noindex = hidden from Google)
  h1s: string[];
  description: string;
  shareImage: boolean; // og:image for LinkedIn / Facebook previews
  canonical: string;
  words: number; // words of text in the page content (header and footer left out)
  imagesWithoutAlt: number; // <img> with no alt attribute at all (alt="" is fine: decorative)
  hasDate: boolean; // a publish date (<time datetime> or article:published_time)
};

const decode = (s: string) =>
  s.replace(/&#0?38;|&amp;/g, '&').replace(/&#8211;/g, '–').replace(/&#8217;/g, '’').replace(/&nbsp;/g, ' ').trim();

export async function readPageFacts(request: APIRequestContext, url: string): Promise<PageFacts> {
  const response = await request.get(url);
  const html = await response.text();
  const body = html.match(/<body[\s\S]*<\/body>/)?.[0] ?? '';
  const content = body.replace(/<header[\s\S]*?<\/header>|<footer[\s\S]*?<\/footer>|<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '');
  return {
    status: response.status(),
    lang: html.match(/<html[^>]*\slang="([^"]+)"/)?.[1] ?? '',
    title: decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? ''),
    robots: html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '',
    h1s: [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => decode(m[1].replace(/<[^>]+>/g, ''))),
    description: decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''),
    shareImage: /<meta property="og:image"/.test(html),
    canonical: html.match(/<link rel="canonical" href="([^"]+)"/)?.[1] ?? '',
    words: content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length,
    imagesWithoutAlt: (content.match(/<img(?![^>]*\salt=)[^>]*>/g) ?? []).length,
    hasDate: /<time[^>]*datetime=|article:published_time/.test(html),
  };
}
