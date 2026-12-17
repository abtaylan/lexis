"""Canlı sınav: YDS Almanca 2027/3 (Ağustos)."""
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
        V(1, "Der Koch hat beschlossen, die Speisekarte durch vegetarische Gerichte zu ----.", "bereichern", ["verrosten", "verschlucken", "ersticken", "stottern"], "Zenginleştirmek."),
        V(2, "Nach monatelangen Ermittlungen konnte die Polizei den Täter ----.", "festnehmen", ["beglückwünschen", "anbauen", "weben", "zeichnen"], "Yakalamak."),
        V(3, "Die Anwohner wurden die ganze Nacht durch den Baulärm ----.", "gestört", ["belohnt", "beklatscht", "ernährt", "gekleidet"], "Rahatsız."),
        V(4, "Dieses Projekt erfordert viel Geduld und ----.", "Ausdauer", ["Duft", "Regal", "Vorhang", "Gürtel"], "Azim."),
        V(5, "Die Reisenden mussten den Flug wegen des Schneesturms ----.", "stornieren", ["pfeifen", "polieren", "pfropfen", "dünsten"], "İptal."),
        V(6, "Diese Gegend ist besonders ---- für ihre Weinberge und historischen Burgen.", "berühmt", ["verachtet", "vergessen", "gemieden", "verspottet"], "Ünlü."),
        G(7, "Wenn wir den Zug um acht genommen ----, wären wir pünktlich angekommen.", "hätten", ["haben", "hatten", "würden", "wären"], "Üçüncü tip."),
        G(8, "Es ist möglich, dass der Direktor unseren Vorschlag morgen ----.", "annimmt", ["annehmen wird hat", "angenommen hat", "annahm hatte", "annehmend"], "Olasılık."),
        G(9, "Die Menschen, ---- ich gestern kennengelernt habe, arbeiten in derselben Firma.", "die", ["denen", "deren", "dem", "der"], "Ilgi."),
        G(10, "Während ich das Abendessen ----, sah mein Bruder fern.", "zubereitete", ["zubereiten", "zubereitet hatte", "zubereiten werde", "zubereitend"], "Eşzamanlı."),
        G(11, "Sie bedauert, das Studium im Ausland nicht ---- zu haben.", "fortgesetzt", ["fortsetzen", "fortsetzt", "fortgesetzte", "fortsetzend"], "Geçmiş mastar."),
        G(12, "Dieses Bild ---- im 18. Jahrhundert von einem unbekannten Künstler gemalt.", "wurde", ["wird", "worden", "ist", "wären"], "Edilgen."),
        G(13, "Es freut mich, dass ihr uns ---- besucht habt.", "endlich", ["niemals", "kaum", "fast nie", "nirgends"], "Zarf."),
        G(14, "Er arbeitet viel, ---- er sich sein Studium selbst bezahlen kann.", "damit", ["obwohl", "weil nicht", "wenn", "während"], "Amaç."),
        G(15, "Sie hat das Fenster offen gelassen, ---- sich zu erkälten.", "ohne", ["um", "statt", "damit", "außer"], "Ohne zu."),
        G(16, "Von den besuchten Städten hat mir Straßburg ---- am besten gefallen.", "am", ["der", "den", "dem", "das"], "Üstünlük."),
    ]
    o += cloze(17, "Der Karneval in Köln gehört zu den größten Straßenfesten Deutschlands. Schon im Mittelalter (17) ---- die Menschen vor der Fastenzeit noch einmal kräftig. Heute beginnt die «fünfte Jahreszeit» offiziell am elften November um elf Uhr elf. Höhepunkt ist der Rosenmontagszug, (18) ---- Hunderttausende Zuschauer am Straßenrand stehen. Die Teilnehmer werfen Süßigkeiten in die Menge, (19) ---- die Kinder besonders freuen. Viele Kölner verkleiden sich, (20) ---- sie sich mit ihrer Stadt (21) ---- verbunden fühlen.", [
        ("feierten", ["feiern", "gefeiert", "feierte hatte", "feierst"], "Geçmiş."),
        ("bei dem", ["in der", "auf die", "zu den", "mit der"], "Ilgi."),
        ("worüber", ["wohin", "woher", "womit nicht", "wofür nicht"], "Ilgi."),
        ("weil", ["obwohl", "damit nicht", "bevor", "falls"], "Neden."),
        ("eng", ["kaum", "schwach", "niemals", "wenig"], "Sıkı."),
    ])
    o += cloze(22, "Der Schwarzwald ist für seine Kuckucksuhren bekannt. Die ersten Uhren dieser Art wurden im 18. Jahrhundert (22) ---- Bauern hergestellt, die im Winter ein zusätzliches Einkommen brauchten. Im Inneren der Uhr sitzt ein kleiner Vogel, (23) ---- zu jeder vollen Stunde herausspringt und ruft. Heute (24) ---- die Uhren in alle Welt exportiert, (25) ---- die Produktion nach wie vor in Handarbeit erfolgt. Viele Touristen besuchen die Werkstätten, (26) ---- sie die Herstellung aus der Nähe sehen können.", [
        ("von", ["mit", "zu", "bei dem", "nach dem"], "Edilgen fail."),
        ("der", ["den", "dem", "dessen", "die"], "Ilgi."),
        ("werden", ["wird", "wurde", "worden", "geworden"], "Edilgen."),
        ("obwohl", ["weil", "damit", "sodass nicht", "bevor"], "Karşıtlık."),
        ("damit", ["obwohl", "weil", "ohne", "als"], "Amaç."),
    ])
    o += [
        S(27, "Obwohl er noch sehr jung war, ----.", "leitete er schon ein kleines Unternehmen", ["war er zu jung zum Arbeiten", "hatte er noch nie gearbeitet", "blieb er gestern bei den Eltern", "deshalb verließ er die Schule"], "Karşıtlık."),
        S(28, "Sobald die Ergebnisse veröffentlicht werden, ----.", "teilen wir sie den Bewerbern mit", ["haben wir sie gestern mitgeteilt", "teilten wir sie jede Woche mit", "hätten wir sie früher mitgeteilt", "wurden sie im letzten Jahr mitgeteilt"], "Gelecek."),
        S(29, "Wenn er die Wahrheit gewusst hätte, ----.", "hätte er den Vertrag nie unterschrieben", ["wird er den Vertrag nie unterschreiben", "unterschreibt er den Vertrag gestern", "würde er heute Abend unterschreiben", "unterschreibt er den Vertrag morgen"], "Üçüncü tip."),
        S(30, "Um die Luftverschmutzung zu verringern, ----.", "hat die Stadt den Verkehr in der Innenstadt begrenzt", ["liegt die Stadt direkt am Meer", "mögen die Bürger Volksfeste", "wurde der Bürgermeister in einem Dorf geboren", "schließen die Läden um sieben"], "Amaç."),
        S(31, "Trotz seiner großen Anstrengungen ----.", "gelang es ihm nicht, die Jury zu überzeugen", ["überzeugte er alle Mitglieder", "gewann er den Preis, weil er viel arbeitete", "war die Jury sehr zufrieden", "erhielt er dafür den Preis"], "Karşıtlık."),
        S(32, "Falls das Wetter nicht gut wird, ----.", "wird der Ausflug aufs Land abgesagt", ["fand der Ausflug gestern statt", "fahren wir bestimmt ans Meer", "war es letzte Woche sehr heiß", "spielen die Kinder seit morgens draußen"], "Koşul."),
        S(33, "Kaum war er angekommen, ----.", "rief der Direktor das ganze Team zusammen", ["war die Sitzung gestern sehr lang", "lagen die Unterlagen im blauen Schrank", "ist der Kaffee in diesem Viertel teurer", "schließt der Saal normalerweise um acht"], "Hemen."),
        S(34, "Da niemand den Weg kannte, ----.", "fragten wir einen Passanten nach der Richtung", ["fanden wir den Weg gestern ohne Karte", "ist der Weg hundert Kilometer lang", "reist niemand gern", "kannte der Passant die ganze Stadt"], "Sebep-sonuç."),
        S(35, "Je weniger er schläft, ----.", "desto müder ist er tagsüber", ["desto besser ruht er bei der Arbeit", "desto mehr schläft er nachts", "desto erfolgreicher ist er im Studium", "desto ruhiger fühlt er sich"], "Je… desto."),
        S(36, "Die Kinder, vom Spiel ----, gingen nach Hause.", "müde", ["ermüden", "Müdigkeit", "ermüdet wird", "müdend"], "Sıfat."),
        T1(37, "Vorsicht ist besser als Nachsicht.", "Önlem almak, hoşgörü göstermekten daha iyidir.", ["Hoşgörü, önlemden her zaman daha iyidir.", "Dikkatli olmak hiç gerekmez.", "Önlem almak için pişman olmak gerekir.", "Önlem de hoşgörü de gereksizdir."], "Atasözü."),
        T1(38, "Er musste wegen gesundheitlicher Probleme auf die Reise verzichten.", "Sağlık sorunları nedeniyle yolculuktan vazgeçmek zorunda kaldı.", ["Sağlık sorunu olduğu için yolculuğa çıkmaya karar verdi.", "Yolculuktan vazgeçince sağlık sorunları başladı.", "Yolculuk sağlık sorunlarını çözdü.", "Sağlığı iyi olduğundan yolculuğa gitmek istedi."], "Verzichten."),
        T1(39, "Das im letzten Jahr eröffnete Museum zieht schon jetzt Tausende Besucher an.", "Geçen yıl açılan müze şimdiden binlerce ziyaretçi çekiyor.", ["Müze geçen yıl kapandığı için ziyaretçi çekemiyor.", "Binlerce ziyaretçi müzeyi gelecek yıl açacak.", "Müze ziyaretçiler çekildiği için geçen yıl açıldı.", "Müzeyi açan kişi her yıl binlerce ziyaretçi bekliyor."], "Partizip."),
        T2(40, "Bu hafta sonu hava çok güzel olacağı için pikniğe gideceğiz.", "Wir machen dieses Wochenende ein Picknick, weil das Wetter sehr schön sein wird.", ["Wir haben gestern ein Picknick gemacht, weil das Wetter schön war.", "Das Wetter wird schön, aber wir machen kein Picknick.", "Wir machen ein Picknick, obwohl das Wetter schlecht wird.", "Das Picknick wird dem schönen Wetter entgegengehen."], "Gelecek."),
        T2(41, "Kitabı bitirir bitirmez sana vereceğim.", "Sobald ich das Buch zu Ende gelesen habe, gebe ich es dir.", ["Sobald ich das Buch beendet habe, habe ich es dir gestern gegeben.", "Wenn du das Buch beendest, gibst du es mir.", "Ich gab dir das Buch, als ich es beendete.", "Ich gebe dir das Buch nicht, bevor du es beendest."], "Sobald."),
        T2(42, "Bu şehirde yaşayanların çoğu işe bisikletle gidiyor.", "Die meisten Menschen, die in dieser Stadt leben, fahren mit dem Fahrrad zur Arbeit.", ["Wenige Menschen in dieser Stadt fahren Fahrrad.", "Diese Stadt lebt mit den meisten Fahrrädern.", "Die Leute lebten in der Stadt, wo das Fahrrad zur Arbeit fährt.", "Die meisten Fahrräder der Stadt fahren zu den Leuten."], "Die meisten."),
    ]
    o += reading(43, "Wilhelm Conrad Röntgen wurde 1845 in Lennep, heute ein Stadtteil von Remscheid, geboren. Er studierte Physik in Zürich und wurde später Professor in Würzburg. Im November 1895 entdeckte er dort zufällig eine unbekannte Strahlung, die durch Papier und sogar durch menschliches Gewebe dringen konnte. Er nannte sie X-Strahlen. Bald konnten Ärzte damit Knochenbrüche sichtbar machen, ohne den Körper zu öffnen. 1901 erhielt Röntgen den ersten Nobelpreis für Physik. Sein Patent ließ er nicht schützen, damit alle Menschen von der Entdeckung profitieren konnten.", [
        ("Wo wurde Röntgen geboren?", "In Lennep", ["In Würzburg", "In Zürich", "In Berlin", "In München"], "Lennep."),
        ("Wo wurde er später Professor?", "In Würzburg", ["In Bonn", "In Wien", "In Leipzig", "In Hamburg"], "Würzburg."),
        ("Was entdeckte er 1895?", "Eine unbekannte Strahlung", ["Ein neues Metall", "Einen Planeten", "Ein Heilmittel", "Ein Gas"], "Işın."),
        ("Wofür nutzten Ärzte die Strahlung?", "Um Knochenbrüche sichtbar zu machen", ["Um Medikamente herzustellen", "Um Wasser zu reinigen", "Um Fieber zu messen", "Um Operationen zu ersetzen"], "Kemik."),
        ("Was erhielt er 1901?", "Den ersten Nobelpreis für Physik", ["Den Literaturnobelpreis", "Ein Patent", "Ein Haus", "Einen Lehrstuhl in Zürich"], "Nobel."),
    ])
    o += reading(48, "Das Oktoberfest in München findet seit 1810 statt. Damals feierte man die Hochzeit des bayerischen Kronprinzen Ludwig mit Prinzessin Therese, und die Bürger der Stadt waren zu einem großen Pferderennen auf der Wiese eingeladen. Diese Wiese heißt noch heute «Theresienwiese». Das Fest dauert inzwischen etwa sechzehn bis achtzehn Tage und beginnt im September. Jedes Jahr kommen mehrere Millionen Besucher aus aller Welt. Sie genießen Bier, Brezeln und Hendl in riesigen Festzelten. Die Veranstalter achten zunehmend auf Sicherheit und Nachhaltigkeit.", [
        ("Seit wann gibt es das Oktoberfest?", "Seit 1810", ["Seit 1910", "Seit 1610", "Seit 1960", "Seit 1500"], "1810."),
        ("Was wurde damals gefeiert?", "Eine königliche Hochzeit", ["Ein Sieg im Krieg", "Ein Erntefest", "Ein Stadtjubiläum", "Ein Weinfest"], "Düğün."),
        ("Wie heißt die Festwiese?", "Theresienwiese", ["Ludwigswiese", "Kronenwiese", "Marktwiese", "Bierwiese"], "Theresienwiese."),
        ("Wann beginnt das Fest?", "Im September", ["Im Januar", "Im Dezember", "Im Mai", "Im Juli"], "Eylül."),
        ("Worauf achten die Veranstalter zunehmend?", "Auf Sicherheit und Nachhaltigkeit", ["Auf Werbung", "Auf Ticketpreise", "Auf Feuerwerk", "Auf Reiten"], "Güvenlik."),
    ])
    o += reading(53, "Johann Sebastian Bach wurde 1685 in Eisenach geboren und gehört zu den größten Komponisten der Musikgeschichte. Schon als Kind verlor er beide Eltern und wuchs bei seinem älteren Bruder auf. Später arbeitete er als Organist und Kapellmeister an verschiedenen Orten, unter anderem in Weimar, Köthen und Leipzig. In Leipzig war er fast dreißig Jahre lang Kantor an der Thomaskirche. Zu seinen berühmtesten Werken zählen die Brandenburgischen Konzerte und die Matthäus-Passion. Zu Lebzeiten war er vor allem als Orgelspieler bekannt; seine Kompositionen wurden erst im 19. Jahrhundert richtig gewürdigt. Er starb 1750 in Leipzig.", [
        ("Wo wurde Bach geboren?", "In Eisenach", ["In Leipzig", "In Weimar", "In Köthen", "In Wien"], "Eisenach."),
        ("Bei wem wuchs er auf?", "Bei seinem älteren Bruder", ["Bei einem Onkel", "Bei Mönchen", "Bei einem Lehrer", "Bei den Großeltern"], "Abisi."),
        ("Wo war er fast dreißig Jahre Kantor?", "An der Thomaskirche in Leipzig", ["In Weimar", "In Köthen", "In Berlin", "In Dresden"], "Leipzig."),
        ("Was gehört zu seinen Werken?", "Die Matthäus-Passion", ["Die Mondscheinsonate", "Die Zauberflöte", "Der Ring des Nibelungen", "Die Vier Jahreszeiten"], "Matthäus."),
        ("Wann wurden seine Kompositionen richtig gewürdigt?", "Im 19. Jahrhundert", ["Zu Lebzeiten", "Im 17. Jahrhundert", "Im 12. Jahrhundert", "Im Jahr 1700"], "19. yy."),
    ])
    o += reading(58, "Die Hanse war ein Bund von Kaufleuten und Städten im Norden Europas, der vom 13. bis zum 17. Jahrhundert große Bedeutung hatte. Zu den wichtigsten Mitgliedern gehörten Lübeck, Hamburg und Bremen. Die Hansekaufleute handelten mit Holz, Fisch, Salz, Getreide und Tuch und schützten sich gegenseitig vor Piraten und Willkür. Sie unterhielten Handelsniederlassungen von London bis Nowgorod. Mit dem Aufstieg der Nationalstaaten und neuen Handelswegen verlor die Hanse an Macht. Noch heute tragen einige Städte den Titel «Hansestadt», und das Erbe der Hanse ist in alten Kaufmannshäusern zu sehen.", [
        ("Was war die Hanse?", "Ein Bund von Kaufleuten und Städten", ["Ein Königreich", "Ein Ritterorden", "Eine Universität", "Ein Kloster"], "Birlik."),
        ("Welche Stadt gehörte dazu?", "Lübeck", ["München", "Stuttgart", "Dresden", "Nürnberg"], "Lübeck."),
        ("Womit handelten die Kaufleute?", "Mit Holz, Fisch und Salz", ["Mit Computern", "Mit Gewürzen aus Amerika", "Mit Autos", "Mit Edelsteinen allein"], "Mallar."),
        ("Warum verlor die Hanse an Macht?", "Wegen der Nationalstaaten und neuer Handelswege", ["Wegen eines Erdbebens", "Wegen fehlender Schiffe", "Wegen eines Verbots", "Wegen einer Krankheit"], "Çöküş."),
        ("Was erinnert heute an die Hanse?", "Der Titel «Hansestadt»", ["Eine Währung", "Ein Feiertag", "Eine Sprache", "Eine Zeitung"], "Unvan."),
    ])
    o += [
        D(63, "— Haben Sie für heute Abend einen Tisch reserviert?\n— ----", "Ja, auf den Namen Müller, für vier Personen um acht Uhr.", ["Nein, das Restaurant wurde vor zehn Jahren geschlossen.", "Ja, der Tisch ist aus Eichenholz.", "Die Speisekarte ändert sich oft je nach Jahreszeit.", "Reservieren ist ein Wort lateinischen Ursprungs."], "Rezervasyon."),
        D(64, "— Ich bekomme diese Tür nicht auf.\n— ----", "Versuch mal, den Schlüssel in die andere Richtung zu drehen.", ["Die Tür wurde letztes Jahr blau gestrichen.", "Ich bin in einem Haus auf dem Land geboren.", "Du hast sehr schöne Vorhänge im Wohnzimmer.", "Schlüssel verkauft der Eisenwarenladen nebenan."], "Öneri."),
        D(65, "— Wie wird das Wetter morgen deiner Meinung nach?\n— ----", "Laut Vorhersage regnet es den ganzen Vormittag.", ["Gestern schien am Strand eine herrliche Sonne.", "Ich nehme einen Kaffee ohne Zucker, danke.", "Das Wetter war schon immer ein philosophisches Thema.", "Morgen ist ein Wort lateinischen Ursprungs."], "Hava."),
        D(66, "— Wie viel kostet die Fahrkarte nach Bremen?\n— ----", "Vierzig Euro in der zweiten Klasse und sechzig in der ersten.", ["Bremen ist eine Stadt mit berühmten Stadtmusikanten.", "Der Zug fuhr gestern um zwölf Uhr vom Bahnhof ab.", "Die Fahrkarte wurde auf weißes Papier gedruckt.", "Ich reise nicht gern ohne meine Freunde."], "Fiyat."),
        D(67, "— Entschuldigung, ist dieser Platz noch frei?\n— ----", "Ja, bitte, setzen Sie sich ruhig.", ["Nein, der Rathausplatz ist wunderschön.", "Ja, ich habe ihn gestern auf dem Markt gekauft.", "Ich bin nur am Sonntagnachmittag frei.", "Dieser Ort stammt aus dem 17. Jahrhundert."], "Nazik."),
        C(68, "Erst als er seine Arbeit verlor, erkannte er den Wert einer Stelle.", "Er erkannte den Wert der Arbeit erst nach dem Verlust.", ["Er erkannte den Wert der Arbeit, bevor er sie verlor.", "Er verlor die Arbeit, weil er alles erkannt hatte.", "Er hat den Wert der Arbeit nie begriffen.", "Er fand die Arbeit dank seiner Einsicht wieder."], "Erst als."),
        C(69, "Er hat nicht versäumt, sich für die Hilfe zu bedanken.", "Er hat sich bestimmt für die Hilfe bedankt.", ["Er hat vergessen, sich für die Hilfe zu bedanken.", "Er brauchte ihre Hilfe nicht.", "Er hat sie für die Hilfe kritisiert.", "Er lehnte ihre Hilfe höflich ab."], "Nicht versäumen."),
        C(70, "Nichts wird mich davon abhalten, meinen Traum zu verwirklichen.", "Ich werde meinen Traum verwirklichen, egal was passiert.", ["Ich gebe meinen Traum wegen der Hindernisse auf.", "Mein Traum wird nie in Erfüllung gehen.", "Man hat mir verboten, meinen Traum zu verwirklichen.", "Ich träume davon, nichts mehr zu tun."], "Kararlılık."),
        C(71, "Außer Paul haben alle Schüler die Prüfung bestanden.", "Nur Paul hat die Prüfung nicht bestanden.", ["Nur Paul hat die Prüfung bestanden.", "Niemand hat die Prüfung bestanden.", "Paul hat alle Prüfungen korrigiert.", "Alle sind durchgefallen, auch Paul."], "Außer."),
        P(72, "Regelmäßige Bewegung ist gut für die Gesundheit. ---- Außerdem hilft sie, besser zu schlafen und Stress abzubauen.", "Sport stärkt das Herz und die Muskeln.", ["Stadien liegen oft am Stadtrand.", "T-Shirts sind im Sommer teurer.", "Fußball spielt man elf gegen elf.", "Karten werden im Internet verkauft."], "Spor."),
        P(73, "Früher brauchten Briefe Tage, bis sie ankamen. ---- Heute erreicht eine elektronische Nachricht den Empfänger in Sekunden.", "Der technische Fortschritt hat die Kommunikation völlig verändert.", ["Viele Briefmarken sind selten und teuer.", "Briefträger beginnen ihre Runde früh.", "Briefpapier gibt es in vielen Farben.", "Umschläge werden mit Klebstoff verschlossen."], "Teknoloji."),
        P(74, "In manchen Städten schließen die Bibliotheken früh am Abend. ---- Deshalb fordern Studierende längere Öffnungszeiten.", "Das erschwert das Lernen für alle, die keinen anderen ruhigen Ort haben.", ["Seltene Bücher werden in einem Sonderraum aufbewahrt.", "Vielen Bibliothekaren gefällt Poesie.", "Der Katalog ist alphabetisch geordnet.", "Die ersten gedruckten Bücher waren sehr schwer."], "Talep."),
        P(75, "Bienen spielen in der Landwirtschaft eine Schlüsselrolle. ---- Deshalb beunruhigt ihr Verschwinden die Wissenschaftler so sehr.", "Ein großer Teil der Nutzpflanzen hängt von ihrer Bestäubung ab.", ["Bienenstöcke sind oft weiß gestrichen.", "Lavendelhonig wird sehr geschätzt.", "Blumen öffnen sich im Frühling früher.", "Imker tragen Schutzkleidung."], "Sonuç."),
        irr(76, ["Salz wird seit der Antike zum Haltbarmachen von Lebensmitteln verwendet.", "Früher war es so wertvoll, dass man manchmal damit bezahlte.", "Die Heißluftballons wurden Ende des 18. Jahrhunderts erfunden.", "Heute gewinnt man Salz aus dem Meer oder aus unterirdischen Bergwerken.", "Zu viel Salz schadet der Gesundheit."], 3, "(III) balon."),
        irr(77, ["Delfine sind sehr intelligente Meeressäuger.", "Sie verständigen sich durch verschiedene Laute.", "Sie leben oft in Gruppen.", "Bell erfand 1876 das Telefon.", "Manche Delfine helfen sogar den Fischern."], 4, "(IV) telefon."),
        irr(78, ["Der Jazz entstand Anfang des 20. Jahrhunderts in New Orleans.", "Er verbindet Elemente afrikanischer und europäischer Musik.", "Die Improvisation ist eines seiner wichtigsten Merkmale.", "Die Gletscher der Alpen ziehen sich jedes Jahr zurück.", "Musiker wie Louis Armstrong machten ihn berühmt."], 4, "(IV) buzul."),
        irr(79, ["Die Seine fließt durch Paris, bevor sie in den Ärmelkanal mündet.", "Ihre Ufer gehören seit 1991 zum Welterbe.", "Zucker wird aus Zuckerrüben oder Zuckerrohr gewonnen.", "Zahlreiche Brücken ermöglichen die Überquerung des Flusses.", "Ausflugsschiffe bieten Touristen Rundfahrten an."], 3, "(III) şeker."),
        irr(80, ["Die ersten Armbanduhren trugen Soldaten.", "Sie waren praktischer als Taschenuhren.", "Tee ist nach Wasser das meistgetrunkene Getränk.", "Heute messen sie auch die körperliche Aktivität.", "Manche sind begehrte Sammlerstücke."], 3, "(III) çay."),
    ]
    return o
