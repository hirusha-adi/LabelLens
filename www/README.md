# Label Lens on the web

The landing page and the web app, built from the design in [../documents/claude-design-website.zip](../documents/claude-design-website.zip). Vite, React and TypeScript.

The web app reads label photos on the device and matches the text against the same bundled catalogue as the Android app. Once the browser has saved the site, you can reopen it offline, scan a new photo, search every additive and read the full details.

## Run

From the repository root, `scripts/dev.sh --web` starts the development site. To run it by hand, work in `www/`.

```sh
pnpm install
pnpm dev          # http://localhost:5173
```

```sh
pnpm test         # matcher and verdict logic
pnpm typecheck
pnpm build        # static site in dist/
pnpm preview      # serve the production build locally
```

### Try it offline

Open the production build via HTTPS or localhost while connected. The first visit saves the app, catalogue, fonts and English text-recognition files in the background. When Profile says **Ready for offline use**, disconnect and reopen the site. You can open an additive or scan a photo for the first time while offline. Clearing site data removes the saved app and its user data.

## Pages

| Address | What |
| --- | --- |
| `/` | Landing page |
| `/app` | Home: your list, and where a scan starts |
| `/app/scan` | Crop the photo and read it |
| `/app/results` | What a scan found, with the verdict |
| `/app/search?q=` | Search the additives |
| `/app/additive/E102` | One additive. Can be linked to and shared |
| `/app/history`, `/app/saved` | Past scans and bookmarked additives |
| `/app/profile`, `/app/preferences` | Appearance, backup, and allergies, diet and things to avoid |

## How it fits together

| Path under `src/` | Contents |
| --- | --- |
| `landing/Landing.tsx` | The landing page |
| `app/` | The app shell and one file per page |
| `ui.tsx` | Shared pieces: icons, the logo, status pills, verdict marks |
| `styles.css` | All styling. Colour, type and shape tokens are the same as the Android app's |
| `lib/store.ts` | App state and every action that changes it |
| `lib/catalogue.ts`, `data/` | The shared summaries, additive details and preference options. Run `pnpm export:app` in [../api/](../api/) to refresh them from the repository dataset before rebuilding. |
| `lib/matcher.ts`, `lib/verdicts.ts` | Finding additives in label text, and checking them against the person's profile. Ports of the Android app's code, held in step by the same test cases |
| `lib/ocr.ts` | Reads the text in a photo with tesseract.js, in a worker in the browser |
| `lib/offline.ts` | Registers the service worker and tracks when the offline files are ready |
| `lib/router.ts` | A small router on the History API |
| `lib/icons.ts`, `lib/shapes.ts` | Generated: the icon map, and the Expressive shape outlines |

## On-device data

- **The browser reads photos and label text locally.** The site supplies the recognition engine, worker and English language data. The build copies them into `public/ocr/`.
- **Additive lookups use the bundled catalogue.** Every entry includes its regulatory information, explanations and source references. Following a link to a publisher's website requires a connection.
- **The list, saved additives, scan history and preferences** are one document in the browser's `localStorage`. Use “Back up to a file” in Profile to save a copy. Android and web can restore each other's backups.

## Fonts and icons

`public/fonts/` holds subsets of Gabarito, Hanken Grotesk, JetBrains Mono and Material Symbols Rounded. Icons are drawn by codepoint from `lib/icons.ts`. To use an icon that is not in the subset, add its name in [scripts/build-fonts.py](scripts/build-fonts.py) and run it; its header says what it needs.

## Deploying

`pnpm build` writes the static site and a versioned offline asset list to `dist/`. Serve the whole directory at the root of an HTTPS origin. The bundled [Caddyfile](Caddyfile) serves `index.html` for `/app` and its subpaths, allows the browser to check for service worker updates, and caches content-hashed assets. On an update, the browser saves the new build before switching offline versions.

`VITE_PLAY_URL` sets where "Get it on Google Play" goes.

## Before this goes public

The landing page follows the design's wording, and some of it is not true yet:

- **"$9.99 one-time"** is the design's placeholder price.
- **"Get it on Google Play"** links to the Play Store front page until the app is listed.
