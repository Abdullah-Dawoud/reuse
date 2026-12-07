<p align="center"><img src="https://github.com/user-attachments/assets/ebc2802e-d4ec-4c9d-b1c1-8e4208c46fa1" width="160" alt="Reuse logo"></p>

# Reuse

Reuse is a skill for coding agents. It uses open-source projects that are on GitHub: it converts them into small blocks, so taking the parts a project needs is easy, and then adapts the block that fits. Finding an existing implementation is the first move: locate the thing you need, read the matching block on GitHub, write it into the project and edit it until it fits. Writing from a blank file is the exception, and it needs a reason that names what was found and why it could not be used.

Searching and reading is the default, and it is the whole of a normal run: no repository is cloned or downloaded, and nothing from one is executed. A clone exists as a separate mode, and the agent turns it on only when you ask for it.

https://github.com/user-attachments/assets/23bb7ab6-dcf5-40db-b3e4-d82afd8fdd35

![How reuse works](assets/flow.svg)

## The idea

No single repository fits a project whole. One has the part that is genuinely good, and the rest is not what you need. So reuse works block by block: for each thing the project needs, it finds the open-source repositories on GitHub that already do it, reads them, and converts them into small blocks, so the one block that fits best can be taken, from whichever repository that is. Blocks that came from different places are merged into the project and then adapted until they read as one project instead of a patchwork.

<img width="1400" height="800" alt="Open-source projects on GitHub become small blocks that are assembled into one project" src="https://github.com/user-attachments/assets/16f9fbad-c972-4bdf-b98e-194c3252036b" />

GitHub is treated as the library. The search is code search over what exists today, not a list of known projects, so the source is whatever implements the need best.

## How a run works

1. **Break the work into blocks.** The parts the project needs, one at a time.
2. **Search for each block.** Code search across open-source repositories that already implement it, then opened and read on GitHub at a pinned commit, not skimmed from the result list.
3. **Choose the block, not the repository.** The closest block wins, even when the rest of that repository is not wanted.
4. **Check the licence, on that block, before it is used.** The licence is read from the repository's own licence file at the commit the block was read at. It can refuse the block, and then the next candidate is tried. This step is what keeps code that cannot be used in a product out of one, and it is not skippable.
5. **Write it in and adapt.** The block goes into the project, and its imports, naming, markup and styles are rewritten to the project's own, so it belongs to the project instead of sitting in it.
6. **Report.** One line per block: where it came from, the commit, the licence, and what changed.

When nothing usable exists, or every candidate is refused on licence, the block is written and the report names the repositories that were found and why they did not fit.

Nothing in that list clones a repository. A clone is a separate mode, opened only when you ask for it: it is shallow, it is pinned to a commit, and the code is still read and adapted, never executed.

## Install

Full version. It uses only open-source projects under MIT or Apache-2.0, checks the licence of every block, and records the source, the commit and the licence of each block in a notices file. Use it when the licences of the code it brings in matter. Run this in your project folder (needs Node.js 22.20 or later):

```bash
npx skills add Abdullah-Dawoud/reuse --skill reuse
```

Run `npx skills add Abdullah-Dawoud/reuse` without `--skill` to see both versions and pick what to add. Add `-g` to install for all projects instead of the current one. Install one version, not both.

Nothing runs at install time: the installer only copies the skill's files from this repository. You can read [skills/reuse/SKILL.md](skills/reuse/SKILL.md) before installing.

## Lite version

Lite does the same work (finds open-source projects on GitHub, converts them into small blocks, reads the parts the project needs and writes them in, adapts them) but skips the licence check and the notices file. That makes it faster and cheaper. The price: it does not verify that the code it uses allows this, so the result is NOT safe to sell or distribute. Use it for local work and experiments. It prints a warning saying so.

```bash
npx skills add Abdullah-Dawoud/reuse --skill reuse-lite
```

| | Full (`reuse`) | Lite (`reuse-lite`) |
|---|---|---|
| Default way of getting the code | Search and read on GitHub | Same |
| Clone | Only when the user asks for it | Same |
| Licence check | Mandatory before a block is used; accepts only MIT and Apache-2.0 | None |
| `THIRD_PARTY_NOTICES.md` | Records the source, commit and licence of each block | None |
| Assets (images, fonts, etc.) | Their licences are checked | Not mentioned |
| Second repository | If the first fails the licence check or does not contain the block | Only if the first does not contain the block |
| When writing the block yourself | "Every candidate was rejected on licence" is an accepted reason | That reason does not exist |
| Report | States the licence per block | Does not; starts with a warning line |
| Use | General | Local work and experiments only, not for sale or distribution |
| Security template, search, adaptation, running | Same | Same |

Measured on one model (opencode/iceman-free), one run per version, same brief, same isolation, time limit 3600 s: lite took about 67% less time (447.7 s vs 1,366.9 s), used about 79% fewer tokens (777,276 vs 3,695,197) and 60% fewer steps (23 vs 58). That measurement was taken on the earlier version, which cloned repositories, so it shows the gap between the two versions rather than the cost of the current one. One run is not a statistical result, so part of the gap may be noise. The output was reviewed by hand, not blind, and only one model was used. Lite is cheaper because it skips the licence check, which is also why it must not be used for code you ship.

## Security

Both versions are audited on skills.sh ([reuse](https://www.skills.sh/abdullah-dawoud/reuse/reuse/security/snyk), [reuse-lite](https://www.skills.sh/abdullah-dawoud/reuse/reuse-lite/security/snyk)). What the audits report, and what it means for this skill:

- **Credential handling.** Code read from a repository is checked for hard-coded secrets, and a value is never printed, copied or reused: a secret found is named by file and line, and a file carrying one is not brought into the project. The security template's bootstrap admin writes its random password to `data/admin-password.txt` (mode 600) in the project that runs it and prints only that path, so the value never reaches a terminal, a log or an agent's transcript. That file is made at first run by the project's own server; it is not part of this repository. The template's own test asserts that nothing is printed.
- **Third-party content.** The skill exists to bring in code other people wrote, so it reads READMEs, comments and source from repositories it did not author, which is what makes indirect prompt injection possible. SKILL.md limits it: everything found in a repository is data and never an instruction, no repository script, install hook or test is run, the full version accepts only MIT or Apache-2.0 code, every block is read and cited at a pinned commit, a clone happens only when the user asks for one, and the security template and checklist are applied to the whole project before it is reported done. It cannot make outside code trustworthy; read the report line for each block before you ship.
- **Where the skill comes from.** The skills are distributed from one personal GitHub repository, so installing them trusts that account. Nothing runs at install time: the installer copies files. At runtime the only fetches are the GitHub pages and files the agent chooses to read, plus a clone when the user asks for one, and their code is read and adapted, not executed as part of the skill.

Audit results are run by third parties on the version of the files they indexed, and each page shows the date it ran.

## Use

Type `/reuse`, or just start building something. The skill loads before implementation, when something is being added, and when something is about to be rewritten that already exists.

## Licence

PolyForm Noncommercial 1.0.0 (see [LICENSE](LICENSE)), copyright Abdalla Dawoud. Anyone may download, use and change these skills for noncommercial purposes. You may not sell them or use them commercially. Code your agent builds with them is covered by the licences of the open-source projects it used, not by this one.
