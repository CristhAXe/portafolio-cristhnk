## Context
<!-- Problem or need behind this change. Link the issue: Closes #123 -->

## Solution
<!-- What changed and the approach taken. -->

## Impact
<!-- Breaking changes, migrations, env vars, performance. "None" if not applicable. -->

## Validation
<!-- Exact steps, commands and results that prove it works. For this repo: `pnpm build` in `portafolio-cristh/` and visual check (desktop and mobile) of the affected section. -->

## Rollout and rollback
<!-- How to deploy it and how to revert it if something fails. Merging to `main` deploys to Cloudflare Workers; rollback is `git revert` of the merge commit. -->

## Checklist
- [ ] Single goal and under ~400 changed lines
- [ ] Title follows Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`…)
- [ ] Tests added or updated (or explained why not; this repo has no test suite yet)
- [ ] No secrets or local files (`.env`, `dist/`, `node_modules/`, local lockfiles)
- [ ] Visible text updated in both languages (`es`/`en`) if UI copy changed
- [ ] `AGENTS.md`, `README.md` or `docs/` updated if stack, commands, env vars or architecture change
- [ ] Entry in `docs/decisiones.md` if there is a relevant decision
