import manifest from '../data/images.json';
type Entry = { src: string; w?: number; h?: number; sm?: string };
const map = manifest as Record<string, Entry>;
/** Look an image up by its original upload path, e.g. "2026/11/photo.jpg" */
export const media = (key?: string | null): Entry | undefined => (key ? map[key] : undefined);
export const mediaUrl = (key?: string | null) => media(key)?.src ?? '';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
/** Resolve "media:" references inside stored rich text */
export const rich = (html = '') =>
  html
    // links to pages that no longer exist on the original either: keep the content, drop the link
    .replace(/<a [^>]*href="\/(?:lincoln-park-chicago-homes-for-sale\/[^"]+|properties\/shared_search[^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '$1')
    .replace(/(?:<dl>\s*<dt>[\s\S]*?<\/dl>\s*){2,}/g, (m) => `<div class="photo-row">${m}</div>`)
    .replace(/<p>(?=<a href="https:\/\/www\.facebook\.com\/sharer)/g, '<p class="share-links"><span>Share:</span>')
    .replace(/<img([^>]*?)src="media:([^"]+)"([^>]*)>/g, (_m, a, k, b) => {
      const e = media(k.replace(/&amp;/g, '&'));
      if (!e) return '';
      const set = e.sm ? ` srcset="${e.sm} 800w, ${e.src} ${e.w}w" sizes="(max-width:800px) 100vw, 800px"` : '';
      return `<img${a}src="${esc(e.src)}"${set}${e.w ? ` width="${e.w}" height="${e.h}"` : ''} loading="lazy" decoding="async"${b}>`;
    })
    .replace(/href="media:([^"]+)"/g, (_m, k) => `href="${esc(mediaUrl(k.replace(/&amp;/g, '&')) || '#')}"`);
export const plain = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;|\s+/g, ' ').trim();
export const clip = (s: string, n = 155) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '') + '…');
/** Bed / bath / area labels; two listings stored bare numbers without a label */
export const factsOf = (p: any): string[] => {
  const [b, c] = p.rawDetails as string[]; const bare = /^[\d.]+$/;
  return [p.beds || (bare.test(b ?? '') ? `${b} Beds` : ''), p.baths || (bare.test(c ?? '') ? `${c} Baths` : ''), (p.sqft ?? '').replace(/(\s*sq\.?\s*ft\.?)+\s*$/i, ' Sq Ft')];
};
