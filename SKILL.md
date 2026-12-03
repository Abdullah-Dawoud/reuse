---
name: reuse
description: Take real open-source code from repositories and adapt it.
---

# Reuse

Reuse means taking code someone already published and adapting it: the files themselves, copied into the project and edited until they do what the task needs. Not reading about it, not taking the idea from it, not writing your own version of what you saw.

The unit is not the repository. It is the block: one self-contained piece with a clear boundary. The best block for a need is usually in a different repository from the best block for the next one.

The work is to take the best block for each need, from wherever it lives, and make them fit. Writing from a blank file is the exception, and it needs a reason.

## When not to

If the need is small enough to write in one file, write it. A search, three repositories read and a licence check cost more than the block is worth when the block is a hundred lines of plain code that the project would have written anyway.

Reuse pays where the thing already exists in many repositories and rebuilding it would take real time: a flow, a form, a table, a layout, a piece of infrastructure that has been solved a thousand times. It does not pay on the small, the novel, or the one-off.

## Search several repositories

The first move on any new piece of work is a search, run once per need, not once per project.

Use code search on the host you can reach, with the language and, when you know the shape, the path or the filename. Search the words the block carries, and the words the domain uses.

A package registry answers which dependency to install, not which code to take. If that is the answer, install it and read its repository when you change how it behaves.

Open the repositories, not the snippets. For each need, take three to five repositories close to yours in stack that plausibly contain that block, and read until one is clearly the best. A shortlist is not a deliverable.

Nothing of a block is written until a repository is open and its source read.

## Take the block

Clone or download the repository and read the block's files in full: the component or module, its styles, its hooks and helpers, its types, its tests. Whole files, not excerpts. You cannot adapt what you have not read.

Copy them in at a path that matches the project's layout, then edit in place: names, imports and locations to the project's conventions; props, state and data shapes to this task; styling to the project's tokens; delete what the task does not use, since dead parts are reuse's real cost.

After copying, the block has to look like it was written here: the project's tokens, type scale, spacing, icon set and naming, not the source project's. Keep the structure and logic, replace the surface. A piece still wearing another project's colours or class names reads as patchwork.

Expect to rewrite parts of it, logic included. A copied implementation rewritten until it fits is still reuse. Opening a repository, closing it and typing your own version is not. A different framework is not a reason to start over: layout, state handling, empty and error cases and accessibility port with the file, so keep it and translate the syntax.

If the project already holds this block, adapt that one rather than import a second.

## Make the blocks fit

Mixing is expected. Blocks from different repositories will not line up on their own, and the job is to make them fit, not to pick one repository and follow it.

One set of conventions runs across everything that came from elsewhere: one data shape, the project's, converted at the boundary; one styling surface, this project's tokens and components; one naming scheme; one way of handling loading and errors. Where two blocks meet, one adapts to the other.

A block that only fits after you change three other things around it is not the best block for that need. Take the next candidate. The result should not read as patchwork.

## Licence, per block, before you copy

The check runs on each block, when you settle on it, before you copy it, and it can refuse the block: go back and take the next candidate. A licence that passes for one block says nothing about another.

- Open the licence file. No file, or terms only in prose, means the code is not yours to copy.
- Allowed: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD, MPL-2.0, Unlicense, CC0. Anything else, including GPL, AGPL, LGPL, SSPL, non-commercial, source-available and custom terms, is refused unless the user accepts that licence for the project. Ask once; silence is not a yes.
- Take it from a named commit or tag, so what you took can be found again.
- Carry what the licence requires: the copyright and licence text, a NOTICE entry for Apache-2.0, file headers kept for MPL-2.0.
- Check the assets with it. Images, icons, fonts, sample data and model weights carry their own licences, and an unlicensed asset is replaced, not copied.

While the files are open, read them for what should not ship: keys or tokens, eval, unsanitised HTML, requests to unknown hosts, install hooks. Never reuse a secret you find, and hold any new dependency to the same check.

## Run it before the report

Start the project and go through what you built before writing anything down. A block that was never executed was not reused, it was pasted.

Some of the floor below only shows when it runs: a crash on a malformed request, a cookie without Secure, a 500 where a 404 belonged, a total that changes at checkout.

## Security floor

A block is the part someone already solved. What no repository solves for you is the project's own floor, and it is checked after the blocks are in, against the whole project, not against each block.

This is the one place where named checks earn their place, because a missing one is not a style problem.

- No key, token or password in the code or the repository. The session secret is random per deployment and read from the environment, never a literal that ships.
- A fresh session identifier on login, logout and any privilege change. The cookie is HttpOnly, Secure and SameSite.
- Requests that change state carry a token the server verifies, and the check fails closed when it is missing.
- Every request is authorised on the server by the session, never by what the client sent. An identifier in a URL or body is not proof that the caller may see that object: another user's record must not be reachable by guessing a phone number, an order number or an id, and the response must not reveal whether it exists.
- Rate-limit the endpoints that can be guessed: login, reset, coupon, anything that takes a code.
- Everything the client sends is validated on the server, and prices, totals, discounts and permissions are recomputed there. A number that arrives from the browser is a claim, not a fact.
- Output is escaped for where it lands, and markup built from data is not built by concatenation.
- Nothing the user typed reaches a query, a shell, a path or an eval unescaped.
- Malformed input returns an error, never a crash: bad encoding, bad cookie, wrong type, oversized body.
- No debug output, stack traces or internal paths in a response.

A block that fails any of these is fixed before it is reported, or replaced. The floor is checked once the project runs, not read off the diff.

## When you write it yourself

Write a block yourself only when the search and the licence check leave nothing usable, and say so in one sentence naming what you found and why it could not be used.

Reasons that hold: nothing exists for this capability; every candidate refused on licence; every candidate is another language or runtime. Reasons that do not: nothing matched exactly, the results looked low quality, it was quicker to write, the repository was bigger than the part you needed. Each of those means the search was too narrow.

## Report

One line per block, at the end, saying where it came from, the commit, the licence, and what you changed to make it fit. Then one line for the security floor: what it found and what was fixed. That is the whole report: no table, no account of the searches, no list of what you rejected.
