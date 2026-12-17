"""Canlı sınav: YDS Almanca 2027/2 (Mayıs)."""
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
        V(1, "Die Forscher haben ein neues Verfahren zur Reinigung von Trinkwasser ----.", "entwickelt", ["gebraten", "gekämmt", "gefüttert", "gepflanzt"], "Geliştirmek."),
        V(2, "Der Bürgermeister hat versprochen, die Arbeitslosigkeit in der Region zu ----.", "senken", ["schmecken", "falten", "reißen", "plaudern"], "Azaltmak."),
        V(3, "Die Arbeiter haben einen ---- ausgerufen, um bessere Löhne zu erreichen.", "Streik", ["Schlummer", "Schiffbruch", "Spaziergang", "Ausflug"], "Grev."),
        V(4, "Man muss die Rechnungen vor Monatsende ----, sonst droht eine Mahngebühr.", "bezahlen", ["träumen", "pflanzen", "fegen", "trocknen"], "Ödemek."),
        V(5, "Dieser Arzt ist sehr ----: Er kümmert sich um jeden Patienten mit großer Sorgfalt.", "fürsorglich", ["faul", "tollpatschig", "laut", "geizig"], "İlgili."),
        V(6, "Die Landschaft war so ----, dass alle Touristen Fotos machten.", "großartig", ["gewöhnlich", "hässlich", "gefährlich", "staubig"], "Muhteşem."),
        G(7, "Wenn du regelmäßig lernen ----, würdest du die Prüfung leichter bestehen.", "würdest", ["wirst", "hast", "wurdest", "werdest"], "Konjunktiv II."),
        G(8, "Sie sagte, dass sie im nächsten Jahr nach Hamburg ----.", "ziehen werde", ["zieht gerade", "gezogen sei hat", "zieht hatte", "zog wird"], "Dolaylı anlatım."),
        G(9, "Die Kinder, von ---- wir sprechen, haben den Malwettbewerb gewonnen.", "denen", ["die", "dem", "der", "deren"], "Ilgi zamiri."),
        G(10, "Es ist wichtig, dass wir das Projekt bis Freitag ----.", "abschließen", ["abgeschlossen sein", "abschließt", "abschloss war", "abzuschließen"], "Dass-cümlesi."),
        G(11, "Nachdem sie den Brief ----, verließ sie das Büro.", "gelesen hatte", ["liest", "lesen wird", "gelesen hat sein", "las hatte"], "Plusquamperfekt."),
        G(12, "Dieser Brief ---- vor fünfzig Jahren von meiner Großmutter geschrieben.", "wurde", ["wird", "wurden", "worden", "ist"], "Edilgen."),
        G(13, "Wir kamen spät zurück, ---- viel Verkehr war.", "weil", ["damit", "obwohl", "bevor", "ohne dass"], "Neden."),
        G(14, "Ich suche ein Buch, ---- für Anfänger leicht verständlich ist.", "das", ["der", "die", "dem", "den"], "Ilgi."),
        G(15, "Das Spiel fand ---- des Regens statt.", "trotz", ["wegen", "dank", "während nicht", "vor"], "Karşıtlık."),
        G(16, "Er spricht Englisch ---- fließender als sein Bruder.", "viel", ["so", "ebenso", "sehr", "gut"], "Mukayese."),
    ]
    o += cloze(17, "Die Brezel ist eines der bekanntesten deutschen Backwaren. Der Legende nach (17) ---- sie im Mittelalter von Mönchen erfunden, die damit Kinder belohnten, die ihre Gebete lernten. Die gekreuzten Teigstränge sollen die Arme eines betenden Menschen darstellen. Heute (18) ---- man Brezeln vor allem in Süddeutschland, (19) ---- sie oft mit Butter oder mit Bier zusammen gegessen werden. Der Teig wird vor dem Backen kurz in Natronlauge getaucht, (20) ---- die Kruste dunkelbraun und glänzend wird. Brezeln sind (21) ---- ein Symbol der Bäckerzunft.", [
        ("soll", ["will", "darf", "kann nicht", "mag"], "Rivayet."),
        ("findet", ["finden", "gefunden", "fand sich hat", "findest"], "Şimdiki."),
        ("wo", ["wann", "wie", "was", "wer"], "Yer."),
        ("damit", ["obwohl", "weil", "falls nicht", "sobald nicht"], "Amaç."),
        ("auch", ["nie", "kaum", "niemals", "weniger"], "Ayrıca."),
    ])
    o += cloze(22, "Der Rhein ist einer der längsten Flüsse Europas. Er entspringt in den Schweizer Alpen und fließt durch mehrere Länder, bevor er in die Nordsee mündet. Seit Jahrhunderten ist er eine wichtige Handelsstraße, (22) ---- Schiffe Waren aus den Häfen der Nordsee bis tief ins Landesinnere transportieren. Besonders schön ist das Mittelrheintal, (23) ---- zahlreiche Burgen auf den Hügeln stehen. Seit 2002 (24) ---- dieser Abschnitt zum UNESCO-Welterbe. Im Sommer unternehmen viele Touristen Schifffahrten, (25) ---- sie die Landschaft genießen, (26) ---- gleichzeitig Weine der Region probieren können.", [
        ("auf der", ["in dem", "an den", "aus dem", "von den"], "Yer."),
        ("wo", ["wann", "wie", "wenn", "was"], "Yer."),
        ("gehört", ["gehören", "gehörte hat", "gehörten", "gehört wird"], "Şimdiki."),
        ("weil", ["obwohl", "damit nicht", "bevor", "als ob"], "Neden."),
        ("und", ["oder", "aber", "denn nicht", "sondern auch nicht"], "Bağlaç."),
    ])
    o += [
        S(27, "Obwohl er nur wenig Zeit hatte, ----.", "half er den Kollegen bei der Arbeit", ["lehnte er ab, weil er viel Zeit hatte", "hatte er keinen Grund zu helfen", "gingen die Kollegen ohne ein Wort", "deshalb verließ er die Firma"], "Karşıtlık."),
        S(28, "Sobald du den Brief bekommst, ----.", "antworte mir bitte sofort", ["habe ich dir gestern geantwortet", "antworteten wir jede Woche", "hätte ich früher geantwortet", "antwortete er im letzten Jahr"], "Gelecek."),
        S(29, "Wenn der Fahrer die Geschwindigkeit eingehalten hätte, ----.", "wäre der Unfall nicht passiert", ["wird der Unfall nicht passieren", "ist der Unfall gestern passiert", "passiert der Unfall jeden Morgen", "passiert morgen vielleicht ein Unfall"], "Üçüncü tip."),
        S(30, "Damit sich die Touristen willkommen fühlen, ----.", "hat die Stadt das Hotelpersonal geschult", ["liegt die Stadt direkt am Meer", "mögen die Bürger Volksfeste", "wurde der Bürgermeister in einem Dorf geboren", "schließen die Läden um sieben"], "Amaç."),
        S(31, "Während sein Bruder die Stadt bevorzugt, ----.", "fühlt er sich auf dem Land viel wohler", ["liebt auch er das Stadtleben", "leben sie seit zehn Jahren zusammen", "wurde ihr Haus gestern verkauft", "hassen beide das Autofahren"], "Karşıtlık."),
        S(32, "Aus Zeitmangel ----.", "mussten wir die Sitzung auf Montag verschieben", ["diskutierten wir die ganze Nacht", "endete die Sitzung früher als geplant", "arbeiteten wir in aller Ruhe", "hatte der Direktor mehr Zeit als nötig"], "Sebep."),
        S(33, "Auch wenn es die ganze Nacht geschneit hat, ----.", "blieben die Hauptstraßen geöffnet", ["wurden die Straßen wegen Schnee gesperrt", "gab es gar keinen Schnee", "deshalb blieben alle zu Hause", "verhinderte der Schnee jede Fahrt"], "Karşıtlık."),
        S(34, "Je größer die Stadt wurde, ----.", "desto schlimmer wurden die Verkehrsprobleme", ["desto kleiner wurden die Straßen", "verließen alle Bewohner das Gebiet", "halbierte sich die Bevölkerung", "verschwand der Verkehr ganz"], "Je… desto."),
        S(35, "Erst nachdem er den ganzen Bericht gelesen hatte, ----.", "verstand er den Ernst des Problems", ["ist der Bericht auf Spanisch geschrieben", "versteht er das Problem nie", "verstand er gestern schon alles", "verstand er überhaupt nichts"], "Ancak."),
        S(36, "Die alte Kirche, ---- im 12. Jahrhundert, zieht viele Besucher an.", "erbaut", ["bauend", "bauen", "baut", "Bau"], "Partizip II."),
        T1(37, "Vorbeugen ist besser als heilen.", "Önlem almak tedavi etmekten iyidir.", ["Tedavi etmek her zaman önlem almaktan iyidir.", "Hastalıkları iyileştirmek için doktora gitmek gerekir.", "Önlem almadan tedavi başlamamalıdır.", "Önlem almak da tedavi etmek de gereksizdir."], "Atasözü."),
        T1(38, "Die meisten Schüler haben die Frage des Lehrers nicht verstanden.", "Öğrencilerin çoğu öğretmenin sorduğu soruyu anlamadı.", ["Öğrencilerin çoğu soruyu hemen cevapladı.", "Birkaç öğrenci öğretmene soru sormaktan çekindi.", "Öğretmen öğrencilerin sorusunu anlayamadı.", "Öğrenciler soruyu anlayınca öğretmeni tebrik etti."], "Die meisten."),
        T1(39, "Wenn die Preise weiter steigen, müssen viele Familien ihre Gewohnheiten ändern.", "Fiyatlar yükselmeye devam ederse birçok aile alışkanlıklarını değiştirmek zorunda kalacak.", ["Fiyatlar düşmeye devam ederse aileler alışkanlıklarını koruyacak.", "Birçok aile fiyatları yükselttiği için alışkanlık değiştirdi.", "Fiyatlar yükselince aileler hiçbir şey değiştirmedi.", "Aileler alışkanlıklarını değiştirirse fiyatlar düşecek."], "Koşul."),
        T2(40, "Bu yıl turist sayısı geçen yıla göre yüzde on arttı.", "In diesem Jahr ist die Zahl der Touristen im Vergleich zum Vorjahr um zehn Prozent gestiegen.", ["In diesem Jahr ist die Zahl der Touristen um zehn Prozent gesunken.", "Im letzten Jahr sind zehn Prozent mehr Touristen gekommen.", "Nächstes Jahr wird die Zahl der Touristen um zehn Prozent steigen.", "Es sind zehn Touristen mehr gekommen als im letzten Jahr."], "Artış."),
        T2(41, "Hastanın ateşi düşünceye kadar doktor yanından ayrılmadı.", "Der Arzt verließ den Kranken nicht, bis das Fieber gesunken war.", ["Der Kranke verließ den Arzt nicht, bis das Fieber gestiegen war.", "Der Arzt verließ den Kranken, sobald das Fieber gesunken war.", "Das Fieber des Kranken stieg, bis der Arzt ging.", "Der Kranke wurde krank, weil der Arzt wegging."], "Bis."),
        T2(42, "Eğer erken kalksaydık, treni kaçırmazdık.", "Wenn wir früh aufgestanden wären, hätten wir den Zug nicht verpasst.", ["Wenn wir früh aufstehen, verpassen wir den Zug nicht.", "Wir haben den Zug nicht verpasst, weil wir früh aufstehen.", "Wenn wir früh aufstehen würden, haben wir den Zug verpasst.", "Wir standen früh auf, um den Zug zu verpassen."], "Üçüncü tip."),
    ]
    o += reading(43, "Ludwig van Beethoven wurde 1770 in Bonn geboren. Sein Vater, ein Sänger am Hof, erkannte früh das musikalische Talent des Jungen und unterrichtete ihn streng. Mit zweiundzwanzig Jahren zog Beethoven nach Wien, wo er bald als Pianist berühmt wurde. Ab etwa dreißig verlor er allmählich sein Gehör, was ihn tief belastete. Dennoch komponierte er weiter und schuf Werke wie die Mondscheinsonate und die neun Sinfonien. Seine letzte Sinfonie enthält den Chor «An die Freude», der später zur Europahymne wurde. Beethoven starb 1827 in Wien.", [
        ("Wo wurde Beethoven geboren?", "In Bonn", ["In Wien", "In Berlin", "In Salzburg", "In Hamburg"], "Bonn."),
        ("Wer unterrichtete ihn zuerst?", "Sein Vater", ["Ein Mönch", "Ein Pianist aus Wien", "Seine Mutter", "Ein Lehrer an der Schule"], "Babası."),
        ("Wann zog er nach Wien?", "Mit zweiundzwanzig Jahren", ["Als Kind", "Mit fünfzig Jahren", "Mit sechzig Jahren", "Mit zehn Jahren"], "22 yaşında."),
        ("Was verlor er allmählich?", "Sein Gehör", ["Sein Augenlicht", "Sein Vermögen", "Seine Stimme", "Seine Hände"], "İşitme."),
        ("Was wurde später zur Europahymne?", "Der Chor «An die Freude»", ["Die Mondscheinsonate", "Ein Klavierstück", "Ein Wiegenlied", "Eine Oper"], "Avrupa marşı."),
    ])
    o += reading(48, "Johannes Gutenberg lebte im 15. Jahrhundert in Mainz. Um 1450 entwickelte er ein Verfahren, bei dem Bücher mit beweglichen Metallbuchstaben gedruckt wurden. Vorher mussten Bücher von Hand abgeschrieben werden, was Monate dauerte und sehr teuer war. Sein berühmtestes Werk ist die Gutenberg-Bibel, von der heute noch etwa fünfzig Exemplare existieren. Durch den Buchdruck verbreiteten sich Wissen und neue Ideen schneller in ganz Europa, was Wissenschaft, Religion und Bildung stark veränderte. Viele Historiker zählen die Erfindung zu den wichtigsten der Geschichte.", [
        ("Wo lebte Gutenberg?", "In Mainz", ["In Köln", "In Berlin", "In Dresden", "In Hamburg"], "Mainz."),
        ("Was entwickelte er um 1450?", "Ein Druckverfahren mit beweglichen Buchstaben", ["Eine Uhr", "Ein Fernrohr", "Ein Papierrezept", "Eine Dampfmaschine"], "Matbaa."),
        ("Wie wurden Bücher früher hergestellt?", "Sie wurden von Hand abgeschrieben", ["Sie wurden gestickt", "Sie wurden gegossen", "Sie wurden gemalt", "Sie wurden gefaltet"], "El yazması."),
        ("Wie viele Gutenberg-Bibeln gibt es noch?", "Etwa fünfzig", ["Etwa tausend", "Nur eine", "Etwa fünf", "Keine einzige"], "~50."),
        ("Was bewirkte der Buchdruck?", "Eine schnellere Verbreitung von Wissen", ["Das Ende der Schulen", "Weniger Handel", "Weniger Lesende", "Das Verbot neuer Ideen"], "Bilgi."),
    ])
    o += reading(53, "Das Bauhaus wurde 1919 von Walter Gropius in Weimar gegründet. Die Schule wollte Kunst, Handwerk und Technik verbinden und Alltagsgegenstände so gestalten, dass sie schön und zugleich praktisch sind. Später zog sie nach Dessau und schließlich nach Berlin um. Lehrer wie Wassily Kandinsky und Paul Klee prägten die Ausbildung. 1933 wurde das Bauhaus unter dem Druck der Nationalsozialisten geschlossen. Viele Lehrende und Schüler wanderten aus und verbreiteten den Stil in der ganzen Welt. Heute gelten klare Linien, einfache Formen und funktionale Möbel als typisch für diese Richtung.", [
        ("Wann wurde das Bauhaus gegründet?", "1919", ["1819", "1933", "1950", "2000"], "1919."),
        ("Wer war der Gründer?", "Walter Gropius", ["Paul Klee", "Kandinsky", "Mies van der Rohe", "Goethe"], "Gropius."),
        ("Was wollte die Schule verbinden?", "Kunst, Handwerk und Technik", ["Musik und Sport", "Medizin und Recht", "Landwirtschaft und Handel", "Theater und Film"], "Sanat."),
        ("Was geschah 1933?", "Das Bauhaus wurde geschlossen", ["Es zog nach Weimar", "Es wurde gegründet", "Es bekam ein neues Gebäude", "Es wurde berühmt"], "Kapatıldı."),
        ("Was ist für den Stil typisch?", "Klare Linien und einfache Formen", ["Viele Verzierungen", "Bunte Muster", "Schwere Vorhänge", "Barocke Möbel"], "Sade."),
    ])
    o += reading(58, "Die Alpen erstrecken sich über acht Länder, darunter Deutschland, Österreich, die Schweiz und Italien. Der höchste Berg ist der Mont Blanc, der fast viertausendachthundert Meter hoch ist. Im Winter kommen Millionen Skifahrer in die Region, im Sommer wandern viele Touristen auf den zahlreichen Wegen. Die Gletscher der Alpen schmelzen jedoch durch die Erderwärmung immer schneller, was die Wasserversorgung gefährden könnte. Zudem leben dort viele seltene Tiere wie Steinböcke und Murmeltiere. Naturschützer fordern deshalb, den Tourismus nachhaltiger zu gestalten.", [
        ("In wie vielen Ländern liegen die Alpen?", "In acht", ["In zwei", "In zwölf", "In nur einem", "In vierzig"], "8."),
        ("Welcher Berg ist der höchste?", "Der Mont Blanc", ["Die Zugspitze", "Der Everest", "Der Großglockner", "Der Etna"], "Mont Blanc."),
        ("Was tun Touristen im Sommer?", "Sie wandern", ["Sie fahren Ski", "Sie surfen", "Sie bauen Hütten", "Sie pflanzen Bäume"], "Yürüyüş."),
        ("Was passiert mit den Gletschern?", "Sie schmelzen immer schneller", ["Sie wachsen schnell", "Sie bleiben gleich", "Sie verschwinden nie", "Sie werden dicker"], "Erimek."),
        ("Welche Tiere leben dort?", "Steinböcke und Murmeltiere", ["Pinguine", "Elefanten", "Kamele", "Krokodile"], "Hayvanlar."),
    ])
    o += [
        D(63, "— Entschuldigung, wissen Sie, wo hier die nächste Apotheke ist?\n— ----", "Ja, gleich an der Straßenecke da vorne.", ["Ja, sie wurde im Mittelalter gegründet.", "Der Arzt kommt morgen ohne Termin.", "Ich trinke lieber Tee mit Zitrone.", "Diese Straße trägt den Namen eines Dichters."], "Yer."),
        D(64, "— Tut mir leid, dass ich zu spät komme. Der Bus hatte eine Panne.\n— ----", "Kein Problem, die Besprechung hat gerade erst angefangen.", ["Der Bus fährt gut, es ist ein tolles Modell.", "Ich bin noch nie mit einem Bus gefahren.", "Die Panne hat gestern ein Taxifahrer repariert.", "Ja, die Besprechung war letzte Woche."], "Özür."),
        D(65, "— Ich weiß nicht, was ich meinem Vater zum Geburtstag schenken soll.\n— ----", "Wie wäre es mit einem Geschichtsbuch? Das liest er doch so gern.", ["Dein Vater wurde im März geboren.", "Der Geburtstag ist ein sehr altes Fest.", "Ich habe seit gestern keinen Vater mehr.", "Das Buch steht in der Stadtbibliothek."], "Hediye."),
        D(66, "— Nehmen Sie Kreditkarten an?\n— ----", "Natürlich, Sie können zahlen, wie Sie möchten.", ["Nein, Kredit gibt es schon sehr lange.", "Die Karten liegen in der linken Schublade.", "Ich glaube, der Laden öffnet um neun.", "Sie hat den Mantel gestern mit Karte bezahlt."], "Ödeme."),
        D(67, "— Hat dir das Konzert gestern Abend gefallen?\n— ----", "Ja, sehr, besonders der zweite Teil.", ["Das Konzert findet morgen um acht statt.", "Nein, weil ich in München geboren bin.", "Die Karte blieb in der Manteltasche.", "Ja, der Saal liegt in der Nähe des Flusses."], "Görüş."),
        C(68, "Er hat die Rede so gut vorbereitet, dass er das Publikum mühelos überzeugte.", "Dank der guten Vorbereitung überzeugte er das Publikum leicht.", ["Trotz der Vorbereitung überzeugte er das Publikum nur schwer.", "Das Publikum weigerte sich, der Rede zuzuhören.", "Er hat die Rede gar nicht vorbereitet.", "Seine Rede war zu kurz, um zu überzeugen."], "So… dass."),
        C(69, "Es vergeht kein Tag, ohne dass er seine Mutter anruft.", "Er ruft seine Mutter jeden Tag an.", ["Er ruft seine Mutter einmal im Monat an.", "Er ruft seine Mutter nie an.", "Seine Mutter ruft ihn einmal im Jahr an.", "Er hat aufgehört, seine Mutter anzurufen."], "Her gün."),
        C(70, "Kaum war das Mittagessen zu Ende, schlief er ein.", "Er schlief gleich nach dem Essen ein.", ["Er aß, nachdem er eingeschlafen war.", "Er schlief nach dem Essen nie ein.", "Er aß den ganzen Nachmittag langsam.", "Er hat das Mittagessen nicht beendet."], "Kaum."),
        C(71, "Nur wenige kennen diese Regel.", "Fast niemand kennt sie.", ["Alle kennen sie perfekt.", "Viele haben sie gestern gelernt.", "Die Mehrheit kennt sie.", "Die Leute haben sie an einem Tag vergessen."], "Wenige."),
        P(72, "Schlaf ist für die Gesundheit unverzichtbar. ---- Deshalb empfehlen Ärzte, mindestens sieben Stunden pro Nacht zu schlafen.", "Nachts repariert der Körper Zellen und gewinnt Energie zurück.", ["Betten bestehen oft aus Holz.", "Die Winternächte sind länger als die Sommernächte.", "Manche Tiere jagen bei Sonnenuntergang.", "Matratzen verkaufen sich im Schlussverkauf besser."], "Neden."),
        P(73, "Zu Beginn des 20. Jahrhunderts waren Autos selten und sehr teuer. ---- So wurden sie für mehr Familien erschwinglich.", "Die Serienfertigung senkte den Preis erheblich.", ["Viele Straßen waren von Bäumen gesäumt.", "Pferde sind immer treue Tiere gewesen.", "Die Mechaniker öffneten früh am Morgen.", "Die Autobahnen wurden viel später gebaut."], "Seri üretim."),
        P(74, "Sprachen verändern sich ständig. ---- Deshalb müssen Wörterbücher regelmäßig aktualisiert werden.", "Neue Wörter entstehen, während andere langsam verschwinden.", ["Alte Bücher werden in Museen aufbewahrt.", "Vielen Lesern gefallen Krimis.", "Kinder lernen mit sechs Jahren lesen.", "Druckereien brauchen viel Papier."], "Sözlük."),
        P(75, "Wälder spielen eine wichtige Rolle für das Klima. ---- Darum verschärft ihr Verschwinden die globale Erwärmung.", "Bäume nehmen einen großen Teil des Kohlendioxids aus der Luft auf.", ["Wanderer gehen im Herbst gern spazieren.", "Viele Märchen handeln von geheimnisvollen Wäldern.", "Zugvögel fliegen im Winter nach Süden.", "Holz wird zur Herstellung von Möbeln benutzt."], "CO2."),
        irr(76, ["Bienen stellen aus dem Nektar der Blüten Honig her.", "Ein Bienenstock kann über fünfzigtausend Bienen beherbergen.", "Die ersten Dampfzüge fuhren im 19. Jahrhundert.", "Jede Biene hat in der Kolonie eine feste Aufgabe.", "Honig hält sich jahrelang, ohne zu verderben."], 3, "(III) tren."),
        irr(77, ["Die Pyramiden in Ägypten wurden als Gräber für die Pharaonen gebaut.", "Ihr Bau erforderte die Arbeit von Tausenden Arbeitern.", "Das älteste bekannte Alphabet blieb lange ein Rätsel.", "Die Cheops-Pyramide ist die größte von allen.", "Jahrhundertelang war sie das höchste Bauwerk der Welt."], 3, "(III) alfabe."),
        irr(78, ["Fußball ist die beliebteste Sportart der Welt.", "Bei einem Spiel treten zwei Mannschaften mit je elf Spielern an.", "Kirschbäume blühen im frühen Frühling.", "Alle vier Jahre vereint die Weltmeisterschaft Millionen Zuschauer.", "Die besten Spieler sind weltweit bekannt."], 3, "(III) kiraz."),
        irr(79, ["Die Buchdruckerkunst entstand im 15. Jahrhundert.", "Bücher konnten schneller und billiger hergestellt werden.", "Neue Ideen verbreiteten sich in ganz Europa.", "Aktive Vulkane liegen oft in der Nähe von Ozeanen.", "In den folgenden Jahrhunderten stieg die Zahl der Schulen."], 4, "(IV) volkan."),
        irr(80, ["Tennis wird auf verschiedenen Belägen gespielt.", "Das Turnier von Wimbledon findet auf Rasen statt.", "Wüsten haben ein sehr trockenes Klima.", "Der Spieler muss den Ball vor dem zweiten Aufsprung treffen.", "Die Spiele können mehrere Stunden dauern."], 3, "(III) çöl."),
    ]
    return o
