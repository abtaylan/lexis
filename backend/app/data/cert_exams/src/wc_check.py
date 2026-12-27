import json
import re
import sys

w=json.load(open(sys.argv[1]+'/writing.json',encoding='utf-8'))
cjk=re.compile(r"[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]")
for t in w['tasks']:
    x=t['model']; print(t['min_words'], len(cjk.findall(x))+len(cjk.sub(' ',x).split()))
