# Design archive

Everything behind Five Lights' look: the palettes that were tried, renders of every page, and the tool that makes those renders. Kept so a future redesign can start from what was decided and why, not from scratch.

`docs/screenshots/` holds the README's images of the live site. This folder holds the design history.

| Folder | What's in it |
|---|---|
| [`palettes/`](palettes/) | Every palette tried, as data ([`palettes.json`](palettes/palettes.json)), as a swatch book ([`swatch-book.html`](palettes/swatch-book.html), open it in a browser) and as renders of the home page |
| [`v1-cinema-marquee/`](v1-cinema-marquee/) | The original design, archived |
| [`v2-liquid-glass/`](v2-liquid-glass/) | The current design: every page in `dark/` and `light/`, plus loading, empty, 404 and reduced-transparency views in `states/` |
| [`preview-tool/`](preview-tool/) | The script that renders those views from the real client with sample data |

## Versions

### v1: Cinema marquee (Oct 2026)
Oxblood "theatre velvet", Big Shoulders Display and Instrument Sans, typographic title cards with no imagery. It worked, but text-only cards on one flat colour gave the eye nothing to land on.

### v2: Liquid Glass (Dec 2026, current)
Follows Apple's guidance for its Liquid Glass material: clear glass only on controls that float above content (navigation, ranking chips, back button), a thicker frosted *surface* for panels people read, and real imagery behind the glass (frames from each film's trailer). Midnight palette, Instrument Serif for titles and reviews with Instrument Sans for the interface, light and dark themes. The full reasoning is in the main README under **Visual design: light through glass**, and the build log has the test tables (Phases 7a–7c).

Decisions made along the way:

| Decision | Chosen | Why |
|---|---|---|
| Where glass goes | Controls only; frosted surface for reading | Glass on text panels hurts legibility; glass everywhere is what makes a site look generic |
| Imagery | Plain mid-trailer frames, cropped to 2.39:1 | Uploader thumbnails had "CLASSIC TRAILER" drawn in; most films are scope and letterboxed inside 16:9 |
| Palette | Midnight (B) | Compared with Warm, Graphite and Plum in [`palettes/`](palettes/) |
| Theme | Follows the system until the visitor chooses | Expected behaviour; the choice is remembered in the browser |
| Hero in light theme | Stays dark | It's a projected film frame, not part of the room |

## Changing the look

**Palette.** Copy a palette's four values from `palettes.json` (or the swatch book's Copy button) over `--base-rgb`, `--raised-rgb`, `--glow-rgb` and `--accent-rgb` at the top of `client/src/index.css`. The light theme's values are in the `:root[data-theme='light']` block below them.

**Try one without editing code.** Render the app with any palette:

```bash
cd client && npm run build && npx vite preview --port 4173          # terminal 1
python3 docs/design/preview-tool/preview.py --out /tmp/try \
  --palette "6 8 15,16 20 32,38 70 150,232 181 92"                   # terminal 2
```

**A new direction.** Start a `v3-…` folder next to `v2-liquid-glass/` and leave the earlier ones as they are. Record the decisions in a table like the one above, and add any new palettes to `palettes.json`.

## Preview tool

[`preview-tool/preview.py`](preview-tool/preview.py) opens the built client in a headless browser and answers its API calls with sample movies and reviews, so every page can be rendered without the Go server, a database or an LLM key. It covers logged-out, user and admin views, loading and empty states, and both themes.

```bash
pip install -r docs/design/preview-tool/requirements.txt
python3 -m playwright install chromium
python3 docs/design/preview-tool/preview.py --out /tmp/shots                 # dark, every view
python3 docs/design/preview-tool/preview.py --theme light --only home-desktop,home-phone
```

Trailer frames are replaced by generated colour fields: real frames are copyrighted and need the network. That's why the renders here show blurred colour instead of film stills. The live site uses the real frames.

The palette renders in `palettes/previews/` used one real frame from The Dark Knight for the hero, cut from a screenshot of the live site, so the palettes could be judged against real imagery.
