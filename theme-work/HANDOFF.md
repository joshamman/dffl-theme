# Steve everywhere and the About page

Unfinished work, on the branch `steve-everywhere`. dffl.com only reads `main`, so nothing here reaches the live site.

## Start on a new computer

Needs Node 20.18 or newer, Python 3 and Google Chrome.

```sh
git clone -b steve-everywhere https://github.com/joshamman/dffl-theme.git
cd dffl-theme/theme-work
npm install
npm run preview
```

Open http://127.0.0.1:8931 after the first start, which takes a minute or two. The preview is a private WordPress with a copy of the public articles. Changes to `dffl/` show on reload. Control+C stops it, and nothing typed into it is kept. `PORT=8941 npm run preview` uses another port. Delete `preview/.cache` to copy the articles again.

## What is where

- `dffl/`: the theme. Still numbered 1.0.5, the released version.
- `theme-work/life/*.src.js`: Steve on the page (`steve`), reef, living pictures and trip clips (`sea`), dive light reef (`torch`). `theme-work/cover/cover.src.js`: the homepage header.
- Edit those, never the built files in `dffl/assets/js/`, then run `npm run build`. `site.js` and `assets/css/life.css` are edited directly.
- `cover/layers.py` and `cover/life.py` made the header's picture layers and 3D models. They are only needed to make those again. `life.py` needs the dive site from the private `joshamman/scuba` repository.
- `theme-work/about/`: the words (`about.md`) and five photos for the About page.

## Done

- One Steve on every page. He swims out of the homepage header and back, keeps to margins and pictures, looks at the pointer and does tricks when tapped. The cross, the header fish or the footer button sends him away on every page until he is called back.
- Article pictures move (matched by file name in `CAST`, `sea.src.js`).
- A living reef above the footer, with "Send Steve away" and "Pause motion".
- Trip clips play when a mouse points at a trip on the homepage.
- A dark reef to try the lights in, inside both lighting guides. It reads lumens and beam angles from the article's own table. Also on the missing page.
- Page transitions and a dark mode reveal.

## Left to do

1. **About page. Not started.** Josh called the plain draft boring, so it must be interactive. `roatan-8066` (holding hands) opens it and `roatan-7881` gets a full-screen moment. It replaces the text of WordPress page 253, `/about/`, only after Josh approves. The other pictures named in `about.md` (`rt_luna`, `hw_lineup` and so on) are in `site/p/` in the private `joshamman/scuba` repository. Credit Deep Photos and keep their mark on the photos.
2. Render `assets/images/reef.webp` again. The still picture was made before the last changes to the corals and eels. In the browser: `dffl.reefShot(2400,540,3)`.
3. Check with no graphics card (`SOFT=1 npm run check`; this run has not finished yet), on a slowed-down processor, for frame rate and page weight, in Safari and on a real phone.
4. Recheck lonely words at the end of lines on all widths, and dark mode.
5. Send Josh a preview. Release only after a clear yes.

## Checks so far

- `npm run check` (needs the preview running) on the Mac Pro's faster local copy, with a graphics card: everything passed except one lonely word in the light reef at 320 px. The fix is in, not yet checked again there.
- The same check on this npm preview: "he is on the article too" and "a tap starts a trick" failed, and the browser once reported "Transition was aborted because of invalid state". The npm preview is slower, which may be the reason. Not looked into yet.
- `npm test`: on the Mac Pro copy, 102 checks with 7 failures, all about category filters and the Gear category. That test expects only the four older gear articles, and the copy now has eight articles. Update the test. It has not been run on this npm preview.
- Trip clips come from dffl.com/dives, so they do not play in the preview. `CLIPS=<folder with the mp4 files> npm run check` tests them, using `site/v/` from `joshamman/scuba`.

## Releasing, after approval

Raise the version in `dffl/style.css`, `dffl/functions.php` and `dffl/readme.txt` (stable tag and changelog, and add the new browser storage keys to its privacy section). Merge to `main` with `dffl-<version>.zip` (only top-level folder: `dffl`) and the new version in `update.json`. Pushing that to `main` offers the update to dffl.com.

## About page (added Dec 29)

- Template `dffl/page-about.php` (WordPress uses it for the page with the address `/about/`; the words are in the template), `dffl/assets/css/about.css`, script source `theme-work/about/about.src.js` (built by `npm run build`).
- Pictures: `theme-work/about/photos.py` makes the web sizes, the cutouts and the depth maps. The originals are not in this public repo.
- A copy that opens without WordPress: `node preview/export.mjs http://127.0.0.1:8931/about/ <folder>`.
- Still to do: Josh looks at the preview and says yes. Then the theme release. After the release, clear the old text and the old main picture of the About page in WordPress and add its search description. It is not in the menu yet.
