# Project Guide

## Project Structure

- Yuhiri is a static Astro site. `tsconfig.json` extends Astro's strict TypeScript configuration. Pages in `src/pages/` load data and compose layouts and components. Put static assets in `public/`.
- Keep Astro build settings in `astro.config.mjs` and site and theme settings in `yuhiri.config.ts`. Import the latter through `YuhiriConfig`.
- Keep reusable components in `src/components/`, utilities in `src/utils/`, shared types in `src/types/`, and Astro integrations in `src/integrations/`.
- `.astro/` contains generated types and cache files, and `dist/` contains build output. Do not edit or commit them.

## Layouts

- Pages import `Head`, `Header`, `Main`, and `Footer` through `@layouts`. Its only public entry point is `src/layouts/index.ts`. Keep `src/layouts/internal/` private to the module.
- Do not add `<style>` blocks or standalone unit tests to these four layouts. This rule applies only to them. Their children, including `Nav`, `Logo`, and `Search`, follow the ordinary component and testing conventions.
- For the four layouts, use existing atomic classes first. Put remaining styles under the corresponding HTML tag selector in `src/assets/css/global.css`. For example, `Header` uses `grid items-center` and the `header` selector handles sticky positioning. `Footer` uses `flex-row justify-center`.
- Until development is complete, keep temporary debug backgrounds inline, including white on `Main` and blue on `Footer`.

## Content

- Load Markdown from `content/` through Astro content collections. Define the schemas in `src/content.config.ts`.
- `pnpm new "hello world"` uses `template/post.md` to create `content/posts/YYYY/MM/DD/hello-world.md` using the local date.
- `pnpm new page "hello world"` uses `template/page.mdx` to create `content/pages/hello-world.mdx` without date directories. Existing `.md` pages are supported. Pages own their headings and use post typography unless `prose: false` is set.
- Preserve the title in front matter. Collapse whitespace in the filename to hyphens and report a duplicate filename without overwriting the file.

## Collaboration

- Agents must work in read-only mode. Do not modify files or state or run commands that may do so unless the user explicitly authorizes the change. A one-time authorization covers only the named work and expires when it is complete. The commands below are for human use and grant no permissions.
- Report bugs with a suggested fix and a reproducible case. State what could not be verified read-only.
- Keep changes focused. Prefer native HTML and CSS, avoid premature abstractions, and explain non-obvious constraints in comments.
- Preserve existing user changes and the staging area. Stage, commit, or push only when requested. Keep each commit focused on one intent. Use English with a `:gitmoji: type(scope): subject` heading and blank lines between the heading, body, and footer.

## Development and Verification

- Follow `engines.node` (currently `>=24`) and the `packageManager` pin for pnpm in `package.json`. Update `pnpm-lock.yaml` when dependencies change.
- Run `pnpm install` to install dependencies, `pnpm dev` to start the development server, `pnpm build` to build the site, and `pnpm preview` to preview the build.
- Run `pnpm lint` for Oxlint and `pnpm fmt:check` for Oxfmt. Use `pnpm lint:fix` and `pnpm fmt` to apply fixes.
- Run `pnpm test` to run Vitest once or `pnpm test:watch` to rerun tests on changes. Test files belong in `tests/`.
- For ordinary components and utilities, start behavior changes with a focused failing test. Cover observable behavior and important edge cases. Keep tests small.
- Leave E2E work on hold until the site framework is ready. When resumed, `pnpm exec playwright install --no-shell chromium` installs Chromium and `pnpm test:e2e` builds the site and runs `e2e/`.
- Delegate independent verification tasks to subagents in parallel. Run checks appropriate to the changes and build when needed. Do not format unrelated files just to pass checks.

## Formatting and Configuration

- Follow `.editorconfig`, `.oxfmtrc.json`, and `.oxlintrc.json`. Use tabs with a width of 4 by default. Astro uses tabs with a width of 2. CSS, HTML, JavaScript, TypeScript, JSON, JSONC, and YAML use 2 spaces.
- Git ignores `.env` and `.env.production`. Update `.env.example` when adding environment variables, and do not commit secrets.

## CSS Conventions

- Keep theme variables, fonts, base styles, and shared utilities in `src/assets/css/global.css`. Preserve section comments such as `/* header */`, `/* main */`, `/* footer */`, and `/* atomic css */` even when a section is empty.
- Use atomic utility classes in `src/assets/css/global.css` primarily for layout shared across pages, including alignment and spacing.
- For ordinary components, keep component-specific appearance and layout in the component's `.astro` file and use `<style is:global>` by default. Anchor selectors to a component-specific root class, such as `.post-card h2`, so they match only within that component.
- Give reusable components minimal base styles and keep their interactions local. For example, `Tags` controls the visible tag count and `PostCard` styles the tags in a card.
- Style a child through its existing root class by default. For example, `PostCard` positions `Cover` with `.post-card .post-cover > .cover`. Pass a `class` prop only when the existing styling hooks are insufficient. Do not add one just to reuse atomic classes.
- Use `id` for globally addressable markers, with each ID unique in the rendered document.
- When spacing differs by side, prefer `margin` and `padding` shorthands. Two values apply to top/bottom and right/left, as in `padding: 1rem 0`. Four values follow top, right, bottom, left order. Use units for nonzero lengths.
- When all four sides use the same spacing, use an `m-*` or `p-*` atomic utility from `global.css`, such as `m-2` or `p-3`.
