# Steve everywhere and the About page

Released as 1.1.0 on Dec 29, 2026, after Josh's yes. New work goes on a branch. dffl.com only reads `main`, so a branch never reaches the live site.

## Start on a new computer

Needs Node 20.18 or newer, Python 3 and Google Chrome.

```sh
git clone https://github.com/joshamman/dffl-theme.git
cd dffl-theme/theme-work
npm install
npm run preview
```

Open http://127.0.0.1:8931 after the first start, which takes a minute or two. The preview is a private WordPress with a copy of the public articles. Changes to `dffl/` show on reload. Control+C stops it, and nothing typed into it is kept. `PORT=8941 npm run preview` uses another port. Delete `preview/.cache` to copy the articles again.

## What is where

- `dffl/`: the theme.
- `theme-work/life/*.src.js`: Steve on the page (`steve`), reef, living pictures and trip clips (`sea`), dive light reef (`torch`). `theme-work/cover/cover.src.js`: the homepage header.
- Edit those, never the built files in `dffl/assets/js/`, then run `npm run build`. `site.js` and `assets/css/life.css` are edited directly.
- `cover/layers.py` and `cover/life.py` made the header's picture layers and 3D models. They are only needed to make those again. `life.py` needs the dive site from the private `joshamman/scuba` repository.
- `theme-work/about/`: everything the About page is made from (see the end of this note).

## Done

- One Steve on every page. He swims out of the homepage header and back, keeps to margins and pictures, looks at the pointer and does tricks when tapped. The cross, the header fish or the footer button sends him away on every page until he is called back.
- Article pictures move (matched by file name in `CAST`, `sea.src.js`).
- A living reef above the footer, with "Send Steve away" and "Pause motion".
- Trip clips play when a mouse points at a trip on the homepage.
- A dark reef to try the lights in, inside both lighting guides. It reads lumens and beam angles from the article's own table. Also on the missing page.
- Page transitions and a dark mode reveal.

- Dive flag: `dffl_flag()` in `functions.php` (waving, CSS only) and the icon `dive-flag`. The rules are in the design system, `icons/README.md`.
- Footer: local dive shop first, then links, latest articles and the controls. Always use the American Dive Zone link that ends in `utm_source=dffl.com&utm_medium=referral&utm_campaign=local-dive-shop`. Clicks to other sites are already counted on dffl.com by the MonsterInsights plugin.
- Article endings: a last paragraph with the class `dffl-signoff` gets its own look, and `site.js` opens the words after the four letters. It is a surprise, so nothing on the site points to it.

## Left to do

- Try it in Safari and on a real phone.

## Checks (Dec 29, all passing on the npm preview)

- `npm run check`: Steve, reef, trip pages, light reef and About, at 2560, 768, 390 and 320 px, no lonely words. `SOFT=1` passes too (no graphics card).
- `npm test`: 101 checks, including accessibility. The counts now follow the copied articles.
- About page: 60 pictures a second on the Mac Pro, also with the processor slowed six times. A computer that cannot keep up gets the still photos after about a second.
- Trip clips and trip pictures come from dffl.com/dives, so the preview does not show them. `CLIPS=<folder with the mp4 files> npm run check` tests the clips, using `site/v/` from `joshamman/scuba`.
- The earlier failures "he is on the article too" and "a tap starts a trick" came from the preview, which showed the homepage at article addresses. Fixed in `preview/import.php`.

## Releasing, after approval

Raise the version in `dffl/style.css`, `dffl/functions.php` and `dffl/readme.txt` (stable tag and changelog, and add the new browser storage keys to its privacy section). Merge to `main`, then run `python3 theme-work/package.py`. It checks every file, makes `dffl-<version>.zip` and updates `update.json`. Pushing that to `main` offers the update to dffl.com, under Dashboard, Updates.

## About page (added Dec 29)

- Template `dffl/page-about.php` (WordPress uses it for the page with the address `/about/`; the words are in the template), `dffl/assets/css/about.css`, script source `theme-work/about/about.src.js` (built by `npm run build`).
- Pictures: `theme-work/about/photos.py` makes the web sizes, the cutouts and the depth maps. The originals are not in this public repo.
- A copy that opens without WordPress: `node preview/export.mjs http://127.0.0.1:8931/about/ <folder>`.
- Scenes: the dive flight and its photos come from `about/log.py` (run on the public dive log, `Dive Website/site`). The dots, the photo layers and the flight are in `about.src.js`. The flight draws less on a slow computer.
- Photos of people: nothing unflattering, no animal with half its face cut off, nothing messy behind. Have someone who has not seen the page look at every picture before a release. Captions never say what the picture already shows.
- After the site runs 1.1.0: clear the old text and the old main picture of the About page in WordPress, add its search description and add it to the menu.

## Ask Steve (released as 1.2.0 on Dec 31, 2026, after Josh's yes)

- A question in the search box shows the paragraphs of our posts that answer it, and Steve swims to the one the visitor picks. `dffl/inc/ask.php` (paragraphs, word match, stop list, Cloudflare call, limits, REST route `dffl/v1/ask`), `dffl/inc/ask-settings.php` (Appearance, Ask Steve), `assets/js/ask.js`, `assets/css/ask.css`.
- Tapping Steve plays a trick and shows a button that opens the question box (`ask.js`). On the homepage header `cover.js` sends the event `dffl:tap`.
- The model is Gemma 4 on Cloudflare's free plan. It picks paragraph numbers and never writes to visitors. Keep it that way: made-up dive advice can hurt someone.
- Off until the owner saves a key in WordPress. Never put a key or an account ID in this public repository.
- `ask-check.mjs` checks it with a stand-in for Cloudflare. Not tested yet: Safari and a real phone. Josh's key works; on Dec 31, 2026 the live site picked right first on 28 of 30 questions and turned down 14 of 14.
- Since 1.3.0 Steve also searches the dive log and the wildlife list (`dffl/inc/ask-dives.php`). It reads `dives.json` and the `window.WILD=[...]` line of `app.js` in the dive directory once a day, so new dives need no theme update. Keep that line on one line. Links: `#dive/<id>`, `#wild/<id>`, `#map/<region>/<id>`.
- Josh's and Amy's own notes that the dive site doesn't show are in `dffl_ask_notes()`. If a dive in `dives.json` gets `"josh":{"note":"..."}`, that one wins. Remarks about other divers and shops were left out on purpose. Josh said on Dec 31, 2026 that the weights can show. They always come with the line that every diver's weight is different (`dffl_ask_pounds()`). Update "The weight we wear" by hand.
- The dive log is never advice. `dffl_ask_advice()` keeps it away from questions about what somebody should do.

## Version 2 (released as 2.0.0 on Dec 31, 2026, after Josh's yes)

- Front page: `inc/swim.php`, `template-parts/swim*.php`, `assets/js/swim/` (`scenes.js` holds what each stop shows, `reef.js` draws, `swim.js` reacts), `assets/css/swim.css`. Animals a visitor found: `assets/js/memory.js`.
- Whales: `theme-work/whales/make.py` (Blender) turns the 3D files into `assets/models/*.json` and `assets/images/*-3d.webp`.
- Checks: `node swim-check.mjs <address>` and `npm test`. One known leftover: a card title ends in one word at 320 px.
- A copy of the whole site that opens without WordPress: `node preview/export-site.mjs <address> <folder>`.
- Dark is the default (Appearance, Customize, DFFL Tides, Header & navigation). A saved setting wins over the default.
- Masters of the Deep has a stand-in poster. Not tried on a real phone.

## Ads and speed (2.1.0)

- `dffl/inc/ads.php`: four places (`front`, `list`, `article`, `log`), set under Appearance → Ads, saved in the option `dffl_ads`. `dffl_the_ad( place )` prints one, or nothing. The printable log at /log/ is not part of the theme: it reads `/wp-json/dffl/v1/ad`, which is `{}` while the place is empty.
- `node ads-check.mjs <filled> <empty>` checks them. `ADS=1 node preview/start.mjs` starts a preview with made-up ads.
- `dffl/inc/speed.php`: first photo asked for early, WebP copies of PNG posters (made in the background after the first visit), the old dry suit address.
- The footer links to `/dives/places/…`. Those pages come from the dive site and must be uploaded before a theme that links to them is released.
- `node --import ./offline.mjs <check>.mjs <address>` keeps a check away from dffl.com. The host blocks an address that opens many pages in a row, so do not run checks against the live site.

## After the site sweep (2.1.1)
- `dffl/inc/share.php` adds sharing tags to category pages only, and only when nothing else in the head printed any.
- `dffl_topic_words()` in `inc/journal.php` is the line under a topic's name, on the page and when shared.
- The Roatán puppy pictures are `<button>`s. Draggable already answers Enter and Space, so don't add a click listener.
- `node theme-work/squeeze.mjs <file.webp> <quality>` makes a theme picture smaller.

## Cookie notice and the log page (2.2.0)
- `dffl/inc/count.php` takes the address of Google's script away from MonsterInsights (filter `monsterinsights_frontend_output_gtag_src`, checked in 11.3.1) and gives it to `dffl/assets/js/count.js`, which loads it when the visitor may be counted. MonsterInsights still prints its settings. If a later version drops that filter, Analytics loads for everyone again: run the check on the live page after a big MonsterInsights update (the first script tag after its comment must have an empty src).
- `count.js` is the same file as `src/count.js` in joshamman/scuba (the dive site). Change both. `localStorage['dffl-count']` is 'yes' or 'no', `dffl-count-day` is when.
- `COUNT=1 node preview/start.mjs` adds a stand-in for MonsterInsights. `node count-check.mjs <theme address> <dive site address>` checks both. `sh log-check.sh <address>` tries the log page's three addresses.
- `dffl/inc/log-prompt.txt` and `log-words.json` are made in joshamman/scuba (log-pages). Don't edit them here. `DFFL_LOG_PAGES` in `log.php` must list every ready page.

## Names in Google Analytics (2.3.0)

- `dffl/assets/js/press.js` names every press: `<page>_<part>_<what was pressed>`, at most 40 letters, such as `site_menu_gear` or `home_trips_dives_story_roatan`. /dives has the same file (`src/press.js` there). /log has its own. Ads keep `ad_click`.
- Never counted: what people type, comments, the cookie question, pokes at Steve, and any press before a yes.
- A button whose words change, or don't say enough, gets its words in `WORDS`. A new part of a page goes in `PARTS`.
- `press-check.mjs <theme address> <dive address> [names.json]` (COUNT=1 preview) presses everything on 24 pages and can write the list of names.
- `dffl_privacy_changes()` in `inc/privacy.php` changes a sentence on the live privacy page with an update, only while that paragraph is still the one we wrote. If we start counting something new, check the page still tells the truth.
- Run checks with `node --import ./offline.mjs`. It keeps them away from dffl.com and Google Analytics.

## The shared menu (2.4.0)

The blog, /dives, /log and /pack show one menu. Its names, order, addresses and icons are in `site-menu/menu.json` in the private repo joshamman/scuba. Never edit `dffl/assets/menu/` by hand. To change a name: edit menu.json, run `python3 site-menu/build.py --theme <this repo>` there, then make a theme release here and upload /dives, /log and /pack. `inc/menu.php` prints it, marks the current page and leaves out Packing List until /pack exists. WordPress menus are not used any more.

## The next page, ready early (2.5.0)

## Story and Gear comparison posts (branch story-posts, started Jan 1, 2027)

- Templates `dffl/story.php` and `dffl/compare.php` (the second one loads the first). Shared code: `inc/story.php`, `assets/js/story/story.js`. Looks: `assets/css/story.css` (names start with s-) and `assets/css/compare.css` (c-). Starters with a list of the class names: `patterns/`.
- The plain post is the page itself. The class `story-live` on `<html>` adds the big version, before the first paint. No scripts, or "Just read it": plain.
- A story is a row of ordinary sections, each with its own finished picture. `patterns/story.php` lists the building blocks. Josh tried a live 3D version on an iPad on Jan 1, 2027: "Cut off. Still slow, and stalled. Jitter, was hard to scroll past. Simplify, speed, usability, fun. That order." Don't bring back live 3D, pinned screens or anything tied to the scroll.
- Post texts: `theme-work/story/gopro.html` (post 599) and `theme-work/compare/masters.html` (post 544, written by `masters.py`). `npm run preview` shows them in place of the live ones. Going live: release the theme first, then paste the text into the post's code editor and pick its template. Nothing changes for visitors until that second step.
- To swap a maker's picture for Josh's own: change the picture's address in the post, or replace the file of the same name.
- Checks: `node story/check.mjs <address of the post on the preview> [file with the old words]`.
- `press.js` got four new part names. Copy them to the same file in `joshamman/scuba` the next time it changes.

### Speed of the posts (rewritten Jan 2, 2027)

- Ordinary scrolling only. Nothing pinned, nothing fixed, nothing that holds or moves the scroll. No blurs, filters or blend modes over big pictures.
- Three moments at most, each `s-play`: it plays once, by itself, when half of it is in view and its pictures are ready, and it moves only `transform` and `opacity`. In the GoPro post: the lights come on, the two Krakens swing in, the rig comes together.
- Wide screens (900 px and up) get a 2:1 picture with the words on it. Everything else gets a picture from `<name>-t.webp` (upright screens) with the words below. A picture is never cropped, apart from the opening.
- WordPress strips `<picture>` from posts saved by anybody but an administrator or editor.
- The GoPro pictures are drawn from the 3D rig once, on our side: `node story/stills.mjs /tmp/stills`, then `python3 story/layers.py /tmp/stills`. Change a camera or a lamp in `story/stills.src.js`. The second script prints where the parts go; copy that into the `.p-` lines in `story.css`.
- `story/scout.src.js` fetches and unpacks each picture before it scrolls in. Steve swims in the corner only when the reader gets somewhere first.
- Before Josh tests: `story/webkit.py` scrolls the page in WebKit, the engine of every iPad browser, and takes a picture at every step. Look at every one for cut edges. In that engine the old 3D version took 89 ms a frame, the new one 17 to 19 (Jan 2, no graphics card). Chrome on a slowed computer did not show Josh's trouble.

### The last two guides (Jan 2, 2027)

- `compare/lights.py` (534) and `compare/layers.py` (527). The lights guide opens with the reef and a light to pick (`template-parts/swim-lights.php`, `assets/js/story/lab.js`). Since Jan 2 every beam is a finished picture, `assets/images/compare/lights/beams/`, drawn once by `compare/beams.mjs`: the live reef took 154 ms a frame in WebKit. In the normal template the guide still has the live reef (`swim.js`), so the live post stays as it is until it moves to the new template. After that the lights part of `swim.js` can go. `lab.js` has its own copy of the list of lights.

- `dffl/assets/menu/site-menu.js` now also guesses the next page. It is `site-menu/ahead.js` in joshamman/scuba, and the rules are at the top of that file. /dives, /log and /pack run the same one. Don't edit it here.
- WordPress' own speculation rules are off (`inc/speed.php`), because Safari 27.3 reads them and can show a blank page on iPhone and iPad. Ours go to Chrome and Edge only. Safari and Firefox fetch the page instead, which works only because `inc/speed.php` lets a visitor's browser keep a page for two minutes. Keep `FRESH` in ahead.js below that.
- Chrome can run a page nobody has opened yet. Whatever counts, remembers or loads an ad must wait for `prerenderingchange` while `document.prerendering` is true: see `count.js` and `opened()` in `memory.js`. With an ad network's code in an ad place, the server refuses to build pages ahead.
- `dffl_sizes()` keeps very sharp phones from taking photos twice the size they need. A film in an article gets its still picture from `data-poster` when the reader is near (`reading.js`).
- Check: `COUNT=1 npm run preview`, then `node ahead-check.mjs`.
- Release together with joshamman/scuba, scuba first: /log and /pack must know how to wait before the blog builds them ahead. Raise the version, or browsers keep the old files.

## Page cache (2.5.1)

- The plugin Cache Enabler keeps finished pages, because WordPress needs about 0.7 seconds on our server to start any page. Settings: pages expire after 12 hours; the whole cache is cleared when a post, comment, category or plugin changes; compressed copies on.
- It knows about theme updates and widgets by itself. `inc/speed.php` tells it about ads, Steve's settings, menus, the Customizer and new WebP copies. A new setting that changes a page needs the same.
- While an ad network's code is on the site, no page is kept: a kept page would run the ad on a page nobody opened. Before turning on such ads, make the code wait for `prerenderingchange` instead.
- `inc/keep.php` (2.6.1) makes the kept pages again, 30 seconds after the last change and then every 9 hours: one page at a time with a second's rest, at most 40 seconds in one go, and it stops after three errors in a row. The requests come from the server itself (`DFFL theme, keeping pages ready` in its log), so no script runs and Analytics sees nothing. It uses WordPress' own timer, which runs only when something asks WordPress for a page that isn't kept (an editor window, a crawler, a page fetched ahead on an iPad).
- To see that it works: the second visit answers with `X-Cache-Handler: cache-enabler-engine`. To clear by hand: "Clear Site Cache" in the bar at the top of WordPress.
