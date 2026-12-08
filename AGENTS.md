# Project Guide

## Project Structure

- This project uses Astro and TypeScript. Routes are in `src/pages/`, and static assets are in `public/`.
- `astro.config.mjs` controls the Astro configuration; `tsconfig.json` extends Astro's strict TypeScript configuration.
- `.astro/` contains generated types and cache files, and `dist/` contains build output. Do not edit or commit them.

## Development and Verification

- Agents must work in read-only mode. Do not write or modify files or state, or run commands that may do so. The commands and write instructions below are for human use and do not grant agents permission to change the project.
- Agents may report bugs and suggest fixes in conversation. Include a reproducible test case in bug reports; if one cannot be verified read-only, state that limitation.
- Use Node.js `>=22.23.4` and the pnpm version specified in `package.json`. Update `pnpm-lock.yaml` when dependencies change.
- Run `pnpm install` to install dependencies, `pnpm dev` to start the development server, `pnpm build` to build the site, and `pnpm preview` to preview the build.
- Run `pnpm lint` for Oxlint and `pnpm fmt:check` for Oxfmt. Use `pnpm lint:fix` and `pnpm fmt` to apply fixes.
- Run `pnpm test` to run Vitest once or `pnpm test:watch` to rerun tests on changes. Test files belong in `tests/`.
- Run `pnpm exec playwright install --no-shell chromium` to install the browser for E2E tests. `pnpm test:e2e` builds the site and runs the tests in `e2e/` with Chromium.
- Run checks appropriate to the changes and build when needed. Do not format unrelated files just to pass checks.

## Formatting and Configuration

- Follow `.editorconfig`, `.oxfmtrc.json`, and `.oxlintrc.json`. Use tabs with a width of 4 by default and 2 spaces for JSON, JSONC, and YAML.
- Git ignores `.env` and `.env.production`. Update `.env.example` when adding environment variables, and do not commit secrets.
