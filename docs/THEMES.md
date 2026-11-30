# Together: Theme Collection

25 selectable appearances: **Together Classic** plus **24 editions** across **9 theme families**.
Each person picks their own; the relationship data underneath is shared and never changes when you switch.

![All 25 editions](screenshots/all-editions.png)

## How to use it
- **Change theme:** Home → gear → **Theme Gallery** → *Featured*, *Favorites* or *All* → swipe editions → **Apply theme**.
- **Preview first:** tap **Preview** on any edition. The whole app switches temporarily, with a bar at the top: **Apply** or **Back**.
- **Favorite:** tap the star on an edition. Favorites show under the *Favorites* tab.
- **Back to the original:** Settings → **Restore Together Classic**.
- Default for new users: **Sunset Memories** (The Scrapbook).

## The collection (mockup → edition)

| Family | Edition | Built from | Meter | Card style | Fonts (logo / headings / body) |
|---|---|---|---|---|---|
| Classic | Together Classic | Original app | 4 hearts + bar | rounded | Anton / Anton / Inter |
| The Scrapbook | **Sunset Memories** (default) | Scrapbook detail mockup | Hand-drawn hatched heart + scribble bar + taped tier tag | torn paper + tape | Lobster / Caveat / Courier Prime |
| The Scrapbook | Our Little Notebook | Board 1 · Scrapbook | Hand-inked arch with heart | ruled notebook | Satisfy / Kalam / Lora |
| The Scrapbook | The Long Way Home | Board 2 · Scrapbook | Sketched ring | ticket | Lobster / Lobster Two / Special Elite |
| The Record Store | Golden Grooves | Record Store detail mockup | Walnut turntable, spinning record, tonearm swings with warmth | record sleeve | Shrikhand / Fraunces / DM Sans |
| The Record Store | Side A, Side B | Board 1 · Record Store | Record with heart label + progress ring | record sleeve | Fraunces Italic / Bagel Fat One / Work Sans |
| The Record Store | After Hours | Board 2 · Record Store | Record with glowing ring | rounded | Shrikhand / Abril Fatface / Work Sans |
| National Park | Alpine Escape | National Park detail mockup | Trail map Basecamp → Summit with a pin | parchment | Yellowtail / Oswald / Source Sans 3 |
| National Park | Campfire Club | Board 1 · National Park | Carved wooden sign + campfire that grows by tier | parchment | Kaushan Script / Arvo / Nunito Sans |
| National Park | The Great Outdoors | Board 2 · National Park | Park emblem badge ring | rounded | Yellowtail / Alfa Slab One / Barlow |
| Italian Riviera | La Dolce Vita | Riviera detail mockup (8 screens) | Coastal journey Sorrento → Amalfi | postcard (airmail) | Playfair Display / Playfair / Lora |
| Italian Riviera | Amalfi Summer | Board 1 · Riviera | Lemon-wreath arch | rounded | Great Vibes / Cormorant / Lato |
| Italian Riviera | Postcards from Italy | Board 2 · Riviera | Postage-stamp ring | postcard | Lobster Two / Libre Baskerville / Libre Franklin |
| Space Age | Mission Together | Space Age detail mockup | Analog gauge with colour bands, chrome bezel | chrome panel | Lobster / Bungee / Space Grotesk |
| Space Age | Cosmic Lovers | Board 1 · Space Age | Slim instrument arc | chrome panel | Righteous / Righteous / Exo 2 |
| Space Age | Future ’77 | Board 2 · Space Age | Tri-colour dial | rounded | Shrikhand / Audiowide / Space Grotesk |
| Vintage Americana | Route 66 | Americana detail mockup | Chrome speedometer + checkered flag | diner ticket | Yellowtail / Alfa Slab One / Barlow |
| Vintage Americana | Midnight Diner | Board 1 · Americana | Neon arc | neon tube | Monoton / Lilita One / Barlow |
| Vintage Americana | Sunset Boulevard | Board 2 · Americana | Dashboard dial | diner ticket | Pacifico / Kaushan Script / Roboto Slab |
| Indie Film | Our Story, Frame by Frame | Board 1 · Indie Film | Four film frames (one per tier) developing | film sprockets | Homemade Apple / Special Elite / Courier Prime |
| Indie Film | The Quiet Moments | Board 2 · Indie Film | Minimal ring | rounded | Reenie Beanie / Cormorant / Karla |
| Art Deco | The Golden Age | Board 1 · Art Deco | Gold sunburst (rays light up) | deco double frame | Limelight / Josefin Sans / Josefin Sans |
| Art Deco | Emerald Society | Board 2 · Art Deco | Diamond compass | deco double frame | Poiret One / Marcellus SC / Raleway |
| Pixel Adventure | Cozy Quest | Board 1 · Pixel | 8 pixel hearts + HP bar, floating hearts | pixel box | Press Start 2P / Press Start 2P / Pixelify Sans |
| Pixel Adventure | Player Two | Board 2 · Pixel | Big pixel heart filling bottom-up | pixel box | Pixelify Sans / Silkscreen / Pixelify Sans |

The Riviera mockup's *Themes* screen lists the six family names. It's a menu, not a separate design, so it became the gallery rather than an edition.

Each family also renames things in its own voice. For example: Chores → *The Setlist* / *Trail Chores* / *Ship Duties* / *Quest Log*; Groceries → *Tracklist* / *La Spesa* / *Supply Manifest* / *Inventory*; Feed → *Now Playing* / *Mission Log* / *Scenes*. Celebrations change too, with family particles (flowers, notes, pines, lemons, stars, film, diamonds, pixel hearts) and copy ("Level up!", "Mission complete").

## Architecture (three layers)
1. **Core logic, untouched:** `src/state/store.tsx`, `src/lib/*`, `src/config.ts`. Warmth, XP, streaks, chores, rewards, challenges, groceries, realtime. Themes never touch these.
2. **Shared components:** the existing screens and `src/components/*`. Every colour, font and shape comes from CSS variables (`--t-*`), mapped into Tailwind in `src/index.css` (`bg-card`, `text-ink`, `bg-pink` = accent, `bg-orange` = accent 2…). Text on the page background vs on cards uses different ink automatically.
3. **Theme presentation:** `src/themes/`
   - `types.ts`: Edition / Family / Palette / Fonts / MeterSpec / HeroSpec
   - `families.ts`: family defaults: vocabulary, particles, celebration words
   - `editions.ts`: **all 25 editions as config** (palette, fonts, card style, meter, hero art, streak style, preview)
   - `registry.ts`: lookup, CSS variables, lazy Google Fonts, document apply, flash-free boot cache
   - `ThemeProvider.tsx`: active/saved/preview theme, favorites, Supabase sync, reduced motion
   - `meters.tsx`: signature meters (heart sketch, rings, vinyl, journey, gauges, sign, film, deco, pixel)
   - `decor.tsx`: hero frames (bleed, polaroid, postcard, window, film frame, deco, pixel, neon, sleeve), streak numerals, particles
   - `textures.ts`: CSS-only paper, wood, stars, film grain, deco patterns
   - Card shapes live in `src/index.css` under `html[data-card=…]`.
   - Artwork: `public/themes/<family>/` (WebP). Only the active edition's hero is downloaded. Gallery previews load only while browsing.

**Persistence:** `localStorage` (instant, flash-free startup via an inline script in `index.html`), plus the `user_prefs` table (`theme`, `favorite_themes`). That table is private per user: RLS allows `user_id = auth.uid()` only, so your partner can't read it. Each person's choice follows their account to other devices.

## Adding a new edition
1. Drop art into `public/themes/<family>/` (WebP, about 600–900 px wide; a preview image for the gallery).
2. Add an object to `EDITIONS` in `src/themes/editions.ts` (copy a sibling and change palette, fonts, `meter`, `hero`, `card`).
3. Done. It appears in the gallery automatically. To give it a new meter, add a case in `meters.tsx` and a variant in `types.ts`.

## Adding a new family
1. Add it to `FAMILIES` in `src/themes/families.ts` (name, blurb, vocabulary, particle, celebration words).
2. Add one or more editions with `family: '<new id>'`.
3. Optional: a new card style (CSS under `html[data-card='…']`), new meter/hero frame components.

## Artwork status and requests
All artwork in the app is cropped from your mockups (back-facing couples, scenery and props only, with fake UI removed). The detailed mockups gave good resolution. The **collection-board editions are low resolution** (crops of roughly 180–280 px), so they look soft on a 3× iPhone screen. Higher-resolution versions of these would make the biggest visual difference:

| # | Filename / path | Edition | Size (px) | Subject & style | Transparency |
|---|---|---|---|---|---|
| 1 | `public/themes/scrapbook/hero-notebook.webp` | Our Little Notebook | 1200×900 (4:3) | Couple from behind on the trunk of a vintage car, mountain sunset; warm faded film photo | no |
| 2 | `public/themes/scrapbook/hero-longway.webp` | The Long Way Home | 1000×800 (5:4) | Couple from behind on a blanket overlooking mountains; collage/torn-paper look, pressed flower | no |
| 3 | `public/themes/record-store/hero-afterhours.webp` | After Hours | 1000×1000 (1:1) | Album-cover painting: turntable in a dark record room, warm lamp; no text | no |
| 4 | `public/themes/record-store/album-sunset.webp` | Side A, Side B | 1000×1000 (1:1) | Album cover: silhouetted couple from behind at sunset, 70s airbrush style | no |
| 5 | `public/themes/national-park/hero-campfire.webp` | Campfire Club | 1400×900 | Couple from behind on a rock above an alpine lake, vintage park-poster style | no |
| 6 | `public/themes/national-park/hero-outdoors.webp` | The Great Outdoors | 1400×960 | Same couple, deeper greens, an "Adventure Together" emblem-free version | no |
| 7 | `public/themes/italian-riviera/hero-amalfi.webp` | Amalfi Summer | 1400×900 | Couple from behind at a lemon-tree railing over the sea, 60s travel poster | no |
| 8 | `public/themes/italian-riviera/hero-postcards.webp` | Postcards from Italy | 1000×800 | Couple from behind on a teal Vespa on the coast road, painted postcard | no |
| 9 | `public/themes/space-age/hero-future77.webp` | Future ’77 | 1400×960 | Couple from behind under an observation dome, rocket outside, 70s sci-fi paperback style | no |
| 10 | `public/themes/americana/hero-sunset.webp` | Sunset Boulevard | 1400×960 | Red 1950s car outside a neon DINER at purple dusk, no people needed | no |
| 11 | `public/themes/americana/diner.webp` | Midnight Diner | 1400×700 (2:1) | Empty diner interior at night: red stools, checkerboard floor, neon glow | no |
| 12 | `public/themes/indie-film/hero-frames.webp` | Frame by Frame | 1600×760 (2.1:1) | Couple silhouetted from behind at a mountain-lake sunset, 35mm grain | no |
| 13 | `public/themes/indie-film/hero-quiet.webp` | The Quiet Moments | 1600×760 | Camera on a tripod on a rock over a misty lake, muted olive tones | no |
| 14 | `public/themes/art-deco/hero-emerald.webp` | Emerald Society | 1200×900 | Gold-line Art Deco skyline on emerald, symmetrical; no text | no |
| 15 | `public/themes/art-deco/hero-golden.webp` *(new)* | The Golden Age | 1200×900 | Gold sunburst skyline, emerald background, no text | no |
| 15b | `public/themes/space-age/hero-cosmic.webp` *(new)* | Cosmic Lovers | 1400×960 | Couple from behind on a moonlit ridge, crescent moon, navy sky with orange glow (currently reuses Mission Together's cockpit art) | no |
| 16 | `public/themes/pixel-adventure/hero-cozy.webp` | Cozy Quest | 1280×800 (native pixel grid, upscaled ×4) | Pixel couple from behind on a hill at night with Priscilla and Dolly, cabin with lit window, stars | no |
| 17 | `public/themes/pixel-adventure/hero-player2.webp` | Player Two | 1280×800 | Same pixel couple + cats on a sunny green hill, mountains | no |
| 18 | `public/themes/pixel-adventure/sprites.png` *(new)* | Both pixel editions | 32×32 frames | Idle sprite sheets: Kaylee (long blonde hair), Jackson (thick brown hair), Priscilla, Dolly, for small idle animations | yes |

Replace a file at the same path and push; nothing else needs to change. For #15 and #18, add the path to the edition's `hero` / `decor` in `editions.ts`.

## Rollback
- The pre-theme app is on branch **`backup-pre-themes`** (commit `14eee91`). To restore the live site: `git checkout main && git reset --hard backup-pre-themes && git push --force-with-lease`, or simply revert the theme commits.
- The database change is additive (`user_prefs` only); the old app ignores it.
