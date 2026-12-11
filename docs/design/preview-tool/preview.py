"""Render Five Lights pages with sample data — no Go server, database or LLM needed.

Serves sample API responses and stand-in trailer stills to the built client, so the
whole UI can be reviewed (or a new palette tried) from the frontend alone.

  cd client && npm run build && npx vite preview --port 4173      # terminal 1
  python3 docs/design/preview-tool/preview.py --out /tmp/shots     # terminal 2

Options:
  --theme dark|light          theme to render (default: dark)
  --palette "B R G A"         override the four palette tokens, e.g. "6 8 15,16 20 32,38 70 150,232 181 92"
  --only home-desktop,...     render a subset (names below)
Needs: pip install playwright pillow && python3 -m playwright install chromium
"""
import argparse, json, re
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
STILLS = HERE / 'stills'
SEED = json.loads((ROOT / 'server' / 'seed' / 'movies.json').read_text())

# Sample reviews and rankings (1 Excellent … 5 Terrible, 999 not ranked).
REVIEWS = {
    'tt0111161': (1, 'A patient, deeply humane story about hope surviving in the bleakest place imaginable.'),
    'tt0068646': (1, 'Every scene is composed like a painting, and the slow transformation of Michael Corleone is chilling.'),
    'tt0468569': (1, 'A thrilling, masterful superhero film.'),
    'tt1375666': (2, 'A clever, ambitious heist movie with stunning set pieces, even if the characters feel thin.'),
    'tt0816692': (3, 'The visuals are breathtaking, but the dialogue is clunky and the emotional beats feel forced.'),
    'tt0110912': (4, 'The dialogue sparkles, but the constant violence and self-satisfied tone wore me out.'),
    'tt0245429': (1, 'Endlessly imaginative, gorgeous to look at, and full of quiet moments that stay with you.'),
    'tt6751668': (1, 'Sharp, funny, and then suddenly devastating.'),
}
NAMES = {1: 'Excellent', 2: 'Good', 3: 'Okay', 4: 'Bad', 5: 'Terrible', 999: 'Not_Ranked'}
USER = {'_id': 'u1', 'first_name': 'Colin', 'last_name': 'E', 'email': 'sample@example.com', 'role': 'USER',
        'favorite_genres': [{'genre_id': 3, 'genre_name': 'Drama'}, {'genre_id': 6, 'genre_name': 'Thriller'}], 'created_at': ''}


def movies(unranked=False):
    out = []
    for s in SEED:
        value, review = (999, '') if unranked else REVIEWS.get(s['imdb_id'], (999, ''))
        out.append({**s, '_id': s['imdb_id'], 'admin_review': review,
                    'ranking': {'ranking_value': value, 'ranking_name': NAMES[value]}})
    return sorted(out, key=lambda m: m['title'].replace('The ', ''))


def make_stills():
    """Abstract stand-in frames, one per trailer: real stills are copyrighted and need the network."""
    import random
    from PIL import Image, ImageDraw, ImageFilter
    STILLS.mkdir(exist_ok=True)
    palettes = [((20, 40, 70), (200, 140, 60)), ((60, 10, 20), (230, 180, 90)), ((10, 30, 40), (80, 170, 190)),
                ((40, 20, 60), (220, 90, 120)), ((15, 35, 20), (150, 200, 120)), ((50, 30, 10), (240, 150, 70)),
                ((10, 10, 30), (120, 130, 230)), ((35, 25, 25), (210, 200, 180))]
    for n, m in enumerate(SEED):
        path = STILLS / f"{m['youtube_id']}.jpg"
        if path.exists():
            continue
        random.seed(n)
        a, b = palettes[n % len(palettes)]
        im = Image.new('RGB', (1280, 720), a)
        d = ImageDraw.Draw(im)
        for _ in range(7):
            x, y, r = random.randint(0, 1280), random.randint(0, 720), random.randint(80, 320)
            d.ellipse([x - r, y - r, x + r, y + r], fill=tuple(min(255, int(c * random.uniform(0.6, 1.1))) for c in b))
        im.filter(ImageFilter.GaussianBlur(28)).save(path, quality=85)


def wire(page, who=None, unranked=False, hang=False):
    data = movies(unranked)
    held = []  # requests left unanswered to show the loading state

    def api(route):
        path = re.sub(r'^https?://[^/]+', '', route.request.url)
        if path.startswith('/api/me'):
            return route.fulfill(json=dict(USER, role=who)) if who else route.fulfill(status=401, json={'error': 'unauthorized'})
        if path.startswith('/api/auth/refresh'):
            return route.fulfill(status=401, json={'error': 'unauthorized'})
        if hang:
            held.append(route)  # never answered while the screenshot is taken
            return
        if path.startswith('/api/recommendations'):
            rec = [m for m in data if m['ranking']['ranking_value'] <= 3 and any(g['genre_id'] in (3, 6) for g in m['genre'])]
            return route.fulfill(json=sorted(rec, key=lambda m: m['ranking']['ranking_value']))
        hit = re.match(r'/api/movies/([^/?]+)', path)
        if hit:
            found = [m for m in data if m['imdb_id'] == hit.group(1)]
            return route.fulfill(json=found[0]) if found else route.fulfill(status=404, json={'error': 'not found'})
        return route.fulfill(json=data) if path.startswith('/api/movies') else route.fulfill(status=404, json={})

    def still(route):
        hit = re.search(r'/vi/([^/]+)/', route.request.url)
        f = STILLS / f'{hit.group(1)}.jpg' if hit else None
        return route.fulfill(path=str(f), content_type='image/jpeg') if f and f.exists() else route.fulfill(status=404)

    page.route('**/api/**', api)
    page.route('https://i.ytimg.com/**', still)
    page.route('https://www.youtube-nocookie.com/**', lambda r: r.fulfill(
        content_type='text/html', body='<body style="margin:0;background:#111;color:#777;display:grid;place-items:center;height:100vh;font:14px sans-serif">YouTube player</body>'))
    return held


DESKTOP, PHONE = (1440, 900), (390, 844)
SHOTS = {  # name: (path, viewport, options)
    'home-desktop': ('/', DESKTOP, {}),
    'home-phone': ('/', PHONE, {}),
    'detail-desktop': ('/movies/tt0111161', DESKTOP, {}),
    'detail-phone': ('/movies/tt0111161', PHONE, {}),
    'detail-admin': ('/movies/tt0816692', (1440, 1000), {'who': 'ADMIN'}),
    'for-you': ('/recommendations', DESKTOP, {'who': 'USER'}),
    'login': ('/login', DESKTOP, {}),
    'register-phone': ('/register', PHONE, {}),
    'state-loading': ('/', DESKTOP, {'hang': True}),
    'state-unranked': ('/', DESKTOP, {'unranked': True}),
    'state-not-found': ('/nope', (1440, 700), {}),
    'state-reduced-transparency': ('/', DESKTOP, {'reduced_transparency': True}),
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default=str(HERE / 'out'))
    ap.add_argument('--base', default='http://localhost:4173')
    ap.add_argument('--theme', choices=['dark', 'light'], default='dark')
    ap.add_argument('--palette', help='"base,raised,glow,accent" as space-separated RGB triples')
    ap.add_argument('--only', help='comma-separated shot names')
    args = ap.parse_args()
    out = Path(args.out); out.mkdir(parents=True, exist_ok=True)
    make_stills()
    names = args.only.split(',') if args.only else list(SHOTS)
    override = ''
    if args.palette:
        base, raised, glow, accent = [p.strip() for p in args.palette.split(',')]
        override = f':root{{--base-rgb:{base};--raised-rgb:{raised};--glow-rgb:{glow};--accent-rgb:{accent}}}'
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name in names:
            path, (w, h), opts = SHOTS[name]
            ctx = browser.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 else 1)
            ctx.add_init_script(f"try{{localStorage.setItem('fivelights-theme','{args.theme}')}}catch(e){{}}")
            page = ctx.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            held = wire(page, who=opts.get('who'), unranked=opts.get('unranked', False), hang=opts.get('hang', False))
            page.goto(args.base + path)
            page.wait_for_timeout(1500)
            css = override
            if opts.get('reduced_transparency'):  # Chromium can't emulate the setting, so apply its effect
                css += ':root{--glass-fill:var(--ink-2);--surface-fill:var(--ink-1);--glass-blur:none;--surface-blur:none}'
            if css:
                page.add_style_tag(content=css)
                page.wait_for_timeout(300)
            target = out / f'{name}.png'
            page.screenshot(path=str(target))
            print(target.name, 'errors:', errors or 'none')
            for route in held:
                route.abort()
            ctx.close()
        browser.close()


if __name__ == '__main__':
    main()
