# CINEVAULT - project notes (release candidate)

## Summary
CineVault is a movie and series catalogue website, built as static HTML/CSS/JS with no backend. It runs in two versions:
- index.html: the original homepage, still the live page at the root URL.
- home2.html: the new homepage, with its own styles and scripts. This is the version being finalised.

## Where it lives
- Code: https://github.com/rabindranathhansda78-max/fs
- Live original: https://rabindranathhansda78-max.github.io/fs/
- Live new version: https://rabindranathhansda78-max.github.io/fs/home2.html
- Local copy: ~/fs in Termux (Android). Preview with: python3 -m http.server 8080 then open http://localhost:8080/home2.html
- The live site only changes after git push.

## Data sources (all free, no API key, no TMDB)
- Cinemeta (v3-cinemeta.strem.io): movies and series catalogue, posters, backdrops, descriptions, ratings, genres, cast, director, trailers (YouTube IDs), and series seasons/episodes. Python's default User-Agent gets 403, so use a browser User-Agent when testing with python.
- AniList (graphql.anilist.co): anime data (anime.js). Currently loaded but superseded by Jikan.
- Jikan / MyAnimeList (api.jikan.moe): "Top Anime" row (jikan.js).
- Wikidata: fallback in search when Cinemeta returns nothing, with posters from Wikimedia Commons (wd.js).
- YouTube: trailers embedded inside CineVault via the YouTube IFrame API.

## Files in the project
- index.html: original homepage (keep unchanged unless asked).
- home2.html: main homepage and movie/series details sheet. Includes the hero carousel, recently viewed, trending ranks, sort, genre chips, favourites, saved tab, search, and bottom navigation.
- cinema.css, cinema.js: Cinema Mode trailer player (play/pause, seek, volume, mute, speed, fullscreen, retry, "More videos" when multiple trailers exist).
- series.css, series.js: series detection, season selector, and episode list from Cinemeta.
- jikan.js: Top Anime row.
- wd.js: Wikidata search fallback.
- anime.js: AniList loader (not needed for the current layout).
- PROJECT_NOTES.md: this file.
- Backups (home2.backupN.html) and patch.py, patch.txt, tall.js are not committed. They are listed in .gitignore.

## What works
- Homepage: hero carousel with auto-rotation, swipe, and indicators; Recently Viewed; Trending with rank numbers; Top Rated; Upcoming; Recommended for you; genre rows; Top Anime.
- Genre chips and sorting (Default, Release Year, Highest Rated, Alphabetical).
- Search: instant results from Cinemeta, with Wikidata fallback.
- Movie details: poster, year, runtime, rating, genres, description with Read more, Play trailer, Watch now (licensed services only), Favorite (saved in localStorage), director and cast when present, and More like this.
- Series details: Series label, season buttons with episode counts, and episode cards with thumbnails, numbers, titles, dates, and descriptions.
- Trailer player: opens inside CineVault. Movies without trailers show "Trailer is not available yet."
- Saved tab: lists favourites. Favourites are stored on the phone only.

## What is deliberately NOT built
- Full movie or episode playback, Continue Watching with resume, or any field for adding stream links. These would make the site a way to watch unlicensed films, and no legal full-length video source exists in the data.
- Watch-link admin panel. The site is static, so there is no backend.
- Anything that scrapes or searches for pirated streams.

## Rules for any future change
1. Change only what is asked. Do not rebuild the app or change working features.
2. Do not use TMDB or any paid or keyed API without asking first.
3. Never invent movie data, ratings, cast, posters, trailer URLs, episodes, or seasons. Show a field only when the data has it.
4. Do not add links or players for unlicensed or pirated streams.
5. Keep the existing visual identity: black background (#07070b), purple-to-pink gradients, cyan accents, glass cards, rounded corners.
6. Keep mobile first. No horizontal overflow. Respect safe-area insets.

## Editing workflow
- Create files with cat > file << 'EOF' ... EOF, not nano.
- Make a backup before changing home2.html: cp home2.html home2.backupN.html
- Small edits: python3 patch scripts with assert checks, then grep -c to verify.
- Test: python3 -m http.server 8080, then reload on the phone.
- Publish: git add <only the changed files>, git commit, git push. Never use git add -A or git add ..
- Undo: cp home2.backupN.html home2.html

## Known issues
- Cinemeta blocks requests with Python's default User-Agent (403). Browsers work.
- The first load of Top Anime can take a few seconds (Jikan is rate-limited).
- Some Wikidata results have no poster, so they are filtered out.
- Trailers that the owner blocks from embedding show a YouTube error message in the player.
- Favourites saved before the Saved tab was added contain only IDs and may not appear there.

## Open items for the next AI
- Confirm Top Anime and the Wikidata fallback on the phone after the push.
- Review the layout on Android (gaps between rows, hero height on small screens).
- Decide whether index.html should be replaced by home2.html, or both kept.
