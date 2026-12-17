"""Canlı sınav: YDS Almanca 2027/4 (Kasım)."""
from authoring import q, irr, reading, cloze


def V(n, s, ok, ds, ex): return q(n, "vocabulary", s, ok, ds, ex)
def G(n, s, ok, ds, ex): return q(n, "grammar", s, ok, ds, ex)
def S(n, s, ok, ds, ex): return q(n, "sentence_completion", s, ok, ds, ex)
def D(n, s, ok, ds, ex): return q(n, "dialogue", s, ok, ds, ex)
def C(n, s, ok, ds, ex): return q(n, "close_meaning", s, ok, ds, ex)
def P(n, s, ok, ds, ex): return q(n, "paragraph_completion", s, ok, ds, ex)
def T1(n, s, ok, ds, ex): return q(n, "translation_en_tr", s, ok, ds, ex)
def T2(n, s, ok, ds, ex): return q(n, "translation_tr_en", s, ok, ds, ex)


def build():
    o = [
        V(1, "Die Regierung hat beschlossen, neue Maßnahmen zum Schutz der Umwelt zu ----.", "ergreifen", ["schälen", "singen", "mischen", "sticken"], "Önlem almak."),
        V(2, "Nach der langen Krankheit hat der Patient seine Kräfte nur langsam ----.", "wiedererlangt", ["geschrieben", "verschenkt", "gemalt", "verkauft"], "Güç toparlamak."),
        V(3, "Die Studenten haben ihre ---- vor Ablauf der Frist abgegeben.", "Arbeiten", ["Kämme", "Regenschirme", "Laken", "Teppiche"], "Ödevler."),
        V(4, "Die neue Software ermöglicht es, die Daten in wenigen Sekunden zu ----.", "verarbeiten", ["gießen", "nähen", "meißeln", "grüßen"], "Işlemek."),
        V(5, "Er ist ein sehr ---- Sportler: Selbst nach der Verletzung hat er nie aufgehört zu trainieren.", "hartnäckiger", ["fauler", "schüchterner", "zerstreuter", "tollpatschiger"], "Azimli."),
        V(6, "Die Konferenz hatte wichtige ---- auf die öffentliche Debatte.", "Auswirkungen", ["Frisuren", "Mehle", "Suppen", "Brunnen"], "Yansımalar."),
        G(7, "Wenn du aufmerksamer ----, hättest du den Fehler nicht gemacht.", "gewesen wärst", ["bist", "wärest geblieben", "warst", "gewesen bist"], "Üçüncü tip."),
        G(8, "Ich glaube, dass der Zug schon ----.", "abgefahren ist", ["abfahren wird", "abfuhr hat", "abgefahren werden", "abfährt gewesen"], "Geçmiş."),
        G(9, "Der Junge, ---- ich das Buch geliehen habe, hat es verloren.", "dem", ["der", "den", "dessen", "das"], "Ilgi."),
        G(10, "Er versprach uns, dass er am nächsten Tag ----.", "zurückkommen werde", ["zurückkommt gerade", "zurückgekommen sei hat", "zurückkam wird", "zurückkomme war"], "Dolaylı."),
        G(11, "Nachdem er die ganze Nacht ----, war er völlig erschöpft.", "gearbeitet hatte", ["arbeitet", "arbeiten wird", "gearbeitet hat sein", "arbeitete hatte"], "Plusquamperfekt."),
        G(12, "Die Informationen ---- gestern Morgen auf der Webseite veröffentlicht.", "wurden", ["werden", "worden", "sind", "wären"], "Edilgen."),
        G(13, "Ich gehe nicht aus dem Haus, ---- es aufhört zu regnen.", "bis", ["weil", "damit", "während", "sobald nicht"], "Bis."),
        G(14, "Ich hätte gern ein Auto, das wenig Benzin ----.", "verbraucht", ["verbrauchen wird", "verbrauchte hatte", "verbrauchend", "verbraucht wird"], "Belirsiz."),
        G(15, "Er hat seinen Abschluss gemacht, ---- er jahrelang abends gearbeitet hatte.", "nachdem", ["ohne dass", "anstatt", "weil nicht", "bevor"], "Zaman."),
        G(16, "Sie hat ruhiger geantwortet, ---- ich erwartet hatte.", "als", ["wie", "so", "denn", "ob"], "Mukayese."),
    ]
    o += cloze(17, "Schokolade hat in der Schweiz und in Deutschland eine lange Tradition. Im 18. Jahrhundert (17) ---- Kakao noch so teuer, dass ihn nur reiche Familien trinken konnten. Erst die Erfindung neuer Maschinen im 19. Jahrhundert machte es möglich, feste Tafelschokolade (18) ---- herzustellen. Heute essen die Deutschen im Durchschnitt mehr als zehn Kilogramm Schokolade pro Jahr, (19) ---- sie zu den größten Verbrauchern der Welt gehören. Besonders beliebt sind Sorten mit Haselnüssen, (20) ---- viele Hersteller (21) ---- spezielle Rezepte entwickeln.", [
        ("war", ["wurde", "ist", "hatte", "sein"], "Geçmiş."),
        ("billig", ["selten", "kaum", "niemals", "schwer"], "Ucuz."),
        ("sodass", ["obwohl", "weil", "ob", "damit nicht"], "Sonuç."),
        ("weshalb", ["wohin", "woher", "womit nicht", "wofür nicht"], "Bu yüzden."),
        ("immer neue", ["nur alte", "keine", "kaum", "niemals"], "Yeni."),
    ])
    o += cloze(22, "Das Wattenmeer an der Nordseeküste ist ein einzigartiger Lebensraum. Bei Ebbe zieht sich das Wasser weit zurück, (22) ---- der Meeresboden stundenlang trocken liegt. Dann kann man bei geführten Wanderungen Muscheln, Krebse und Würmer entdecken. Millionen Zugvögel nutzen das Gebiet als Rastplatz, (23) ---- es dort reichlich Nahrung gibt. Seit 2009 (24) ---- das Wattenmeer zum Welterbe der UNESCO. Der Klimawandel (25) ---- jedoch den Meeresspiegel, (26) ---- die Küstengebiete langfristig gefährdet sind.", [
        ("sodass", ["weil", "obwohl", "damit nicht", "bevor"], "Sonuç."),
        ("weil", ["obwohl", "damit", "bevor", "falls"], "Neden."),
        ("gehört", ["gehören", "gehörte hat", "gehörend", "gehört wird"], "Şimdiki."),
        ("lässt", ["lassen", "ließ hat", "lässt wird", "gelassen"], "Şimdiki."),
        ("sodass", ["weil", "obwohl", "damit nicht", "bevor"], "Sonuç."),
    ])
    o += [
        S(27, "Obwohl der Weg weit war, ----.", "kamen alle Gäste pünktlich zur Feier", ["blieben alle Gäste zu Hause", "war die Feier schon vorbei", "kam niemand zur Feier", "fuhr man deshalb nicht los"], "Karşıtlık."),
        S(28, "Wenn ich mein Studium beendet habe, ----.", "werde ich eine Stelle im Bereich Forschung suchen", ["habe ich letztes Jahr eine Stelle gesucht", "suchte ich immer ein neues Hobby", "hätte ich früher eine Stelle gesucht", "habe ich das Studium gestern beendet"], "Gelecek."),
        S(29, "Wenn ich von dem Unfall gewusst hätte, ----.", "hätte ich dich sofort angerufen", ["rufe ich dich morgen früh an", "rief ich dich jeden Tag an", "rufe ich dich gleich an", "habe ich dich gestern angerufen"], "Üçüncü tip."),
        S(30, "Um Staus zu vermeiden, ----.", "fahren viele Arbeitnehmer sehr früh am Morgen los", ["wurde die Straße vor Kurzem asphaltiert", "ist das Dorf von Hügeln umgeben", "öffnen die Läden um neun", "kommen im Sommer viele Touristen"], "Amaç."),
        S(31, "Je mehr er trainiert, ----.", "desto besser werden seine Ergebnisse", ["desto weniger läuft er jeden Tag", "desto müder wird er ohne Grund", "desto besser schläft er nachts", "desto häufiger lässt er Training ausfallen"], "Je… desto."),
        S(32, "Wegen des starken Windes ----.", "blieben die Fähren im Hafen", ["war das Meer vollkommen ruhig", "fuhren alle pünktlich ab", "war das Wetter herrlich", "half der Wind den Touristen"], "Sebep."),
        S(33, "Obwohl er ein gutes Gehalt hat, ----.", "kann er nichts sparen", ["hat er viel Geld gespart", "hat er sich deshalb ein Haus gekauft", "ist er mit dem Ergebnis sehr zufrieden", "hat er ein Konto eröffnet"], "Karşıtlık."),
        S(34, "Da das Museum montags geschlossen ist, ----.", "besuchen wir es am Dienstag", ["besuchen wir es am Montagmorgen", "war der Besuch für gestern geplant", "ist das Museum seit vielen Jahren zu", "sind die Karten günstig"], "Sebep."),
        S(35, "Bis er das Problem gelöst hat, ----.", "wird er das Büro nicht verlassen", ["hat er das Büro früh verlassen", "ist sie früher gegangen", "ist die Lösung sehr einfach", "sind alle schon nach Hause gegangen"], "Bis."),
        S(36, "Das Paket, ---- von einem Kurier, kam heute Morgen an.", "geliefert", ["liefernd", "liefern", "liefert", "Lieferung"], "Partizip."),
        T1(37, "Aller Anfang ist schwer.", "Her başlangıç zordur.", ["İyi başlayan işin yarısını bitirir.", "Son her zaman başlangıçtan zordur.", "Başlamak hiç zor değildir.", "İşe geç başlayan yarıda bırakır."], "Atasözü."),
        T1(38, "Die Leitung hat angekündigt, dass die Renovierungsarbeiten nächsten Monat beginnen.", "Yönetim, yenileme çalışmalarının gelecek ay başlayacağını duyurdu.", ["Yönetim yenileme çalışmalarının geçen ay bittiğini duyurdu.", "Çalışanlar yenileme için gelecek ay izin istedi.", "Yönetim yenileme çalışmalarını iptal etti.", "Yenileme çalışmaları duyurulmadan başladı."], "Duyuru."),
        T1(39, "So sehr ich mich auch anstrenge, ich kann mich nicht an seinen Namen erinnern.", "Ne kadar uğraşsam da adını hatırlayamıyorum.", ["Çabaladığım için adını hemen hatırladım.", "Adını hatırlamak için hiç çaba göstermedim.", "Adını hatırlayınca çok sevindim.", "Onun çabasına rağmen adımı hatırlamadı."], "So sehr."),
        T2(40, "Bu bölgede yağmur nadiren yağdığı için tarım zor.", "Da es in dieser Gegend selten regnet, ist die Landwirtschaft schwierig.", ["Da es in dieser Gegend oft regnet, ist die Landwirtschaft leicht.", "Die Landwirtschaft ist schwierig, obwohl es viel regnet.", "Es regnet selten, weil die Landwirtschaft schwierig ist.", "In dieser Gegend hängt die Landwirtschaft nicht vom Regen ab."], "Sebep."),
        T2(41, "Toplantı bitmeden salondan çıkmak istemiyordu.", "Er wollte den Saal nicht vor Ende der Sitzung verlassen.", ["Er wollte den Saal vor der Sitzung verlassen.", "Er verließ den Saal, als die Sitzung zu Ende war.", "Die Sitzung endete, weil er hinausging.", "Er betrat den Sitzungssaal nie."], "Vor."),
        T2(42, "Daha fazla uyusaydım, bu kadar yorgun olmazdım.", "Wenn ich mehr geschlafen hätte, wäre ich nicht so müde.", ["Wenn ich mehr schlafe, werde ich nicht müde sein.", "Ich schlafe mehr, weil ich müde bin.", "Wenn ich mehr schliefe, war ich weniger müde.", "Ich würde auch nicht mehr schlafen, wenn ich müde wäre."], "Karma koşul."),
    ]
    o += reading(43, "Wolfgang Amadeus Mozart wurde 1756 in Salzburg geboren. Sein Vater Leopold, selbst Musiker, erkannte früh die außergewöhnliche Begabung seines Sohnes und unternahm mit ihm und seiner Schwester Konzertreisen durch ganz Europa. Schon mit fünf Jahren komponierte Mozart kleine Stücke. Später zog er nach Wien, wo er Opern wie «Die Hochzeit des Figaro» und «Die Zauberflöte» schuf. Trotz seines Erfolgs hatte er oft Geldsorgen. Mozart starb 1791 im Alter von nur fünfunddreißig Jahren. Sein Requiem blieb unvollendet; es wurde von seinem Schüler fertiggestellt.", [
        ("Wo wurde Mozart geboren?", "In Salzburg", ["In Wien", "In Bonn", "In Prag", "In Leipzig"], "Salzburg."),
        ("Wer förderte sein Talent?", "Sein Vater Leopold", ["Ein Kaiser", "Sein Onkel", "Ein Lehrer in Wien", "Seine Mutter"], "Babası."),
        ("Wie alt war er, als er erste Stücke komponierte?", "Fünf Jahre alt", ["Zwanzig Jahre alt", "Dreißig Jahre alt", "Zwölf Jahre alt", "Fünfzig Jahre alt"], "5 yaş."),
        ("Welche Oper schrieb er?", "Die Zauberflöte", ["Der Freischütz", "Carmen", "Aida", "Fidelio"], "Zauberflöte."),
        ("Wer vollendete sein Requiem?", "Sein Schüler", ["Sein Vater", "Beethoven", "Ein Priester", "Seine Schwester"], "Öğrencisi."),
    ])
    o += reading(48, "Die Brüder Jacob und Wilhelm Grimm wurden 1785 und 1786 in Hanau geboren. Beide studierten Rechtswissenschaft und interessierten sich außerdem für Sprache und Literatur. Von 1812 an veröffentlichten sie die «Kinder- und Hausmärchen», eine Sammlung, die sie bei Erzählerinnen und Erzählern gesammelt hatten. Zu den bekanntesten Geschichten gehören «Hänsel und Gretel», «Aschenputtel» und «Schneewittchen». Die Brüder arbeiteten auch jahrzehntelang an einem Deutschen Wörterbuch, das erst nach ihrem Tod abgeschlossen wurde. Heute sind die Märchen in über hundert Sprachen übersetzt.", [
        ("Wo wurden die Brüder Grimm geboren?", "In Hanau", ["In Kassel", "In Berlin", "In Göttingen", "In Marburg"], "Hanau."),
        ("Was studierten sie?", "Rechtswissenschaft", ["Medizin", "Physik", "Architektur", "Musik"], "Hukuk."),
        ("Ab wann erschienen die Märchen?", "Ab 1812", ["Ab 1500", "Ab 1900", "Ab 1950", "Ab 1650"], "1812."),
        ("Welches Märchen gehört dazu?", "Hänsel und Gretel", ["Das tapfere Schneiderlein von Andersen", "Pinocchio", "Peter Pan", "Aladin"], "Hänsel."),
        ("Woran arbeiteten sie jahrzehntelang?", "An einem Deutschen Wörterbuch", ["An einem Atlas", "An einer Zeitung", "An einer Oper", "An einem Reiseführer"], "Sözlük."),
    ])
    o += reading(53, "Der Kölner Dom ist eine der größten gotischen Kathedralen der Welt. Der Grundstein wurde 1248 gelegt, doch wegen Geldmangels und Kriegen ruhte der Bau jahrhundertelang. Erst 1880 wurde die Kirche vollendet, also nach über sechshundert Jahren. Mit seinen zwei Türmen ist er rund einhundertsiebenundfünfzig Meter hoch und war zeitweise das höchste Gebäude der Welt. Im Zweiten Weltkrieg wurde er mehrfach getroffen, blieb aber stehen. Seit 1996 steht er auf der UNESCO-Welterbeliste. Millionen Menschen besuchen ihn jedes Jahr, und die Restaurierung ist nie ganz abgeschlossen.", [
        ("Wann wurde der Grundstein gelegt?", "1248", ["1880", "1996", "1500", "1900"], "1248."),
        ("Warum ruhte der Bau lange?", "Wegen Geldmangels und Kriegen", ["Wegen eines Brandes", "Wegen fehlenden Steins", "Wegen eines Verbots", "Wegen eines Streits mit Rom"], "Para."),
        ("Wann wurde der Dom vollendet?", "1880", ["1248", "1700", "1945", "1996"], "1880."),
        ("Wie hoch ist er ungefähr?", "Etwa 157 Meter", ["Etwa 10 Meter", "Etwa 50 Meter", "Etwa 500 Meter", "Etwa 30 Meter"], "157 m."),
        ("Was gilt für die Restaurierung?", "Sie ist nie ganz abgeschlossen", ["Sie ist seit 1880 beendet", "Sie hat nie begonnen", "Sie wird verboten", "Sie ist sehr einfach"], "Sürekli."),
    ])
    o += reading(58, "Der Hamburger Hafen ist der größte Seehafen Deutschlands und einer der größten Europas. Er liegt etwa hundert Kilometer von der Nordsee entfernt an der Elbe. Jedes Jahr werden hier viele Millionen Container umgeschlagen. Tausende Schiffe laufen den Hafen an, und rund um den Hafen arbeiten Zehntausende Menschen. Neben dem Güterverkehr ist er auch ein Anziehungspunkt für Touristen, die Hafenrundfahrten machen oder die Speicherstadt besuchen, ein Viertel mit Lagerhäusern aus roten Ziegeln. Wegen der immer größeren Schiffe muss die Elbe regelmäßig vertieft werden, was Umweltschützer kritisch sehen.", [
        ("Wo liegt der Hamburger Hafen?", "An der Elbe", ["Am Rhein", "An der Donau", "An der Isar", "Am Main"], "Elbe."),
        ("Wie weit ist er ungefähr von der Nordsee entfernt?", "Etwa hundert Kilometer", ["Zehn Meter", "Tausend Kilometer", "Zwei Kilometer", "Fünf Kilometer"], "100 km."),
        ("Was wird dort umgeschlagen?", "Container", ["Autos allein", "Nur Kohle", "Nur Getreide", "Nur Öl"], "Konteyner."),
        ("Was ist die Speicherstadt?", "Ein Viertel mit Lagerhäusern aus roten Ziegeln", ["Ein Einkaufszentrum", "Ein Flughafen", "Ein Schloss", "Ein Park"], "Depo."),
        ("Was kritisieren Umweltschützer?", "Das regelmäßige Vertiefen der Elbe", ["Den Tourismus", "Die Hafenrundfahrten", "Die roten Ziegel", "Die Lagerhäuser"], "Derinleştirme."),
    ])
    o += [
        D(63, "— Entschuldige, könntest du die Musik bitte etwas leiser stellen? Ich muss lernen.\n— ----", "Klar, tut mir leid, ich wusste nicht, dass sie dich stört.", ["Musik entstand vor langer Zeit in Griechenland.", "Ja, ich studiere seit zwei Jahren Medizin.", "Das Konzert fand gestern Abend auf dem Platz statt.", "Nein, mein Radio ist zu teuer."], "Rica."),
        D(64, "— Morgen muss ich umziehen und weiß nicht, wie ich das mit den Möbeln machen soll.\n— ----", "Wenn du willst, komme ich nach der Arbeit und helfe dir.", ["Antike Möbel sind sehr teuer.", "Umziehen ist ein Wort lateinischen Ursprungs.", "Meine Wohnung hat zwei Zimmer.", "Ich bin gestern in die Stadt gekommen."], "Yardım."),
        D(65, "— Was für einen Beruf möchtest du später einmal ausüben?\n— ----", "Ich würde gern Ingenieur werden und im Ausland arbeiten.", ["Gestern bin ich früh mit meiner Arbeit fertig geworden.", "Zukunft ist ein Wort mit zwei Silben.", "Die Arbeit wurde schlecht bezahlt.", "Das Ausland ist weit von hier entfernt."], "Meslek."),
        D(66, "— Entschuldigung, wie spät ist es?\n— ----", "Es ist Viertel nach vier.", ["Die Sommerzeit wurde 1916 eingeführt.", "Meine Uhr ist ein Hochzeitsgeschenk.", "Um vier öffnet die Bibliothek.", "Das vierte Stockwerk ist besetzt."], "Saat."),
        D(67, "— Ich habe meine Fahrkarte verloren. Was soll ich tun?\n— ----", "Wende dich sofort an den Schaffner und erkläre, was passiert ist.", ["Der Zug fuhr gestern um zehn Uhr ab.", "Eine Fahrkarte ist ein rechteckiges Stück Papier.", "Ich fahre immer mit dem Bus.", "Der Bahnhof wurde 1900 gebaut."], "Bilet."),
        C(68, "Er hatte kaum Zeit, sich von allen zu verabschieden, bevor er abreiste.", "Er verabschiedete sich in Eile von allen, bevor er abreiste.", ["Er hatte viel Zeit, sich von allen zu verabschieden.", "Er reiste nicht ab, weil er sich verabschiedete.", "Er vergaß abzureisen.", "Er verabschiedete sich nach der Abreise von allen."], "Kaum."),
        C(69, "Ich habe von diesem Lärm die Nase voll.", "Dieser Lärm geht mir auf die Nerven.", ["Dieser Lärm gefällt mir sehr.", "Ich möchte mehr Lärm hören.", "Ich höre überhaupt keinen Lärm.", "Der Lärm ist längst vorbei."], "Bıktım."),
        C(70, "Diese Nachricht hat uns die Sprache verschlagen.", "Diese Nachricht hat uns sehr überrascht.", ["Diese Nachricht hat uns gleichgültig gelassen.", "Diese Nachricht hat uns einschlafen lassen.", "Diese Nachricht war völlig vorhersehbar.", "Wir haben diese Nachricht nie gehört."], "Şaşkın."),
        C(71, "Vorbehaltlich unvorhergesehener Ereignisse kommen wir vor Mittag an.", "Wenn nichts Besonderes passiert, kommen wir vor Mittag an.", ["Wir kommen sicher nach Mittag an.", "Wir sind gestern am Mittag angekommen.", "Wir kommen nur an, wenn es Probleme gibt.", "Wir kommen nicht vor dem Abend an."], "Vorbehaltlich."),
        P(72, "Pralinen sind ein sehr beliebtes Geschenk. ---- Deshalb verschenken viele sie zu Festen und Geburtstagen.", "Sie schmecken süß und halten sich lange.", ["Berge sind im Winter mit Schnee bedeckt.", "Flugzeuge starten auf sehr langen Bahnen.", "Manche Maler benutzen Ölfarben.", "Bibliotheken sind sonntags geschlossen."], "Hediye."),
        P(73, "Viele Menschen ziehen in der Stadt das Fahrrad dem Auto vor. ---- Deshalb bauen viele Gemeinden Radwege.", "Es erlaubt, sich ohne Abgase und ohne Stau fortzubewegen.", ["Antike Fahrräder werden im Museum ausgestellt.", "Profiradfahrer reisen viel.", "Gummi wird aus manchen Pflanzen gewonnen.", "Der Helm ist nur für Kinder Pflicht."], "Bisiklet."),
        P(74, "Die Gebärdensprache ist eine echte Sprache mit eigener Grammatik. ---- Deshalb ist es wichtig, sie auch in Schulen zu unterrichten.", "Sie ermöglicht Gehörlosen, vollständig mit anderen zu kommunizieren.", ["Viele Musiker spielen mehrere Instrumente.", "Mobiltelefone werden immer dünner.", "Manche Bücher haben feste Einbände.", "Das Theater gibt es seit vielen Jahrhunderten."], "İşaret dili."),
        P(75, "Städte mit vielen Bäumen sind im Sommer kühler. ---- Deshalb raten Stadtplaner dazu, mehr Grün zu pflanzen.", "Die Kronen spenden Schatten und kühlen die Luft.", ["Die Busse fahren morgens häufiger.", "Gärtner arbeiten im Frühling.", "Pizza wird in Holzöfen gebacken.", "Einige Straßen sind Fußgängerzonen."], "Ağaç."),
        irr(76, ["Dunkle Schokolade enthält viel Kakao.", "Der Kakao stammt von Pflanzen aus Mittelamerika.", "Museen bewahren Werke von hohem Wert auf.", "Die Azteken tranken ihn als bittere Flüssigkeit.", "Heute wird er vor allem in Westafrika angebaut."], 3, "(III) müze."),
        irr(77, ["Fledermäuse sind die einzigen Säugetiere, die fliegen können.", "Nachts orientieren sie sich mit Ultraschall.", "Viele Arten ernähren sich von Insekten.", "Wörterbücher sammeln die Wörter einer Sprache.", "Den Tag verbringen sie kopfüber hängend."], 4, "(IV) sözlük."),
        irr(78, ["Die Fotografie entstand im 19. Jahrhundert.", "Die ersten Bilder erforderten lange Belichtungszeiten.", "Im Frühling werden die Tage länger.", "Heute fotografieren fast alle mit dem Handy.", "Moderne Kameras sind viel schneller."], 3, "(III) mevsim."),
        irr(79, ["Der Marathon ist etwa zweiundvierzig Kilometer lang.", "Sein Name erinnert an eine Ebene im alten Griechenland.", "Er wird meist auf der Straße gelaufen.", "Heiße Schokolade ist ein Wintergetränk.", "Jedes Jahr nehmen Tausende Menschen teil."], 4, "(IV) çikolata."),
        irr(80, ["Kupfer leitet Strom sehr gut.", "Deshalb wird es in Elektrokabeln verwendet.", "Tulpen blühen im Frühling.", "Es ist außerdem korrosionsbeständig.", "Es lässt sich leicht verarbeiten und recyceln."], 3, "(III) lale."),
    ]
    return o
