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
  people.json        # PI, open positions, collaborators
  students.json      # students and their research stories (see below)
  publications.json  # papers (filterable by theme)
  news.json          # news timeline
  openings.json      # Join Us positions
  books.json         # Resources page: books, in this order; covers in public/books/
```

## Adding a student

Add one entry to `src/data/students.json`. The student gets a card on the People page, under **Lab students** or **Mentees**, and, as soon as there is one step, a page of their own at `#story/first-last`. Steps are sorted by date and numbered for you. Anything you leave out does not show.

```json
{
  "name": "First Last",
  "group": "mentee",
  "role": "PhD student, Information Science",
  "education": [
    { "degree": "MSc in Computer Science", "school": "University, Country", "start": "2024-08", "end": "2026-05" }
  ],
  "photo": "people/first-last.jpg",
  "country": { "name": "Country", "lat": 0, "lon": 0 },
  "quote": "One sentence in the student's own words.",
  "keywords": ["AI Safety", "Multilingual NLP"],
  "links": { "website": "https://...", "scholar": "https://...", "linkedin": "https://...", "github": "https://..." },
  "steps": [
    { "kind": "offer", "date": "2027-04", "title": "PhD in Information Science, CU Boulder" },
    { "kind": "scholarship", "date": "2027-08", "title": "Name of the scholarship", "where": "Who gives it", "url": "https://..." },
    { "kind": "paper", "paper": "id-from-publications.json", "date": "2028-05" },
    { "kind": "internship", "date": "2028-06", "title": "What the work was", "where": "Company" }
  ]
}
```

- **group:** `student` for a PhD or master's student admitted to CU Boulder and SEAL, `mentee` for everyone else. When a mentee is admitted, change this one word.
- **places:** the empty cards under Lab students come from `places` in `src/data/people.json`. Take one out each time a student joins.
- **education:** newest first. It shows on the card and opens the story. Leave out `end` for a degree under way, or use `when` for other wording, such as `"expected 2027"`. A mentee with only a name shows as a line under the cards.
- **kind:** `offer`, `start`, `scholarship`, `fellowship`, `grant`, `award`, `paper`, `preprint`, `conference`, `workshop`, `talk`, `internship`, `degree` or `other`. Each has its own drawing. `label` replaces the word shown.
- **date:** `2027`, `2027-04` or `2027-04-15`. It also sets the order. `when` replaces the date shown, such as `"2025 to 2026"`.
- **items:** a list of `{ "title", "where", "url" }` or `{ "paper": "id" }` puts several papers in one step.
- **country:** `lat` and `lon` place it on the globe. Add a country only if the student asked for it.
- This repository is public, and so is everything in the file, shown or not. A name can go up on its own. Add anything more only after the student has agreed to every line, and take an entry out if they ask. Leave out immigration, health and money.

## Admin page

`/admin` is where the lab's director makes pages, keeps each one private or public, and changes the site's look, without a code change. It works on Netlify only; the GitHub Pages copy simply has no such pages.

- **Sign-in:** Netlify's own (`@netlify/access`). Only members of the Netlify team can sign in, and the first one to do so becomes the site's owner. Everyone else gets nothing.
- **Storage:** Netlify Blobs, store `seal-admin`, one document. **Private pages are never in this repository.** Keep it that way: everything here is public, its history included.
- **`netlify/functions/site.mjs`** (`/api/site`): what everybody may see, the published look and public pages.
- **`netlify/functions/admin-api.mjs`** (`/api/admin/*`): reads and writes for the signed-in owner.
- **`netlify/functions/admin.mjs`** (`/admin`, `/admin/p/page-address`): the sign-in and the page itself, from `netlify/lib/admin-page.mjs` and `public/admin-app/`.
- **Look:** `public/admin-app/kit.js` turns eight colors into the full list in `src/looks.css`; `public/look.js` puts them on the page. With nothing published, the site is exactly as its stylesheet says.
- **Way back:** branch `before-admin` is the site as it was before this.

The Budget page is separate and keeps its own sign-in for now.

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
