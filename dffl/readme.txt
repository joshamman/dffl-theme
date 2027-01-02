=== DFFL Tides ===
Requires at least: 6.6
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 2.6.3
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An illustrated WordPress theme for Dive Far. Find Life.

== Install ==

1. Back up the site and its separate /dives/ directory. On staging, choose Appearance → Themes → Add New Theme → Upload Theme. Select the original ZIP, install and preview.
2. After activation, open Appearance → DFFL Tides for the setup guide. Appearance → Customize → DFFL Tides holds the theme controls. Additional CSS, widgets, site identity and menus use the standard WordPress panels.
3. The cover belongs to page one of the posts index. Settings → Reading can put it on the homepage or on a page assigned as Posts page. A static front page keeps its own content.
4. Check the site name, tagline, uploaded logo, site icon, existing menus, widgets and SEO sharing cards for old news branding. A Site Identity logo takes precedence over the built-in lockup. Pick Circular badge under Header & navigation to use the DFFL badge.
5. Keep the public dive app at /dives/ or set its directory under Dive log & trips. Verify trip images and app links before launch.

6. Appearance → Ads holds four ad places. Each takes a picture with a link, or ad code. Paid ads get the label "Ad" and links marked as sponsored. An empty place prints nothing.

== Publishing ==

Pick a featured story in Magazine cover. Automatic placement uses a current-page sticky post, a post in Featured or the newest eligible article. It never consumes a slot in the query or changes pagination. The editorial buttons filter the articles on the current page. Menu links open the complete category archives.

In Posts, DFFL article details provides a short card title, deck, quick answer and optional basis for the review. Existing post titles and article text stay in WordPress. The original four articles receive fallback short titles and introductions when applicable. Use an excerpt or the article fields to override them. Masters of the Deep has an illustration fallback when it has no featured image.

Assign all four guides to Gear. Use the Lights tag for the two illumination posts, Dry Suits for the two suit posts, and Thermal Layers for the undergarment guide. Set the high-lumen guide as the featured story in Magazine cover. Category filters appear once there are at least two topics on the current page.

If the original assignments remain, the theme groups the old categories and Masters of the Deep in a Gear listing. Once Gear is populated, the menu links to the native Gear archive. Assign all four posts together on staging and check old archive links and feeds before making changes on the live site. Activation leaves all WordPress taxonomy data untouched.

Use two or more H2 headings to create the contents list. Use Table blocks and supply headings. The theme improves the six legacy comparison tables only when their original structure is detected. Store product data and sources in WordPress. Review factual claims and links before reissuing a story.

Posts can use two more templates, under Template in the editor's Post panel. Story is one big picture after the other, with the words on or under it. Gear comparison has big cut-out pictures and a table that reads at a glance. Both have a "Just read it" button for the plain post, and the browser remembers that choice (dffl-facts, the same one as "Just the facts" on the front page). The block patterns Story post and Gear comparison post are starters. Whatever is above the Read more block goes next to the title.

Pages can use the regular template or Full width for a page builder that supplies its own heading. Main navigation and Footer navigation accept WordPress menus. Block widget locations are available before and after the journal feed, below articles, and in the footer.

== Integrations and privacy ==

The theme includes local fonts and scripts. No tracking library, account or plugin is required. The light/dark and pause choices can be remembered in browser local storage (dffl-skin, dffl-still, dffl-facts, dffl-steve when a visitor sends Steve away, and dffl-log for the animals a visitor has found and how often they poked Steve). The dive strip can request public dives.json from the same site. The depth chart plots samples from the log. The maximum recorded depth can exceed the deepest plotted sample. It is for storytelling only. Four sample profiles are bundled for slow or offline connections. The three trip stills come from film/ in your chosen dive directory. Links open the independent dive app.

A click on an ad is sent to Google Analytics as ad_click, only when the site already runs it. Ad code from another company can add its own cookies and tracking, so review consent before you paste any. PNG pictures in posts get a WebP copy beside the original in uploads; the copy is deleted with the picture.

Ask Steve is off until you save a Cloudflare account ID and a Workers AI key under Appearance → Ask Steve. When it is on, a question typed in the search box goes to Cloudflare with paragraphs from your published posts and entries from the dive log, and a model there picks the ones that answer it. Visitors only ever read text from your posts, the dive log and the sea life list. The dive log and the list are read from your dive directory once a day. They are left out when somebody asks what to do. Questions about health, gas and limits are stopped first and not sent. The search box says that Cloudflare is used. The key stays in the site database. Questions the posts don't answer are listed for you without names or addresses, and a shortened, scrambled form of each visitor's address is kept for ten minutes to limit how often one person can ask.

Google Analytics through MonsterInsights waits for a yes in Europe, and wherever the browser doesn't say where it is. The theme goes by the device's time zone, so nobody is looked up. The answer is kept in the browser as dffl-count, and dffl-count-day is when it was given. Without MonsterInsights there is no Analytics and no question. Other plugins and pasted ad code are not covered.

Steve on the log page uses the Ask Steve key but has his own switch under Appearance → Log pages, and it starts on. What a visitor types goes to Cloudflare and is not kept. When somebody makes a PDF, the design is kept in the table dffl_log_pages without the visitor's own words, and a scrambled form of the address is kept for an hour.

Use a child theme for PHP overrides. Use Appearance → Customize → Additional CSS for small CSS changes. The dffl_art_url, dffl_card_text and dffl_trips filters are extension points. Recheck shortcodes, caching, consent, analytics, search previews, private plugins, form delivery and third-party connectors in staging. The theme leaves plugin installation and setup to the site owner.

To roll back, reactivate the previous theme, review menu assignments and widgets and clear caches. WordPress settings and article changes you made separately will remain.

== Credits ==

DFFL Tides 2.2.0. Theme code under the GNU GPL v2 or later. See license.txt.
Brand and icons from the DFFL design system. The original DFFL badge is the identity reference. Header and badge SVGs are its vector renditions. The new whale shark cover and lighting plate were developed for DFFL with OpenAI image generation. Screenshot includes existing DFFL editorial media. The DFFL name and marks identify this publication.
Reef photos by Gustavo Markiewicz, Deep Photos, https://www.instagram.com/deep.uw.photos/. Used with credit; not covered by the theme's license.
3D models of Steve, the turtle, the whale shark and the sperm whale were made with Meshy.
Product pictures in assets/images/story and assets/images/compare belong to their makers (Kraken Sports, Ultralight, GoPro, Bigblue, OrcaTorch). Used with credit and a link; not covered by the theme's license.
Movement on scroll uses GSAP with ScrollTrigger and Draggable by GreenSock, under the GSAP standard license, https://gsap.com/standard-license.
Fonts are distributed under their respective SIL Open Font Licenses in assets/fonts. See barlow-condensed-LICENSE.txt, ibm-plex-mono-LICENSE.txt and inter-LICENSE.txt.

== Changelog ==

= 2.6.3 =
* Story and Gear comparison: a credit beside every picture, in the full post and in "Just read it".
* The GoPro post: our own drawing of the camera in place of the maker's photo.

= 2.6.2 =
* Gear comparison: table rows stay in order on iPads, and on upright screens the suits sit beside their facts.

= 2.6.1 =
* After a change, and every 9 hours, the site opens its own pages one at a time, so they are kept and ready before a visitor comes. Works with the Cache Enabler plugin and counts no visits.
* "Just read it" leaves out an empty reef picture, and has room under the pictures.

= 2.6.0 =
* Two new post templates, Story and Gear comparison: big pictures, labels and a few moments that move, with ordinary scrolling. "Just read it" shows the same post as plain words and pictures, and the browser remembers the choice.
* Posts that don't pick one of them stay as they are.

= 2.5.1 =
* Works with the Cache Enabler plugin: the pages it keeps are cleared when an ad or Steve's settings change. With an ad network's code on the site, no page is kept.

= 2.5.0 =
* The site guesses the next page and gets it ready before it opens. Nothing is counted, and no ad loads, until the page is on the screen. Nothing extra loads on data saver or a slow connection.
* Steve says so when a page is slow to come.
* Posts, lists of posts and the About page load smaller photos on phones with very sharp screens. The still picture of a film in a post loads when the reader gets near it.
* A visitor's browser may keep a page for two minutes. People who are logged in always get a fresh one.

= 2.4.0 =
* One menu on the whole site: Our Dives, Trip Stories, Gear, Dive Log, Packing List and About, with icons. /dives, /log and /pack have the same one.
* The packing list shows up as soon as its folder is on the server. Menus made in WordPress are no longer used.

= 2.3.0 =
* Every button, link, filter, slider and video has its own plain name in Google Analytics, such as site_menu_gear or home_trips_dives_roatan. What visitors type, comments and pokes at Steve are never counted.
* The privacy page says more clearly what stays in the browser. Only that paragraph changes, and only if it has not been edited.

= 2.2.0 =
* Google Analytics waits for a yes from visitors in Europe, and from anyone whose browser doesn't say where it is. "Cookie settings" in the footer changes the answer. Works with MonsterInsights; its settings stay as they are.
* Steve can set up dive log pages at /log. Appearance, Log pages has his switch and the pages people made.
* A privacy page, with its own look. The first time this version runs it puts the page up at /privacy-policy/ and picks it under Settings, Privacy, unless the site already has one. It is an ordinary page after that, and updates leave it alone.
* The privacy page shows how many times you have poked Steve. Only your browser knows.

= 2.1.1 =
* Topic pages are headed with just their name, and have a title, words and a picture when shared, unless an SEO plugin already adds them.
* Small print on phones is 12 pixels or more.
* The puppy pictures in the Roatán story are real buttons, and Steve's drawing is hidden from screen readers.
* The lights photo and the Masters of the Deep poster are about 190 KB smaller together.

= 2.1.0 =
* Four places for ads: the front page, topic pages, below articles and the printable log. Fill them under Appearance → Ads. An empty place takes no room.
* The menu and footer link to the printable log, and the footer links to the pages about the places we dive.
* The front page loads faster on phones, and PNG posters are served as WebP.
* The end of an article no longer moves the page on phones.
* The old dry suit topic address leads to Gear.

= 2.0.0 =
A new front page: swim down through real reef photos with Steve, a whale shark and a sperm whale, and look for the animals. Every post is below with topics and search. The Roatan story and the lighting guides have scenes of their own. Dark is the default until a visitor picks light. A plain view, no motion and slower computers all get still pictures.

= 1.3.1 =
* Steve can say how much weight Amy and Josh wore, with a reminder that the right weight is different for every diver.
* Steve finds dives by what their pictures show.

= 1.3.0 =
* Ask Steve also searches the dive log, the sea life list and the captions of the photos. An answer opens the dive or the animal, and one tap shows the dive on the map.

= 1.2.2 =
Tap Steve and he does a trick, then a button to ask him a question pops up beside him. Only people who can see Ask Steve get the button.

= 1.2.1 =
Dark and light: the site keeps the one you pick on every page, with the Back button and in other tabs.

= 1.2.0 =
Ask Steve: type a question in the search box, and Steve swims to the paragraph in your posts that answers it. It stays off, and the search box stays as it was, until you add a Cloudflare key under Appearance, Ask Steve. You can try it alone before visitors see it.

= 1.1.0 =
Steve now swims along on every page, does tricks when tapped, and leaves when he is sent away. New About page for the address /about/, with every logged dive, moving photos and the story behind them. A living reef and a dive flag above a fuller footer that starts with the local dive shop. Article pictures move, trips play a short clip under the pointer, and the lighting guides have a dark reef to try the lights in. Smooth moves between pages. Everything stands still for visitors who turn motion off.

= 1.0.5 =
The cover is alive. The whale shark swims, blinks and gulps, a turtle visits, and Steve is now the 3D model from the dive site, inked to match the artwork. Visitors who turn motion off, and slower computers, keep the still picture.

= 1.0.4 =
Removed the Find Steve button and game, now that Steve swims on the cover.

= 1.0.3 =
New versions now show up in Dashboard, Updates, like any other theme.

= 1.0.2 =
Steve the squirrelfish now swims around the whale shark on the cover, comes over to look at the pointer and does a loop when tapped. The Find Steve game uses the same drawing. Restored the styling of the previous and next article links.

= 1.0.1 =
Unified equipment coverage under Gear in the default navigation, article headers, journal cards and related reading.

= 1.0.0 =
Initial illustrated journal, dive app links, reading tools, editor settings, live Customizer and setup guide.
