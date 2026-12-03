<p align="center"><img src="https://github.com/user-attachments/assets/ebc2802e-d4ec-4c9d-b1c1-8e4208c46fa1" width="160" alt="Reuse logo"></p>

# Reuse

Reuse is a skill for coding agents. It uses open-source projects that are on GitHub: it converts them into small blocks, so extracting the parts a project needs is easy, and then adapts the block that fits. Finding an existing implementation is the first move: locate the thing you need, extract the matching block, and edit it until it fits the project. Writing from a blank file is the exception, and it needs a reason that names what was found and why it could not be used.

https://github.com/user-attachments/assets/23bb7ab6-dcf5-40db-b3e4-d82afd8fdd35

![How reuse works](assets/flow.svg)

## The idea

No single repository fits a project whole. One has the part that is genuinely good, and the rest is not what you need. So reuse works block by block: for each thing the project needs, it finds the open-source repositories on GitHub that already do it, reads them, and converts them into small blocks, so the one block that fits best can be extracted, from whichever repository that is. Blocks that came from different places are merged into the project and then adapted until they read as one project instead of a patchwork.

<img width="1400" height="800" alt="Open-source projects on GitHub become small blocks that are assembled into one project" src="https://github.com/user-attachments/assets/16f9fbad-c972-4bdf-b98e-194c3252036b" />

GitHub is treated as the library. The search is code search over what exists today, not a list of known projects, so the source is whatever implements the need best.

## How a run works

1. **Break the work into blocks.** The parts the project needs, one at a time.
2. **Search for each block.** Code search across open-source repositories that already implement it, then opened and read, not skimmed from the result list.
3. **Choose the block, not the repository.** The closest block wins, even when the rest of that repository is not wanted.
4. **Check the licence, on that block, before it is used.** It can refuse the block, and then the next candidate is tried. This step is what keeps code that cannot be used in a product out of one, and it is not skippable.
5. **Merge and adapt.** Imports, naming, markup and styles are rewritten to the project's own, so the block belongs to the project instead of sitting in it.
6. **Report.** One line per block: where it came from, the commit, the licence, and what changed.

When nothing usable exists, or every candidate is refused on licence, the block is written and the report names the repositories that were found and why they did not fit.

## Install

Full version. It uses only open-source projects under MIT or Apache-2.0, checks every one, and writes a notices file with the source and commit of each block. Use it when the licences of the code it brings in matter. Run this in your project folder (needs Node.js 22.20 or later):

```bash
npx skills add Abdullah-Dawoud/reuse --skill reuse
```

Run `npx skills add Abdullah-Dawoud/reuse` without `--skill` to see both versions and pick what to add. Add `-g` to install for all projects instead of the current one. Install one version, not both.

Nothing runs at install time: the installer only copies the skill's files from this repository. You can read [skills/reuse/SKILL.md](skills/reuse/SKILL.md) before installing.

## Lite version

Lite does the same work (finds open-source projects on GitHub, converts them into small blocks, extracts the parts the project needs, adapts them) but skips the licence check and the notices file. That makes it faster and cheaper. The price: it does not verify that the code it uses allows this, so the result is NOT safe to sell or distribute. Use it for local work and experiments. It prints a warning saying so.

```bash
npx skills add Abdullah-Dawoud/reuse --skill reuse-lite
```

Measured on one model (opencode/iceman-free), same brief, same isolation, time limit 3600 s:

| | full (`reuse`) | lite (`reuse-lite`) | lite vs full |
|---|---|---|---|
| Time | 1,366.9 s | 447.7 s | 67% less time (3.1x faster) |
| Tokens | 3,695,197 | 777,276 | 79% fewer |
| Steps | 58 | 23 | 60% fewer |

Caveats: this is one run per version, so part of the gap may be noise. The output was reviewed by hand, not blind. Only one model was used for this comparison. Lite is cheaper because it skips the licence check, which is also why it must not be used for code you ship.

## Use

Type `/reuse`, or just start building something. The skill loads before implementation, when something is being added, and when something is about to be rewritten that already exists.

## Licence

PolyForm Noncommercial 1.0.0 (see [LICENSE](LICENSE)), copyright Abdalla Dawoud. Anyone may download, use and change these skills for noncommercial purposes. You may not sell them or use them commercially. Code your agent builds with them is covered by the licences of the open-source projects it used, not by this one.
