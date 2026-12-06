# season-10.audio.en.json (s10e01) zaman cizelgesi + cumleler -> timing.js
import json
SENT = [
 "Lexo and Lexa are at their grandfather's house in Istanbul.", "It is a warm morning.", "On the table there is a small blue box.",
 "\"This box is old,\" says Grandfather.", "\"It is for you.\"",
 "Lexa wants to open the box now.", "Lexo wants to eat breakfast first.", "Lexa opens the box.", "Lexo eats a piece of bread.",
 "Inside the box there is a notebook.", "The notebook is very old.", "Its cover is brown and soft.",
 "\"This is my travel notebook,\" says Grandfather.", "\"I wrote it many years ago.\"",
 "Lexo opens the notebook.", "The first page has a drawing of a big boat.", "Under the drawing there is one line: \"Start where two seas meet.\"", "The other pages are empty.", "Many pages are empty!",
 "\"Why are the pages empty?\" asks Lexa.",
 "Grandfather smiles.", "\"I did not finish my notebook.", "Now you can finish it.", "Go to many cities.", "Write one page in every city.\"",
 "Lexo looks at the old map in the box.", "Lexa looks at Grandfather.", "Then they say together, \"Yes!\"",
 "\"Good,\" says Grandfather.", "\"But first, eat your breakfast.\"",
 "Lexo is happy.", "He already has the bread in his hand."]
d = json.load(open('../../kutsal-yolculuk/season-10.audio.en.json'))['s10e01']
tl = [x for x in d['timeline'] if x['kind'] == 'sentence']
assert len(tl) == len(SENT), (len(tl), len(SENT))
lines = [{'text': s, 't0': x['start'], 't1': x['end']} for s, x in zip(SENT, tl)]
js = "(function(){const VT={lines:%s,end:%.3f,audio:%.3f};if(typeof module!=='undefined')module.exports=VT;else globalThis.VT=VT;})();\n" % (json.dumps(lines, ensure_ascii=False), lines[-1]['t1'], d['seconds'])
open('timing.js', 'w', encoding='utf-8').write(js)
print(len(lines), 'lines; audio', d['seconds'])
