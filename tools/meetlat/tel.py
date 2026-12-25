# py tel.py <map met uit-*/score.json> [snel.json]: telt de scores van alle beoordelaars samen.
# Per criterium telt de laagste score. snel.json = {"start":4,...} is de apart gemeten snelheid (C4).
import glob, json, os, sys
hier = os.path.dirname(os.path.abspath(__file__))
C = json.load(open(os.path.join(hier, 'criteria.json'), encoding='utf8'))['criteria']
ids = [c[0] for c in C]; naam = {c[0]: c[2] for c in C}
S = ['start', 'toeper', 'mexxer', '30er', 'krokodiller', 'boxer', 'kiezer']
J = {os.path.basename(os.path.dirname(f))[4:]: json.load(open(f, encoding='utf8')) for f in sorted(glob.glob(os.path.join(sys.argv[1], 'uit-*', 'score.json')))}
snel = json.load(open(sys.argv[2], encoding='utf8')) if len(sys.argv) > 2 else {}
def cel(j, s, i):
    x = J[j].get(s, {}).get(i)
    return x if isinstance(x, dict) else {'s': x}
T = {}
print('beoordelaars:', ', '.join(J)); print(' ' * 12 + ' '.join(ids) + '   %')
for s in S:
    r = [snel.get(s) if i == 'C4' else min((x for x in (cel(j, s, i).get('s') for j in J) if x is not None), default=None) for i in ids]
    T[s] = r; k = [x for x in r if x is not None]
    if k: print(f'{s:12}' + ' '.join(f'{"-" if x is None else x:>2}' for x in r) + f'  {100 * sum(k) / (4 * len(k)):.0f}')
print('\nverschil van mening:')
for s in S:
    for i in ids:
        v = {j: cel(j, s, i).get('s') for j in J}; w = [x for x in v.values() if x is not None]
        if w and max(w) - min(w) > 0: print(s, i, v)
print('\nverlies per criterium:', ' | '.join(f'{i} {naam[i]} {k}' for k, i in sorted(((sum(4 - T[s][n] for s in S if T[s][n] is not None), i) for n, i in enumerate(ids)), reverse=True) if k))
print('\nNODIG')
for s in S:
    print('##', s)
    for i in ids:
        for j in J:
            x = cel(j, s, i)
            if x.get('s') is not None and x['s'] < 4: print(f"{i}={x['s']} {j}: {str(x.get('nodig'))[:400]}")
