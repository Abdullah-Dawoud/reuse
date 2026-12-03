# Reuse

Reuse is the default; new code needs a reason. This skill makes that rule executable: search for existing work before writing anything, refuse code whose licence or provenance does not check out, integrate what you find without breaking either side, and report exactly what was reused.

## Install

```bash
npx skills add Abdullah-Dawoud/reuse
```

That lands the skill in `~/.claude/skills/reuse` (add `-g` for a global install, leave it off to install into the current project's `.claude/skills/`). To place it by hand instead:

```bash
git clone https://github.com/Abdullah-Dawoud/reuse ~/.claude/skills/reuse
```

## Use

Type `/reuse`, or just start building something. The skill loads itself before implementation, when choosing between libraries or templates, and when something is about to be rewritten that already exists.

## What it enforces

- One search order, from code already in the project down to a new implementation.
- Five outcomes: adopt, adapt, isolate, replace, build.
- A provenance gate and a licence allowlist (MIT, Apache-2.0, BSD, ISC, 0BSD, MPL-2.0, Unlicense, CC0) before anything is copied.
- A mandatory report: what was searched, what was reused, what was rejected, what was verified, and what remains unverified.

Nothing is assumed about language, framework or stack.

## Licence

MIT. See [LICENSE](LICENSE).
