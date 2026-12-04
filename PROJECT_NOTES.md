# CINEVAULT - project notes

## What it is
A movie catalogue website (single-page, `index.html`) with a homepage of poster rows, a hero banner, and a movie details page with cast, director, trailer, and "More like this".

## Where it lives
- Code: https://github.com/rabindranathhansda78-max/fs
- Live site: https://rabindranathhansda78-max.github.io/fs/
- Local copy: ~/fs in Termux (Android)
- Live site updates only after `git push`.

## Current state
- Latest commit: "cast grid and director card refinement" (11ad21b).
- Homepage is the original, unmodified version from GitHub.
- Experimental layouts (layout-b, layout-c) were discarded and never pushed.

## Rules for any future change
1. Do not rebuild the app. Change only what is asked.
2. Keep the existing structure, routing, and data flow.
3. Match the existing CSS style: one rule per line, short class names, and the existing variables (--bg, --t, --m, --line, --glass, --a, --b, --c).
4. Never invent movie data, ratings, cast photos, or trailer content. Show data only when it exists.
5. Do not add links to pirated or unauthorised streams. Allowed links: IMDb, official YouTube trailers, and legal "where to watch" providers.
6. No decorative controls without working behaviour.
7. Respect Android safe areas and keep the layout usable on small phones.

## How edits are made (Termux)
- Avoid nano. Create files with `cat > file << 'EOF' ... EOF`.
- Make a backup before editing: `cp index.html index.backup.html`.
- Small edits: `sed -i` with a unique search string, then verify with `grep -c`.
- Preview locally: `python3 -m http.server 8080`, then open http://localhost:8080 in Chrome.
- Publish: `git add -A && git commit -m "message" && git push`.
- Undo: `git checkout -- index.html` restores the last pushed version.

## Known constraints
- Termux was reset once. Git identity must be set again after any reset.
- Pasting HTML directly into Termux runs it as shell commands. Always write HTML into files first.

## Open items
- Movie link fields (IMDb ID, trailer key, provider links) still need to be confirmed from the data in index.html.
- Watch-provider section is not yet added.
