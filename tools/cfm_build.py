"""Build src/data/cfm.ts from the official Come, Follow Me manual pages.

How to update for a new year (see docs/STUDY.md):
  1. Add the new manual slug to MANUALS below (e.g. 'book-of-mormon-2028' with its first Monday).
  2. Run: python3 tools/cfm_build.py   (needs network access to www.churchofjesuschrist.org)
  3. Commit src/data/cfm.ts.
The script reads each lesson page's official "dates: title" line and scripture heading, parses the
references, and fetches each chapter to count verses (used for the app's daily reading split).
"""
import re, html, json, os, sys, datetime, urllib.request, concurrent.futures as cf

BASE = 'https://www.churchofjesuschrist.org/study'
MANUALS = [  # (slug, first Monday of week 1)
    ('come-follow-me-for-home-and-church-old-testament-2026', '2025-12-29'),
    ('come-follow-me-for-home-and-church-new-testament-2027', '2026-12-28'),
]
CACHE = os.environ.get('CFM_CACHE', '/tmp/cfm-cache'); os.makedirs(CACHE, exist_ok=True)

# name -> (collection, code, chapters). Codes are the ones the official pages link to.
B = {}
def add(col, rows):
    for name, code, ch in rows: B[name] = (col, code, ch)
add('ot', [('Genesis','gen',50),('Exodus','ex',40),('Leviticus','lev',27),('Numbers','num',36),('Deuteronomy','deut',34),('Joshua','josh',24),('Judges','judg',21),('Ruth','ruth',4),
 ('1 Samuel','1-sam',31),('2 Samuel','2-sam',24),('1 Kings','1-kgs',22),('2 Kings','2-kgs',25),('1 Chronicles','1-chr',29),('2 Chronicles','2-chr',36),('Ezra','ezra',10),('Nehemiah','neh',13),
 ('Esther','esth',10),('Job','job',42),('Psalms','ps',150),('Proverbs','prov',31),('Ecclesiastes','eccl',12),('Isaiah','isa',66),('Jeremiah','jer',52),('Lamentations','lam',5),('Ezekiel','ezek',48),
 ('Daniel','dan',12),('Hosea','hosea',14),('Joel','joel',3),('Amos','amos',9),('Obadiah','obad',1),('Jonah','jonah',4),('Micah','micah',7),('Nahum','nahum',3),('Habakkuk','hab',3),
 ('Zephaniah','zeph',3),('Haggai','hag',2),('Zechariah','zech',14),('Malachi','mal',4)])
add('pgp', [('Moses','moses',8),('Abraham','abr',5),('Joseph Smith—Matthew','js-m',1)])
add('nt', [('Matthew','matt',28),('Mark','mark',16),('Luke','luke',24),('John','john',21),('Acts','acts',28),('Romans','rom',16),('1 Corinthians','1-cor',16),('2 Corinthians','2-cor',13),
 ('Galatians','gal',6),('Ephesians','eph',6),('Philippians','philip',4),('Colossians','col',4),('1 Thessalonians','1-thes',5),('2 Thessalonians','2-thes',3),('1 Timothy','1-tim',6),('2 Timothy','2-tim',4),
 ('Titus','titus',3),('Philemon','philem',1),('Hebrews','heb',13),('James','james',5),('1 Peter','1-pet',5),('2 Peter','2-pet',3),('1 John','1-jn',5),('2 John','2-jn',1),('3 John','3-jn',1),('Jude','jude',1),('Revelation','rev',22)])

def get(url, key):
    p = f'{CACHE}/{key}.html'
    if not os.path.exists(p) or os.path.getsize(p) < 1000:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        open(p, 'w').write(urllib.request.urlopen(req, timeout=60).read().decode('utf8', 'replace'))
    return open(p).read()

def text(s): return html.unescape(re.sub(r'<[^>]+>', '', s)).replace('\xa0', ' ').strip()

def expand(seg):
    """'1 and 2 Timothy' -> ['1 Timothy','2 Timothy']; '1–3 John' -> 1,2,3 John."""
    m = re.match(r'^(\d) and (\d) (.+)$', seg)
    if m: return [f'{m.group(1)} {m.group(3)}', f'{m.group(2)} {m.group(3)}']
    m = re.match(r'^(\d)–(\d) (.+)$', seg)
    if m: return [f'{i} {m.group(3)}' for i in range(int(m.group(1)), int(m.group(2)) + 1)]
    return [seg]

def parse(refs):
    """Return list of (book, chapter) in reading order; [] for non-scripture weeks (Easter, Christmas…)."""
    out, book = [], None
    for raw in [x.strip() for x in refs.replace('\xa0', ' ').split(';')]:
        for seg in expand(raw):
            m = re.match(r'^(.*?)\s*(\d+(?:–\d+)?)?$', seg)
            name, rng = m.group(1).strip(), m.group(2)
            if name:
                if name not in B: return []   # e.g. "Easter", "Christmas", "Introduction…"
                book = name
            if not book: return []
            if not rng:
                chs = range(1, B[book][2] + 1)
            else:
                a, _, b = rng.partition('–')
                a = int(a); b = int(b) if b else a
                if b < a:  # "102–3" means 102–103
                    b = int(str(a)[:len(str(a)) - len(str(b))] + str(b))
                chs = range(a, b + 1)
            out += [(book, c) for c in chs]
    return out

weeks = []
for slug, first in MANUALS:
    start = datetime.date.fromisoformat(first)
    n = 1
    while True:
        url = f'{BASE}/manual/{slug}/{n:02d}?lang=eng'
        s = get(url, f'{slug}-{n:02d}')
        m = re.search(r'<p[^>]*class="title-number"[^>]*>(.*?)</p>', s, re.S)
        if not m or ':' not in text(m.group(1)): break
        dates, title = text(m.group(1)).split(':', 1)
        refs = text(re.search(r'<h1[^>]*>(.*?)</h1>', s, re.S).group(1))
        monday = start + datetime.timedelta(days=7 * (n - 1))
        weeks.append({'start': monday.isoformat(), 'dates': dates.strip(), 'title': title.strip().strip('“”"'), 'refs': refs,
                      'url': url, 'chapters': parse(refs)})
        n += 1
    print(slug, n - 1, 'lessons', file=sys.stderr)

# Verse counts for every referenced chapter (verified by loading each chapter page).
need = sorted({(b, c) for w in weeks for b, c in w['chapters']})
def verses(bc):
    b, c = bc; col, code, _ = B[b]
    s = get(f'{BASE}/scriptures/{col}/{code}/{c}?lang=eng', f'{code}-{c}')
    n = len(re.findall(r'class="verse"', s))
    if n == 0: raise SystemExit(f'No verses found for {b} {c}')
    return bc, n
with cf.ThreadPoolExecutor(8) as ex: counts = dict(ex.map(verses, need))
print(len(counts), 'chapters verified', file=sys.stderr)

books = {b: {'col': v[0], 'code': v[1]} for b, v in B.items()}
for w in weeks: w['chapters'] = [[b, c, counts[(b, c)]] for b, c in w['chapters']]
ts = ('// GENERATED by tools/cfm_build.py from the official Come, Follow Me manuals on churchofjesuschrist.org.\n'
      '// Do not edit by hand. See docs/STUDY.md for how to update it for a new year.\n'
      f'// Built {datetime.date.today().isoformat()}.\n\n'
      'export type CfmWeek = { start: string; dates: string; title: string; refs: string; url: string; chapters: [string, number, number][] };\n'
      f'export const CFM_BOOKS: Record<string, {{ col: string; code: string }}> = {json.dumps(books, ensure_ascii=False)};\n'
      f'export const CFM_WEEKS: CfmWeek[] = {json.dumps(weeks, ensure_ascii=False, indent=0)};\n')
open(os.path.join(os.path.dirname(__file__), '..', 'src', 'data', 'cfm.ts'), 'w').write(ts)
print('wrote src/data/cfm.ts', len(weeks), 'weeks', file=sys.stderr)
