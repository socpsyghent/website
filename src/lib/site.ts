// Central site settings — edit these to change names/links across the whole site.
export const SITE = {
  name: 'Social Psychology',
  fullName: 'Social Psychology Research Group',
  university: 'Ghent University',
  department: 'Department of General and Applied Psychology',
  faculty: 'Faculty of Psychology and Educational Sciences',
  address: ['Henri Dunantlaan 2', '9000 Ghent', 'Belgium'],
  email: '', // general contact address, e.g. 'socpsy@ugent.be' (leave empty to hide)
  tagline: 'How people judge, trust and treat one another: social psychology research at Ghent University.',
  // While true, every page shows a "mockup" banner, contact goes to the official page,
  // and search engines are asked not to index the site. Set to false once faculty signs off.
  draft: true,
  officialPage: 'https://www.ugent.be/pp/vopspsy/nl/onderzoek/onderzoeksgroepen/socpsy.htm',
};

export const NAV = [
  { href: '', label: 'Home' },
  { href: 'research', label: 'Research' },
  { href: 'people', label: 'People' },
  { href: 'publications', label: 'Publications' },
  { href: 'alumni', label: 'Alumni' },
  { href: 'contact', label: 'Contact' },
];

/** Prefix a site-relative path with the configured base path (needed for GitHub Pages). */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = path.replace(/^\//, '');
  return p ? `${base}/${p}` : `${base}/`;
}

export const ROLE_LABELS: Record<string, string> = {
  faculty: 'Faculty',
  postdoc: 'Postdoctoral Researchers',
  phd: 'PhD Students',
  staff: 'Staff',
};
export const ROLE_ORDER = ['faculty', 'postdoc', 'phd', 'staff'];
