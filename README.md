# Social Psychology Research Group — Ghent University

Website of the Social Psychology group, built with [Astro](https://astro.build) and hosted on GitHub Pages.

## Editing content (no coding needed)

Content lives in plain text files that you can edit directly on GitHub (open the file, click the pencil icon, then "Commit changes"). The site rebuilds automatically within a few minutes.

| What | Where |
|---|---|
| A person's profile | `src/content/people/<name>.md` |
| Research themes | `src/content/themes/<theme>.md` |
| Alumni | `src/data/alumni.yaml` |
| Group name, address, contact email, menu | `src/lib/site.ts` |
| Profile photos | `public/images/people/` |

### Updating your profile

Open your file in `src/content/people/`. The part between the `---` lines holds structured information. Below it is your bio, written in [Markdown](https://www.markdownguide.org/basic-syntax/).

```yaml
---
name: Jane Doe
role: phd                 # faculty | postdoc | phd | staff
position: PhD Student     # shown under your name
order: 20                 # sort order within your group (lower = first)
photo: jane-doe.jpg       # optional, file in public/images/people/ (square, ~600×600)
email: jane.doe@ugent.be  # optional
orcid: 0000-0000-0000-0000
biblio: "8020012345678"   # your UGent ID, used to fetch publications automatically
profile: https://research.ugent.be/web/person/jane-doe-0/en
website: https://janedoe.org   # optional
interests: [Topic one, Topic two, Topic three]
placeholder: false        # set to false once you've written your own bio
---
Your bio goes here...
```

- **Adding a new member:** copy an existing file, rename it to `firstname-lastname.md` and edit it.
- **Someone leaves:** delete their file from `people/` and add them to `src/data/alumni.yaml`. Also remove their name from the `members:` lists in `src/content/themes/`.

### Publications

Publications are pulled automatically from [UGent Biblio](https://biblio.ugent.be/) for everyone with a `biblio:` ID. They refresh every Monday and on every change to the site. To fix a publication's details, correct it in Biblio. To refresh by hand:

```
npm run fetch-pubs
```

## Running locally

Requires [Node.js](https://nodejs.org) 20 or newer.

```
npm install
npm run dev        # preview at http://localhost:4321
npm run build      # build the static site into dist/
```

## Deployment

The site is published as a **mockup** at `https://socpsyghent.github.io/website/`. While `draft: true` is set in `src/lib/site.ts`, every page shows a "work in progress" banner that sends visitors to the [official UGent page](https://www.ugent.be/pp/vopspsy/nl/onderzoek/onderzoeksgroepen/socpsy.htm), and search engines are asked not to index it. Set `draft: false` once faculty signs off.

The workflow `.github/workflows/deploy.yml` checks that the site builds on every push and refreshes publications weekly. It does **not** publish on its own. To publish the current version of `main`:

1. Make sure **Settings → Pages → Source** is set to **GitHub Actions**.
2. Open **Actions → Build site → Run workflow**, tick **publish**, and run it.

For a custom domain, add it under Settings → Pages. The workflow picks up the correct base URL automatically.
