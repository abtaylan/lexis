"""Canlı sınav: YDS İtalyanca 2027/2 (Mayıs)."""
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
        V(1, "I ricercatori sono riusciti a ---- un nuovo metodo per depurare l'acqua potabile.", "sviluppare", ["friggere", "pettinare", "popolare", "nutrire"], "Yöntem geliştirmek."),
        V(2, "Il sindaco ha promesso di ---- la disoccupazione nella regione entro la fine dell'anno.", "ridurre", ["assaggiare", "piegare un giornale", "strappare", "chiacchierare"], "İşsizliği azaltmak."),
        V(3, "Gli operai hanno proclamato uno ---- per ottenere salari migliori.", "sciopero", ["sonnellino", "naufragio", "riposo", "passeggio"], "Grev."),
        V(4, "Bisogna ---- le fatture prima della fine del mese per evitare una multa.", "pagare", ["sognare", "piantare", "spazzare", "asciugare"], "Fatura ödemek."),
        V(5, "Questo medico è molto ----: cura ogni paziente con grande attenzione.", "premuroso", ["pigro", "goffo", "rumoroso", "avaro"], "İlgili."),
        V(6, "Il paesaggio era così ---- che tutti i turisti hanno scattato foto.", "magnifico", ["ordinario", "brutto", "pericoloso", "polveroso"], "Muhteşem."),
        G(7, "Se studiassi con regolarità, ---- gli esami più facilmente.", "supereresti", ["superi", "hai superato", "supererai", "superare"], "İkinci tip koşul."),
        G(8, "Ha detto che ---- a Napoli l'anno seguente.", "si sarebbe trasferita", ["si trasferisce", "si è trasferita", "si trasferì ora", "si trasferendo"], "Dolaylı gelecek."),
        G(9, "I bambini di ---- parliamo hanno vinto il concorso di disegno.", "cui", ["che", "quale", "dove", "cuore"], "Ilgi zamiri."),
        G(10, "È necessario che noi ---- il progetto entro venerdì.", "finiamo", ["finiremo", "finiamo già", "finivamo", "finiremmo"], "Congiuntivo."),
        G(11, "Dopo ---- la lettera, è uscita dall'ufficio.", "aver letto", ["leggere", "leggendo ora", "letto", "leggerà"], "Dopo + geçmiş mastar."),
        G(12, "Questa lettera ---- scritta da mia nonna cinquant'anni fa.", "è stata", ["aveva", "sarà", "fu da", "avrebbe"], "Edilgen."),
        G(13, "Siamo tornati tardi ---- c'era molto traffico.", "perché", ["affinché", "benché", "prima che", "senza che"], "Neden."),
        G(14, "Cerco un libro che ---- facile per i principianti.", "sia", ["è", "era", "sarà", "fu"], "Belirsiz nesne: congiuntivo."),
        G(15, "La partita si è svolta ---- la pioggia.", "nonostante", ["grazie a", "a causa di", "per colpa di", "prima di"], "Karşıtlık."),
        G(16, "Parla l'inglese ---- fluentemente di suo fratello.", "più", ["così", "tanto", "molto", "meglio"], "Mukayese."),
    ]
    o += cloze(17, "La pizza è nata a Napoli, dove nel Settecento i poveri la mangiavano come cibo economico e veloce. La versione più famosa, la Margherita, (17) ---- il nome della regina Margherita di Savoia, che la assaggiò nel 1889. I suoi colori ricordano la bandiera italiana: il rosso del pomodoro, il bianco della mozzarella e il verde del basilico. Oggi la pizza (18) ---- in tutto il mondo, (19) ---- ogni paese l'ha adattata ai propri gusti. I napoletani sostengono che la vera pizza (20) ---- cotta in un forno a legna per pochi minuti. Nel 2017 l'arte del pizzaiolo napoletano è (21) ---- dichiarata patrimonio immateriale dell'umanità.", [
        ("prende", ["prendere", "prendendo", "prenderà già", "preso"], "Şimdiki."),
        ("si mangia", ["mangiare", "mangiando", "mangiò", "mangiato"], "Edilgen şimdiki."),
        ("ma", ["perché", "affinché", "oppure", "mentre non"], "Karşıtlık."),
        ("debba essere", ["deve", "era", "è stata", "sarebbe stata"], "Congiuntivo."),
        ("stata", ["sia", "stato", "essere", "era"], "Edilgen passato."),
    ])
    o += cloze(22, "Il Carnevale di Venezia è una delle feste più antiche d'Italia: si celebra già dal XII secolo, nelle settimane prima della Quaresima. Durante questo periodo, le persone indossano maschere e costumi (22) ---- passeggiano per piazza San Marco. In passato la maschera permetteva di nascondere la classe sociale, (23) ---- nobili e popolo potevano mescolarsi senza distinzioni. La festa fu vietata nel Settecento da Napoleone, ma venne ripresa nel 1979. Oggi il Carnevale (24) ---- ogni anno migliaia di turisti, (25) ---- spesso prenotano gli alberghi con mesi di anticipo. Molti visitatori affittano un costume, (26) ---- vivere pienamente l'atmosfera.", [
        ("e", ["ma", "affinché", "oppure no", "perché non"], "Birleştirme."),
        ("così che", ["benché", "purché", "sebbene", "tuttavia"], "Sonuç."),
        ("attira", ["attirare", "attirando", "attirerebbe", "attratto"], "Şimdiki."),
        ("che", ["cui", "dove", "quale", "chi"], "Ilgi."),
        ("per", ["da", "con", "su", "tra"], "Amaç."),
    ])
    o += [
        S(27, "Benché avesse pochissimo tempo, ----.", "ha accettato di aiutare i colleghi", ["ha rifiutato perché aveva molto tempo", "non aveva nessun motivo per accettare", "i colleghi se ne sono andati senza parlare", "per questo ha lasciato l'azienda"], "Karşıtlık."),
        S(28, "Appena riceverai la lettera, ----.", "rispondimi subito, per favore", ["ti ho risposto ieri mattina", "rispondevamo ogni settimana", "avrei risposto prima", "rispose l'anno scorso"], "Gelecek."),
        S(29, "Se l'autista avesse rispettato il limite di velocità, ----.", "l'incidente non sarebbe avvenuto", ["l'incidente non avverrà domani", "l'incidente è avvenuto ieri sera", "l'incidente avviene ogni mattina", "forse domani avverrà un incidente"], "Gerçek dışı."),
        S(30, "Affinché i turisti si sentano accolti, ----.", "il comune ha formato il personale degli alberghi", ["la città si trova in riva al mare", "ai cittadini piacciono le feste popolari", "il sindaco è nato in un piccolo paese", "i negozi chiudono alle sette"], "Amaç."),
        S(31, "Mentre suo fratello preferisce la città, ----.", "lei si trova molto meglio in campagna", ["anche lui adora la vita urbana", "vivono insieme da dieci anni", "la loro casa è stata venduta ieri", "entrambi odiano viaggiare in macchina"], "Karşıtlık."),
        S(32, "Per mancanza di tempo, ----.", "abbiamo dovuto rinviare la riunione a lunedì", ["abbiamo discusso tutta la notte", "la riunione è finita prima del previsto", "abbiamo lavorato con molta calma", "il direttore ha avuto più tempo del necessario"], "Sebep."),
        S(33, "Anche se ha nevicato tutta la notte, ----.", "le strade principali sono rimaste aperte", ["le strade sono state chiuse per la neve", "non c'era affatto neve", "perciò tutti sono rimasti a casa", "la neve ha impedito ogni spostamento"], "Karşıtlık."),
        S(34, "Man mano che la città cresceva, ----.", "i problemi di traffico diventavano più gravi", ["le strade diventavano più piccole e vuote", "tutti gli abitanti lasciarono la zona", "la popolazione si dimezzò", "il traffico scomparve del tutto"], "-dıkça."),
        S(35, "Solo dopo aver letto tutto il rapporto, ----.", "ha capito la gravità del problema", ["il rapporto è scritto in tedesco", "non capirà mai il problema", "ieri capiva già tutto", "non ha capito nulla"], "Ancak."),
        S(36, "La vecchia chiesa, ---- nel XII secolo, attira molti visitatori.", "costruita", ["costruendo", "costruire", "costruirà", "costruzione"], "Participio."),
        T1(37, "Prevenire è meglio che curare.", "Önlem almak tedavi etmekten iyidir.", ["Tedavi etmek her zaman önlem almaktan iyidir.", "Hastalıkları iyileştirmek için doktora gitmek gerekir.", "Önlem almadan tedavi başlamamalıdır.", "Önlem almak da tedavi etmek de gereksizdir."], "Atasözü."),
        T1(38, "La maggior parte degli studenti non ha capito la domanda posta dal professore.", "Öğrencilerin çoğu öğretmenin sorduğu soruyu anlamadı.", ["Öğrencilerin çoğu soruyu hemen cevapladı.", "Birkaç öğrenci öğretmene soru sormaktan çekindi.", "Öğretmen öğrencilerin sorusunu anlayamadı.", "Öğrenciler soruyu anlayınca öğretmeni tebrik etti."], "La maggior parte."),
        T1(39, "Se i prezzi continueranno a salire, molte famiglie dovranno cambiare le proprie abitudini.", "Fiyatlar yükselmeye devam ederse birçok aile alışkanlıklarını değiştirmek zorunda kalacak.", ["Fiyatlar düşmeye devam ederse aileler alışkanlıklarını koruyacak.", "Birçok aile fiyatları yükselttiği için alışkanlık değiştirdi.", "Fiyatlar yükselince aileler hiçbir şey değiştirmedi.", "Aileler alışkanlıklarını değiştirirse fiyatlar düşecek."], "Koşul."),
        T2(40, "Bu yıl turist sayısı geçen yıla göre yüzde on arttı.", "Quest'anno il numero dei turisti è aumentato del dieci per cento rispetto all'anno scorso.", ["Quest'anno il numero dei turisti è diminuito del dieci per cento dall'anno scorso.", "L'anno scorso è aumentato il dieci per cento dei turisti.", "Il numero dei turisti aumenterà del dieci per cento l'anno prossimo.", "Sono venuti dieci turisti in più dell'anno scorso."], "Artış."),
        T2(41, "Hastanın ateşi düşünceye kadar doktor yanından ayrılmadı.", "Il medico non si è allontanato dal malato finché la febbre non è scesa.", ["Il malato non si è allontanato dal medico finché la febbre non è salita.", "Il medico ha lasciato il malato appena la febbre è scesa.", "La febbre del malato saliva finché il medico se ne andava.", "Il malato si è ammalato perché il medico se ne è andato."], "Finché non."),
        T2(42, "Eğer erken kalksaydık, treni kaçırmazdık.", "Se ci fossimo alzati presto, non avremmo perso il treno.", ["Se ci alziamo presto, non perderemo il treno.", "Non abbiamo perso il treno perché ci alziamo presto.", "Se ci alzassimo presto, abbiamo perso il treno.", "Ci alzavamo presto per perdere il treno."], "Gerçek dışı."),
    ]
    o += reading(43, "Galileo Galilei nacque a Pisa nel 1564. Studiò medicina all'università, ma si appassionò presto alla matematica e alla fisica. Fu tra i primi a utilizzare il telescopio per osservare il cielo: scoprì le montagne della Luna, le macchie solari e i quattro satelliti più grandi di Giove. Le sue osservazioni confermarono la teoria di Copernico, secondo la quale la Terra gira intorno al Sole. Per questo fu processato dall'Inquisizione e costretto ad abiurare nel 1633. Trascorse gli ultimi anni agli arresti domiciliari vicino a Firenze, dove morì nel 1642.", [
        ("Dove nacque Galileo?", "A Pisa", ["A Firenze", "A Roma", "A Venezia", "A Napoli"], "Pisa."),
        ("Che cosa studiò all'inizio?", "Medicina", ["Giurisprudenza", "Musica", "Architettura", "Storia"], "Tıp."),
        ("Che cosa scoprì con il telescopio?", "I satelliti più grandi di Giove", ["Un nuovo continente", "Il pianeta Nettuno", "L'atomo", "La gravità"], "Jüpiter uyduları."),
        ("Quale teoria confermò?", "Quella di Copernico", ["Quella di Newton", "Quella di Aristotele", "Quella di Einstein", "Quella di Tolomeo"], "Kopernik."),
        ("Dove trascorse gli ultimi anni?", "Agli arresti domiciliari vicino a Firenze", ["In esilio a Parigi", "In un monastero a Roma", "In carcere a Pisa", "A Venezia"], "Ev hapsi."),
    ])
    o += reading(48, "Il Colosseo, a Roma, fu inaugurato nell'anno 80 d.C. dall'imperatore Tito. Poteva ospitare circa cinquantamila spettatori, che assistevano a combattimenti tra gladiatori e a spettacoli con animali. L'edificio, di forma ovale, ha quattro piani e ottanta arcate d'ingresso, il che permetteva al pubblico di entrare e uscire rapidamente. Nel corso dei secoli fu danneggiato da terremoti e i suoi marmi furono riutilizzati per altri edifici. Oggi è uno dei monumenti più visitati al mondo e il simbolo della città; ogni anno vi entrano milioni di turisti.", [
        ("Quando fu inaugurato il Colosseo?", "Nell'anno 80 d.C.", ["Nel 1200", "Nel 500 a.C.", "Nel 1900", "Nel 1500"], "80."),
        ("Quanti spettatori poteva ospitare?", "Circa cinquantamila", ["Circa mille", "Circa cinquecento", "Circa centomila", "Circa duecento"], "50.000."),
        ("Che spettacoli vi si tenevano?", "Combattimenti tra gladiatori", ["Concerti d'opera", "Gare di nuoto", "Partite di calcio", "Sfilate di moda"], "Gladyatör."),
        ("Perché l'edificio ha molte arcate?", "Per far entrare e uscire rapidamente il pubblico", ["Per ragioni religiose", "Per decorare i piani", "Per tenere gli animali", "Per ridurre il peso"], "Giriş-çıkış."),
        ("Che cosa è oggi?", "Uno dei monumenti più visitati", ["Un teatro attivo", "Un museo di pittura", "Una prigione", "Una scuola"], "Turistik."),
    ])
    o += reading(53, "Nel 79 d.C. il Vesuvio eruttò improvvisamente, seppellendo sotto cenere e lapilli le città di Pompei ed Ercolano. Molti abitanti morirono, ma la copertura di cenere conservò edifici, affreschi, oggetti e perfino pane e corpi in modo straordinario. Gli scavi, iniziati nel Settecento, hanno riportato alla luce strade, case, botteghe e teatri, offrendo agli studiosi un'immagine vivida della vita quotidiana romana. Oggi Pompei è patrimonio dell'umanità e attira quasi quattro milioni di visitatori l'anno. Il Vesuvio è considerato ancora attivo, e gli esperti lo monitorano costantemente.", [
        ("Che cosa accadde nel 79 d.C.?", "Il Vesuvio eruttò", ["Roma bruciò", "Ci fu un terremoto a Napoli", "Ercolano fu conquistata", "Pompei fu fondata"], "Püskürme."),
        ("Che cosa seppellì le città?", "Cenere e lapilli", ["Acqua e fango", "Neve", "Sabbia del deserto", "Pietre da costruzione"], "Kül."),
        ("Quando iniziarono gli scavi?", "Nel Settecento", ["Nel Trecento", "Nel Duemila", "Nell'Ottocento tardo", "Nel Medioevo"], "18. yy."),
        ("Che cosa mostrano gli scavi?", "La vita quotidiana romana", ["Le guerre puniche", "Le miniere d'oro", "Il commercio marittimo", "Le biblioteche"], "Günlük yaşam."),
        ("Come è considerato il Vesuvio?", "Ancora attivo", ["Spento da secoli", "Distrutto", "Una montagna comune", "Una collina"], "Aktif."),
    ])
    o += reading(58, "Giuseppe Verdi nacque nel 1813 a Le Roncole, un piccolo paese vicino a Busseto, in una famiglia modesta. Dimostrò presto un grande talento musicale, e un ricco commerciante locale lo aiutò a studiare a Milano. Nonostante una prima bocciatura al Conservatorio, divenne uno dei maggiori compositori d'opera di sempre. Tra i suoi capolavori ricordiamo Rigoletto, La traviata, Il trovatore e Aida. Alcuni suoi cori, come il «Va, pensiero», furono interpretati come simboli del desiderio di unità nazionale. Verdi morì a Milano nel 1901 e fu sepolto nella Casa di riposo per musicisti da lui fondata.", [
        ("Dove nacque Verdi?", "A Le Roncole, vicino a Busseto", ["A Milano", "A Roma", "A Firenze", "A Torino"], "Le Roncole."),
        ("Chi lo aiutò a studiare?", "Un ricco commerciante locale", ["Suo padre medico", "Il re", "Un maestro straniero", "Un monaco"], "Tüccar."),
        ("Quale opera è di Verdi?", "La traviata", ["La Bohème", "Tosca", "Norma", "Il barbiere di Siviglia"], "La traviata."),
        ("Come furono interpretati alcuni suoi cori?", "Come simboli del desiderio di unità nazionale", ["Come canzoni religiose", "Come musica per bambini", "Come inni militari stranieri", "Come musica da ballo"], "Birlik."),
        ("Dove fu sepolto?", "Nella Casa di riposo per musicisti da lui fondata", ["A Roma", "In una chiesa di Busseto", "A Venezia", "In Francia"], "Dinlenme evi."),
    ])
    o += [
        D(63, "— Sai dove posso trovare una farmacia qui vicino?\n— ----", "Sì, ce n'è una proprio all'angolo della strada.", ["Sì, fu fondata alla fine dell'Ottocento.", "Il medico verrà domani senza appuntamento.", "Preferisco il tè con limone e menta.", "Questa via porta il nome di uno scrittore."], "Yer."),
        D(64, "— Scusa il ritardo. L'autobus si è guastato.\n— ----", "Non fa niente, la riunione è appena iniziata.", ["L'autobus funziona bene, è un buon modello.", "Non sono mai salito su un autobus.", "Il guasto l'ha riparato un tassista ieri.", "Sì, la riunione era la settimana scorsa."], "Özür."),
        D(65, "— Non so cosa regalare a mio padre per il compleanno.\n— ----", "Perché non gli regali un libro di storia, che gli piace tanto?", ["Tuo padre è nato a marzo.", "Il compleanno è una festa molto antica.", "Non ho un padre da ieri sera.", "Il libro è nella biblioteca comunale."], "Hediye."),
        D(66, "— Accettate carte di credito?\n— ----", "Certo, può pagare come preferisce.", ["No, il credito fu inventato molto tempo fa.", "Le carte sono nel cassetto di sinistra.", "Credo che il negozio apra alle nove.", "Lei ha pagato il cappotto con la carta ieri."], "Ödeme."),
        D(67, "— Ti è piaciuto il concerto di ieri sera?\n— ----", "Sì, moltissimo, soprattutto la seconda parte.", ["Il concerto sarà domani alle otto.", "No, perché sono nato a Torino.", "Il biglietto è rimasto nella tasca del cappotto.", "Sì, la sala si trova vicino al fiume."], "Görüş."),
        C(68, "Ha preparato così bene il discorso che ha convinto il pubblico senza fatica.", "Grazie alla buona preparazione ha convinto facilmente il pubblico.", ["Nonostante la preparazione ha convinto il pubblico con difficoltà.", "Il pubblico si è rifiutato di ascoltare il discorso.", "Non ha preparato affatto il discorso.", "Il suo discorso era troppo breve per convincere."], "Così... che."),
        C(69, "Non passa giorno senza che telefoni a sua madre.", "Telefona a sua madre ogni giorno.", ["Telefona a sua madre una volta al mese.", "Non telefona mai a sua madre.", "Sua madre le telefona una volta all'anno.", "Ha smesso di telefonare a sua madre."], "Her gün."),
        C(70, "Appena finito il pranzo, si è addormentato.", "Si è addormentato subito dopo aver mangiato.", ["Ha mangiato dopo essersi addormentato.", "Non si addormentava mai dopo i pasti.", "Ha mangiato lentamente tutto il pomeriggio.", "Non ha finito il pranzo."], "Appena."),
        C(71, "Pochi conoscono questa regola.", "Quasi nessuno la conosce.", ["Tutti la conoscono perfettamente.", "Molti l'hanno imparata ieri.", "È nota alla maggioranza.", "La gente l'ha dimenticata in un giorno."], "Pochi."),
        P(72, "Il sonno è indispensabile per la salute. ---- Per questo i medici consigliano di dormire almeno sette ore al giorno.", "Durante la notte il corpo ripara le cellule e recupera energia.", ["I letti sono spesso fatti di legno.", "Le notti d'inverno sono più lunghe di quelle d'estate.", "Alcuni animali cacciano al tramonto.", "I materassi si vendono meglio durante i saldi."], "Sebep."),
        P(73, "All'inizio del Novecento le automobili erano rare e molto costose. ---- Così divennero accessibili a più famiglie.", "La produzione in serie ne ridusse notevolmente il prezzo.", ["Molte strade erano costeggiate da alberi.", "I cavalli sono sempre stati animali fedeli.", "I meccanici aprivano presto la mattina.", "Le autostrade furono costruite molto più tardi."], "Seri üretim."),
        P(74, "Le lingue cambiano continuamente. ---- Per questo i dizionari vanno aggiornati con regolarità.", "Nascono parole nuove mentre altre cadono lentamente in disuso.", ["I libri antichi sono conservati nei musei.", "A molti lettori piacciono i gialli.", "I bambini imparano a leggere a sei anni.", "Le tipografie hanno bisogno di molta carta."], "Sözlük."),
        P(75, "Le foreste svolgono un ruolo fondamentale per il clima. ---- Perciò la loro scomparsa aggrava il riscaldamento globale.", "Gli alberi assorbono gran parte dell'anidride carbonica presente nell'aria.", ["Agli escursionisti piace passeggiare in autunno.", "Molte fiabe parlano di boschi misteriosi.", "Gli uccelli migrano a sud in inverno.", "Il legno è usato per fabbricare mobili."], "CO2."),
        irr(76, ["Le api producono il miele dal nettare dei fiori.", "Un alveare può ospitare oltre cinquantamila api.", "I primi treni a vapore circolarono nell'Ottocento.", "Ogni ape ha un compito preciso nella colonia.", "Il miele si conserva per anni senza deteriorarsi."], 3, "(III) tren."),
        irr(77, ["Le piramidi d'Egitto furono costruite come tombe dei faraoni.", "La loro costruzione richiese il lavoro di migliaia di operai.", "Il più antico alfabeto conosciuto rimase a lungo un enigma.", "La piramide di Cheope è la più grande di tutte.", "Per secoli fu la costruzione più alta del mondo."], 3, "(III) alfabe."),
        irr(78, ["Il calcio è lo sport più popolare del mondo.", "Una partita vede di fronte due squadre di undici giocatori.", "I ciliegi fioriscono all'inizio della primavera.", "Ogni quattro anni i Mondiali riuniscono milioni di spettatori.", "I migliori giocatori sono noti in tutto il mondo."], 3, "(III) kiraz."),
        irr(79, ["Gutenberg inventò la stampa nel Quattrocento.", "I libri poterono essere prodotti più in fretta e a minor costo.", "Le idee nuove si diffusero in tutta Europa.", "I vulcani attivi si trovano spesso vicino agli oceani.", "Nei secoli successivi aumentò il numero delle scuole."], 4, "(IV) volkan."),
        irr(80, ["Il tennis si gioca su diversi tipi di superficie.", "Il torneo di Roland Garros si disputa sulla terra battuta.", "I deserti sono caratterizzati da un clima molto secco.", "Il giocatore deve colpire la palla prima del secondo rimbalzo.", "Le partite possono durare diverse ore."], 3, "(III) çöl."),
    ]
    return o
