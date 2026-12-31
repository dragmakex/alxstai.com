# alxstai.com

Personal portfolio built with the Next.js Pages Router, React, TypeScript, Tailwind CSS, and Framer Motion.

## Preview locally

Install Bun for dependencies and Node.js for the [Next.js scripts](package.json). Node.js 22.22.3 works with [Next.js 16.2.4](bun.lock).

```bash
bun install --frozen-lockfile
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). `/stats` displays committed snapshots without API secrets, then tries to refresh GitHub and MyAnimeList activity.

## Edit pages and content

| Content | Source |
| --- | --- |
| Routes | [`src/pages/`](src/pages/). [`index.tsx`](src/pages/index.tsx) serves `/`. |
| Navigation | [`navigation.json`](src/data/navigation.json). Add the page file first. |
| Project cards and logos | [`projects.json`](src/data/projects.json) and [`public/`](public/) |
| Blog posts | `posts` array in [`blog.tsx`](src/pages/blog.tsx) |
| Countries, languages, hackathons, and partners | [`stats.json`](src/data/stats.json). Other stats are in [`stats.tsx`](src/pages/stats.tsx). |
| Shared UI and styles | [`src/components/`](src/components/), [`globals.css`](src/styles/globals.css), and [`stats.module.css`](src/styles/stats.module.css) |

## Update activity data

Regenerate snapshots instead of editing them:

- [GitHub](.github/workflows/github-activity.yml): Set `GITHUB_TOKEN` and run `bun run update:github`. If the [API route](src/pages/api/github-activity.ts) cannot refresh activity, it returns [`github-activity.json`](public/data/github-activity.json).
- [MyAnimeList](.github/workflows/mal.yml): Set `MAL_USERNAME`, install `beautifulsoup4`, and run `python scripts/update-mal.py` to update [`mal.json`](src/data/mal.json).

Both workflows are scheduled every 15 minutes at staggered times. GitHub may delay or skip runs. You can start either manually.

## Check changes

Preview the production build:

```bash
bun run build
bun run start
```
