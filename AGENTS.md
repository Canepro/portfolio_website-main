# Agent Instructions (Repo-Specific)

This repository is a Next.js portfolio site built with TypeScript and Bun.

## Quick Commands

- Install: `bun install`
- Dev: `bun run dev`
- Build: `bun run build`
- Start: `bun run start`
- Lint: `bun run lint` (ESLint CLI; `next lint` is deprecated in Next 15+)
- Typecheck: `bun run typecheck`
- Format: `bun run format` (or `bun run format:check`)

## Project Layout

- App Router (primary): `src/app` (all main pages live here)
- Legacy Pages Router (API routes only): `src/pages`
- API routes: `src/pages/api`
- UI/components: `src/components`
- Site content/data:
  - Projects + certs: `src/constants/constants.ts`
  - Skills groupings: `src/content/skills.ts`
  - Profile/experience: `src/content/profile.ts`, `src/content/experience.ts`
  - Blog posts: `content/blog/*.mdx`
- Styles/themes: `src/styles` (`GlobalStyles.css`, `globals.css`)
- Static assets: `public/` (images in `public/images`)

## Key Routes

- Home: `/` (`src/app/page.tsx`)
- Projects: `/projects` + `/projects/[slug]`
- Blog: `/blog` + `/blog/[slug]` (MDX)
- Platform archive: `/systems` (retired hosted deployments and recorded evidence; current project architecture belongs in its case study)
- Contact: `/contact`
- Sitemap: `/sitemap.xml` (`src/app/sitemap.ts`)

## Engineering Rules

- Prefer small, reviewable PRs. Keep refactors scoped and mechanical.
- Keep the site recruiter-friendly: clear headings, obvious CTAs, scannable sections, no walls of text.
- Preserve existing observability/analytics features unless explicitly removing them.
- Do not commit secrets. Use `.env.local` (see `.env.example`).
- Security: do not build outbound `fetch()` destination hostnames from request headers (for example `Origin`/`Host`) to avoid SSRF. Prefer a trusted env base URL (`DEPLOY_PRIME_URL`/`URL`/`SITE_URL`).
- Keep accessibility non-negotiable: labels for inputs, keyboard navigation, readable contrast.
- Treat all external URLs as untrusted even if stored in code/content.

## Styling Conventions

The codebase uses Tailwind utilities (primary) with theme tokens in `src/styles/globals.css` and effects in `GlobalStyles.css`; `DESIGN.md` documents the system. UI primitives live in `src/components/ui/*`.

- If changing an existing component: stick to its current styling approach.
- If creating a new component: prefer Tailwind in `src/app/*` for speed and consistency with the new pages.
- Avoid generic template-y UI. Prefer evidence-driven copy, tight hierarchy, and intentional spacing.

### Design System

- **Fonts** use Geist for display, IBM Plex Sans for body text and IBM Plex Mono for code. Use the local `--font-display`, `--font-sans` and `--font-mono` variables.
- **Accent and focus** use `--ring` (`--color-accent`) in `src/styles/globals.css`. The orange is `#FF6D29` on dark and `#AE3809` on light. Use the neutral `--primary` pair for primary actions and the shadcn `--accent` pair for hover surfaces.
- **Dark theme** uses a `#050505` background by default. Respect the visitor's saved theme.
- **UI primitives** live in `src/components/ui/*`. Reuse `Button`, `Badge`, `Card` and `Input` for consistent spacing and focus styles.
- **Helper**: `cn()` from `src/lib/utils.ts` (clsx + tailwind-merge).
- **Motion**: framer-motion where used; always respect `prefers-reduced-motion`.
- **Mobile-first**: all layouts must work on small screens; no overflow, readable font sizes.
- **Accessibility**: focus styles, contrast, labels, keyboard nav — non-negotiable.

## Content Conventions (Portfolio)

- Projects are defined in `src/constants/constants.ts` with `slug` used for routing/detail pages.
- Images referenced by content should live under `public/images` and use stable filenames.
- External URLs should be treated as untrusted input even if stored in code:
  - Prefer `safeExternalHref()` in `src/lib/url.ts` for any `href` that is not a hard-coded literal.
- Slugs are treated as path segments:
  - Use `encodeURIComponent(slug)` when building dynamic links.
- If you add new skills, try to attach evidence links (project pages or blog posts) in `src/content/skills.ts`.

## Blog

- Blog is static-first: MDX posts in `content/blog/*.mdx` with frontmatter.
- Routes:
  - Index: `src/app/blog/page.tsx`
  - Post: `src/app/blog/[slug]/page.tsx` (`generateStaticParams`, `generateMetadata`)
- Slugs are derived from filenames and validated in `src/lib/blog.ts`.
  - Filename format: `YYYY-MM-DD-slug-words.mdx` (slug must match `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).

### Frontmatter Fields

```yaml
title: 'Required — displayed as the page heading and in metadata'
date: 'YYYY-MM-DD — required, used for sort order (newest first)'
description: 'Optional — shown on the blog index and in meta tags'
tags: ['optional', 'array', 'of', 'strings']
```

### Content Guidelines

- Every post should end with a reusable takeaway: a checklist, snippet, or pattern.
- Cross-link to project pages (`/projects/<slug>`) where relevant.
- Use [Platform archive](/systems) for historical OKE/AKS/Jenkins/LGTM deployment context. Do not imply that current projects or the Netlify site are retired.
- For PipelineHealer architecture references, link to `https://github.com/Canepro/pipelinehealer#architecture`.
- The Platform archive selects implementation notes tagged `gitops`, `argocd`, `jenkins`, `aks`, or `migration`. General Kubernetes and observability tags also describe current work and do not identify historical deployments.
- MDX supports: headings (h1-h3), links (internal auto-use `next/link`, external open in new tab), ordered/unordered lists, blockquotes, inline `code`, and fenced code blocks.
- Keep posts scannable: use headings to break up sections, bold for key phrases, and lists for enumerations. Recruiters skim.
- Avoid walls of text. If a section has more than three consecutive paragraphs without a heading, list, or code block, break it up.

### Voice & Tone

- Direct, declarative opening — no "every engineer knows..." or rhetorical questions.
- State the problem, then the approach, then what's next. No filler.
- Prefer numbered lists for sequences/steps and bullet lists for unordered items (stack, tools, etc.).
- Avoid ASCII art diagrams, marketing-style tables, and emoji in body text.
- Keep descriptions factual. "Does not diagnose" over "it doesn't try to fix things."
- Match the tone of existing posts — concise, evidence-driven, opinionated where earned.

### Series Posts

- Multi-part series (e.g., hackathon journey) should include a footer linking to the series tag: `*Post N of M in the [Series Name](/tags/tag) series.*`
- Each post in a series must stand on its own — a reader should understand it without reading prior posts.
- The blog roadmap lives at `content/blog/blog.md` — update status there when publishing or planning new posts.

### MDX + GFM Plugin Versioning

The codebase uses `remark-gfm@4` for both:

- `react-markdown` rendering (a few legacy/Markdown-rendered components)
- MDX compilation in `next-mdx-remote/rsc` (imported via `remark-gfm-mdx`, which is just an npm alias to `remark-gfm@^4`)

Lesson learned: avoid downgrading `remark-gfm` to v3; it can break MDX compilation.

## Shipping / Branching

- Netlify production deploys are tied to `main`.
- Deploy Previews should be used for PR review; do not merge large redesign work to `main` until it is production-ready.

## CI / Automation

- Local checks: `bun run lint`, `bun run typecheck`, `bun run build`.
- Jenkins:
  - There is a `.jenkins/` folder; prefer a root `Jenkinsfile` for Multibranch Pipeline jobs.
  - Pipeline should be deterministic (`bun install --frozen-lockfile`) and run the three checks above.
  - Jenkins `sh` steps run under `/bin/sh` by default; avoid bash-only options like `set -o pipefail`.
  - On Kubernetes clusters enforcing short-name image resolution, keep agent images fully qualified (for example `docker.io/library/node:22.23.4-bookworm`).
  - The historical Jenkins deployment used Kubernetes (OKE) agents, including arm64 nodes. Its configuration remains as recorded source; do not assume the instance is running.
    - Any downloaded binaries used in CI must be architecture-aware (for example `hadolint`).
  - Docker portability is validated in CI:
    - Dockerfile lint via `hadolint` (downloaded per-build; arch-aware for arm64/amd64)
    - Container build via `kaniko` with `--no-push` (builds without requiring Docker-in-Docker)
      - The kaniko stage writes to `"$WORKSPACE/.kaniko-build.log"` and tails periodically to keep logs readable and the durable-task heartbeat alive.
  - Tool versions are pinned for reproducibility:
    - Bun: `1.3.5` (matches `package.json` and `Dockerfile`)
  - Next.js 15 may add `/// <reference path="./.next/types/routes.d.ts" />` to `next-env.d.ts`.
    - `bun run typecheck` runs `scripts/ensure-next-routes-types.js` first to create a tiny stub so typecheck is deterministic even in a clean workspace.

## Known Gotchas / Lessons Learned

- Mixed `app/` + `pages/` is supported, but can produce confusing build errors if artifacts are stale.
  - If you see `PageNotFoundError: Cannot find module for page ...` during `next build`,
    clean `.next` and rebuild.
  - If shell policy blocks `rm -rf`, use `python3` to delete `.next`:
    - `python3 -c "import shutil; shutil.rmtree('.next', ignore_errors=True)"`
- If `next dev` starts returning 404s for `/_next/static/*` after big refactors:
  - stop the dev server
  - delete `.next`
  - restart `bun run dev`

## Definition of Done (For Any Change)

- `bun run lint`
- `bun run typecheck`
- Follow [verify-portfolio](.agents/skills/verify-portfolio/SKILL.md), the project-local exception for browser completion proof.
- Run its strict wrapper with a new absolute proof directory outside the checkout: `node .agents/skills/verify-portfolio/scripts/sweep.mjs /absolute/proof-parent/new-run http://127.0.0.1:3100`. It builds production, owns the loopback server, runs route contracts and all 40 browser states, and closes its server.
- Require `ok: true` and `clean: true` in `verdict.json` and inspect every capture as the skill directs. An experiment is never completion proof, even when `behaviorOk: true`. Raw `verify:portfolio` or `smoke:ui` success alone is insufficient.
- Verify key pages render: `/`, `/projects`, `/blog`, `/systems` (and any new routes added).
- If the change affects layout/styling: verify both desktop + mobile (responsive nav, no overflow, readable type).
- Header email and mobile-menu changes require the same strict sweep and desktop/mobile capture review in both themes.

## Agent Skills

Portable skill library: [Canepro/codex-skills](https://github.com/Canepro/codex-skills) at `~/src/codex-skills`.

Skills install **globally for Cursor** (all projects) via bootstrap:

```bash
bash ~/src/codex-skills/scripts/bootstrap.sh
```

After install, Cursor reads skills from `~/.cursor/skills/<skill-name>/SKILL.md`. Use the `skill-library` skill for routing. Do not duplicate skills inside individual repos unless a project needs a one-off override.

Refresh or verify:

```bash
bash ~/src/codex-skills/scripts/check-drift.sh
```

| When                                    | Skill                            |
| --------------------------------------- | -------------------------------- |
| Any user-visible prose (mandatory pass) | `anti-ai-writing`                |
| UI polish; avoid generic/template look  | `frontend-uncodixfy`             |
| Pre-ship UX audit                       | `frontend-review`                |
| Mobile/responsive layout                | `responsive-design`              |
| Browser verification after UI changes   | project-local `verify-portfolio` |
| Component/token consistency             | `design-system-maintenance`      |
| GitHub Actions CI red on a PR           | `gh-fix-ci`                      |
| PR review comments                      | `gh-address-comments`            |
| Jenkins / multibranch pipeline failures | `ci-pipeline-triage`             |
| Commit hooks / lint-staged              | `setup-pre-commit`               |
| Post-task delivery notes                | `codex-closeout`                 |
| Discover or install new skills          | `find-skills`                    |

Project rule: `.cursor/rules/anti-ai-writing.mdc` (`alwaysApply: true`). For all Cursor workspaces, also paste `~/src/codex-skills/cursor-rules/USER-RULE-anti-ai.txt` into **Cursor Settings → Rules → User Rules**.

Cursor built-in helpers (not in codex-skills): `babysit`, `split-to-prs`, `create-rule`, `create-hook` under `~/.cursor/skills-cursor/`.

## Learned User Preferences

- Aim for a professional, polished portfolio that stays engaging—not flat, boring, or generic template UI.
- Run `anti-ai-writing` on all user-visible prose in every Cursor session (chat, docs, commits, PRs); reject generic AI tone in copy and visuals. Use project `.cursor/rules/anti-ai-writing.mdc` and paste `~/src/codex-skills/cursor-rules/USER-RULE-anti-ai.txt` into Cursor User Rules for global coverage.
- Prefer minimal, useful README and docs without badge or emoji clutter; run anti-AI pass on documentation.
- Keep UI/UX consistent site-wide: shared layout primitives, unified spacing, hierarchy, and mobile behavior.
- After copy or content tightening, continue with UI/UX and frontend consistency work rather than stopping at text-only edits.
- When shipping finished work: open a PR, merge to `main`, then delete local and remote feature branches when asked.

## Learned Workspace Facts

- Frontend styling is Tailwind utilities plus CSS variables only; `styled-components` was removed from application code.
- Use shared layout components under `src/components/layout/` (`PageShell`, `SectionCard`, `SectionLabel`, `SectionHeader`) for page structure consistency.
- Long-form typography for blog and project markdown lives in `src/lib/prose.ts` (`proseClasses`).
- Avoid AI-slop UI chrome: decorative blur/motion haze, badge/pill overload, shouty uppercase section eyebrows, and glass/backdrop-blur header treatments.
- Codex skills install globally to `~/.cursor/skills/` via `bash ~/src/codex-skills/scripts/bootstrap.sh`; do not add per-repo skill symlinks unless a one-off override is needed. Run `check-drift.sh` if skills look stale.
- `.cursor/rules/anti-ai-writing.mdc` has `alwaysApply: true` for mandatory anti-AI pass on user-visible prose in this repo.

## Public delivery authority (Mira / scheduled consumer)

Standing grant from Vincent Mogah (1 Oct 2026), operated by Velora as Chief of Staff for portfolio.canepro.me:

1. Mira may open public pull requests on `Canepro/portfolio_website-main` for routine site-fix and content updates that Velora has assigned.
2. When reviews and CI are green, Mira may merge those routine PRs to `main` (Netlify production) without waiting on Vincent.
3. Blog posts (rule changed 29 Dec 2026): Robin may write and correct posts without needing Mira or a separate assignment from Velora, and Vincent no longer has to read a post before it goes live. Before pushing a previously private draft to a public branch or pull request, get Velora's privacy check and Selene's security review of its text and images. Posts and corrections reach production only through a pull request. Every pull request that adds or changes a post or its images, even alongside other files, needs Selene's security review, Velora's general check (including the writing, its evidence and privacy) and green CI before it is merged. Robin merges pull requests that change only blog content (posts, images used only in posts, and the blog roadmap) after those checks pass, and then checks the live page once the post is published. Keep out private, work and customer material, secrets, and claims nobody has verified. Portfolio case studies still need Vincent's approval, including for corrections.
4. Keep employer and personal detail out of anything public. No notice period or visa detail on the public page.
5. This section is the repository task/runtime public-publication grant. Vault messages do not replace it; this file does.
