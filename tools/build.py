#!/usr/bin/env python3
"""Сборка приложения «Рубеж веков».

  python tools/build.py            — собрать всё (карты, data.js, index.html, sw.js)

Что нужно рядом (в git не попадает, папка private/):
  private/full.json      — полные данные кампании (с тайнами мастера)
  private/maps_src/*.jpg — изображения карт (или в папке над репозиторием,
                           например «Арты/Карты» в Obsidian)
  private/keys.json      — ключи (создаётся сам при первой сборке)
  private/passwords.json — пароли мастера и игроков
"""
import base64, copy, hashlib, json, os, sys, time
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(ROOT, *a)
SITE = 'https://rezare777.github.io/Rubezh-vekov/'
def _pw():
    f = P('private', 'passwords.json')
    d = json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {}
    gm = os.environ.get('RV_GM_PASSWORD') or d.get('gm')
    pl = os.environ.get('RV_PLAYER_PASSWORD') or d.get('players')
    if not gm or not pl:
        sys.exit('Нет паролей: создай private/passwords.json вида {"gm": "...", "players": "..."}')
    return gm.encode(), pl.encode()
GM_PASSWORD, PLAYER_PASSWORD = _pw()
b64 = lambda b: base64.b64encode(b).decode()
b64u = lambda b: base64.urlsafe_b64encode(b).decode().rstrip('=')


def keys():
    f = P('private', 'keys.json')
    if os.path.exists(f):
        return json.load(open(f))
    k = {'group': b64u(os.urandom(32)), 'gm_maps': b64u(os.urandom(32))}
    json.dump(k, open(f, 'w'), indent=1)
    return k


def ub64u(s):
    return base64.urlsafe_b64decode(s + '=' * (-len(s) % 4))


def encrypt_maps(D, K):
    os.makedirs(P('maps'), exist_ok=True)
    for mid, M in D['MAPS'].items():
        src = M.get('src') or M['img']
        src = os.path.basename(src)
        cand = [P('private', 'maps_src', src), os.path.join(os.path.dirname(ROOT), src)]
        data = open(next((c for c in cand if os.path.exists(c)), cand[0]), 'rb').read()
        key = ub64u(K['gm_maps'] if M.get('gm') else K['group'])
        iv = hashlib.sha256(key + data).digest()[:12]   # одинаковый файл → одинаковый шифр (git не раздувается)
        out = iv + AESGCM(key).encrypt(iv, data, None)
        open(P('maps', mid + '.bin'), 'wb').write(out)
        M['src'] = src
        M['img'] = 'maps/' + mid + '.bin'
        if M.get('gm'):
            M['k'] = K['gm_maps']
    # карты вкладки «Задания» — только мастер
    for Q in D.get('QUESTS', []):
        for M in Q.get('maps', []):
            src = os.path.basename(M.get('src') or '')
            if not src: continue
            data = open(P('private', 'maps_src', src), 'rb').read()
            key = ub64u(K['gm_maps'])
            iv = hashlib.sha256(key + data).digest()[:12]
            name = 'q-' + Q['id'] + '-' + M['id'] + '-' + hashlib.sha256(data).hexdigest()[:8] + '.bin'
            open(P('maps', name), 'wb').write(iv + AESGCM(key).encrypt(iv, data, None))
            M['img'] = 'maps/' + name; M['k'] = K['gm_maps']


def public_part(D, CY):
    c = copy.deepcopy(D)
    c['EVENTS'] = [e for e in c['EVENTS'] if e[0] <= CY]
    c['STORY'] = []
    for k in c['PLACES']:
        c['PLACES'][k][2] = ''
    c['GROM'] = {k: [g for g in v if g[0] <= CY] for k, v in c.get('GROM', {}).items()}
    c['PUBLIC_YEAR'] = CY
    c['POLITICS'] = [p for p in c.get('POLITICS', []) if p[2] <= CY]
    c['PUBLIC_MARKS'] = [m for m in D.get('_MY', []) if m.get('kind') == 'route']
    gm = [k for k, v in c['MAPS'].items() if v.get('gm')]
    for k in gm:
        del c['MAPS'][k]
    for pid in list(c['PLACES']):
        for k in gm:
            c['PLACES'][pid][3].pop(k, None)
        if not c['PLACES'][pid][3]:
            del c['PLACES'][pid]
    c['BORDERS'] = [b for b in c['BORDERS'] if b[0] not in gm]
    c['EVENTS'] = [[e[0], e[1], [p for p in e[2] if p in c['PLACES']], e[3], e[4]] for e in c['EVENTS']]
    c['EVENTS'] = [e for e in c['EVENTS'] if e[2]]
    for M in c['MAPS'].values():
        M.pop('src', None); M.pop('k', None)
    if 'REGINFO' in c:
        for k in ('r', 'g'):
            c['REGINFO'][k] = {n: [e for e in v if e[0] <= CY] for n, v in c['REGINFO'][k].items()}
    c.pop('_MY', None); c.pop('_CY', None); c.pop('_TS', None); c.pop('FOES', None); c.pop('QUESTS', None); c.pop('CHRON', None)
    return c


def data_js(D, K):
    CY = D.get('_CY', 2399)
    pub = public_part(D, CY)
    full = copy.deepcopy(D)
    full['GK'] = K['group']
    MY = full.pop('_MY', []); full.pop('_CY', None); full.pop('_TS', None)
    salt, iv = os.urandom(16), os.urandom(12)
    key = hashlib.pbkdf2_hmac('sha256', GM_PASSWORD, salt, 150000, 32)
    ct = AESGCM(key).encrypt(iv, json.dumps({'D': full, 'MY': MY, 'CY': CY, 'ts': D.get('_TS') or int(time.time() * 1000)}, ensure_ascii=False).encode(), None)
    sec = {'s': b64(salt), 'i': b64(iv), 'c': b64(ct)}
    gs, gi = os.urandom(16), os.urandom(12)
    gk = hashlib.pbkdf2_hmac('sha256', PLAYER_PASSWORD, gs, 150000, 32)
    gate = {'s': b64(gs), 'i': b64(gi), 'c': b64(AESGCM(gk).encrypt(gi, K['group'].encode(), None))}
    return ('// «Рубеж веков». Открытая часть видна всем; тайны мастера зашифрованы.\n'
            'window.MAPDATA = ' + json.dumps(pub, ensure_ascii=False) + ';\n'
            'window.MAPSECRET = ' + json.dumps(sec) + ';\n'
            'window.MAPGATE = ' + json.dumps(gate) + ';\n')


def from_data_js():
    """Если мастер правил карту в приложении, свежие данные лежат в data.js — забираем их."""
    try:
        t = open(P('data.js'), encoding='utf-8').read()
        sec = json.loads(t.split('window.MAPSECRET = ', 1)[1].split(';\n', 1)[0])
        key = hashlib.pbkdf2_hmac('sha256', GM_PASSWORD, base64.b64decode(sec['s']), 150000, 32)
        r = json.loads(AESGCM(key).decrypt(base64.b64decode(sec['i']), base64.b64decode(sec['c']), None))
    except Exception:
        return None
    D = r['D']; D.pop('GK', None)
    D['_MY'] = r.get('MY', []); D['_CY'] = r.get('CY', 2399); D['_TS'] = r.get('ts', 0)
    return D


def build():
    K = keys()
    D = json.load(open(P('private', 'full.json'), encoding='utf-8'))
    A = from_data_js()
    if A and A.get('_TS', 0) > D.get('_TS', 0):
        print('Беру правки мастера из data.js'); D = A
    encrypt_maps(D, K)
    json.dump(D, open(P('private', 'full.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    open(P('data.js'), 'w', encoding='utf-8').write(data_js(D, K))
    # правила для «Книги героев» — шифруются ключом группы, как карты
    rk = ub64u(K['group']); rd = open(P('private', 'rules.json'), 'rb').read()
    riv = hashlib.sha256(rk + rd).digest()[:12]
    rblob = riv + AESGCM(rk).encrypt(riv, rd, None)
    rname = 'maps/rules-' + hashlib.sha256(rblob).hexdigest()[:10] + '.bin'
    for f in os.listdir(P('maps')):
        if f.startswith('rules') and f.endswith('.bin') and 'maps/' + f != rname: os.remove(P('maps', f))
    open(P(rname), 'wb').write(rblob)
    html = ''.join(open(P('src', f), encoding='utf-8').read() for f in ('head.html', 'body.html', 'app.js'))
    heroes = open(P('src', 'heroes.css'), encoding='utf-8').read() + open(P('src', 'heroes.js'), encoding='utf-8').read().replace('__RULES__', rname).replace('/* ---------- запуск ---------- */', open(P('src', 'rolls.part.js'), encoding='utf-8').read() + '\n' + open(P('src', 'table.part.js'), encoding='utf-8').read() + '\n' + open(P('src', 'bestiary.part.js'), encoding='utf-8').read() + '\n' + open(P('src', 'magic.part.js'), encoding='utf-8').read() + '\n' + open(P('src', 'extra.part.js'), encoding='utf-8').read() + '\n' + open(P('src', 'quests.part.js'), encoding='utf-8').read() + '\n/* ---------- запуск ---------- */')
    html = html.replace('</body>', heroes + '\n</body>')
    dv = hashlib.sha256(open(P('data.js'), 'rb').read()).hexdigest()[:8]
    html = html.replace('<script id="mapdata" src="data.js">', '<script id="mapdata" src="data.js?v=' + dv + '">')
    open(P('index.html'), 'w', encoding='utf-8').write(html)
    files = ['./', 'index.html', 'data.js', 'manifest.webmanifest', 'lib/leaflet.js', 'lib/leaflet.css',
             'icons/icon-192.png', 'icons/icon-512.png', 'config.js', 'lib/supabase.js', rname] + ['maps/' + m + '.bin' for m in D['MAPS']]
    h = hashlib.sha256()
    for f in files[1:]:
        h.update(open(P(f), 'rb').read())
    sw = open(P('src', 'sw.js'), encoding='utf-8').read()
    sw = sw.replace('__VERSION__', h.hexdigest()[:10]).replace('__FILES__', json.dumps(files, ensure_ascii=False))
    open(P('sw.js'), 'w', encoding='utf-8').write(sw)
    print('Готово. Версия', h.hexdigest()[:10], '· карт:', len(D['MAPS']))


if __name__ == '__main__':
    build()
