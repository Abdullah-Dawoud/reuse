# Reuse

Reuse means taking code someone already published on GitHub and adapting it. This skill makes that the first move: find the implementation of the thing you need, copy its files into the project, and edit them until they fit. Writing from a blank file is the exception, and it needs a reason that names what was found and why it could not be used.

The licence is checked once, before anything is copied, and it can refuse a candidate. The result is one line saying what was taken.

## Where it pays off

Best on work that already exists in a hundred repositories: sign-in, cart and checkout, data tables, dashboards, forms and validation, file uploads, calendars, chat. On that work you end up with the whole thing instead of a minimal version of it, and you did not write it.

It does not help when the capability is novel, when the design is what is being sold, or when every candidate is refused on licence. It also does not remove the need to read what you copied.

Its second job is legal: on client work the licence check is what keeps GPL code out of a product someone paid for.

## Install

```bash
npx skills add Abdullah-Dawoud/reuse
```

That installs the skill into your agent's skills directory (add `-g` to install for the whole user rather than the current project). To place it by hand instead, clone it into that directory:

```bash
git clone https://github.com/Abdullah-Dawoud/reuse <skills-directory>/reuse
```

## Use

Type `/reuse`, or just start building something. The skill loads before implementation, when a feature, page or component is being added, and when something is about to be rewritten that already exists.

## Example

Asked for a login page, it searches GitHub code search for a real one (`login`, `signIn`, `LoginForm`, `auth`, with the project's language), opens the repositories, and takes the files from the closest fit: the form, its validation, its styles, its tests. It rewrites the imports and props to match the project, checks the licence before copying, and closes with one line:

> Reused: `LoginForm` and `useAuthForm` from github.com/owner/repo@a1b2c3d (MIT), adapted to the project's auth store.

When every candidate is refused on licence, or nothing exists for that capability, it writes the page and says which repositories it found and why they did not fit.

## What it costs and buys

Measured on 3 December 2026: nine small build tasks, each run twice, once with this skill and once without it, on the same one-line prompt and the same validation bar. Fast mode, one agent per run, wall clock from task start to report. Times in seconds.

| Task | Without | With reuse | Taken from GitHub |
| --- | --- | --- | --- |
| Login page | 38 | 98 | 250 of 329 lines |
| Cart drawer | 81 | 139 | ~90 lines, two repos |
| Admin data table | 38 | 119 | ~2,420 lines |
| Dashboard | 39 | 61 | ~120 lines plus theme CSS |
| Three-step form | 69 | 108 | ~110 lines |
| Month calendar | 43 | 42 | FullCalendar, as a dependency |
| Chat window | 38 | 49 | ~10 lines |
| Landing page | 35 | 84 | ~330 lines |
| Store with admin | 135 | 239 | ~130 lines |
| **Total** | **516** | **939** | |

- Every run with the skill took code from a real repository. No run without it did.
- On tasks this small it also cost 82% more time, because searching and checking licences is work.
- Lines written by hand came out about even (1,156 without, 1,388 with). The saving is not typing: it is that the result contains a few hundred to a few thousand lines of working, licensed implementation that nobody wrote this time.
- Five candidates were refused on licence during the runs: one LGPL, three with no LICENSE file, one with images whose licence could not be established.

What this does not measure: quality, and anything bigger than a one-sitting build. It is one run per cell, the line counts are the agent's own estimates, and the times include model latency.

## Licence

MIT. See [LICENSE](LICENSE).
