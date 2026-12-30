import json,os,textwrap
from PIL import Image,ImageDraw,ImageFont
S=json.load(open('schedule.json'));base='..'
LV={'A1':'Beginner','A2':'Elementary','B1':'Intermediate','B2':'Upper-Intermediate','C1':'Advanced','C2':'Proficient'}
TH={'karadeniz-ege':('Black Sea & Aegean','Turkey, Black Sea, Aegean, nostalgia, homesick songs'),
'anadolu-hasret':('Anatolia','Anatolia, Turkey, longing, hasret songs'),
'balkan-kafkasya':('Balkans & Caucasus','Balkans, Bosnia, Caucasus, homeland songs'),
'turkistan-ipek-yolu':('Turkestan & the Silk Road','East Turkestan, Silk Road, Uyghur, Central Asia'),
'gazze-filistin-yemen-sudan':('Gaza, Palestine, Yemen & Sudan','Gaza, Palestine, Yemen, Sudan, peace songs'),
'iman-dua-hac':('Faith, Prayer & Hajj','faith, dua, prayer, Hajj, spiritual songs'),
'peygamberimiz-medine':('the Prophet & Medina','Prophet Muhammad, Medina, seerah songs'),
'multeci-umut':('Refugees & Hope','refugees, migration, hope, resilience songs')}
F=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf',s)
out=[]
for e in S:
    d=f"{base}/en/{e['id']}";L=json.load(open(d+'/lyrics.json'))
    t=L['title'];lv=e['level'];lines=[x['text'] for x in L['lines']]
    words=[];[words.append(w) for x in L['lines'] for w in x.get('target_words',[]) if w.lower() not in [v.lower() for v in words] and len(w)>3]
    th,kw=TH[e['slug']]
    desc=f"""🎵 "{t}" – learn English with songs ({lv} · {LV[lv]})

An original song for English learners at CEFR level {lv}. Sing along, read the lyrics line by line and pick up new vocabulary naturally. Theme: {th}.

📚 Key words in this song: {', '.join(words[:12])}

🎧 How to practice
1. Listen once without reading.
2. Listen again and read the lyrics.
3. Sing along and repeat the key words.

📝 Lyrics
"""+"\n".join(lines)+f"""

🌍 More songs for {lv} learners and the full playlist: {e['playlist']}
Learn more with Lexis – the language learning app: https://lexiswords.com

ℹ️ This song and its visuals were created with AI tools (music: Suno; lyrics: original, written for Lexis).

#LearnEnglish #EnglishSongs #{lv}English"""
    tags=['learn english with songs','english songs','learn english','english lyrics',f'{lv} english',f'{LV[lv].lower()} english','english vocabulary','sing along english','english listening practice','learn english through music',t.lower(),'Lexis','lexis app','english for beginners' if lv in('A1','A2') else 'english practice','ESL songs','CEFR']+[k.strip().lower() for k in kw.split(',')]
    tg=[];n=0
    for x in tags:
        if x not in tg and n+len(x)+1<480:tg.append(x);n+=len(x)+1
    im=Image.open(f"covers/{e['slug']}.png").convert('RGB');w,h=im.size
    im=im.crop((0,0,w,int(w*9/16)) if h>=w*9/16 else (0,0,w,h)).resize((1280,720),Image.LANCZOS)
    ov=Image.new('RGBA',im.size,(0,0,0,0));od=ImageDraw.Draw(ov)
    for y in range(280,720):od.line([(0,y),(1280,y)],fill=(0,0,0,int(215*(y-280)/440)))
    im=Image.alpha_composite(im.convert('RGBA'),ov);dr=ImageDraw.Draw(im)
    fs=118
    while True:
        wr=textwrap.wrap(t.upper(),width=max(8,int(1180/(fs*0.62))))
        if len(wr)<=2 or fs<70:break
        fs-=8
    y=700-len(wr)*(fs+8)-70
    for ln in wr:
        dr.text((60,y),ln,font=F(fs),fill='white',stroke_width=6,stroke_fill='black');y+=fs+8
    dr.text((62,640),'LEARN ENGLISH WITH SONGS',font=F(38),fill='#FFD54A',stroke_width=3,stroke_fill='black')
    dr.rounded_rectangle((50,40,230,130),20,fill='#E53935');dr.text((140,85),lv,font=F(64),fill='white',anchor='mm')
    fn=f"thumbs2/{e['n']:02d}-{e['id']}.jpg";im.convert('RGB').save(fn,quality=88)
    out.append(dict(n=e['n'],id=e['id'],title=t,desc=desc,tags=tg,thumb=fn,size=os.path.getsize(fn)))
json.dump(out,open('meta56.json','w'),ensure_ascii=False,indent=1)
print(len(out),max(o['size'] for o in out),len(max(out,key=lambda o:len(o['desc']))['desc']))
