import json,os,glob
songs={}
for f in sorted(glob.glob('../*/*/lyrics.json')):
    d=json.load(open(f,encoding='utf-8')); folder=os.path.dirname(f)
    if d.get('lang')!='en' or not d.get('words') or not os.path.exists(os.path.join(folder,'audio.mp3')): continue
    d['audio_path']='../'+d['lang']+'/'+os.path.basename(folder)+'/audio.mp3'
    songs.setdefault(d['level'],d)
a=open('part_a.html',encoding='utf-8').read().replace('/*DATA*/null/*END*/',json.dumps(songs,ensure_ascii=False))
js=open('part_b.js',encoding='utf-8').read()+open('part_c.js',encoding='utf-8').read()
tail='\n</script>\n</body>\n</html>\n'
open('index.html','w',encoding='utf-8').write(a+js+tail)
open('/tmp/p.js','w',encoding='utf-8').write(a.split('<script>')[1]+js)
print('sarkilar:',list(songs))
