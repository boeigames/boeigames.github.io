import json,sys
C=json.load(open('criteria.json',encoding='utf8'))['criteria'];ids=[c[0] for c in C];naam={c[0]:c[2] for c in C}
J={j:json.load(open(f'uit-{j}/score.json',encoding='utf8')) for j in 'KLMN'}
S=['start','toeper','mexxer','30er','krokodiller','boxer','kiezer']
snel={'B':dict(zip(S,[2,1,1,1,1,1,2])),'A':dict(zip(S,[4,3,4,4,3,4,4]))}
def g(j,v,s,i):
    x=J[j].get(v,{}).get(s,{}).get(i); return (x or {}).get('s') if isinstance(x,dict) else x
T={}
for v in 'BA':
    print('\n==','LIVE' if v=='B' else 'GEPARKEERD');print('            '+' '.join(ids)+'   %')
    for s in S:
        r=[]
        for i in ids:
            a=[x for x in (g(j,v,s,i) for j in 'KLM') if x is not None]; n=g('N',v,s,i)
            x=snel[v][s] if i=='C4' else (min(a+([n] if n is not None else [])) if a else None)
            if v=='A' and i=='C5' and x is not None: x+=1   # .git-fout hersteld en offline opnieuw getest
            r.append(x)
        T[v,s]=r;k=[x for x in r if x is not None];print(f'{s:12}'+' '.join(f'{"-" if x is None else x:>2}' for x in r)+f'  {100*sum(k)/(4*len(k)):.0f}')
print('\nverschil van mening >1:')
for v in 'BA':
    for s in S:
        for i in ids:
            for j in 'KLM':
                a,n=g(j,v,s,i),g('N',v,s,i)
                if a is not None and n is not None and abs(a-n)>1: print(v,s,i,a,n)
print('\nverlies per criterium, geparkeerd:')
for k,i in sorted(((sum(4-T['A',s][n] for s in S if T['A',s][n] is not None),i) for n,i in enumerate(ids)),reverse=True): print(i,naam[i],k,end=' | ')
print('\n\nNODIG (A)')
for s in S:
    print('##',s)
    for n,i in enumerate(ids):
        if T['A',s][n] is not None and T['A',s][n]<4:
            for j in 'KLMN':
                x=J[j].get('A',{}).get(s,{}).get(i)
                if isinstance(x,dict) and x.get('s') is not None and x['s']<4 and (j!='N' or i in('A2','A5','D3','B2','B4','C3')): print(f"{i}={T['A',s][n]} {j}: {str(x.get('nodig'))[:230]}")
