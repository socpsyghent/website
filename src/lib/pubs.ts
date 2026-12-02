import data from '../data/publications.json';

export interface Author { name: string; member?: string }
export interface Publication {
  id: string;
  year: number | null;
  type: string;
  title: string;
  authors: Author[];
  venue?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  status?: string;
  keywords: string[];
  url: string;
  members: string[];
}

export const publications = data.publications as Publication[];
export const pubsUpdated: string = data.updated;

export function pubsFor(slug: string): Publication[] {
  return publications.filter((p) => p.members.includes(slug));
}

const normName = (s: string) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, '');

/**
 * Pick recent journal articles whose title/keywords match any of the theme keywords,
 * keeping only papers whose first author is a current member or one of `alumniNames`.
 * Papers whose id is in `exclude` are skipped (so themes don't repeat each other).
 */
export function pubsForTheme(keywords: string[], limit = 4, alumniNames: string[] = [], exclude: Set<string> = new Set()): Publication[] {
  const kws = keywords.map((k) => k.toLowerCase());
  const alumni = new Set(alumniNames.map(normName));
  return publications
    .filter((p) => p.type === 'journalArticle' && !exclude.has(p.id))
    .filter((p) => {
      const first = p.authors[0];
      return !!first && (!!first.member || alumni.has(normName(first.name)));
    })
    .filter((p) => {
      const hay = (p.title + ' ' + p.keywords.join(' ')).toLowerCase();
      return kws.some((k) => hay.includes(k));
    })
    .slice(0, limit);
}

const TITLE_CASE_SMALL = new Set(['of', 'and', 'the', 'in', 'on', 'for', 'to', 'a', 'an', '&', 'at', 'by']);

/** Biblio stores many journal names in ALL CAPS; make them readable. */
export function formatVenue(v?: string): string | undefined {
  if (!v) return v;
  if (v !== v.toUpperCase()) return v;
  return v
    .toLowerCase()
    .split(/(\s+|-)/)
    .map((w, i) => (i > 0 && TITLE_CASE_SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join('');
}

/** Biblio uses "Title : subtitle"; normalise to "Title: subtitle". */
export function formatTitle(t: string): string {
  return t.replace(/\s+:\s+/g, ': ');
}

export function formatAuthors(authors: Author[], max = 8): Author[] {
  if (authors.length <= max) return authors;
  return [...authors.slice(0, max - 1), { name: '…' }, authors[authors.length - 1]];
}
