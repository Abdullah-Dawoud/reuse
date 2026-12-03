---
name: reuse
description: Search for existing work before writing new code, refuse anything whose licence or provenance does not check out, integrate what you find without breaking either side, and report what was reused. Use before implementing a feature, choosing a library or template, or rewriting something that already exists.
---

# Reuse

Reuse is the default. New code needs a reason.

Every task that reuses or evaluates external work ends with the report in §8. Nothing here is optional: a skipped gate is a failed gate.

## 0. Triage

Before anything else, ask whether a plausible artifact could exist. It could when the project already holds something similar, when a dependency or the standard library covers part of the capability, or when the capability is a well-known commodity with real published implementations.

If none of those hold, this is greenfield: new surface area where nothing existing could plausibly fit, such as a new app from scratch or a feature with no analogue in the project and nothing installed that covers it. Record one line, `reuse: greenfield, nothing plausible to reuse`, say in one sentence why, and go straight to BUILD. No searches, no candidates, no qualification gates.

The shortcut skips the search, not the gate. Anything you do copy, even here, passes §3 before it enters the project.

## 1. Search order

Work down this list and stop at the first level holding a candidate that passes every gate. Skipping a level needs a recorded reason.

1. Code already in this project.
2. The standard library, and dependencies already installed.
3. A block in the local registry (§7).
4. Official examples and first-party docs for the stack in use.
5. Widely used open source whose licence passes §3.
6. Other public sources with verifiable provenance.
7. New implementation.

## 2. Decide

### 2.1 Proof of search

Before the first line of new code, write one line: `reuse: <artifact> from <path or URL>`, or `reuse: no match in <A>, <B>, <C>`. No line means the search did not happen, and the new code is not accepted.

### 2.2 Discovery

Search in the author's vocabulary: the words whoever built it would have used, plus the domain synonym. 3 queries per capability and 3 candidates. Stop at 3, or at one that passes every gate with no plausibly cheaper rival. Popularity is a report line, never a filter. A snippet or a search hit is a lead, never proof.

### 2.3 Qualification

All five must pass, or discard the candidate and record the gate that failed.

| Gate | Passes when | Fails when |
|---|---|---|
| Fit | covers every required behaviour; anything missing would be written, not configured | the uncovered part is core |
| Compatibility | same language and runtime generation or a documented target, no dependency conflict | a conflict isolation cannot resolve |
| Provenance | passes §3 | refuse |
| Maintenance | release or commit within 24 months, or finished, single-purpose, no open security reports | dormant and incomplete |
| Cost | the files and lines to change can be named | reuse is not provably cheaper |

### 2.4 Outcome

Exactly one outcome, recorded with its reason and its check. Two outcomes, or none, means no decision was made.

- **ADOPT**: wiring only, no edit inside the artifact, its tests pass unchanged.
- **ADAPT**: a thin edit inside a copy, confined to one file, additive or a rename and rewire; §5 still passes. A change that rewrites logic is a port, and a port is a build.
- **ISOLATE**: it works, but dependencies, global state or lifecycle conflict: one boundary file, dependencies pinned separately, styles scoped.
- **REPLACE**: it supersedes an existing implementation: every caller migrated and the old one deleted in the same change, behaviour checked against the old surface.
- **BUILD**: every candidate failed a gate: write the smallest implementation that meets the checklist, recording what was searched.

Never merge two artifacts' internals; compose at a boundary. Among passers, the first difference wins: smallest change to fit, fewest new dependencies, fewest licence obligations.

Example: a table sort with six required behaviours and three columns. ADOPT `sortRows()` already in the project; otherwise a 40-line MIT module, ADAPT with two lines changed. A GPL-3.0 module is refused by 3.2, a template covering 3 of 6 fails fit, and BUILD takes 60 lines.

## 3. Licence and security gate

May this be copied, and may it be trusted. Either answer no and the artifact is refused. When unsure, refuse.

### 3.1 Provenance

Source URL pinned to a commit, tag or version, plus the licence file itself, read rather than assumed. No licence file, no pin, or a licence only in prose ("free to use") means it is not a dependency: do not copy, adapt or vendor it. It may be read as reference for an independent implementation, with nothing lifted from it: no code, names, comments or structure. If the user insists, say so and still do not copy.

### 3.2 Allowlist

Allowed: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD, MPL-2.0, Unlicense, CC0. Everything else is refused, including GPL, AGPL, LGPL, SSPL, EUPL, non-commercial, source-available and custom terms, unless the user explicitly accepts the project taking on that licence; silence is not acceptance, so ask once and record the answer. MPL-2.0 keeps its licence on files you modify: keep them identifiable, headers intact.

### 3.3 Obligations and assets

Write the licence's requirements down before copying: copyright and licence text, notice file, state of changes, patent clause, trademark restriction. Check every image, font, icon, sample file, dataset and model weight for its own licence. Obligations you cannot state mean the licence was not read, so refuse. An asset with no stated licence is replaced by an original or a licensed one, never copied "temporarily". Attribution goes in the report (§8) and in the header or notice file the licence names.

### 3.4 What you copy

Read every copied line for injection sinks, unsafe deserialization, path traversal, missing authorization, unexpected outbound calls and install hooks. Scan every file for keys, tokens, passwords, private endpoints and personal records. Every new dependency, transitive included, either passes 3.1 and 3.2 or is already present and pinned. An unresolved defect, an embedded secret or an unvetted transitive dependency under a refused licence means refuse, or patch it and record the patch as a change. Never reuse or rotate a secret you find. A check you could not run is reported as not verified, never assumed to pass.

Example: an Apache-2.0 block copied with a NOTICE entry and its unlicensed icons replaced by originals; an AGPL component refused although it fits perfectly.

## 4. Integrate

Carries out ADAPT, ISOLATE and REPLACE without breaking either side.

### 4.1 One boundary

One file maps calls and data between project and artifact, with no business logic, formatting or validation in it. The adapter must not be larger than the interface it translates; if you are rewriting the artifact inside the adapter, stop and return to §2.

### 4.2 Isolate the conflict, not the code

Dependency versions pinned separately, styles scoped to its own root, state owned by it, one entry and one exit. Deleting the artifact must leave no reference outside the boundary file and its dependency entry; references that leak mean the boundary is incomplete.

### 4.3 Replace cleanly

Every caller of the old implementation migrated, and the old implementation deleted in the same change. Both paths alive means two implementations to maintain: finish the migration or revert.

### 4.4 Keep the artifact's tests

Its tests run and pass in the project, or each dropped test is recorded with its reason. No tests and no way to exercise it means one behavioural test around the boundary before anything relies on it. Deleting its tests to make the build pass is a failure.

### 4.5 Extract only for real consumers

A shared data contract exists only where two or more implementations consume the same data; a single consumer passes the data directly. No second use and no clear boundary means keep it inline: fragmenting trivial code moves work without reducing it.

### 4.6 The project's architecture wins

Adapt the artifact to the project's conventions, never the reverse. If the change requires editing unrelated existing modules, reject the artifact; a new architecture is a separate decision the user must make.

Example: a 20-line adapter over three calls, one pinned dependency, the artifact's tests green. Eleven files importing the artifact directly means the boundary is wrong.

## 5. Verify

### 5.1 List the defining characteristics first

Before editing, write down what makes this artifact itself: layout and proportions, typography and spacing, interaction and timing, semantics and naming, API shape, error behaviour, data flow, accessibility. If you cannot list them you have not read it; read its source and docs until you can.

### 5.2 Change only what the requirement demands

For each difference from the source, name the requirement that forced it. A difference with no requirement behind it is drift: revert it, and record every accepted deviation with its reason.

### 5.3 Verify the result, not the build

Visual: rendered and inspected at the sizes the requirement names, against the source. Behavioural: representative flows run, including empty, error and boundary input. Data: output compared against the source on identical sample input. Compiling or passing tests is not evidence, and untested output is unverified. A check you could not run is reported as not verified.

### 5.4 Regression

Behaviour that worked before the change still works. A regression in an untouched area means the integration is not contained: return to §4.

Example: screenshots at three widths compared side by side and the neighbouring feature re-tested; a green build with the layout broken narrow is a fail.

## 6. Budget

Read and search less without deciding less. The budget never overrides a gate.

### 6.1 Read what the task touches

Files the task names, files an import points to, files you must change, and of the project only the parts in play: structure, dependencies, entry points, feature boundaries, routing, state, data layer, styling, configuration, tests. If you cannot name the decision the read informs, skip it.

### 6.2 Read the smallest region

A function, section, page range or matched lines, not the whole file, widening only when the region points outside itself. An unchanged file is never read twice; re-read only after an external change or a failed edit.

### 6.3 Search budget

3 queries per capability and 3 candidates, as in 2.2. A fourth query must name the gap the first three could not close; no named gap means stop and decide with what you have.

### 6.4 Output

Patch instead of rewriting a file, quote changed lines rather than the file, and do not restate the requirement. Never trade correctness, security, licence compliance, tests or fidelity for tokens: a gate skipped or shortened to save context is void, and the work is redone.

Example: forty lines of a two-thousand-line file opened, a five-line patch returned, never the whole file pasted back for a one-line change.

## 7. Registry

A one-file index of blocks this project can reuse. It points at code, not a copy of it. Check it at level 3 of §1, after project code and before any external search.

### 7.1 Register only what qualifies

Passed every gate, portable with no imports from unrelated parts of the project, a stable name, a second use plausible. A block failing one condition costs more to keep true than to rewrite.

### 7.2 Row format

`name | purpose | path | entry point | dependencies | source and licence | limitations | last verified`

One row per block, every column filled, no row without a licence entry. A blank licence column is an unvetted block: vet it or remove it.

### 7.3 Keep it small

Cap at 40 rows, dropping the least recently used. Update the row when you change the block, delete it when the block is removed: a stale row sends the next task to code that no longer exists.

Example: a CSV parser with two callers gets a row; a 12-line helper used once does not.

## 8. Report

Every task that reused anything, or evaluated a candidate, ends with this, in the final response and in the project's record file where one exists.

```
Searched: reuse: no match in <A>, <B>, <C>   (or the proof line from 2.1)
Reused
| artifact | source URL @ version | licence | obligations carried out | lives at | change made |
Rejected
| artifact | source | gate that failed | why |
Verified
- check, then result
Not verified
- what, then why
Outcome: adopt | adapt | isolate | replace | build, one line of reason.
```

One row per artifact reused and per candidate rejected after qualification. The source is a URL with a version, never a bare name. The licence column states obligations, not just the licence. The change names files and the behaviour that differs. Nothing reused reads `Reused: none. Searched: <A>, <B>, <C>. Build because <reason>`.

A reuse without a report is an unauditable change.
