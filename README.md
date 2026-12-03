# Reuse

Reuse means taking code someone already published on GitHub and adapting it. This skill makes that the first move: find the implementation of the thing you need, copy its files into the project, and edit them until they fit. Writing from a blank file is the exception, and it needs a reason that names what was found and why it could not be used.

![How reuse works](assets/flow.svg)

## The idea

No single repository fits a project whole. One has the part that is genuinely good, and the rest is not what you need. So reuse works block by block: for each thing the project needs, it finds the repositories that already do it, reads them, and takes the one block that fits best, from whichever repository that is. Blocks that came from different places are merged into the project and then adapted until they read as one project instead of a patchwork.

GitHub is treated as the library. The search is code search over what exists today, not a list of known projects, so the source is whatever implements the need best.

## How a run works

1. **Break the work into blocks.** The parts the project needs, one at a time.
2. **Search for each block.** Code search across repositories that already implement it, then opened and read, not skimmed from the result list.
3. **Choose the block, not the repository.** The closest block wins, even when the rest of that repository is not wanted.
4. **Check the licence, on that block, before it is copied.** It can refuse the block, and then the next candidate is taken. This step is what keeps code that cannot be used in a product out of one, and it is not skippable.
5. **Merge and adapt.** Imports, naming, markup and styles are rewritten to the project's own, so the block belongs to the project instead of sitting in it.
6. **Report.** One line per block: where it came from, the commit, the licence, and what changed.

When nothing usable exists, or every candidate is refused on licence, the block is written and the report names the repositories that were found and why they did not fit.

## Install

```bash
npx skills add Abdullah-Dawoud/reuse
```

That installs the skill into your agent's skills directory (add `-g` to install for the whole user rather than the current project). To place it by hand instead, clone it into that directory:

```bash
git clone https://github.com/Abdullah-Dawoud/reuse <skills-directory>/reuse
```

## Use

Type `/reuse`, or just start building something. The skill loads before implementation, when something is being added, and when something is about to be rewritten that already exists.

## Licence

MIT. See [LICENSE](LICENSE).
