# SEAL — Secure and Ethical AI Lab

Website for the Secure and Ethical AI Lab at the University of Colorado Boulder.

## Stack

- **React 19** + **Vite 7** — modern SPA
- **Tailwind CSS v4** — design tokens in `src/index.css`
- **Framer Motion**: admin screens only
- Pages are addressed by hash (`#news`, `#publications`); see `src/lib/route.js`

## Content model

Everything routine lives in JSON. No component edits needed to add a paper, student, or news item.

```
src/data/
  lab.json           # lab name, mission, contact, socials
  themes.json        # 4 research themes
  people.json        # PI, students, collaborators
  publications.json  # papers (filterable by theme)
  news.json          # news timeline
  openings.json      # Join Us positions
```

## Local dev

```bash
npm install
npm run dev
```

## Deploy

Push to `main`. GitHub Actions builds and publishes to Pages.

To deploy at a project-page URL (e.g. `https://jsl5710.github.io/sealresearch/`), the workflow sets `VITE_BASE=/sealresearch/`. For a custom domain or root user-page deployment, remove that env var from `.github/workflows/deploy.yml`.

## Design

Public pages are styled in `src/site.css`; the admin screens use Tailwind utilities with tokens in `src/index.css`.

- **Color look** (home, people, join): gradient opening, large Newsreader titles.
- **Plain look** (news, publications, courses, grants, conferences, handbook): white page, thin line drawings, one large opening statement in Hanken Grotesk. The drawings are in `src/components/Drawings.jsx`; News, Publications and Conferences are drawn from the JSON.

The seal line art in `src/data/sealLines.js` is traced from `public/seal-logo.png`.
