#!/usr/bin/env python3
"""EN ve TR sezon dosyalarini karsilastirir: bolum, kelime, paragraf, cumle, quiz sayilari.
Kullanim: python3 tr_check.py 10 [11 ...]"""
import re, sys
def parse(path):
    eps={}; cur=None; mode=None
    for line in open(path,encoding='utf-8'):
        line=line.rstrip('\n')
        if line.startswith('#'): continue
        m=re.match(r'=== (S\d+E\d+) \| (.+) \| (\S+)',line)
        if m: cur=m.group(1); eps[cur]={'title':m.group(2),'level':m.group(3),'words':[],'text':[],'quiz':[]}; mode=None; continue
        if cur is None: continue
        if line.startswith('@'): mode=line[1:].strip(); continue
        if not line.strip(): eps[cur]['text'].append('') if mode=='text' else None; continue
        if mode=='words': eps[cur]['words'].append(line)
        elif mode=='text': eps[cur]['text'].append(line)
        elif mode=='quiz': eps[cur]['quiz'].append(line)
    for e in eps.values():
        paras=[]; buf=[]
        for l in e['text']+['']:
            if l=='' :
                if buf: paras.append(' '.join(buf)); buf=[]
            else: buf.append(l)
        e['paras']=paras
    return eps
def nsent(p): return len(re.findall(r'[.!?…]+["”»]?(?=\s|$)',p))
ok=True
for n in sys.argv[1:]:
    en=parse(f'season-{n}.txt'); tr=parse(f'season-{n}.tr.txt')
    for k in en:
        if k not in tr: print(k,'EKSIK'); ok=False; continue
        a,b=en[k],tr[k]
        if a['level']!=b['level']: print(k,'seviye farkli'); ok=False
        if len(a['words'])!=len(b['words']): print(k,'kelime sayisi',len(a['words']),len(b['words'])); ok=False
        else:
            for x,y in zip(a['words'],b['words']):
                if x.split('|')[0].strip()!=y.split('|')[0].strip(): print(k,'kelime farkli',x.split('|')[0],y.split('|')[0]); ok=False
        if len(a['quiz'])!=len(b['quiz']): print(k,'quiz sayisi'); ok=False
        else:
            for x,y in zip(a['quiz'],b['quiz']):
                if x.count(';')!=y.count(';'): print(k,'quiz sik sayisi'); ok=False
        if len(a['paras'])!=len(b['paras']): print(k,'paragraf',len(a['paras']),len(b['paras'])); ok=False; continue
        for i,(x,y) in enumerate(zip(a['paras'],b['paras']),1):
            if nsent(x)!=nsent(y): print(k,f'p{i} cumle EN {nsent(x)} TR {nsent(y)}: {y[:60]}'); ok=False
    for k in tr:
        if k not in en: print(k,'fazla'); ok=False
print('TAMAM' if ok else 'HATA VAR')
