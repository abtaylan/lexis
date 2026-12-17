"""YDS Fransızca 7."""
from authoring import irr, reading, cloze
from yf06 import V, G, S, D, C, P, T1, T2


def build():
    o = [
        V(1, "Le Mont-Saint-Michel est un site ------ qui attire des millions de visiteurs.", "touristique", ["silencieux", "liquide", "fragile en tissu", "souterrain muet"], "Turistik."),
        V(2, "Les scientifiques ont fait une ------ importante qui pourrait changer la médecine.", "découverte", ["absence", "livraison", "chanson", "recette"], "Keşif."),
        V(3, "Le directeur a ------ ses employés pour leur excellent travail.", "remercié", ["interdit", "quitté", "brûlé", "confondu"], "Teşekkür."),
        V(4, "À cause de la grève, de nombreux trains ont été ------.", "supprimés", ["mangés", "chantés", "peints", "offerts"], "İptal edilmek."),
        V(5, "L'entreprise a subi de lourdes ------ et a dû licencier du personnel.", "pertes", ["fêtes", "vacances", "récompenses", "cadeaux"], "Kayıplar."),
        V(6, "Il est très ------ : il aide toujours ses voisins sans rien demander.", "serviable", ["avare", "paresseux", "indifférent", "rancunier"], "Yardımsever."),
        G(7, "Elle a dit qu'elle ------ au cinéma la veille.", "était allée", ["est allée", "allait", "irait", "va aller"], "Discours indirect."),
        G(8, "Il attend le bus depuis deux heures ------ la gare.", "devant", ["pendant", "depuis", "avant", "vers de"], "Lieu."),
        G(9, "Le livre ------ j'ai acheté hier est passionnant.", "que", ["qui", "dont", "où", "quoi"], "Relatif COD."),
        G(10, "Si tu me l'avais demandé, je t'------.", "aurais aidé", ["aide", "aiderai", "aidais", "aurai aidé"], "Irréel du passé."),
        G(11, "La lettre ------ envoyée il y a une semaine.", "a été", ["est", "avait", "sera", "serait"], "Passif."),
        G(12, "Il s'est plaint ------ bruit.", "du", ["au", "le", "en", "sur le"], "'se plaindre de'."),
        G(13, "Les ------ étudiants ont réussi l'examen.", "meilleurs", ["meilleur", "mieux", "bons", "plus bon"], "Superlatif."),
        G(14, "Je voudrais savoir ------ tu as fait hier.", "ce que", ["qui", "où que", "quand", "si"], "Interrogation indirecte."),
        G(15, "Elle a parlé ------ ses collègues du problème.", "avec", ["sur", "chez de", "par", "dans"], "Préposition."),
        G(16, "Il est si fatigué ------ il s'endort debout.", "qu'", ["car", "comme", "mais", "puisqu'"], "Si... que."),
    ]
    o += cloze(17, "Heidelberg est une ville universitaire célèbre. Chaque année, plus de trois millions de touristes (1) ------ visitent. Le château, qui domine la vieille ville, (2) ------ le monument le plus populaire. En été, des festivals y (3) ------ lieu et attirent des visiteurs du monde entier. Pour profiter de la vue, on (4) ------ se promener sur le chemin des Philosophes. Malgré le tourisme, la ville (5) ------ une vraie ville d'étudiants.", [
        ("la", ["lui", "leur", "les", "y"], "Pronom COD."),
        ("est", ["a", "fait", "va", "sera"], "Présent."),
        ("ont", ["sont", "font", "avaient été", "auront"], "Avoir lieu."),
        ("peut", ["pouvons", "pouvait être", "pourrait avoir", "puisse"], "Pouvoir."),
        ("reste", ["restent", "restait être", "rester", "restant"], "Présent."),
    ])
    o += cloze(22, "Les voitures électriques sont de plus en plus nombreuses. L'État (1) ------ leur achat par des primes. Parallèlement, on installe (2) ------ de bornes de recharge. Pourtant, beaucoup d'acheteurs hésitent, car l'autonomie de nombreux modèles reste (3) ------. De plus, ces véhicules coûtent souvent plus cher (4) ------ les voitures à essence. À long terme, on fait cependant des économies, (5) ------ l'électricité coûte moins que le carburant.", [
        ("encourage", ["encouragent", "encourager", "encouragé", "encouragerait"], "Présent."),
        ("de plus en plus", ["de moins en moins", "tout à fait", "à peine", "toujours pas"], "Progression."),
        ("limitée", ["limité", "limitées", "limiter", "limitant"], "Accord."),
        ("que", ["comme", "de", "dont", "qu'à"], "Comparatif."),
        ("puisque", ["bien que", "avant que", "pour que", "sans que"], "Cause."),
    ])
    o += [
        S(27, "Puisque les loyers sont très élevés en ville, ------.", "beaucoup de familles s'installent en banlieue", ["tous les locataires restent au centre", "personne n'a plus besoin de déménager", "les prix baissent automatiquement", "toutes les familles vivent dans des tours"], "Conséquence."),
        S(28, "Bien que le train soit parti à l'heure, ------.", "il est arrivé avec un retard considérable", ["il est arrivé bien plus tôt que prévu", "il n'est jamais parti de la gare", "personne n'attendait sur le quai", "la gare était fermée définitivement"], "Concession."),
        S(29, "Si l'on buvait plus d'eau, ------.", "beaucoup de gens se sentiraient mieux", ["beaucoup de gens se sentaient pire", "personne ne remarquerait rien", "cela n'a aidé personne", "le nombre d'assoiffés ne baisserait jamais"], "Conditionnel."),
        S(30, "La réunion a été annulée parce que ------.", "trop peu de personnes s'étaient inscrites", ["tous les participants étaient présents", "chacun voulait en faire plus", "personne n'en avait entendu parler", "la salle était trop petite pour tous"], "Cause."),
        S(31, "Quand la pluie a cessé, ------.", "les enfants sont retournés jouer dans le parc", ["les enfants sont rentrés chez le voisin", "il a plu pendant des heures encore", "le parc sera fermé demain", "le jeu était déjà terminé"], "Temps."),
        S(32, "Elle apprenait l'allemand pour ------.", "pouvoir étudier à Berlin", ["ne plus connaître Berlin", "oublier tout ce qu'elle savait", "quitter le pays sans le dire", "éviter toute université"], "But."),
        S(33, "Plus on commence tôt, ------.", "plus on peut se préparer sereinement", ["plus on a de difficultés à la fin", "moins on a de temps libre en vacances", "moins on se souvient de la date", "plus on oublie le programme"], "Plus... plus."),
        S(34, "Le professeur a expliqué l'exercice si clairement que ------.", "tout le monde l'a compris tout de suite", ["personne ne l'écoutait vraiment", "les élèves étaient encore plus perdus", "l'exercice a été supprimé", "il a fallu tout recommencer"], "Conséquence."),
        S(35, "Ni la météo ni le coût ------.", "ne l'ont empêchée de partir en voyage", ["ne l'a obligée à rester", "n'est une surprise pour tous", "n'était un sujet de voyage", "n'a rien à faire du voyage"], "Ni... ni."),
        S(36, "Elle s'est habillée chaudement pour ------.", "ne pas attraper froid", ["avoir très chaud sans manteau", "rester dehors sans bonnet", "sortir en plein été", "acheter un manteau neuf"], "But."),
        T1(37, "Le nombre de chômeurs a légèrement diminué au dernier trimestre.", "İşsiz sayısı son çeyrekte hafifçe azaldı.", ["İşsiz sayısı son çeyrekte keskin biçimde arttı.", "İşsizlik son çeyrekte hiç değişmedi.", "Son çeyrekte işsizlerin yarısı işe alındı.", "İşsiz sayısı bir sonraki çeyrekte düşecek."], "'diminuer'."),
        T1(38, "Bien qu'elle vive en France depuis des années, elle parle encore avec un fort accent.", "Yıllardır Fransa'da yaşamasına rağmen hâlâ güçlü bir aksanla konuşuyor.", ["Yıllardır Fransa'da yaşadığı için aksansız konuşuyor.", "Fransa'ya yeni geldiği için güçlü aksanla konuşuyor.", "Aksanı güçlü olduğundan Fransa'da yaşayamıyor.", "Yıllar önce aksanı yoktu, şimdi de yok."], "'bien que'."),
        T1(39, "S'il avait accepté l'offre, il serait riche aujourd'hui.", "Teklifi kabul etseydi bugün zengin olurdu.", ["Teklifi kabul ettiği için bugün zengin.", "Teklifi reddettiği hâlde bugün zengin.", "Zengin olmasaydı teklifi kabul ederdi.", "Teklif bugün kabul edilecek."], "Irréel."),
        T2(40, "Yeni müfredatın gelecek eğitim yılında uygulanacağı açıklandı.", "On a annoncé que le nouveau programme scolaire serait appliqué l'année prochaine.", ["Le programme a annoncé l'année prochaine.", "On a annoncé que le programme valait l'an dernier.", "L'année scolaire appliquera le nouveau programme annoncé hier.", "Le nouveau programme ne sera pas appliqué."], "Passif."),
        T2(41, "Daha erken çıksaydın treni kaçırmazdın.", "Si tu étais parti plus tôt, tu n'aurais pas raté le train.", ["Si tu pars plus tôt, tu rates le train hier.", "Tu as raté le train parce que tu es parti plus tôt.", "Si tu avais raté le train, tu serais parti plus tôt.", "Si tu rates le train, tu partiras plus tôt."], "Irréel."),
        T2(42, "Bu konuda herkesin görüşünü almak zorundayız.", "Nous devons recueillir l'avis de tout le monde sur ce sujet.", ["Nous ne devons recueillir l'avis de personne.", "Tout le monde doit nous recueillir sur ce sujet.", "L'avis n'est pas nécessaire pour nous.", "Nous avons perdu tous les avis sur ce sujet."], "Obligation."),
    ]
    o += reading(43, "Paris n'est pas seulement la capitale de la France, c'est aussi l'une des villes les plus riches en culture d'Europe. Elle compte plus de cent cinquante musées, de nombreux théâtres et des salles de concert. Les quais de la Seine sont inscrits au patrimoine mondial de l'UNESCO. La ville est aussi connue pour sa vie nocturne et ses artistes de rue. Beaucoup de jeunes s'y installent, mais les loyers ont fortement augmenté ces dernières années, ce qui provoque des protestations.", [
        ("Qu'est-ce qui marque la vie culturelle de Paris ?", "Les musées, les théâtres et les salles de concert", ["Seulement les stades", "Uniquement les usines", "Seulement les banques", "Surtout les forêts"], "Deuxième phrase."),
        ("Qu'est-ce qui est inscrit à l'UNESCO ?", "Les quais de la Seine", ["La gare du Nord", "L'aéroport", "Le périphérique", "La mairie seule"], "Troisième phrase."),
        ("Pourquoi la ville est-elle aussi connue ?", "Pour sa vie nocturne et ses artistes de rue", ["Pour ses montagnes", "Pour ses plages", "Pour ses déserts", "Pour ses forêts"], "Quatrième phrase."),
        ("Qu'est-ce qui a changé ces dernières années ?", "Les loyers ont fortement augmenté", ["Les loyers ont baissé", "La ville s'est vidée", "Les musées ont fermé", "La Seine a disparu"], "Dernière phrase."),
        ("Quelle est la conséquence de cela ?", "Des protestations", ["Des fêtes", "Des vacances", "De nouveaux musées", "Des baisses de taxes"], "Dernière phrase."),
    ])
    o += reading(48, "Les oiseaux migrateurs parcourent parfois des milliers de kilomètres. À l'automne, beaucoup d'espèces quittent l'Europe du Nord pour des régions plus chaudes, où elles trouvent assez de nourriture en hiver. Pour s'orienter, elles utilisent le soleil, les étoiles et le champ magnétique terrestre. Certaines, comme la grue, volent en formation pour économiser de l'énergie. Mais leurs haltes deviennent plus rares à cause de la construction et de l'assèchement des zones humides. Des associations militent donc pour la protection de ces milieux.", [
        ("Pourquoi les oiseaux partent-ils à l'automne ?", "Pour trouver assez de nourriture en hiver", ["Pour visiter des villes", "Parce qu'ils ne savent pas nager", "Parce qu'ils détestent le bruit", "Pour prendre des vacances"], "Deuxième phrase."),
        ("Comment s'orientent-ils ?", "Avec le soleil, les étoiles et le champ magnétique", ["Avec des panneaux", "Avec des aéroports", "Avec des cartes", "Avec la radio"], "Troisième phrase."),
        ("Qu'est-ce qui économise de l'énergie ?", "Voler en formation", ["Chanter en vol", "Voler seul la nuit", "Se poser sur les toits", "Manger en volant"], "Quatrième phrase."),
        ("Pourquoi leurs haltes se raréfient-elles ?", "À cause de la construction et de l'assèchement des zones humides", ["À cause de trop d'oiseaux", "À cause de trop de pluie", "À cause d'une interdiction", "À cause des vacances"], "Cinquième phrase."),
        ("Que font des associations ?", "Elles militent pour protéger ces milieux", ["Elles capturent les oiseaux", "Elles construisent des routes", "Elles coupent les forêts", "Elles assèchent des lacs"], "Dernière phrase."),
    ])
    o += reading(53, "Le Salon du livre de Paris est un grand rendez-vous de la littérature. Chaque année, éditeurs, auteurs, traducteurs et libraires s'y retrouvent. Des contrats y sont négociés et de nouveaux ouvrages présentés. Le public peut aussi visiter les halls et assister à des rencontres avec des écrivains. Ces dernières années, les formats numériques, comme les livres électroniques et audio, gagnent en importance. Pourtant, le livre papier reste indispensable pour de nombreux lecteurs.", [
        ("Qu'est-ce que le Salon du livre ?", "Un grand rendez-vous de la littérature", ["Un festival de cinéma", "Une fête sportive", "Un salon agricole", "Un musée ancien"], "Première phrase."),
        ("Qui s'y retrouve ?", "Éditeurs, auteurs, traducteurs et libraires", ["Seulement des élèves", "Seulement des politiciens", "Seulement des sportifs", "Seulement des cuisiniers"], "Deuxième phrase."),
        ("Que se passe-t-il pendant le salon ?", "Des contrats sont négociés et des livres présentés", ["Des voitures sont réparées", "Des maisons sont bâties", "Des vêtements sont cousus", "Des plantes sont vendues"], "Troisième phrase."),
        ("Que peut faire le public ?", "Visiter les halls et rencontrer des écrivains", ["Rester dehors", "Vendre des billets", "Écrire des lois", "Gérer les contrats"], "Quatrième phrase."),
        ("Qu'est-ce qui gagne en importance ?", "Les formats numériques", ["Les cassettes", "Les lettres", "Les machines à écrire", "Les cartes postales"], "Cinquième phrase."),
    ])
    o += reading(58, "La formation en alternance associe travail en entreprise et cours en centre de formation. L'apprenti passe en général la moitié de son temps dans une entreprise, où il apprend son métier sur le terrain. Il reçoit pour cela un salaire mensuel. À la fin de la formation, il passe un examen qui valide son diplôme. De nombreuses entreprises embauchent ensuite leurs apprentis. Ce système est souvent cité en exemple, car il réduit le chômage des jeunes et permet de répondre aux besoins en main-d'œuvre qualifiée.", [
        ("Que combine l'alternance ?", "Le travail en entreprise et les cours en centre de formation", ["L'école et l'université", "Le sport et le jeu", "L'art et la musique", "Le voyage et les vacances"], "Première phrase."),
        ("Combien de temps l'apprenti passe-t-il en entreprise ?", "En général la moitié de son temps", ["Un jour par mois", "Sept jours par semaine", "Aucun temps", "Seulement le week-end"], "Deuxième phrase."),
        ("Que reçoit-il ?", "Un salaire mensuel", ["Un voyage", "Une voiture", "Une maison", "Un prix"], "Troisième phrase."),
        ("Que se passe-t-il à la fin ?", "Il passe un examen qui valide son diplôme", ["Il part en vacances", "Il quitte le pays", "Il perd son salaire", "Il retourne au collège"], "Quatrième phrase."),
        ("Pourquoi ce système est-il un exemple ?", "Il réduit le chômage des jeunes", ["Il dure une semaine", "Il supprime les entreprises", "Il interdit les centres", "Il coûte très cher"], "Dernière phrase."),
    ])
    o += [
        D(63, "— Excusez-moi, à quelle heure ouvre la pharmacie demain ?\n— ------\n— Bien, je passerai après le travail.", "Elle ouvre à huit heures et ferme à dix-huit heures.", ["La pharmacie est au sommet d'une montagne.", "Hier, j'ai vu un film.", "Mon vélo est cassé.", "Il y a beaucoup de vent aujourd'hui."], "Horaires."),
        D(64, "— Pourriez-vous me passer le sel, s'il vous plaît ?\n— ------\n— Merci beaucoup.", "Bien sûr, tenez.", ["Le sel vient de la mer et des mines.", "Je ne mange jamais de soupe.", "Le restaurant est au centre-ville.", "Mon oncle est cuisinier."], "Politesse."),
        D(65, "— Vous avez déjà retiré votre colis ?\n— ------\n— Vous pourrez réessayer demain.", "Non, la poste était déjà fermée quand je suis arrivé.", ["Les colis sont souvent rectangulaires.", "J'adore les gâteaux à la crème.", "Le facteur s'appelle Pierre.", "Il ne pleut pas aujourd'hui."], "Colis."),
        D(66, "— On se voit samedi ?\n— ------\n— Pas de souci, on remet ça à dimanche.", "Malheureusement, j'ai déjà rendez-vous chez le dentiste samedi.", ["Samedi est le sixième jour de la semaine.", "Je ne connais aucun dentiste.", "Hier, le temps était pire.", "Mon chien aboie fort."], "Rendez-vous."),
        D(67, "— Tu en as encore pour longtemps avec ton rapport ?\n— ------\n— Parfait, on en discutera demain matin.", "J'ai presque fini, il ne manque que les graphiques.", ["Les rapports papier sont interdits.", "Je n'y connais rien au football.", "Le chef porte un costume bleu.", "Le bureau a une grande fenêtre."], "Travail."),
        C(68, "Le concert est tombé à l'eau.", "Le concert n'a pas pu avoir lieu à cause de la pluie.", ["Le concert a eu lieu dans une piscine.", "Le concert a été un grand succès.", "Le concert a duré très longtemps.", "Le concert a été diffusé à la télévision."], "Expression."),
        C(69, "Il a mis le doigt sur le problème.", "Il a identifié exactement la difficulté.", ["Il s'est blessé au doigt.", "Il a perdu le problème.", "Il n'a rien compris.", "Il a levé la main."], "Expression."),
        C(70, "Elle s'est fait comprendre avec les mains et les pieds.", "Elle a communiqué par gestes, car elle ne parlait pas la langue.", ["Elle a parlé avec ses pieds seulement.", "Elle a parlé parfaitement la langue.", "Elle n'a parlé à personne.", "Elle a utilisé un dictionnaire."], "Expression."),
        C(71, "Ce n'est pas mon rayon.", "Cela ne relève pas de mes compétences.", ["Je ne travaille pas au rayon fruits.", "C'est mon rayon préféré.", "Je paie le rayon.", "Ce rayon ne me plaît pas."], "Expression."),
        P(72, "Beaucoup d'actifs trouvent leur quotidien stressant. ------. C'est pourquoi les techniques de relaxation comme le yoga gagnent en popularité.", "La disponibilité permanente et la pression de performance fatiguent l'organisme", ["Trop de temps libre rend le quotidien insupportable", "La journée de travail commence pour la plupart à midi", "Le stress est considéré comme parfaitement inoffensif", "Plus personne n'a besoin de travailler régulièrement"], "'C'est pourquoi'."),
        P(73, "Le vélo est considéré comme un moyen de transport écologique. ------. De plus, il est bon pour la santé de celui qui pédale.", "Il ne rejette aucun gaz polluant et prend peu de place", ["Il rejette plus de gaz qu'un camion", "Il consomme beaucoup d'essence et bloque les rues", "Il n'est autorisé qu'en hiver", "Il consomme de l'électricité nucléaire"], "'De plus'."),
        P(74, "De nombreuses villes construisent des pistes cyclables rapides. ------. Toutefois, le coût de ces projets est considérable.", "Elles permettent aux travailleurs de se rendre rapidement et en sécurité à leur poste", ["Elles incitent les automobilistes à passer au camion", "Elles sont construites seulement à la campagne", "Elles sont réservées aux piétons", "Elles sont plus courtes que n'importe quel trottoir"], "'Toutefois'."),
        P(75, "Les compétences en langues étrangères sont de plus en plus recherchées. ------. Aussi, beaucoup d'entreprises proposent des cours à leurs employés.", "Avec la mondialisation, les équipes travaillent souvent à l'international", ["Avec la mondialisation, tout le monde ne parle que français", "Avec les langues, on perd son emploi", "Les entreprises évitent tout contact avec l'étranger", "Les langues ne servent que pendant les vacances"], "'Aussi'."),
        irr(76, ["Le Rhône est un fleuve qui traverse la Suisse et la France.", "Il prend sa source dans les Alpes.", "Il se jette dans la mer Méditerranée.", "Le café est fabriqué à partir de grains torréfiés.", "Beaucoup de touristes naviguent sur ses eaux."], 4, "(IV) kahve."),
        irr(77, ["Le Tour de France est la course cycliste la plus célèbre du monde.", "Il a lieu chaque année en juillet.", "Des millions de spectateurs suivent les étapes au bord des routes.", "Les baleines sont les plus grands mammifères.", "Le maillot jaune récompense le leader."], 4, "(IV) balina."),
        irr(78, ["Les chercheurs étudient les effets du changement climatique.", "Ils mesurent les températures et le niveau de la mer.", "Leurs données montrent une tendance claire.", "Le vélo a été inventé au dix-neuvième siècle.", "Les décideurs utilisent ces résultats."], 4, "(IV) bisiklet."),
        irr(79, ["La langue française compte de nombreux accents régionaux.", "Le français du Sud sonne différemment de celui du Nord.", "Malgré cela, les locuteurs se comprennent bien.", "Les volcans naissent du mouvement des plaques terrestres.", "À l'école, on enseigne le français standard."], 4, "(IV) volkan."),
        irr(80, ["La tarte Tatin est un dessert français très connu.", "Elle se prépare avec des pommes caramélisées.", "On la déguste souvent tiède avec de la crème.", "La Lune tourne autour de la Terre.", "La recette se transmet de génération en génération."], 4, "(IV) ay."),
    ]
    return o
