---
name: reuse
description: Take real open-source code from GitHub and adapt it. Use before implementing any feature, component, page or module, or when something is about to be rewritten that already exists.
---

# Reuse

Reuse means taking code someone already published on GitHub and adapting it: the files themselves, copied into the project and edited until they do what the task needs.

Not reading about it, not taking the idea from it, not writing your own version of what you saw. A login page, a cart, a router, a checkout, a data table, a date picker: each of these exists, finished, in a few hundred repositories. Find the best one and take it.

Writing from a blank file is the exception, and it needs a reason.

## Search GitHub for the code

The first move on any new piece of work is a search for the thing itself.

Use GitHub code search, `https://github.com/search?type=code&q=<terms>`, with `language:` and, when you know the shape, `path:` or `filename:`. Search the words the component carries, plus one synonym for the domain: for a cart, `cart`, `lineItems`, `useCart`, `checkout`; for a login page, `login`, `signIn`, `LoginForm`, `auth`. When the search needs a sign-in, search the web restricted to `site:github.com`, or search repositories by topic and open their trees.

Do not start at npm, PyPI or a "best libraries for X" list. That answers a different question, which dependency to install, and it puts no code in the project. If the answer really is a dependency, install it, and read its repository when you need to change how it behaves: that is reuse too.

Open the repositories, not the search snippets. Look for the component inside a project close to yours in stack, and take three to five that plausibly contain the whole thing. Pick one, and build with it. Stars and recency tell you it is a real project rather than an abandoned experiment; they are not a filter, and a shortlist is not a deliverable.

Then stop searching. Nothing of the component is written until a repository is open and its source read.

## Take the files

Clone or download the repository and read the component's files in full: the component, its styles, its hooks and helpers, its types, its tests. Whole files, not excerpts. You cannot adapt what you have not read.

Copy them into the project at a path that matches its layout, then edit in place:

- Names, imports and locations to the project's conventions.
- Props, state and data shapes to what this task has.
- Styling to the project's tokens, components and framework.
- Delete what this task does not use. The dead parts of a copied component are reuse's real cost; remove them rather than carry them.

After copying, the component has to look like it was written here: the project's tokens, type scale, spacing, icon set and naming, not the source project's. Keep its structure and logic and replace its surface, because a copied piece still wearing another project's colours, spacing rhythm or class names reads as patchwork.

Expect to rewrite parts of it, including its logic. A copied implementation rewritten until it fits is still reuse. What is not reuse is opening a repository, closing it, and typing your own version of what you read.

A different framework is not a reason to start over. The layout, the state handling, the empty and error cases and the accessibility are the expensive part, and they port: keep the file and translate the syntax.

Take the thing the task needs, not a smaller cousin of it: a set of icons and a font are not a cart. But small pieces count too, and a cart is not only a cart page. The line-item math, the quantity stepper, the empty state and the currency formatting each exist somewhere on GitHub, and taking four of them beats writing four.

If the project already holds this component, adapt that one instead of importing a second.

## Licence, before you copy

One check at the moment you settle on a candidate. It can refuse the candidate: go back and take the next one.

- Open the licence file. No file, or terms only in prose ("free to use"), means the code is not yours to copy.
- Allowed: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, 0BSD, MPL-2.0, Unlicense, CC0. Anything else, including GPL, AGPL, LGPL, SSPL, non-commercial, source-available and custom terms, is refused unless the user accepts that licence for the project. Ask once; silence is not a yes.
- Take it from a named commit or tag, so what you took can be found again.
- Carry what the licence requires: the copyright and licence text, a NOTICE entry for Apache-2.0, file headers kept for MPL-2.0. Attribution goes where the licence says.
- Check the assets with it. Images, icons, fonts, sample data and model weights carry their own licences; an unlicensed asset is replaced with one you may use, not copied for now.

While the files are open, read them for what should not ship: keys or tokens, `eval`, unsanitised HTML, requests to unknown hosts, install hooks. Fix or drop that part. Never reuse a secret you find, and hold any new dependency to this same check.

## When you write it yourself

Write the code yourself only when the search and the licence check leave nothing usable, and say so in one sentence that names what you found:

> Wrote the signature pad from scratch: the implementations found (owner/repo-a, owner/repo-b) are React and this project is plain DOM, and the framework-free one is GPL-3.0.

Reasons that hold: nothing exists for this capability; every candidate refused on licence; every candidate is another language or runtime and porting costs more than writing it; the candidates are a fragment of the thing rather than the thing.

Reasons that do not: nothing matched exactly, the results looked low quality, it was quicker to write, the code looked old, the repository was bigger than the part you needed. Each of those means the search was too narrow. Search again in the domain's own words before you type.

## Report

One line, at the end, wherever you would say what you changed:

> Reused: `cart-drawer` and `useLineItems` from github.com/owner/repo@a1b2c3d (MIT), adapted to the project's store.

Or, when you wrote it yourself, the sentence from the section above. One line is the whole report: no table, no list of rejected candidates, no account of the searches.
