#!/usr/bin/env python3
"""Builds the 30-day packs (3 reels a day) from docs/packs/src/*.txt plus the
matching scripts of docs/MONTH_PACK_30_DIN.txt.  Run: python3 docs/packs/build.py"""
import re, pathlib
HERE = pathlib.Path(__file__).resolve().parent
MIX = HERE.parent / 'MONTH_PACK_30_DIN.txt'

def blocks(text):
    out, cur = [], None
    for line in text.splitlines():
        s = line.strip()
        if re.match(r'^Din\s+\d+$', s):
            continue
        if s.startswith('Reel:'):
            if cur: out.append(cur)
            cur = [s]
        elif cur is not None and s:
            cur.append(s)
    if cur: out.append(cur)
    return out

mix = {b[0][5:].strip(): b for b in blocks(MIX.read_text(encoding='utf-8'))}
REUSE = {
    'mahadev': ['Shiv ji ne zeher kyun piya', 'Ganesh ji ka sir haathi', 'Kartikeya aur Ganesh ki race', 'Nandi ke kaan',
                'Ganga dharti par', 'Sati aur 51 Shaktipeeth', 'Shiv ji ne Kamdev', 'Ardhanarishwar', 'Kedarnath mein Shiv ji',
                'Somnath mandir', 'Shiv ling ka asli matlab', 'Parvati ne Shiv ji ko', 'Shiv ji ka damru', 'Ganesh ji ka ek daant'],
    'krishna': ['Karna ka sabse bada', 'Ekadashi par chawal', 'Bhagwan Vishnu 4 mahine', 'Krishna ne Sudama', 'Draupadi ka akshaya',
                'Puri Jagannath', 'Barbarik kaun tha', 'Holika kyun jali', 'Narasimha avatar', 'Bhishma pitamah', 'Abhimanyu chakravyuh',
                'Krishna ki bansuri', 'Radha Krishna ki shaadi', 'Vaman avatar', 'Dhruv tara', 'Raksha bandhan', 'Kubera aur Tirupati',
                'Mohini avatar', 'Kurukshetra mein Gita', 'Krishna ne Govardhan', 'Kaliyug kab khatam'],
}
for name, keys in REUSE.items():
    new = [b for f in sorted((HERE / 'src').glob(f'{name}-*.txt')) for b in blocks(f.read_text(encoding='utf-8'))]
    old = []
    for k in keys:
        hit = [v for t, v in mix.items() if t.startswith(k)]
        assert len(hit) == 1, (name, k, len(hit))
        old.append(hit[0])
    assert len(new) + len(old) == 90, (name, len(new), len(old))
    # spread the reused ones evenly among the new ones
    allb, step, oi = [], len(new) / len(old), 0
    for i, b in enumerate(new):
        while oi < len(old) and oi * step <= i:
            allb.append(old[oi]); oi += 1
        allb.append(b)
    allb += old[oi:]
    titles = [b[0] for b in allb]
    assert len(set(titles)) == 90, 'duplicate title'
    out = []
    for d in range(30):
        out.append(f'Din {d + 1}')
        for b in allb[d * 3:d * 3 + 3]:
            out += b + ['']
    (HERE / f'{name}-30.txt').write_text('\n'.join(out).rstrip() + '\n', encoding='utf-8')
    print(name, 'new', len(new), 'reused', len(old))
