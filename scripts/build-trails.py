import json, math, re, sys, collections
src, out = sys.argv[1], sys.argv[2]
d = json.load(open(src, encoding='utf-8'))

def simplify(pts, tol=0.00007):
    if len(pts) > 3 and pts[0] == pts[-1]:
        h = len(pts) // 2
        return simplify(pts[:h + 1], tol)[:-1] + simplify(pts[h:], tol)
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        x0, y0 = pts[i]
        dx, dy = x2 - x1, y2 - y1
        den = math.hypot(dx, dy) or 1e-12
        dist = abs(dy * x0 - dx * y0 + x2 * y1 - y2 * x1) / den
        if dist > dmax: dmax, idx = dist, i
    if dmax > tol:
        return simplify(pts[:idx + 1], tol)[:-1] + simplify(pts[idx:], tol)
    return [pts[0], pts[-1]]

def geom(e): return [(round(p['lat'], 5), round(p['lon'], 5)) for p in e.get('geometry', [])]
def km(pts):
    R = 6371; t = 0
    for (a, b), (c, e) in zip(pts, pts[1:]):
        dl, dg = math.radians(c - a), math.radians(e - b)
        h = math.sin(dl/2)**2 + math.cos(math.radians(a))*math.cos(math.radians(c))*math.sin(dg/2)**2
        t += 2*R*math.asin(math.sqrt(h))
    return t
def dist_km(p, q): return km([p, q])

boundary, streams, roads, trail_ways = [], [], [], []
for e in d['elements']:
    t = e.get('tags', {})
    if e['type'] == 'relation':
        for m in e.get('members', []):
            if m.get('role') == 'outer' and m.get('geometry'):
                boundary.append(simplify([(round(p['lat'], 5), round(p['lon'], 5)) for p in m['geometry']], 0.0002))
        continue
    g = geom(e)
    if len(g) < 2: continue
    if t.get('waterway'):
        if t['waterway'] == 'river' or km(g) > 0.6:
            streams.append({'name': t.get('name'), 'pts': simplify(g, 0.0001)})
    elif t.get('highway') in ('primary', 'secondary', 'tertiary', 'unclassified'):
        roads.append({'name': t.get('name'), 'pts': simplify(g, 0.0001)})
    else:
        trail_ways.append((e['id'], t, g))

road_pts = [p for r in roads for p in r['pts']]
def remote(p): return min((dist_km(p, q) for q in road_pts), default=0) > 1.5

DIFF = {1: 'baja', 2: 'media', 3: 'alta'}
def difficulty(t, length, hw):
    m = t.get('mtb:scale'); s = t.get('sac_scale')
    if m and m[0].isdigit():
        v = int(m[0]); return (1 if v <= 1 else 2 if v <= 3 else 3), f'mtb:scale {m}'
    if s:
        return ({'hiking': 1, 'mountain_hiking': 2}.get(s, 3)), f'sac_scale {s}'
    if hw == 'track': return (1 if length <= 6 else 2), 'estimada'
    return (1 if length < 1.5 else 2 if length <= 4 else 3), 'estimada'

def use(t, hw):
    if t.get('foot') == 'no': return 'ciclismo'
    if t.get('bicycle') == 'no' or hw == 'footway': return 'senderismo'
    m = t.get('mtb:scale')
    if m and m[0].isdigit() and int(m[0]) >= 4: return 'ciclismo'
    if t.get('sac_scale') and not t.get('bicycle'): return 'senderismo'
    return 'compartida'

groups = collections.defaultdict(list)
unnamed = []
for wid, t, g in trail_ways:
    name = t.get('name', '').strip()
    if not name or re.fullmatch(r'[\d.,\s()m]+', name):
        unnamed.append({'kind': t.get('highway'), 'pts': simplify(g)})
    else:
        groups[name].append((wid, t, g))

trails = []
for name, ways in groups.items():
    segs = [simplify(g) for _, g in [(w[0], w[2]) for w in ways]]
    length = sum(km(g) for _, _, g in ways)
    t = {}
    for _, tt, _ in ways:
        for k, v in tt.items(): t.setdefault(k, v)
    hw = t.get('highway')
    dlev, dsrc = difficulty(t, length, hw)
    u = use(t, hw)
    allp = [p for s in segs for p in s]
    mid = allp[len(allp)//2]
    far = remote(mid)
    score = 2 * dlev + (1 if u == 'compartida' else 0) + (1 if far else 0)
    risk = 'baja' if score <= 3 else 'media' if score <= 5 else 'alta'
    reasons = [f'dificultad {DIFF[dlev]}']
    if u == 'compartida': reasons.append('uso compartido bici y a pie')
    if far: reasons.append('lejos de caminos (rescate más lento)')
    slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-') or str(ways[0][0])
    trails.append({
        'id': f't-{slug}', 'name': name, 'kind': hw, 'use': u, 'difficulty': DIFF[dlev], 'difficultySource': dsrc,
        'risk': risk, 'riskReasons': reasons, 'km': round(length, 2), 'surface': t.get('surface'),
        'closed': 'CERRADA' in name.upper(), 'segments': segs,
    })
trails.sort(key=lambda x: x['name'])
res = {
    'source': 'OpenStreetMap contributors (ODbL), descargado vía Overpass API',
    'boundary': boundary, 'streams': [s['pts'] for s in streams], 'roads': [r['pts'] for r in roads],
    'paths': [u['pts'] for u in unnamed], 'trails': trails,
}
json.dump(res, open(out, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
c = collections.Counter((t['use']) for t in trails); dc = collections.Counter(t['difficulty'] for t in trails); rc = collections.Counter(t['risk'] for t in trails)
print('trails', len(trails), dict(c), dict(dc), dict(rc), 'est', sum(t['difficultySource']=='estimada' for t in trails))
print('boundary parts', len(boundary), 'streams', len(streams), 'roads', len(roads), 'paths', len(unnamed))
lats=[p[0] for b in boundary for p in b]; lngs=[p[1] for b in boundary for p in b]
print('bbox', min(lats), max(lats), min(lngs), max(lngs))
