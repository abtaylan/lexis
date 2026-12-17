"""Canlı sınav: YDS İtalyanca 2027/4 (Kasım)."""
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
        V(1, "Il governo ha deciso di ---- nuove misure per proteggere l'ambiente.", "adottare", ["sbucciare", "cantare", "mescolare", "ricamare"], "Önlem almak."),
        V(2, "Dopo la lunga malattia, il paziente ha ---- le forze molto lentamente.", "recuperato", ["scritto", "regalato", "dipinto", "venduto"], "Güç toparlamak."),
        V(3, "Gli studenti hanno consegnato i loro ---- prima della scadenza.", "elaborati", ["pettini", "ombrelli", "lenzuoli", "tappeti"], "Ödevler."),
        V(4, "Il nuovo software permette di ---- i dati in pochi secondi.", "elaborare", ["innaffiare", "cucire", "scolpire", "salutare"], "Veri işlemek."),
        V(5, "È un atleta molto ----: non ha mai smesso di allenarsi, nemmeno dopo l'infortunio.", "tenace", ["pigro", "timido", "distratto", "goffo"], "Azimli."),
        V(6, "La conferenza ha avuto ---- importanti sul dibattito pubblico.", "ripercussioni", ["pettinature", "farine", "zuppe", "fontane"], "Yansımalar."),
        G(7, "Se ---- più attento, non avresti fatto quell'errore.", "fossi stato", ["sarei", "sei", "saresti", "eri"], "Üçüncü tip."),
        G(8, "Credo che il treno ---- già partito.", "sia", ["è", "sarà stato", "fosse stato ora", "sarebbe ora"], "Congiuntivo."),
        G(9, "Il ragazzo ---- ho prestato il libro lo ha perso.", "a cui", ["che", "dove", "quale", "chi"], "Ilgi."),
        G(10, "Ci ha promesso che ---- il giorno dopo.", "sarebbe tornato", ["tornerà", "è tornato", "torna", "tornò ora"], "Dolaylı."),
        G(11, "Dopo ---- tutta la notte, era distrutto.", "aver lavorato", ["lavorare", "lavorando", "lavorato", "lavorerà"], "Dopo + geçmiş mastar."),
        G(12, "Le informazioni ---- pubblicate sul sito ieri mattina.", "sono state", ["erano", "saranno", "hanno", "avrebbero"], "Edilgen."),
        G(13, "Non uscirò di casa ---- non smetta di piovere.", "finché", ["perché", "affinché", "mentre", "quando"], "Finché non."),
        G(14, "Vorrei una macchina che ---- poco carburante.", "consumi", ["consuma", "consumava", "consumerà", "consumò"], "Belirsiz."),
        G(15, "Si è laureato ---- aver lavorato di sera per anni.", "dopo", ["senza", "invece di", "perché", "prima di"], "Zaman."),
        G(16, "Ha risposto ---- calma di quanto mi aspettassi.", "con più", ["così", "tanto", "come", "quanto"], "Mukayese."),
    ]
    o += cloze(17, "Il cioccolato ha una lunga tradizione in Piemonte. Nel Settecento, a Torino, i cioccolatieri iniziarono a mescolare il cacao con le nocciole, perché il cacao era (17) ---- caro. Nacque così il gianduiotto, un cioccolatino dalla forma che ricorda una piccola barca capovolta. Il nome è legato a Gianduja, una maschera del carnevale piemontese. Ancora oggi molte pasticcerie di Torino (18) ---- le proprie ricette segrete, (19) ---- si tramandano di generazione in generazione. Il gianduiotto, (20) ---- venduto in tutto il mondo, continua a essere prodotto in modo (21) ---- artigianale.", [
        ("troppo", ["poco", "meno", "quasi mai", "piuttosto mai"], "Fazla pahalı."),
        ("custodiscono", ["custodire", "custodendo", "custodito", "custodirebbero"], "Şimdiki."),
        ("che", ["cui", "dove", "quale", "chi"], "Ilgi."),
        ("oggi", ["ieri", "già", "domani", "sempre"], "Zaman."),
        ("ancora", ["mai", "meno", "troppo poco", "presto"], "Hâlâ."),
    ])
    o += cloze(22, "Le Cinque Terre sono cinque piccoli villaggi sulla costa ligure, costruiti su ripidi pendii affacciati sul mare. Per secoli gli abitanti hanno coltivato la vite su terrazze sostenute da muretti di pietra, e questo lavoro (22) ---- il paesaggio. Fino a pochi decenni fa i villaggi erano raggiungibili solo a piedi o in barca, (23) ---- oggi un treno li collega in pochi minuti. Dal 1997 la zona è patrimonio dell'umanità, ma il turismo (24) ---- sta mettendo a rischio l'equilibrio del territorio. Per questo le autorità (25) ---- limitare il numero di visitatori sui sentieri, (26) ---- proteggere il paesaggio.", [
        ("ha modellato", ["modellare", "modellando", "modellerebbe", "modellato ora"], "Geçmiş."),
        ("mentre", ["perché", "benché non", "purché", "affinché"], "Karşıtlık."),
        ("di massa", ["di poco", "senza", "da lontano", "di meno"], "Kitle turizmi."),
        ("hanno deciso di", ["decidono da", "decidevano che", "decideranno di ieri", "deciderebbero"], "Karar."),
        ("per", ["da", "con", "su", "tra"], "Amaç."),
    ])
    o += [
        S(27, "Sebbene fosse molto stanco, ----.", "ha continuato a lavorare fino a tarda notte", ["è andato a dormire subito", "non ha lavorato affatto", "perciò ha finito prima", "la stanchezza lo ha fermato"], "Karşıtlık."),
        S(28, "Quando avrò finito gli studi, ----.", "cercherò un lavoro nel settore della ricerca", ["ho cercato un lavoro l'anno scorso", "cercavo sempre un nuovo hobby", "avrei cercato un lavoro prima", "ho finito gli studi ieri"], "Gelecek."),
        S(29, "Se avessi saputo dell'incidente, ----.", "ti avrei telefonato subito", ["ti telefono domani mattina", "ti telefonavo ogni giorno", "ti telefonerò tra poco", "ti ho telefonato ieri"], "Gerçek dışı."),
        S(30, "Per evitare gli ingorghi, ----.", "molti lavoratori partono molto presto la mattina", ["la strada è stata asfaltata di recente", "il paese è circondato da colline", "i negozi aprono alle nove", "i turisti arrivano d'estate"], "Amaç."),
        S(31, "Più si allena, ----.", "più migliorano i suoi risultati", ["meno corre ogni giorno", "più si stanca per niente", "meglio dorme la notte", "più spesso salta gli allenamenti"], "Più... più."),
        S(32, "A causa del forte vento, ----.", "i traghetti sono rimasti in porto", ["il mare era perfettamente calmo", "tutti sono partiti in orario", "il tempo era bellissimo", "il vento ha aiutato i turisti"], "Sebep."),
        S(33, "Pur avendo un buon stipendio, ----.", "non riesce a mettere da parte nulla", ["ha risparmiato molto denaro", "perciò si è comprato una casa", "è molto soddisfatto del risultato", "ha deciso di aprire un conto"], "Karşıtlık."),
        S(34, "Dal momento che il museo è chiuso il lunedì, ----.", "andremo a visitarlo martedì", ["lo visiteremo lunedì mattina", "la visita era prevista per ieri", "il museo è chiuso da molti anni", "i biglietti costano poco"], "Sebep."),
        S(35, "Fino a quando non avrà risolto il problema, ----.", "non lascerà l'ufficio", ["ha lasciato l'ufficio presto", "è uscita in anticipo", "la soluzione è molto semplice", "tutti sono già andati via"], "Finché."),
        S(36, "Il pacco, ---- da un corriere, è arrivato stamattina.", "consegnato", ["consegnando", "consegnare", "consegnerà", "consegna"], "Participio."),
        T1(37, "Chi ben comincia è a metà dell'opera.", "İyi başlayan işin yarısını bitirmiş olur.", ["İşe geç başlayan yarıda bırakır.", "Her başlangıç zordur.", "İşin yarısı bittiğinde dinlenmek gerekir.", "Başlamadan bitirmek mümkün değildir."], "Atasözü."),
        T1(38, "La direzione ha annunciato che i lavori di ristrutturazione inizieranno il mese prossimo.", "Yönetim, yenileme çalışmalarının gelecek ay başlayacağını duyurdu.", ["Yönetim yenileme çalışmalarının geçen ay bittiğini duyurdu.", "Çalışanlar yenileme için gelecek ay izin istedi.", "Yönetim yenileme çalışmalarını iptal etti.", "Yenileme çalışmaları duyurulmadan başladı."], "Duyuru."),
        T1(39, "Per quanto mi sforzi, non riesco a ricordare il suo nome.", "Ne kadar uğraşsam da adını hatırlayamıyorum.", ["Çabaladığım için adını hemen hatırladım.", "Adını hatırlamak için hiç çaba göstermedim.", "Adını hatırlayınca çok sevindim.", "Onun çabasına rağmen adımı hatırlamadı."], "Per quanto."),
        T2(40, "Bu bölgede yağmur nadiren yağdığı için tarım zor.", "Poiché in questa zona piove raramente, l'agricoltura è difficile.", ["Poiché in questa zona piove spesso, l'agricoltura è facile.", "L'agricoltura è difficile benché piova molto.", "Piove raramente perché l'agricoltura è difficile.", "In questa zona l'agricoltura non dipende dalla pioggia."], "Sebep."),
        T2(41, "Toplantı bitmeden salondan çıkmak istemiyordu.", "Non voleva uscire dalla sala prima della fine della riunione.", ["Voleva uscire dalla sala prima della riunione.", "È uscito dalla sala quando la riunione è finita.", "La riunione è finita perché è uscito.", "Non è mai entrato nella sala della riunione."], "Prima di."),
        T2(42, "Daha fazla uyusaydım, bu kadar yorgun olmazdım.", "Se avessi dormito di più, non sarei così stanco.", ["Se dormo di più, non sarò stanco.", "Dormo di più perché sono stanco.", "Se dormissi di più, ero meno stanco.", "Non dormirei di più nemmeno se fossi stanco."], "Karma koşul."),
    ]
    o += reading(43, "Alessandro Volta nacque a Como nel 1745. Fin da giovane si interessò ai fenomeni elettrici e divenne professore di fisica all'Università di Pavia. Nel 1800 costruì la prima pila elettrica, formata da dischi di rame e di zinco separati da panni imbevuti di acqua salata. Per la prima volta era possibile ottenere una corrente elettrica continua. L'invenzione aprì la strada alla moderna elettrotecnica e a molte scoperte successive. In onore dello scienziato, l'unità di misura della tensione elettrica si chiama volt. Morì nel 1827 nella sua città natale.", [
        ("Dove nacque Volta?", "A Como", ["A Pavia", "A Milano", "A Torino", "A Bologna"], "Como."),
        ("Dove insegnò fisica?", "All'Università di Pavia", ["A Firenze", "A Roma", "A Padova", "A Napoli"], "Pavia."),
        ("Che cosa costruì nel 1800?", "La prima pila elettrica", ["Il primo telefono", "La lampadina", "Il telescopio", "Il motore a scoppio"], "Pil."),
        ("Che cosa permise la pila?", "Di ottenere una corrente continua", ["Di misurare il tempo", "Di visitare lo spazio", "Di curare le malattie", "Di stampare i libri"], "Sürekli akım."),
        ("Che cosa porta il suo nome?", "L'unità di misura della tensione", ["Una città italiana", "Un tipo di zinco", "Un metodo di cura", "Un pianeta"], "Volt."),
    ])
    o += reading(48, "L'Etna, in Sicilia, è il vulcano attivo più alto d'Europa: supera i tremilatrecento metri, anche se la sua altezza cambia a seconda delle eruzioni. È uno dei vulcani più attivi del mondo e le sue eruzioni sono documentate da oltre duemilacinquecento anni. Le ceneri vulcaniche rendono molto fertili i terreni circostanti, dove si coltivano vigneti, agrumi e pistacchi. Dal 2013 l'Etna è patrimonio dell'umanità. In inverno sulle sue pendici si può sciare, mentre d'estate molti visitatori salgono verso i crateri con guide esperte.", [
        ("Dove si trova l'Etna?", "In Sicilia", ["In Sardegna", "In Calabria", "In Campania", "In Puglia"], "Sicilya."),
        ("Quanto è alto circa?", "Più di tremilatrecento metri", ["Mille metri", "Cinquecento metri", "Seimila metri", "Duemila metri"], "3300 m."),
        ("Perché i terreni sono fertili?", "Per le ceneri vulcaniche", ["Per le piogge continue", "Per i fiumi vicini", "Per i concimi industriali", "Per il vento marino"], "Kül."),
        ("Che cosa si coltiva sulle pendici?", "Vigneti, agrumi e pistacchi", ["Riso e cotone", "Patate e tè", "Solo grano", "Banane"], "Ürünler."),
        ("Che cosa si può fare in inverno?", "Sciare", ["Nuotare nel lago", "Raccogliere pistacchi", "Visitare i crateri senza guida", "Pescare"], "Kayak."),
    ])
    o += reading(53, "Maria Montessori nacque nel 1870 a Chiaravalle, nelle Marche. Fu una delle prime donne in Italia a laurearsi in medicina. Lavorando con bambini con difficoltà di apprendimento, si convinse che i piccoli imparano meglio quando possono agire liberamente in un ambiente adatto a loro. Nel 1907 aprì a Roma la prima «Casa dei Bambini», dove i materiali didattici erano pensati per essere usati direttamente dagli alunni. Il suo metodo, che valorizza l'autonomia e la concentrazione, si diffuse in molti paesi. Morì nei Paesi Bassi nel 1952, ma le scuole Montessori esistono ancora oggi in tutto il mondo.", [
        ("Dove nacque Montessori?", "A Chiaravalle", ["A Roma", "A Milano", "A Venezia", "A Firenze"], "Chiaravalle."),
        ("Che cosa studiò all'università?", "Medicina", ["Matematica", "Lettere antiche", "Architettura", "Economia"], "Tıp."),
        ("Quando aprì la prima Casa dei Bambini?", "Nel 1907", ["Nel 1870", "Nel 1952", "Nel 1800", "Nel 1999"], "1907."),
        ("Che cosa valorizza il suo metodo?", "L'autonomia e la concentrazione", ["La competizione", "La memoria meccanica", "I castighi", "L'obbedienza assoluta"], "Özerklik."),
        ("Dove morì?", "Nei Paesi Bassi", ["In Italia", "In Francia", "In Svizzera", "In Spagna"], "Hollanda."),
    ])
    o += reading(58, "La cupola della cattedrale di Santa Maria del Fiore, a Firenze, è opera di Filippo Brunelleschi. Quando i lavori della cattedrale arrivarono al punto di coprire l'enorme apertura centrale, nessuno sapeva come costruire una cupola così grande senza armature di legno. Brunelleschi propose una soluzione innovativa: una doppia calotta, formata da due strati di muratura, e un uso intelligente dei mattoni a spina di pesce. I lavori iniziarono nel 1420 e la cupola fu completata nel 1436. Ancora oggi è la più grande cupola in muratura mai costruita, e dalla sua sommità si gode una splendida vista sulla città.", [
        ("Chi progettò la cupola?", "Filippo Brunelleschi", ["Michelangelo", "Leonardo", "Giotto", "Bramante"], "Brunelleschi."),
        ("Quale problema doveva essere risolto?", "Costruire una cupola enorme senza armature di legno", ["Trovare i marmi più bianchi", "Pagare gli operai", "Evitare i terremoti", "Dipingere il soffitto"], "Problem."),
        ("Che cosa propose?", "Una doppia calotta", ["Una torre di ferro", "Una cupola di legno", "Una copertura piatta", "Una cupola di vetro"], "Çift kabuk."),
        ("Quando fu completata?", "Nel 1436", ["Nel 1420", "Nel 1800", "Nel 1200", "Nel 1990"], "1436."),
        ("Che primato ha ancora oggi?", "È la più grande cupola in muratura mai costruita", ["È la più alta torre d'Italia", "È il più antico ponte", "È il museo più visitato", "È la chiesa più larga"], "Rekor."),
    ])
    o += [
        D(63, "— Scusa, potresti abbassare un po' la musica? Devo studiare.\n— ----", "Certo, scusami, non mi ero accorto che disturbasse.", ["La musica è nata in Grecia molto tempo fa.", "Sì, studio medicina da due anni.", "Il concerto era in piazza ieri sera.", "No, la mia radio costa troppo."], "Rica."),
        D(64, "— Domani devo traslocare e non so come fare con i mobili.\n— ----", "Se vuoi, vengo ad aiutarti dopo il lavoro.", ["I mobili antichi sono molto costosi.", "Traslocare è una parola di origine latina.", "Il mio appartamento ha due camere.", "Io sono arrivato in città ieri."], "Yardım."),
        D(65, "— Che lavoro ti piacerebbe fare in futuro?\n— ----", "Mi piacerebbe fare l'ingegnere e lavorare all'estero.", ["Ieri ho finito il mio lavoro presto.", "Il futuro è una parola di tre sillabe.", "Il lavoro è stato pagato male.", "L'estero è lontano da qui."], "Meslek."),
        D(66, "— Mi scusi, che ore sono?\n— ----", "Sono le quattro e un quarto.", ["L'ora legale è stata introdotta nel 1916.", "Il mio orologio è un regalo di nozze.", "Alle quattro apre la biblioteca.", "Il quarto piano è occupato."], "Saat."),
        D(67, "— Ho perso il biglietto del treno, cosa devo fare?\n— ----", "Rivolgiti subito al bigliettaio e spiega cosa è successo.", ["Il treno è partito ieri alle dieci.", "Il biglietto è una carta rettangolare.", "Io viaggio sempre in autobus.", "La stazione è stata costruita nel 1900."], "Bilet."),
        C(68, "A malapena ha avuto il tempo di salutare tutti prima di partire.", "Ha salutato tutti in fretta prima di partire.", ["Ha avuto molto tempo per salutare tutti.", "Non è partito perché ha salutato tutti.", "Ha dimenticato di partire.", "Ha salutato tutti dopo la partenza."], "A malapena."),
        C(69, "Non ne posso più di questo rumore.", "Questo rumore mi sta esasperando.", ["Questo rumore mi fa molto piacere.", "Vorrei sentire più rumore.", "Non sento nessun rumore.", "Il rumore è finito da un pezzo."], "Bıktım."),
        C(70, "Quella notizia ci ha lasciato di stucco.", "Quella notizia ci ha sorpreso moltissimo.", ["Quella notizia ci ha lasciati indifferenti.", "Quella notizia ci ha fatto addormentare.", "Quella notizia era del tutto prevedibile.", "Non abbiamo mai sentito quella notizia."], "Şaşkın."),
        C(71, "Salvo imprevisti, arriveremo prima di mezzogiorno.", "Se non succede niente di strano, arriveremo prima di mezzogiorno.", ["Arriveremo sicuramente dopo mezzogiorno.", "Siamo già arrivati ieri a mezzogiorno.", "Arriveremo solo se ci saranno problemi.", "Non arriveremo prima di sera."], "Salvo."),
        P(72, "I cioccolatini sono un regalo molto apprezzato. ---- Per questo molti li offrono in occasione di feste e compleanni.", "Hanno un gusto dolce e si conservano a lungo.", ["Le montagne sono coperte di neve in inverno.", "Gli aerei decollano da piste molto lunghe.", "Alcuni pittori usano colori a olio.", "Le biblioteche chiudono la domenica."], "Hediye."),
        P(73, "Molte persone preferiscono la bicicletta all'automobile in città. ---- Per questo molti comuni stanno costruendo piste ciclabili.", "Permette di muoversi senza inquinare e senza restare nel traffico.", ["Le biciclette antiche sono esposte in un museo.", "I ciclisti professionisti viaggiano molto.", "La gomma si ricava da alcune piante.", "Il casco è obbligatorio solo per i bambini."], "Bisiklet."),
        P(74, "Il linguaggio dei segni è una vera lingua con una propria grammatica. ---- Perciò è importante insegnarlo anche nelle scuole.", "Permette ai non udenti di comunicare pienamente con gli altri.", ["Molti musicisti suonano più strumenti.", "I telefoni cellulari sono sempre più sottili.", "Alcuni libri hanno copertine rigide.", "Il teatro esiste da molti secoli."], "İşaret dili."),
        P(75, "Le città con molti alberi sono più fresche d'estate. ---- Per questo gli urbanisti consigliano di piantare più verde.", "Le chiome riparano dal sole e rinfrescano l'aria.", ["Gli autobus passano più spesso al mattino.", "I giardinieri lavorano in primavera.", "La pizza si cuoce in forni a legna.", "Alcune strade sono pedonali."], "Ağaç."),
        irr(76, ["Il cioccolato fondente contiene molto cacao.", "Il cacao proviene da piante originarie dell'America centrale.", "I musei custodiscono opere di grande valore.", "Gli aztechi lo bevevano come bevanda amara.", "Oggi si produce soprattutto in Africa occidentale."], 3, "(III) müze."),
        irr(77, ["I pipistrelli sono gli unici mammiferi capaci di volare.", "Di notte usano gli ultrasuoni per orientarsi.", "Molte specie si nutrono di insetti.", "I dizionari raccolgono le parole di una lingua.", "Trascorrono il giorno appesi a testa in giù."], 4, "(IV) sözlük."),
        irr(78, ["La fotografia nacque nell'Ottocento.", "Le prime immagini richiedevano lunghe esposizioni.", "In primavera le giornate si allungano.", "Oggi quasi tutti scattano foto con il telefono.", "Le macchine moderne sono molto più veloci."], 3, "(III) mevsim."),
        irr(79, ["La maratona misura circa quarantadue chilometri.", "Il nome ricorda una pianura della Grecia antica.", "Si corre di solito su strada.", "La cioccolata calda è una bevanda invernale.", "Ogni anno migliaia di persone vi partecipano."], 4, "(IV) çikolata."),
        irr(80, ["Il rame conduce molto bene l'elettricità.", "Per questo è usato nei cavi elettrici.", "I tulipani fioriscono in primavera.", "È anche resistente alla corrosione.", "Si lavora facilmente ed è riciclabile."], 3, "(III) lale."),
    ]
    return o
