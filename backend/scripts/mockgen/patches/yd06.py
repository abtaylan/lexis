"""YDS Almanca 6."""
from authoring import q, irr, reading, cloze

_SUF = [" in den meisten Fällen", " zu diesem Zeitpunkt", " im Allgemeinen", " seit langer Zeit"]


def _pad(n, ok, ds):
    if n % 3 != 0 and all(len(d) < len(ok) for d in ds):
        i = max(range(4), key=lambda k: len(ds[k]))
        ds = list(ds)
        ds[i] = ds[i] + _SUF[n % 4]
    return ds


def V(n, s, ok, ds, ex): return q(n, "vocabulary", s, ok, ds, ex)
def G(n, s, ok, ds, ex): return q(n, "grammar", s, ok, ds, ex)
def S(n, s, ok, ds, ex): return q(n, "sentence_completion", s, ok, _pad(n, ok, ds), ex)
def D(n, s, ok, ds, ex): return q(n, "dialogue", s, ok, _pad(n, ok, ds), ex)
def C(n, s, ok, ds, ex): return q(n, "close_meaning", s, ok, _pad(n, ok, ds), ex)
def P(n, s, ok, ds, ex): return q(n, "paragraph_completion", s, ok, _pad(n, ok, ds), ex)
def T1(n, s, ok, ds, ex): return q(n, "translation_en_tr", s, ok, ds, ex)
def T2(n, s, ok, ds, ex): return q(n, "translation_tr_en", s, ok, ds, ex)


def build():
    o = [
        V(1, "Die Regierung will den Anteil erneuerbarer Energien in den nächsten Jahren deutlich ------.", "erhöhen", ["vergessen", "verschenken", "verlieren", "verstecken"], "'Den Anteil erhöhen' = payı artırmak."),
        V(2, "Viele Beschäftigte schätzen die ------ des Homeoffice, weil sie ihre Arbeitszeit freier einteilen können.", "Flexibilität", ["Müdigkeit", "Dunkelheit", "Verspätung", "Feuchtigkeit"], "Esneklik."),
        V(3, "Goethe gilt als einer der bedeutendsten ------ der deutschen Literatur.", "Dichter", ["Bäcker", "Tischler", "Händler", "Schneider"], "Şair/yazar."),
        V(4, "Um die Umwelt zu schonen, sollte man Abfälle konsequent ------.", "trennen", ["lieben", "kochen", "singen", "bauen"], "Çöpü ayrıştırmak."),
        V(5, "Der Schwarzwald ist wegen seiner ------ Landschaft bei Wanderern sehr beliebt.", "abwechslungsreichen", ["gleichgültigen", "nutzlosen", "feindlichen", "stummen"], "Çeşitli manzara."),
        V(6, "Experten ------ vor den Risiken einer unkontrollierten Nutzung künstlicher Intelligenz.", "warnen", ["danken", "gratulieren", "schlafen", "backen"], "Uyarmak."),
        G(7, "Wenn ich mehr Zeit ------, würde ich öfter ins Theater gehen.", "hätte", ["habe", "hatte", "haben", "gehabt"], "Konjunktiv II."),
        G(8, "Das Gebäude, ------ Fassade renoviert wurde, steht im Stadtzentrum.", "dessen", ["dem", "deren", "das", "den"], "Genitiv-Relativpronomen, maskulin/neutral."),
        G(9, "Die Studenten warten ------ den Beginn der Vorlesung.", "auf", ["für", "an", "mit", "zu"], "'warten auf + Akk.'."),
        G(10, "Der Bericht ------ gestern von der Kommission veröffentlicht.", "wurde", ["wird", "werden", "wurden", "worden"], "Präteritum Passiv."),
        G(11, "Sie hat sich ------ ihren Erfolg sehr gefreut.", "über", ["auf", "an", "vor", "gegen"], "'sich freuen über' (Vergangenes)."),
        G(12, "Ich weiß nicht, ------ er morgen kommt.", "ob", ["dass", "wenn", "weil", "damit"], "Indirekte Ja/Nein-Frage."),
        G(13, "Er ist der ------ Schüler der Klasse.", "fleißigste", ["fleißiger", "fleißig", "fleißigsten", "fleißiges"], "Superlativ, Nominativ."),
        G(14, "Trotz ------ Regens fand das Konzert statt.", "des", ["dem", "den", "der", "dessen"], "'trotz' + Genitiv."),
        G(15, "Sie fragte mich, ------ ich Zeit hätte.", "ob", ["dass", "als", "wie", "was"], "Indirekte Frage."),
        G(16, "Nachdem er das Buch ------ hatte, gab er es zurück.", "gelesen", ["lesen", "las", "liest", "lesend"], "Plusquamperfekt."),
    ]
    o += cloze(17, "Die Energiewende gehört zu den größten Projekten der deutschen Politik. Ziel ist es, (1) ------ Atomkraft als auch Kohle durch Sonne, Wind und Wasser zu ersetzen. Dafür müssen neue Stromnetze gebaut werden, (2) ------ die erzeugte Energie in alle Regionen gelangt. Viele Bürger unterstützen den Plan, (3) ------ sie fürchten höhere Strompreise. Die Regierung fördert deshalb Solaranlagen auf Privathäusern. (4) ------ der Ausbau der Windparks gestaltet sich schwierig, weil Anwohner oft dagegen protestieren. Experten sind sich einig, dass die Wende nur gelingt, (5) ------ alle Beteiligten zusammenarbeiten.", [
        ("sowohl", ["weder", "entweder", "zwar", "je"], "'sowohl ... als auch' hier verkürzt; 'sowohl Atomkraft als auch Kohle'."),
        ("damit", ["weil", "obwohl", "bevor", "sobald"], "Zweck: damit."),
        ("aber", ["denn", "daher", "sodass", "also"], "Gegensatz."),
        ("Auch", ["Nie", "Kaum", "Statt", "Weder"], "Zusätzlich."),
        ("wenn", ["obwohl", "ob", "dass", "damit"], "Bedingung."),
    ])
    o += cloze(22, "Johann Wolfgang von Goethe wurde 1749 in Frankfurt geboren. Nach dem Jurastudium (1) ------ er zunächst als Anwalt, widmete sich aber bald der Literatur. Mit dem Roman „Die Leiden des jungen Werthers“ wurde er in ganz Europa berühmt. Später zog er nach Weimar, (2) ------ er am Hof des Herzogs arbeitete. Dort entstanden Werke, (3) ------ bis heute gelesen werden. Besonders bekannt ist das Drama „Faust“, an dem er fast sein ganzes Leben (4) ------. Goethe starb 1832, doch sein Einfluss auf die deutsche Kultur (5) ------ bis heute spürbar.", [
        ("arbeitete", ["arbeitet", "gearbeitet", "arbeiten", "arbeite"], "Präteritum."),
        ("wo", ["wohin", "woher", "wann", "womit"], "Ortsangabe."),
        ("die", ["der", "dem", "denen", "dessen"], "Relativpronomen Nom. Plural."),
        ("arbeitete", ["arbeiten", "arbeite", "gearbeitet", "arbeitend"], "Präteritum."),
        ("ist", ["wird", "hat", "war", "wäre"], "Präsens."),
    ])
    o += [
        S(27, "Weil die Temperaturen in diesem Sommer ungewöhnlich hoch waren, ------.", "mussten viele Betriebe ihre Arbeitszeiten verkürzen", ["konnten die Mitarbeiter im Winter frieren", "sind die Preise für Heizöl gesunken", "hat man die Klimaanlagen gestohlen", "wurden die Straßen komplett gesperrt"], "Folge."),
        S(28, "Obwohl das Wetter schlecht war, ------.", "fand das Fest wie geplant im Freien statt", ["wurde das Fest wegen des guten Wetters abgesagt", "blieb niemand zu Hause bei dem Regen", "kam am Ende doch keine einzige Person", "hat die Sonne den ganzen Tag geschienen"], "Gegensatz."),
        S(29, "Hätte er rechtzeitig angerufen, ------.", "wäre das Missverständnis nicht entstanden", ["ist das Missverständnis entstanden", "würde er nie wieder anrufen müssen", "hat er es am nächsten Tag vergessen", "gab es kein Telefon in der Firma"], "Konjunktiv II der Vergangenheit."),
        S(30, "Je mehr man übt, ------.", "desto besser beherrscht man eine Fremdsprache", ["desto weniger lernt man dazu", "umso schlechter versteht man alles", "je schlechter wird das Gedächtnis", "so weniger spricht man darüber"], "'je ... desto'."),
        S(31, "Sobald die Prüfungsergebnisse vorliegen, ------.", "werden die Studierenden per E-Mail informiert", ["wurden die Studierenden gestern informiert", "haben die Studierenden nie etwas erfahren", "informierte man niemanden im letzten Jahr", "ist die Universität lange geschlossen"], "Zeitliche Abfolge."),
        S(32, "Der Zug hatte Verspätung, ------.", "sodass wir den Anschluss verpassten", ["weil wir pünktlich ankamen", "damit alle früher zu Hause waren", "obwohl die Schienen leer waren", "da der Bahnhof im Urlaub war"], "Folge: 'sodass'."),
        S(33, "Man sollte regelmäßig Sport treiben, ------.", "um gesund und leistungsfähig zu bleiben", ["ohne dabei auf seine Gesundheit zu achten", "weil Bewegung dem Körper nur schadet", "damit man den ganzen Tag im Bett liegt", "statt sich ausreichend zu bewegen"], "Zweck: um ... zu."),
        S(34, "Während die Kinder im Garten spielten, ------.", "bereiteten die Eltern das Abendessen vor", ["bereiten die Eltern gestern das Frühstück zu", "werden die Kinder morgen schlafen gehen", "hatten die Kinder keinen Garten", "ging die Nachbarin nicht zur Arbeit"], "Gleichzeitigkeit."),
        S(35, "Wer in Deutschland ein Auto fahren möchte, ------.", "muss zuerst eine Fahrprüfung bestehen", ["braucht nur ein Fahrrad zu besitzen", "darf nie eine Prüfung ablegen", "sollte lieber nur zu Fuß gehen", "kann das ohne Führerschein jederzeit"], "Relativsatz/Pflicht."),
        S(36, "Anstatt die Hausaufgaben zu machen, ------.", "spielte er den ganzen Nachmittag am Computer", ["lernte er gewissenhaft für die Prüfung", "schrieb er alle Aufgaben fehlerfrei auf", "half er seiner Schwester beim Lernen", "ging er rechtzeitig zum Unterricht"], "'anstatt ... zu'."),
        T1(37, "Obwohl die Verhandlungen wochenlang dauerten, konnte keine Einigung erzielt werden.", "Görüşmeler haftalarca sürmesine rağmen bir uzlaşıya varılamadı.", ["Görüşmeler haftalarca sürdüğü için uzlaşıya varıldı.", "Görüşmeler başlamadan önce uzlaşı sağlandı.", "Uzlaşı sağlandığı için görüşmeler sona erdi.", "Görüşmeler kısa sürdüğünden bir sonuca varılamadı."], "'obwohl'."),
        T1(38, "Die Zahl der Studierenden, die ein Auslandssemester absolvieren, steigt seit Jahren.", "Yurt dışında bir dönem geçiren öğrencilerin sayısı yıllardır artıyor.", ["Yurt dışında dönem geçiren öğrencilerin sayısı yıllardır azalıyor.", "Öğrenciler yıllardır yurt dışına çıkmak istemiyor.", "Yurt dışında okuyan öğrenciler yıllar önce çoğunluktaydı.", "Öğrenci sayısı artınca yurt dışı dönem uygulaması kaldırıldı."], "'steigt seit Jahren'."),
        T1(39, "Wäre der Weg nicht so weit gewesen, hätten wir zu Fuß gehen können.", "Yol bu kadar uzak olmasaydı yürüyerek gidebilirdik.", ["Yol uzak olduğu için yürüyerek gittik.", "Yürüyerek gittiğimiz için yol uzak değildi.", "Yolu bildiğimiz için yürüyebilirdik.", "Yol uzak olsa da yürüyemedik."], "Konjunktiv II."),
        T2(40, "Yeni yasanın önümüzdeki yıl yürürlüğe gireceği açıklandı.", "Es wurde bekannt gegeben, dass das neue Gesetz im nächsten Jahr in Kraft tritt.", ["Es wurde bekannt gegeben, dass das neue Gesetz im letzten Jahr in Kraft trat.", "Das neue Gesetz hat bekannt gegeben, dass es kommt.", "Man gab bekannt, dass das Gesetz nie gelten wird.", "Das Jahr wurde bekannt gegeben, in dem das Gesetz endete."], "'in Kraft treten'."),
        T2(41, "Biraz daha dikkatli olsaydın bu hatayı yapmazdın.", "Wenn du etwas aufmerksamer gewesen wärst, hättest du diesen Fehler nicht gemacht.", ["Wenn du aufmerksam bist, machst du diesen Fehler nicht gestern.", "Du hast den Fehler gemacht, weil du aufmerksam warst.", "Wärst du den Fehler gewesen, wärst du aufmerksamer gewesen.", "Obwohl du aufmerksam bist, hättest du Fehler gemacht."], "Konjunktiv II."),
        T2(42, "Toplantıya katılamayanlara tutanak e-postayla gönderilecektir.", "Das Protokoll wird denjenigen, die nicht an der Sitzung teilnehmen konnten, per E-Mail geschickt.", ["Das Protokoll hat denjenigen per E-Mail geschickt, die teilnahmen.", "Wer an der Sitzung teilnahm, schickte das Protokoll weg.", "Die Sitzung wird per E-Mail an die Nichtteilnehmer verschickt.", "Per E-Mail wird die Teilnahme von dem Protokoll verhindert."], "Passiv Futur."),
    ]
    o += reading(43, "In vielen deutschen Städten wird das Fahrrad immer wichtiger. Die Stadtverwaltungen bauen neue Radwege und richten Fahrradstraßen ein, auf denen Autos nur zu Gast sind. Wer täglich mit dem Rad zur Arbeit fährt, spart nicht nur Geld für Benzin, sondern tut auch etwas für seine Gesundheit. Außerdem trägt der Radverkehr dazu bei, den Lärm und die Abgase in den Innenstädten zu verringern. Allerdings beklagen viele Radfahrer, dass es noch zu wenig sichere Abstellplätze gibt. Fahrraddiebstähle gehören deshalb weiterhin zu den häufigsten Delikten. Immer mehr Städte planen daher bewachte Fahrradparkhäuser an den Bahnhöfen.", [
        ("Was bauen die Stadtverwaltungen?", "Neue Radwege und Fahrradstraßen", ["Nur neue Parkplätze für Autos", "Größere Straßen für Lastwagen", "Fußgängerzonen ohne Radverkehr", "Tunnel für Züge"], "Zweiter Satz."),
        ("Welchen Vorteil hat tägliches Radfahren?", "Man spart Geld und tut etwas für die Gesundheit", ["Man zahlt weniger Steuern", "Man kommt später an", "Man braucht keinen Helm", "Man muss nie bremsen"], "Dritter Satz."),
        ("Wozu trägt der Radverkehr bei?", "Er verringert Lärm und Abgase", ["Er erhöht den Autoverkehr", "Er erzeugt mehr Staus", "Er verteuert die Mieten", "Er verlängert die Arbeitszeit"], "Vierter Satz."),
        ("Worüber klagen viele Radfahrer?", "Über zu wenige sichere Abstellplätze", ["Über zu viele Radwege", "Über zu günstige Fahrräder", "Über fehlende Fahrradhändler", "Über zu leere Bahnhöfe"], "Fünfter Satz."),
        ("Was planen immer mehr Städte?", "Bewachte Fahrradparkhäuser an Bahnhöfen", ["Verbot von Fahrrädern", "Abschaffung der Radwege", "Neue Autobahnen", "Höhere Steuern auf Räder"], "Letzter Satz."),
    ])
    o += reading(48, "Die Bienen spielen für die Landwirtschaft eine unverzichtbare Rolle. Rund ein Drittel der Nahrungsmittel, die wir essen, hängt von der Bestäubung durch Insekten ab. In den letzten Jahrzehnten ist die Zahl der Bienenvölker jedoch in vielen Regionen stark zurückgegangen. Als Gründe nennen Forscher den Einsatz von Pestiziden, den Verlust von Blühwiesen und eingeschleppte Parasiten. Imker und Naturschutzverbände fordern deshalb strengere Regeln für Pflanzenschutzmittel. Auch jeder Einzelne kann helfen, indem er auf Balkon oder Terrasse bienenfreundliche Pflanzen anbaut. Schon kleine Maßnahmen können dazu beitragen, die Artenvielfalt zu erhalten.", [
        ("Wovon hängt rund ein Drittel unserer Nahrung ab?", "Von der Bestäubung durch Insekten", ["Von der Menge an Regen", "Von der Größe der Felder", "Vom Preis der Maschinen", "Vom Alter der Bauern"], "Zweiter Satz."),
        ("Was ist in vielen Regionen passiert?", "Die Zahl der Bienenvölker ist stark gesunken", ["Die Zahl der Bienenvölker hat sich verdoppelt", "Es gibt keine Imker mehr", "Die Bienen haben Honig verloren", "Die Wälder sind gewachsen"], "Dritter Satz."),
        ("Welcher Grund wird genannt?", "Der Einsatz von Pestiziden", ["Zu viel Honigproduktion", "Zu wenig Sonne", "Zu kleine Bienenkästen", "Zu viele Blühwiesen"], "Vierter Satz."),
        ("Was fordern Imker und Verbände?", "Strengere Regeln für Pflanzenschutzmittel", ["Mehr Pestizide", "Weniger Naturschutz", "Verbot von Honig", "Neue Autobahnen"], "Fünfter Satz."),
        ("Wie kann jeder Einzelne helfen?", "Durch den Anbau bienenfreundlicher Pflanzen", ["Durch den Kauf von Pestiziden", "Durch das Fällen von Bäumen", "Durch das Einsperren der Bienen", "Durch den Verzicht auf Wasser"], "Sechster Satz."),
    ])
    o += reading(53, "Das deutsche Schulsystem unterscheidet sich von dem vieler anderer Länder. Nach der Grundschule, die in den meisten Bundesländern vier Jahre dauert, wechseln die Kinder auf unterschiedliche weiterführende Schulen. Zur Wahl stehen zum Beispiel das Gymnasium, die Realschule und die Gesamtschule. Je nach Schulform erreichen die Schüler den Hauptschulabschluss, die mittlere Reife oder das Abitur. Kritiker bemängeln, dass diese frühe Aufteilung die Chancengleichheit beeinträchtigt. Befürworter hingegen betonen, dass die verschiedenen Schultypen den Fähigkeiten der Kinder besser gerecht werden. Reformen versuchen deshalb, die Übergänge zwischen den Schularten durchlässiger zu machen.", [
        ("Wie lange dauert die Grundschule in den meisten Bundesländern?", "Vier Jahre", ["Sechs Jahre", "Zwei Jahre", "Acht Jahre", "Zehn Jahre"], "Zweiter Satz."),
        ("Welche Schulform wird im Text genannt?", "Die Gesamtschule", ["Die Berufsakademie", "Die Waldorfuniversität", "Das Internat", "Die Abendkolleg"], "Dritter Satz."),
        ("Was bemängeln Kritiker?", "Die frühe Aufteilung beeinträchtigt die Chancengleichheit", ["Die Schulen sind zu groß", "Es gibt zu wenig Ferien", "Die Lehrer sind zu jung", "Das Abitur ist zu leicht"], "Fünfter Satz."),
        ("Was betonen die Befürworter?", "Die Schultypen werden den Fähigkeiten der Kinder besser gerecht", ["Alle Kinder lernen gleich viel", "Es gibt keine Abschlüsse", "Schule ist nicht wichtig", "Der Unterricht ist kostenlos"], "Sechster Satz."),
        ("Was versuchen Reformen?", "Die Übergänge zwischen Schularten durchlässiger zu machen", ["Alle Schulen zu schließen", "Das Abitur abzuschaffen", "Die Grundschule zu verlängern", "Die Gymnasien zu verbieten"], "Letzter Satz."),
    ])
    o += reading(58, "Künstliche Intelligenz verändert die Arbeitswelt in rasantem Tempo. Programme übernehmen heute Aufgaben, die früher Menschen vorbehalten waren, etwa das Übersetzen von Texten oder die Auswertung großer Datenmengen. Dadurch entstehen einerseits neue Berufe, andererseits fürchten viele Beschäftigte um ihre Stellen. Wissenschaftler betonen, dass vor allem Routinetätigkeiten automatisiert werden, während kreative und soziale Fähigkeiten gefragt bleiben. Unternehmen investieren deshalb verstärkt in die Weiterbildung ihrer Mitarbeiter. Politik und Gewerkschaften diskutieren zudem darüber, wie der technische Fortschritt sozial gerecht gestaltet werden kann.", [
        ("Was übernehmen Programme heute?", "Aufgaben, die früher Menschen vorbehalten waren", ["Nur das Kaffeekochen", "Nur Reinigungsarbeiten", "Ausschließlich handwerkliche Berufe", "Keine einzige Arbeit"], "Zweiter Satz."),
        ("Welche Folge wird genannt?", "Neue Berufe entstehen, doch viele fürchten um ihre Stellen", ["Alle Berufe verschwinden sofort", "Die Löhne steigen für alle", "Die Arbeitszeit wird verdoppelt", "Es gibt keine Veränderung"], "Dritter Satz."),
        ("Was wird laut Wissenschaftlern automatisiert?", "Vor allem Routinetätigkeiten", ["Kreative Berufe", "Soziale Berufe", "Alle Führungspositionen", "Nur Bauarbeiten"], "Vierter Satz."),
        ("Wie reagieren Unternehmen?", "Sie investieren in die Weiterbildung ihrer Mitarbeiter", ["Sie entlassen alle Mitarbeiter", "Sie verbieten Computer", "Sie schließen die Büros", "Sie stoppen jede Neuerung"], "Fünfter Satz."),
        ("Worüber diskutieren Politik und Gewerkschaften?", "Wie der Fortschritt sozial gerecht gestaltet werden kann", ["Wie man Computer verbietet", "Wie man Löhne senkt", "Wie man Büros abschafft", "Wie man Bildung beendet"], "Letzter Satz."),
    ])
    o += [
        D(63, "— Entschuldigung, wo finde ich den Hauptbahnhof?\n— ------\n— Vielen Dank, dann gehe ich gleich los.", "Gehen Sie hier geradeaus und dann die zweite Straße links.", ["Der Bahnhof wurde vor hundert Jahren gebaut.", "Ich fahre am liebsten mit dem Flugzeug.", "Meine Schwester arbeitet in einer Bank.", "Heute scheint die Sonne den ganzen Tag."], "Wegbeschreibung."),
        D(64, "— Haben Sie noch ein Zimmer für zwei Nächte frei?\n— ------\n— Gut, dann nehme ich es.", "Ja, ein Doppelzimmer mit Frühstück für achtzig Euro pro Nacht.", ["Nein, wir verkaufen nur Schuhe und Mäntel.", "Das Frühstück ist die wichtigste Mahlzeit.", "Die Nacht hat vierundzwanzig Stunden.", "Ich habe meinen Schlüssel verloren."], "Hotel."),
        D(65, "— Wie war dein Wochenende?\n— ------\n— Das klingt schön, ich war nur zu Hause.", "Sehr erholsam, wir waren wandern und haben abends gegrillt.", ["Ich kenne den neuen Chef noch nicht.", "Die Prüfung beginnt um neun Uhr.", "Es gibt keine Wochenenden im Winter.", "Mein Auto ist leider kaputt."], "Smalltalk."),
        D(66, "— Könnten Sie mir bitte beim Ausfüllen des Formulars helfen?\n— ------\n— Danke, das ist sehr freundlich.", "Selbstverständlich, zeigen Sie mir bitte, wo Sie Schwierigkeiten haben.", ["Formulare stammen aus dem Mittelalter.", "Ich trinke lieber Tee als Kaffee.", "Die Post hat heute geschlossen, leider.", "Das Wetter war gestern viel besser."], "Hilfe."),
        D(67, "— Hast du Lust, heute Abend ins Kino zu gehen?\n— ------\n— Schade, dann vielleicht nächste Woche.", "Leider nicht, ich muss noch für eine Prüfung lernen.", ["Das Kino liegt auf dem Mond.", "Ich esse keine Süßigkeiten mehr.", "Er hat ein neues Fahrrad gekauft.", "Der Zug fährt um zwölf Uhr ab."], "Absage."),
        C(68, "Er hat die Frist nur knapp verpasst.", "Er war ein wenig zu spät und hat die Frist nicht eingehalten.", ["Er hat die Frist weit überschritten.", "Er war eine Woche vor der Frist fertig.", "Er hat die Frist gar nicht gekannt.", "Er hat die Frist sogar verlängert."], "'knapp verpassen'."),
        C(69, "Dem Bericht zufolge sind die Preise weiter gestiegen.", "Laut dem Bericht haben sich die Preise weiter erhöht.", ["Der Bericht sagt, dass die Preise fallen.", "Die Preise sind laut Bericht stabil geblieben.", "Dem Bericht widersprechen die Preise.", "Der Bericht erscheint bei steigenden Preisen nicht."], "'zufolge'."),
        C(70, "Sie ließ sich nicht von ihrem Plan abbringen.", "Sie hielt trotz aller Einwände an ihrem Plan fest.", ["Sie gab ihren Plan sofort auf.", "Sie hatte gar keinen Plan.", "Sie änderte ihren Plan nach jedem Gespräch.", "Sie ließ andere ihren Plan machen."], "'sich abbringen lassen'."),
        C(71, "Es kommt darauf an, wie man die Sache betrachtet.", "Die Bewertung hängt vom jeweiligen Blickwinkel ab.", ["Die Sache hat eine einzige Bedeutung.", "Man muss die Sache nicht betrachten.", "Es kommt nur auf das Ergebnis an.", "Alle betrachten die Sache gleich."], "'es kommt an auf'."),
        P(72, "Immer mehr Menschen verzichten auf Fleisch. ------. Außerdem spielen Aspekte des Tierschutzes eine wichtige Rolle.", "Viele wollen damit ihren ökologischen Fußabdruck verringern", ["Viele essen jetzt täglich mehr Fleisch als früher", "Fleisch wird in Deutschland überhaupt nicht verkauft", "Gemüse ist seit Jahren aus den Supermärkten verschwunden", "Die Landwirte haben alle Tiere abgeschafft"], "'Außerdem'."),
        P(73, "Das Lesen von Büchern wird in der digitalen Welt oft vernachlässigt. ------. Deshalb empfehlen Pädagogen, schon Kinder frühzeitig ans Lesen heranzuführen.", "Studien zeigen jedoch, dass regelmäßiges Lesen Wortschatz und Konzentration fördert", ["Studien zeigen, dass Lesen die Konzentration zerstört", "Bücher sind seit Jahren unverkäuflich", "Kinder verlernen durch Bücher das Sprechen", "Pädagogen raten vom Lernen ab"], "Gegensatz."),
        P(74, "Viele Städte kämpfen mit Wohnungsnot. ------. Dennoch sind die Mieten in Großstädten in den letzten Jahren stark gestiegen.", "Die Bevölkerung wächst, während zu wenige neue Wohnungen gebaut werden", ["Die Bevölkerung schrumpft und Wohnungen stehen leer", "Es gibt mehr Wohnungen als Einwohner", "Niemand möchte in der Stadt leben", "Alle Häuser werden abgerissen"], "'Dennoch'."),
        P(75, "Ein ausgewogener Tagesablauf ist wichtig für das Wohlbefinden. ------. Wer dauerhaft zu wenig schläft, wird anfälliger für Krankheiten.", "Dazu gehören ausreichend Schlaf, Bewegung und gesunde Ernährung", ["Dazu gehören möglichst wenig Schlaf und viel Arbeit", "Dazu gehört ständiger Stress im Büro", "Dazu zählt das Weglassen aller Mahlzeiten", "Dazu gehört, nie das Haus zu verlassen"], "Aufzählung."),
        irr(76, ["Die Zugspitze ist mit 2962 Metern der höchste Berg Deutschlands.", "Sie liegt in den Bayerischen Alpen an der Grenze zu Österreich.", "Im Winter kommen viele Skifahrer in die Region.", "Der Euro wurde im Jahr 2002 als Bargeld eingeführt.", "Eine Seilbahn bringt Besucher bis zum Gipfel."], 4, "(IV) Euro; Zugspitze ile ilgisiz."),
        irr(77, ["Viele Menschen lernen heute Fremdsprachen mit Hilfe von Apps.", "Diese Programme bieten kurze Übungen für zwischendurch.", "Ein Vorteil ist, dass man jederzeit und überall lernen kann.", "Die Alpen sind das höchste Gebirge Europas.", "Allerdings ersetzen sie nicht den Kontakt mit Muttersprachlern."], 4, "(IV) Alpler; dil uygulamalarıyla ilgisiz."),
        irr(78, ["Der Rhein ist einer der wichtigsten Flüsse Europas.", "Er entspringt in der Schweiz und mündet in die Nordsee.", "Auf dem Fluss werden viele Güter transportiert.", "Pandas ernähren sich hauptsächlich von Bambus.", "Entlang des Ufers liegen zahlreiche Burgen und Weinberge."], 4, "(IV) panda."),
        irr(79, ["Der Karneval wird in vielen deutschen Städten gefeiert.", "Besonders bekannt sind die Umzüge in Köln und Mainz.", "Die Teilnehmer tragen bunte Kostüme und werfen Süßigkeiten.", "Wasser besteht aus Wasserstoff und Sauerstoff.", "Die Feierlichkeiten enden am Aschermittwoch."], 4, "(IV) su formülü."),
        irr(80, ["Das Brandenburger Tor ist ein Wahrzeichen Berlins.", "Es wurde im 18. Jahrhundert erbaut.", "Heute ist es ein Symbol der deutschen Einheit.", "Giraffen haben einen besonders langen Hals.", "Jedes Jahr besuchen Millionen Touristen das Bauwerk."], 4, "(IV) zürafa."),
    ]
    return o
