// Fetches publications for every current lab member from UGent Biblio
// and writes them to src/data/publications.json.
//
// Run with:  npm run fetch-pubs
// Members are read from src/content/people/*.md (the `biblio:` field).
// The GitHub Action runs this weekly, so the list stays up to date.

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PEOPLE_DIR = path.join(ROOT, 'src/content/people');
const OUT = path.join(ROOT, 'src/data/publications.json');

// Which Biblio record types to show on the site.
const KEEP_TYPES = new Set(['journalArticle', 'book', 'bookChapter', 'bookEditor', 'dissertation']);
// Only show publications from this year onward.
const MIN_YEAR = 2010;

function frontmatterField(text, field) {
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return undefined;
  const m = fm[1].match(new RegExp(`^${field}:\\s*["']?([^"'\\r\\n]+)["']?\\s*$`, 'm'));
  return m ? m[1].trim() : undefined;
}

async function loadMembers() {
  const files = (await readdir(PEOPLE_DIR)).filter((f) => f.endsWith('.md'));
  const members = [];
  for (const f of files) {
    const text = await readFile(path.join(PEOPLE_DIR, f), 'utf8');
    const biblio = frontmatterField(text, 'biblio');
    if (biblio) members.push({ slug: f.replace(/\.md$/, ''), biblio });
  }
  return members;
}

async function fetchMember(biblioId) {
  const url = `https://biblio.ugent.be/person/${biblioId}/publication/export?format=json`;
  const res = await fetch(url, { headers: { 'User-Agent': 'socpsy-lab-website (publication list builder)' } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  const text = await res.text();
  return text.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}

function simplify(r) {
  const pages = r.page ? [r.page.first, r.page.last].filter(Boolean).join('–') : undefined;
  return {
    id: r._id,
    year: Number(r.year) || null,
    type: r.type,
    title: (r.title || '').trim(),
    authors: (r.author || []).map((a) => ({
      name: a.name || [a.first_name, a.last_name].filter(Boolean).join(' '),
      ugent: a.ugent_id || [],
    })),
    venue: r.parent?.title || (typeof r.publisher === 'string' ? r.publisher : r.publisher?.name) || undefined,
    volume: r.volume || undefined,
    issue: r.issue || undefined,
    pages,
    doi: Array.isArray(r.doi) ? r.doi[0] : r.doi || undefined,
    status: r.publication_status || undefined,
    keywords: r.keyword || [],
    url: `https://biblio.ugent.be/publication/${r._id}`,
    members: [],
  };
}

const members = await loadMembers();
const byId = new Map();

for (const m of members) {
  try {
    const recs = await fetchMember(m.biblio);
    let kept = 0;
    for (const r of recs) {
      if (!KEEP_TYPES.has(r.type)) continue;
      if ((Number(r.year) || 0) < MIN_YEAR) continue;
      if (!byId.has(r._id)) byId.set(r._id, simplify(r));
      const pub = byId.get(r._id);
      if (!pub.members.includes(m.slug)) pub.members.push(m.slug);
      kept++;
    }
    console.log(`${m.slug}: ${kept} publications`);
  } catch (err) {
    console.error(`!! ${m.slug}: ${err.message}`);
    process.exitCode = 1;
  }
}

// Mark which authors are lab members (by UGent id) so they can be highlighted.
const memberIds = new Map(members.map((m) => [m.biblio, m.slug]));
const pubs = [...byId.values()].map((p) => ({
  ...p,
  authors: p.authors.map(({ name, ugent }) => {
    const slug = ugent.map((id) => memberIds.get(id)).find(Boolean);
    return slug ? { name, member: slug } : { name };
  }),
}));

pubs.sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title));

if (process.exitCode === 1 && pubs.length === 0) {
  console.error('No publications fetched; keeping the existing file.');
} else {
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), publications: pubs }, null, 1) + '\n');
  console.log(`Wrote ${pubs.length} unique publications to ${path.relative(ROOT, OUT)}`);
}
