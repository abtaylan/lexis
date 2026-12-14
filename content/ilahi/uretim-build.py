import re,sys,unicodedata,os
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'SOZLER-INCELEME.md'),encoding='utf-8').read()
parts=re.split(r'\n(?=## \d{3} · )',src)
songs={}
def slug(s):
    s=s.replace('ı','i').replace('İ','I')
    s=unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+','-',s).strip('-')
for p in parts:
    m=re.match(r'## (\d{3}) · (.+?) · (A1|A2|B1|B2|C1|C2) · \*(.+?)\*',p)
    if not m: continue
    n,en,lvl,tr=m.groups()
    secs=[];cur=None
    for line in p.split('\n'):
        h=re.match(r'\*\*\[(.+?)\]\*\*',line)
        if h: cur=[h.group(1),[]];secs.append(cur);continue
        if line.startswith('- ') and cur and '‖' in line:
            a,b=line[2:].split('‖',1);cur[1].append((a.strip(),b.strip()))
    songs[n]=(en,tr,lvl,secs)
def build(secs,idx,tags):
    d={}
    order=[]
    for name,lines in secs:
        d.setdefault(name,[]).append([l[idx] for l in lines]);order.append(name)
    chorus=d['Nakarat'][0]
    out=[]
    def sec(tag,lines): out.append(f'[{tag}]\n'+'\n'.join(lines))
    if 'Intro' in d: sec('Intro',d['Intro'][0])
    vs=[k for k in order if k.startswith('Kıta')]
    for i,k in enumerate(vs,1):
        sec(f'Verse {i}',d[k][0]); sec('Chorus',chorus)
    if 'Köprü' in d: sec('Bridge',d['Köprü'][0]); sec('Chorus',chorus)
    sec('Chorus',chorus)
    if 'Outro' in d: sec('Outro',d['Outro'][0])
    out.append('[Fade out]')
    return '\n\n'.join(out)
if __name__=='__main__':
    lo,hi=int(sys.argv[1]),int(sys.argv[2])
    skip={'003','041','061'}
    root=os.path.dirname(os.path.abspath(__file__))
    for l in('en','tr'): os.makedirs(os.path.join(root,l,'sozler'),exist_ok=True)
    for n in sorted(songs):
        if not lo<=int(n)<=hi or n in skip: continue
        en,tr,lvl,secs=songs[n]
        names=[s[0] for s in secs]
        bad=[x for x in names if not(x in('Intro','Nakarat','Köprü','Outro') or x.startswith('Kıta'))]
        e=build(secs,0,0);t=build(secs,1,0)
        open(os.path.join(root,'en','sozler',f'{n}-{slug(en)}.txt'),'w',encoding='utf-8').write(e+'\n')
        open(os.path.join(root,'tr','sozler',f'{n}-{slug(tr)}.txt'),'w',encoding='utf-8').write(t+'\n')
        nl=len([l for l in e.split('\n') if l.strip()])
        print(n,en,'|',tr,'| kıta',sum(1 for x in names if x.startswith('Kıta')),'satır',nl,'extra',bad)
