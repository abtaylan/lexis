"""Canlı sınav: YDS İtalyanca 2027/3 (Ağustos)."""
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
        V(1, "Lo chef ha deciso di ---- il menù aggiungendo diversi piatti vegetariani.", "arricchire", ["arrugginire", "ingoiare", "soffocare", "balbettare"], "Zenginleştirmek."),
        V(2, "Dopo mesi di indagini, la polizia è riuscita a ---- il colpevole.", "arrestare", ["congratularsi con", "coltivare", "tessere", "disegnare"], "Yakalamak."),
        V(3, "Gli abitanti sono stati ---- dal rumore dei lavori per tutta la notte.", "disturbati", ["premiati", "applauditi", "nutriti", "vestiti"], "Rahatsız."),
        V(4, "Questo progetto richiede molta pazienza e ----.", "costanza", ["profumo", "scaffale", "tenda", "cintura"], "Azim."),
        V(5, "I viaggiatori hanno dovuto ---- il volo a causa della tempesta di neve.", "annullare", ["fischiare", "lucidare", "innestare", "stufare"], "İptal."),
        V(6, "Questa regione è particolarmente ---- per i suoi vigneti e i castelli storici.", "rinomata", ["disprezzata", "dimenticata", "evitata", "derisa"], "Ünlü."),
        G(7, "Se avessimo preso il treno delle otto, ---- in orario.", "saremmo arrivati", ["arriveremmo", "arriveremo", "arriviamo", "fossimo arrivati"], "Üçüncü tip."),
        G(8, "È possibile che il direttore ---- la nostra proposta domani.", "accetti", ["accetta", "accettò", "accetterà", "accetterebbe"], "Congiuntivo."),
        G(9, "Le persone ---- ho conosciuto ieri lavorano nella stessa azienda.", "che", ["cui", "dove", "quale", "chi"], "Ilgi."),
        G(10, "Mentre io ---- la cena, mio fratello guardava la televisione.", "preparavo", ["preparo", "preparerò", "preparerei", "preparai ora"], "Eşzamanlı."),
        G(11, "Lei si rammarica di non ---- gli studi all'estero.", "aver continuato", ["continuare", "continuando", "continuato", "continua"], "Geçmiş mastar."),
        G(12, "Questo quadro ---- dipinto da un artista sconosciuto nel Settecento.", "fu", ["era un", "sarà", "ha", "abbia"], "Edilgen."),
        G(13, "Mi fa piacere che voi ---- a trovarci.", "siate venuti", ["siete venuti", "verrete", "veniste già", "verreste"], "Congiuntivo."),
        G(14, "Lavora molto ---- possa pagarsi gli studi universitari.", "affinché", ["perché non", "benché", "quando", "mentre"], "Amaç."),
        G(15, "Ha lasciato la finestra aperta ---- prendere freddo.", "senza", ["per", "con", "dopo", "prima di"], "Senza + mastar."),
        G(16, "Tra le città visitate, ---- che mi è piaciuta di più è Strasburgo.", "quella", ["quello", "quelle", "quelli", "ciò"], "Dişil işaret."),
    ]
    o += cloze(17, "Il gelato italiano ha una storia antica: già gli antichi Romani mangiavano neve mescolata a miele e frutta. Nel Cinquecento, un architetto fiorentino (17) ---- la prima vera ricetta di gelato alla corte dei Medici. Più tardi un siciliano aprì a Parigi un celebre caffè, (18) ---- servì gelati alla nobiltà francese. Il cono di cialda, invece, (19) ---- diffuso solo all'inizio del Novecento. Oggi gli italiani ne consumano molto in estate, (20) ---- in molte città le gelaterie restano aperte fino a tarda sera, e (21) ---- ogni regione ha i suoi gusti tipici.", [
        ("preparò", ["preparare", "preparando", "preparerà", "preparato"], "Geçmiş."),
        ("dove", ["quando", "chi", "cui di", "quale"], "Yer."),
        ("si è", ["ha", "sia", "si era già", "fosse"], "Dönüşlü."),
        ("per cui", ["benché", "purché", "come se", "nonostante"], "Sonuç."),
        ("quasi", ["mai", "raramente", "neanche", "a malapena"], "Neredeyse."),
    ])
    o += cloze(22, "La Vespa è uno degli scooter più famosi al mondo. Fu presentata nel 1946 dall'azienda Piaggio, che in quegli anni cercava un mezzo economico per (22) ---- la mobilità degli italiani dopo la guerra. Il nome, che significa «vespa», (23) ---- dal rumore del motore e dalla forma stretta al centro. Grazie al film Vacanze romane, nel 1953, lo scooter divenne un simbolo dello stile italiano. Oggi si (24) ---- in molti paesi, ma l'Italia rimane il mercato principale, (25) ---- anche i modelli elettrici stanno conquistando i giovani. Molti proprietari amano (26) ---- le loro Vespe d'epoca con cura.", [
        ("favorire", ["favorito", "favorendo", "favorisce", "favorirà"], "Amaç."),
        ("deriva", ["derivare", "derivando", "derivò già", "derivato"], "Şimdiki."),
        ("costruisce", ["costruire", "costruendo", "costruito", "costruì"], "Edilgen."),
        ("dove", ["quando", "cui", "chi", "quale"], "Yer."),
        ("restaurare", ["restaurato", "restaurando", "restauro", "restaurò"], "Amar + mastar."),
    ])
    o += [
        S(27, "Anche se era ancora molto giovane, ----.", "dirigeva già una piccola azienda", ["era troppo giovane per lavorare", "non aveva mai lavorato", "è rimasto a casa dei genitori ieri", "per questo ha lasciato la scuola"], "Karşıtlık."),
        S(28, "Quando i risultati verranno pubblicati, ----.", "li comunicheremo ai candidati", ["li abbiamo comunicati ieri sera", "li comunicavamo ogni settimana", "li avremmo comunicati prima", "furono comunicati l'anno scorso"], "Gelecek."),
        S(29, "Se avesse saputo la verità, ----.", "non avrebbe mai firmato il contratto", ["non firmerà mai il contratto domani", "non firma il contratto ieri", "non firmerebbe stasera", "firmerà il contratto domani"], "Gerçek dışı."),
        S(30, "Per ridurre l'inquinamento atmosferico, ----.", "la città ha limitato il traffico in centro", ["la città si trova in riva al mare", "ai cittadini piacciono le feste popolari", "il sindaco è nato in un paesino", "i negozi chiudono alle sette"], "Amaç."),
        S(31, "Nonostante i suoi grandi sforzi, ----.", "non è riuscito a convincere la giuria", ["perciò ha convinto tutti i membri", "ha vinto il premio perché ha lavorato molto", "la giuria è rimasta molto soddisfatta", "avendo avuto successo, ha ricevuto il premio"], "Karşıtlık."),
        S(32, "Se non farà bel tempo, ----.", "la gita in campagna sarà annullata", ["la gita si è fatta ieri", "andremo senz'altro al mare", "la settimana scorsa faceva molto caldo", "i bambini giocano fuori dal mattino"], "Koşul."),
        S(33, "Non appena è arrivato, ----.", "il direttore ha convocato tutta la squadra", ["la riunione è stata molto lunga ieri", "i documenti erano nell'armadio azzurro", "il caffè è più caro in questo quartiere", "la sala di solito chiude alle otto"], "Hemen."),
        S(34, "Poiché nessuno conosceva la strada, ----.", "abbiamo chiesto indicazioni a un passante", ["abbiamo trovato la strada senza mappa ieri", "la strada è lunga cento chilometri", "a nessuno piace viaggiare", "il passante conosceva tutta la città"], "Sebep-sonuç."),
        S(35, "Meno dorme, ----.", "più è stanco durante il giorno", ["meglio riposa sul lavoro", "più dorme di notte", "più successo ha negli studi", "più tranquillo si sente"], "Meno... più."),
        S(36, "I bambini, ---- dal gioco, sono tornati a casa.", "stanchi", ["stancando", "stancare", "stancheranno", "stanchezza"], "Participio."),
        T1(37, "È meglio prevenire la malattia che curarla.", "Hastalığı önlemek, tedavi etmekten iyidir.", ["Hastalığı tedavi etmek, önlemekten daha iyidir.", "Hastalar doktora gitmeden iyileşmelidir.", "Önlem almadan tedavi başlatılmamalıdır.", "Hastalıkta önlem de tedavi de gereksizdir."], "Atasözü."),
        T1(38, "Ha dovuto rinunciare al viaggio per problemi di salute.", "Sağlık sorunları nedeniyle yolculuktan vazgeçmek zorunda kaldı.", ["Sağlık sorunu olduğu için yolculuğa çıkmaya karar verdi.", "Yolculuktan vazgeçince sağlık sorunları başladı.", "Yolculuk sağlık sorunlarını çözdü.", "Sağlığı iyi olduğundan yolculuğa gitmek istedi."], "Rinunciare a."),
        T1(39, "Il museo, inaugurato l'anno scorso, attira già migliaia di visitatori.", "Geçen yıl açılan müze şimdiden binlerce ziyaretçi çekiyor.", ["Müze geçen yıl kapandığı için ziyaretçi çekemiyor.", "Binlerce ziyaretçi müzeyi gelecek yıl açacak.", "Müze ziyaretçiler çekildiği için geçen yıl açıldı.", "Müzeyi açan kişi her yıl binlerce ziyaretçi bekliyor."], "Participio."),
        T2(40, "Bu hafta sonu hava çok güzel olacağı için pikniğe gideceğiz.", "Andremo a fare un picnic questo fine settimana perché il tempo sarà bellissimo.", ["Siamo andati a fare un picnic perché ieri il tempo era bello.", "Il tempo sarà bello, ma non andremo a fare un picnic.", "Andremo a fare un picnic anche se il tempo sarà pessimo.", "Il picnic andrà incontro al bel tempo."], "Gelecek."),
        T2(41, "Kitabı bitirir bitirmez sana vereceğim.", "Appena avrò finito il libro, te lo darò.", ["Appena ho finito il libro, te l'ho dato ieri.", "Quando finirai il libro, me lo darai.", "Ti davo il libro quando lo finivo.", "Non ti darò il libro finché non lo finisci."], "Appena."),
        T2(42, "Bu şehirde yaşayanların çoğu işe bisikletle gidiyor.", "La maggior parte delle persone che vivono in questa città va al lavoro in bicicletta.", ["Poche persone di questa città vanno in bicicletta.", "Questa città vive con la maggior parte delle biciclette.", "La gente ha vissuto nella città dove la bicicletta va al lavoro.", "La maggior parte delle biciclette della città va verso la gente."], "La maggior parte."),
    ]
    o += reading(43, "Collodi è lo pseudonimo di Carlo Lorenzini, nato a Firenze nel 1826. Lavorò come giornalista e funzionario prima di dedicarsi alla letteratura per ragazzi. Nel 1881 iniziò a pubblicare a puntate, su un giornale per bambini, la storia di un burattino di legno che prende vita. Le avventure di Pinocchio furono raccolte in volume nel 1883 e ottennero un successo straordinario. La storia, con il naso che si allunga a ogni bugia, insegna l'importanza dell'onestà e dello studio. Il libro è stato tradotto in oltre trecento lingue e ha ispirato numerosi film.", [
        ("Chi era Collodi?", "Lo pseudonimo di Carlo Lorenzini", ["Un pittore fiorentino", "Un re d'Italia", "Un burattinaio", "Un musicista"], "Takma ad."),
        ("Dove fu pubblicata la storia la prima volta?", "A puntate su un giornale per bambini", ["In un manuale scolastico", "In un quotidiano politico", "In una rivista scientifica", "In un libro illustrato"], "Dizi."),
        ("Che cosa succede al naso di Pinocchio?", "Si allunga a ogni bugia", ["Diventa rosso", "Si accorcia", "Cambia colore", "Scompare"], "Burun."),
        ("Che cosa insegna la storia?", "L'importanza dell'onestà e dello studio", ["Il valore dei viaggi", "La bellezza della musica", "Il coraggio in guerra", "L'amore per gli animali"], "Dürüstlük."),
        ("In quante lingue è stato tradotto?", "In oltre trecento", ["In dieci", "In una cinquantina", "In due", "In sessanta"], "300+."),
    ])
    o += reading(48, "Le Dolomiti, nel nord-est dell'Italia, sono un gruppo di montagne famose per le loro pareti verticali di roccia chiara, che al tramonto assumono un colore rosato chiamato «enrosadira». Il nome deriva dal geologo francese Déodat de Dolomieu, che studiò questo particolare tipo di roccia nel Settecento. Nel 2009 sono state dichiarate patrimonio dell'umanità. In inverno vi si pratica lo sci, mentre d'estate sono meta di escursionisti e alpinisti. Il turismo di massa, tuttavia, comporta problemi di traffico e di protezione dell'ambiente.", [
        ("Dove si trovano le Dolomiti?", "Nel nord-est dell'Italia", ["In Sicilia", "In Sardegna", "Nel sud della Puglia", "In Toscana"], "Kuzeydoğu."),
        ("Che cos'è l'enrosadira?", "Il colore rosato delle rocce al tramonto", ["Una danza locale", "Un vento caldo", "Un fiore alpino", "Una gara di sci"], "Gün batımı rengi."),
        ("Da chi deriva il nome?", "Dal geologo Déodat de Dolomieu", ["Da un re francese", "Da un pittore", "Da un alpinista tedesco", "Da una leggenda"], "Dolomieu."),
        ("Quando sono diventate patrimonio dell'umanità?", "Nel 2009", ["Nel 1809", "Nel 1950", "Nel 1999", "Nel 2019"], "2009."),
        ("Quale problema causa il turismo?", "Traffico e protezione dell'ambiente", ["Mancanza di neve estiva", "Poche strade", "Scarsità di hotel", "Troppa quiete"], "Turizm."),
    ])
    o += reading(53, "Michelangelo Buonarroti nacque nel 1475 a Caprese, in Toscana. Scultore, pittore, architetto e poeta, è considerato uno dei più grandi artisti del Rinascimento. A soli ventiquattro anni scolpì a Roma la Pietà, oggi in Vaticano. Poco dopo realizzò a Firenze il David, una statua di marmo alta più di cinque metri. Tra il 1508 e il 1512 dipinse la volta della Cappella Sistina, un'impresa che richiese quattro anni di lavoro, spesso in posizioni scomode. In tarda età progettò la cupola della basilica di San Pietro. Morì a Roma nel 1564.", [
        ("Dove nacque Michelangelo?", "A Caprese, in Toscana", ["A Roma", "A Venezia", "A Milano", "A Napoli"], "Caprese."),
        ("Quale opera scolpì a ventiquattro anni?", "La Pietà", ["Il David", "Il Mosè", "La Cupola", "La Venere"], "Pietà."),
        ("Quanto è alto il David?", "Più di cinque metri", ["Circa un metro", "Due metri", "Mezzo metro", "Più di venti metri"], "5 m."),
        ("Che cosa dipinse nella Cappella Sistina?", "La volta", ["Il pavimento", "Le porte", "Il portale", "Le finestre"], "Tavan."),
        ("Che cosa progettò in tarda età?", "La cupola di San Pietro", ["Il Colosseo", "Il Duomo di Milano", "La torre di Pisa", "Il Pantheon"], "Kubbe."),
    ])
    o += reading(58, "Marco Polo nacque a Venezia intorno al 1254 in una famiglia di mercanti. A diciassette anni partì con il padre e lo zio per un lungo viaggio verso l'Oriente, che durò circa ventiquattro anni. Attraversarono l'Asia centrale e raggiunsero la Cina, dove furono accolti alla corte dell'imperatore Kublai Khan. Marco servì l'imperatore come inviato e visitò varie province. Tornato a Venezia, fu catturato durante una guerra e, in prigione, dettò a un compagno il racconto dei suoi viaggi, noto come «Il Milione». Il libro fece conoscere agli europei molte meraviglie dell'Asia.", [
        ("Dove nacque Marco Polo?", "A Venezia", ["A Genova", "A Firenze", "A Roma", "A Pisa"], "Venedik."),
        ("Quanto durò il viaggio?", "Circa ventiquattro anni", ["Un mese", "Due anni", "Circa tre anni", "Dieci giorni"], "24 yıl."),
        ("Presso chi fu accolto in Cina?", "L'imperatore Kublai Khan", ["Il Papa", "Un re francese", "Un sultano", "Un monaco"], "Kubilay."),
        ("Come nacque «Il Milione»?", "Dettato a un compagno di prigionia", ["Scritto in Cina", "Copiato da un diario", "Raccolto da altri mercanti", "Stampato a Venezia"], "Dikte."),
        ("Che cosa fece conoscere il libro?", "Le meraviglie dell'Asia", ["Le leggi di Venezia", "Le rotte per l'America", "Le isole dell'Atlantico", "Le miniere d'Africa"], "Asya."),
    ])
    o += [
        D(63, "— Avete prenotato un tavolo per stasera?\n— ----", "Sì, a nome Martini, per quattro persone alle otto.", ["No, il ristorante ha chiuso dieci anni fa.", "Sì, il tavolo è di legno di quercia.", "Il menù cambia spesso secondo la stagione.", "Prenotare è una parola di origine latina."], "Rezervasyon."),
        D(64, "— Non riesco ad aprire questa porta.\n— ----", "Prova a girare la chiave nell'altro senso.", ["La porta è stata dipinta di azzurro l'anno scorso.", "Io sono nato in una casa di campagna.", "Hai delle tende molto belle in salotto.", "Le chiavi si vendono dal ferramenta accanto."], "Öneri."),
        D(65, "— Che tempo farà domani secondo te?\n— ----", "Secondo le previsioni pioverà tutta la mattina.", ["Ieri c'era un sole magnifico in spiaggia.", "Prenderò un caffè senza zucchero, grazie.", "Il tempo è sempre stato un tema filosofico.", "Domani è una parola di origine latina."], "Hava."),
        D(66, "— Quanto costa il biglietto per Bologna?\n— ----", "Quaranta euro in seconda classe e sessanta in prima.", ["Bologna è una città famosa per i portici.", "Il treno è partito dalla stazione ieri a mezzogiorno.", "Il biglietto è stato stampato su carta bianca.", "Non mi piace viaggiare senza i miei amici."], "Fiyat."),
        D(67, "— Scusi, questo posto è libero?\n— ----", "Sì, prego, si accomodi.", ["No, la piazza del comune è bellissima.", "Sì, l'ho comprato ieri al mercato.", "Sono libero solo domenica pomeriggio.", "Questo posto risale al Seicento."], "Nazik."),
        C(68, "Solo quando ha perso il lavoro ha capito il valore dell'impiego.", "Ha capito il valore del lavoro dopo averlo perso.", ["Ha capito il valore del lavoro prima di perderlo.", "Ha perso il lavoro perché ha capito tutto.", "Non ha mai capito il valore del lavoro.", "Ha ritrovato il lavoro grazie alla sua comprensione."], "Solo quando."),
        C(69, "Non ha mancato di ringraziarlo per l'aiuto.", "Lo ha ringraziato senz'altro per l'aiuto.", ["Ha dimenticato di ringraziarlo per l'aiuto.", "Non aveva bisogno del suo aiuto.", "Lo ha criticato per l'aiuto.", "Ha rifiutato educatamente il suo aiuto."], "Non mancare di."),
        C(70, "Niente mi impedirà di realizzare il mio sogno.", "Realizzerò il mio sogno qualunque cosa accada.", ["Abbandono il mio sogno per gli ostacoli.", "Il mio sogno non si realizzerà mai.", "Mi hanno vietato di realizzare il mio sogno.", "Sogno di non fare più niente."], "Kararlılık."),
        C(71, "Tranne Paolo, tutti gli studenti hanno superato l'esame.", "Solo Paolo non ha superato l'esame.", ["Solo Paolo ha superato l'esame.", "Nessuno ha superato l'esame.", "Paolo ha corretto tutti gli esami.", "Tutti sono stati bocciati, compreso Paolo."], "Tranne."),
        P(72, "L'attività fisica regolare fa bene alla salute. ---- Inoltre aiuta a dormire meglio e a ridurre lo stress.", "L'esercizio rafforza il cuore e i muscoli.", ["Gli stadi sono spesso in periferia.", "Le magliette costano di più d'estate.", "Il calcio si gioca in undici contro undici.", "I biglietti si vendono su internet."], "Spor."),
        P(73, "Un tempo le lettere impiegavano giorni ad arrivare. ---- Oggi un messaggio elettronico arriva in pochi secondi.", "I progressi tecnici hanno trasformato completamente la comunicazione.", ["Molti francobolli sono rari e costosi.", "I postini iniziavano il giro presto.", "La carta da lettere esiste in vari colori.", "Le buste si chiudono con la colla."], "Teknoloji."),
        P(74, "In alcune città le biblioteche chiudono presto la sera. ---- Perciò gli studenti chiedono orari più lunghi.", "Questo rende difficile lo studio a chi non ha un altro luogo tranquillo.", ["I libri rari sono conservati in una sala speciale.", "A molti bibliotecari piace la poesia.", "Il catalogo è ordinato alfabeticamente.", "I primi libri stampati erano molto pesanti."], "Talep."),
        P(75, "Le api svolgono un ruolo chiave nell'agricoltura. ---- Per questo la loro scomparsa preoccupa tanto gli scienziati.", "Gran parte delle colture dipende dalla loro impollinazione.", ["Gli alveari sono spesso dipinti di bianco.", "Il miele di lavanda è molto apprezzato.", "I fiori si aprono prima in primavera.", "Gli apicoltori indossano abiti protettivi."], "Sonuç."),
        irr(76, ["Il sale è usato fin dall'antichità per conservare i cibi.", "In passato era così prezioso che a volte si pagava con esso.", "Le mongolfiere furono inventate alla fine del Settecento.", "Oggi il sale si estrae dal mare o da miniere sotterranee.", "L'eccesso di sale nuoce alla salute."], 3, "(III) balon."),
        irr(77, ["I delfini sono mammiferi marini molto intelligenti.", "Comunicano tra loro con suoni vari.", "Vivono spesso in gruppo.", "Bell inventò il telefono nel 1876.", "Alcuni delfini aiutano perfino i pescatori."], 4, "(IV) telefon."),
        irr(78, ["Il jazz nacque a New Orleans all'inizio del Novecento.", "Unisce elementi della musica africana ed europea.", "L'improvvisazione è una delle sue caratteristiche principali.", "I ghiacciai delle Alpi arretrano ogni anno.", "Musicisti come Louis Armstrong lo resero famoso."], 4, "(IV) buzul."),
        irr(79, ["La Senna attraversa Parigi prima di sfociare nella Manica.", "Le sue rive sono patrimonio dell'umanità dal 1991.", "Lo zucchero si ricava dalla barbabietola o dalla canna.", "Numerosi ponti permettono di attraversare il fiume.", "I battelli offrono passeggiate ai turisti."], 3, "(III) şeker."),
        irr(80, ["I primi orologi da polso furono portati dai soldati.", "Erano più pratici di quelli da tasca.", "Il tè è la bevanda più consumata dopo l'acqua.", "Oggi misurano anche l'attività fisica.", "Alcuni sono oggetti da collezione."], 3, "(III) çay."),
    ]
    return o
