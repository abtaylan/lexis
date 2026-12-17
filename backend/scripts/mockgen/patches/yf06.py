"""YDS Fransızca 6."""
from authoring import q, irr, reading, cloze

_SUF = [" dans la plupart des cas", " à ce moment-là", " en général", " depuis longtemps"]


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
def T1(n, s, ok, ds, ex): return q(n, "translation_fr_tr", s, ok, ds, ex)
def T2(n, s, ok, ds, ex): return q(n, "translation_tr_fr", s, ok, ds, ex)


def build():
    o = [
        V(1, "Le gouvernement souhaite ------ la part des énergies renouvelables dans les prochaines années.", "augmenter", ["oublier", "offrir", "perdre", "cacher"], "Artırmak."),
        V(2, "Beaucoup de salariés apprécient la ------ du télétravail, car ils organisent librement leur temps.", "flexibilité", ["fatigue", "obscurité", "lenteur", "humidité"], "Esneklik."),
        V(3, "Victor Hugo est l'un des plus grands ------ de la littérature française.", "écrivains", ["boulangers", "menuisiers", "marchands", "tailleurs"], "Yazarlar."),
        V(4, "Pour protéger l'environnement, il faut ------ ses déchets avec soin.", "trier", ["aimer", "cuire", "chanter", "bâtir"], "Çöpü ayrıştırmak."),
        V(5, "La Bretagne attire de nombreux visiteurs grâce à ses paysages ------.", "variés", ["indifférents", "inutiles", "hostiles", "muets"], "Çeşitli."),
        V(6, "Les experts ------ contre les risques d'une utilisation incontrôlée de l'intelligence artificielle.", "mettent en garde", ["remercient", "félicitent", "dorment", "cuisent"], "Uyarmak."),
        G(7, "Si j'avais plus de temps, j'------ plus souvent au théâtre.", "irais", ["irai", "allais", "suis allé", "aille"], "Conditionnel présent."),
        G(8, "Le bâtiment ------ la façade a été rénovée se trouve au centre-ville.", "dont", ["que", "qui", "où", "quoi"], "Relatif 'dont'."),
        G(9, "Les étudiants attendent ------ début du cours.", "le", ["à", "de", "pour le", "au"], "'attendre' + COD."),
        G(10, "Le rapport ------ publié hier par la commission.", "a été", ["est", "avait", "sera", "serait"], "Passé composé passif."),
        G(11, "Elle s'est réjouie ------ son succès.", "de", ["à", "sur", "contre", "par"], "'se réjouir de'."),
        G(12, "Je ne sais pas ------ il viendra demain.", "s'", ["qu'", "que", "si il", "ce qu'"], "'si' + il → s'il."),
        G(13, "C'est l'élève ------ sérieux de la classe.", "le plus", ["plus", "très", "aussi", "le moins que"], "Superlatif."),
        G(14, "Malgré ------ pluie, le concert a eu lieu.", "la", ["de la", "à la", "une de", "des"], "'malgré' + nom."),
        G(15, "Elle m'a demandé ------ j'avais le temps.", "si", ["que", "quand où", "comme", "ce que"], "Interrogation indirecte."),
        G(16, "Après ------ lu le livre, il l'a rendu.", "avoir", ["être", "a", "ayant", "avait"], "Infinitif passé."),
    ]
    o += cloze(17, "La transition énergétique est l'un des plus grands chantiers de la politique européenne. L'objectif est de remplacer peu à peu le charbon (1) ------ le pétrole par le soleil, le vent et l'eau. Il faut (2) ------ construire de nouveaux réseaux électriques. Beaucoup de citoyens soutiennent ce projet, (3) ------ certains craignent une hausse des prix. Les entreprises, (4) ------ elles, investissent dans la recherche. (5) ------ ces efforts continuent, la part du renouvelable augmentera.", [
        ("et", ["ou bien", "mais", "donc", "car"], "Coordination."),
        ("donc", ["pourtant", "or", "ni", "puisque"], "Conséquence."),
        ("mais", ["car", "donc", "alors", "ainsi"], "Opposition."),
        ("quant à", ["à cause de", "grâce à", "afin de", "sauf à"], "'quant à elles'."),
        ("Si", ["Bien que", "Quoique", "Avant que", "Sans que"], "Condition."),
    ])
    o += cloze(22, "Victor Hugo est né en 1802 à Besançon. Après ses études, il (1) ------ la poésie et le théâtre. Avec « Notre-Dame de Paris », (2) ------ il publia en 1831, il connut un grand succès. Opposé à Napoléon III, il dut (3) ------ en exil pendant près de vingt ans. C'est (4) ------ qu'il écrivit « Les Misérables ». Il (5) ------ en 1885 et fut honoré par des funérailles nationales.", [
        ("se consacra à", ["se consacre à", "s'est consacré", "se consacrait pour", "se consacrer"], "Passé simple."),
        ("qu'", ["dont", "où", "ce que", "lequel"], "Relatif COD."),
        ("partir", ["part", "partant", "partit", "parti"], "'devoir' + infinitif."),
        ("là", ["ici", "dessus", "ailleurs", "avant"], "'c'est là que'."),
        ("mourut", ["meurt", "mourir", "mourant", "mort"], "Passé simple."),
    ])
    o += [
        S(27, "Comme les températures ont été très élevées cet été, ------.", "de nombreuses entreprises ont réduit leurs horaires de travail", ["les gens ont eu froid dans les bureaux", "les prix du chauffage ont fortement augmenté", "la neige est tombée en abondance", "les écoles ont ouvert plus tôt"], "Conséquence."),
        S(28, "Bien qu'il ait plu toute la journée, ------.", "la fête a eu lieu comme prévu en plein air", ["la fête a été annulée à cause du beau temps", "personne n'est resté à la maison par hasard", "le soleil n'a jamais cessé de briller", "les invités sont arrivés avant le déluge"], "Concession."),
        S(29, "Si tu avais révisé davantage, ------.", "tu aurais réussi cet examen", ["tu as réussi cet examen", "tu réussiras cet examen", "tu réussissais cet examen", "tu réussis cet examen demain"], "Irréel du passé."),
        S(30, "Il parlait si vite que ------.", "personne ne pouvait le comprendre", ["tout le monde l'écoutait tranquillement", "ses amis étaient ravis de l'entendre", "il s'arrêtait toutes les minutes", "le public s'endormait paisiblement"], "Conséquence."),
        S(31, "Dès que le soleil se couche, ------.", "la température baisse rapidement dans le désert", ["la chaleur devient insupportable en plein jour", "il fait toujours plus chaud qu'à midi", "les nuits sont les plus brûlantes de l'année", "le soleil se lève de nouveau aussitôt"], "Temps."),
        S(32, "Elle apprend le français afin de ------.", "poursuivre ses études à Paris", ["oublier ses études à Paris", "rester chez elle sans étudier", "perdre son diplôme de lycée", "fuir tous les cours de langue"], "But."),
        S(33, "Plus on commence tôt à réviser, ------.", "plus on est serein le jour de l'examen", ["moins on réussit au moment de l'examen", "plus on oublie la date de l'examen", "moins on dort la veille de l'examen", "plus l'examen devient une corvée"], "Plus... plus."),
        S(34, "Après avoir terminé ses études, ------.", "elle a trouvé un emploi dans une entreprise internationale", ["elle commence tout juste son premier cours", "elle n'a jamais cherché de travail", "elle s'inscrit pour la première fois à l'université", "elle devient étudiante pour la deuxième fois"], "Antériorité."),
        S(35, "Au lieu de s'excuser, ------.", "il a accusé les autres de l'erreur", ["il a présenté ses excuses à tout le monde", "il a embrassé tous ses collègues", "il est resté poli et silencieux", "il a remercié chaleureusement le public"], "'au lieu de'."),
        S(36, "Sans ses lunettes, ------.", "il ne peut presque rien lire", ["il lit parfaitement tous les livres", "il joue très bien au football", "il voit comme un aigle", "il est toujours en pleine forme"], "Condition."),
        T1(37, "Les experts préviennent que le nombre de jours de canicule continuera d'augmenter dans les années à venir.", "Uzmanlar, önümüzdeki yıllarda aşırı sıcak gün sayısının artmaya devam edeceği konusunda uyarıyor.", ["Uzmanlar sıcak günlerin azalacağını müjdeliyor.", "Uzmanlar geçen yıl sıcak gün sayısının arttığını söyledi.", "Aşırı sıcaklar sayesinde uzmanlar uyarıyı bıraktı.", "Uzmanlar sıcak gün sayısının sabit kalacağını açıkladı."], "'continuer à augmenter'."),
        T1(38, "Si j'avais su cela, j'aurais décidé autrement.", "Bunu bilseydim farklı karar verirdim.", ["Bunu bildiğim için farklı karar verdim.", "Bunu bilmediğim için hâlâ karar vermedim.", "Farklı karar verseydim bunu bilirdim.", "Bunu bildiğim hâlde aynı kararı verdim."], "Irréel."),
        T1(39, "On a informé les employés que le bureau déménagerait la semaine suivante.", "Çalışanlara ofisin ertesi hafta taşınacağı bildirildi.", ["Çalışanlar ofisi ertesi hafta taşıdı.", "Ofis çalışanları ertesi hafta bilgilendirecek.", "Çalışanlar geçen hafta ofisten ayrıldı.", "Ofis, taşınma konusunda çalışanlardan bilgi aldı."], "Discours indirect."),
        T2(40, "Bu yılki enflasyon oranının geçen yıldan daha düşük olması bekleniyor.", "On s'attend à ce que le taux d'inflation soit plus bas cette année que l'année dernière.", ["On s'attend à ce que l'inflation ait été plus haute hier.", "L'inflation attend que l'année soit plus basse.", "On n'attend rien du taux de cette année.", "Le taux de cette année était déjà plus bas qu'avant."], "Attente."),
        T2(41, "Daha çok çalışsaydın sınavı geçerdin.", "Si tu avais plus travaillé, tu aurais réussi l'examen.", ["Si tu travailles plus, tu réussis l'examen hier.", "Tu as réussi l'examen parce que tu as moins travaillé.", "Si tu avais réussi l'examen, tu aurais moins travaillé.", "Si tu réussis l'examen, tu travailleras plus."], "Irréel."),
        T2(42, "Bu kuralın istisnaları da var.", "Cette règle a aussi des exceptions.", ["Cette règle ignore toutes les règles.", "Les exceptions ont aussi fait cette règle.", "Cette exception est la seule règle.", "Les exceptions valent sans cette règle."], "Exception."),
    ]
    o += reading(43, "Le télétravail s'est fortement développé depuis quelques années. Il permet aux salariés de gagner du temps de transport et de mieux organiser leur journée. Beaucoup affirment aussi être plus concentrés chez eux qu'au bureau. Cependant, certains souffrent de l'isolement et de la difficulté à séparer vie privée et vie professionnelle. Les entreprises tentent donc de trouver un équilibre en proposant deux ou trois jours de présence par semaine. Les spécialistes estiment que ce modèle hybride deviendra la norme.", [
        ("Qu'est-ce que le télétravail permet de gagner ?", "Du temps de transport", ["De l'argent de poche", "Des vacances", "De nouveaux bureaux", "Des collègues"], "Deuxième phrase."),
        ("Que disent beaucoup de salariés ?", "Qu'ils sont plus concentrés chez eux", ["Qu'ils ne peuvent pas travailler", "Qu'ils détestent les ordinateurs", "Qu'ils préfèrent le bruit", "Qu'ils dorment au travail"], "Troisième phrase."),
        ("De quoi souffrent certains télétravailleurs ?", "D'isolement", ["De trop de bruit", "De trop de réunions", "De manque d'ordinateurs", "De salaires trop hauts"], "Quatrième phrase."),
        ("Que proposent les entreprises ?", "Deux ou trois jours de présence par semaine", ["Cinq jours au bureau", "Aucun jour au bureau", "Un mois de congé", "Un deuxième emploi"], "Cinquième phrase."),
        ("Que pensent les spécialistes ?", "Que le modèle hybride deviendra la norme", ["Que le télétravail disparaîtra", "Que tous iront au bureau", "Que le travail sera interdit", "Que les bureaux seront vendus"], "Dernière phrase."),
    ])
    o += reading(48, "Les abeilles jouent un rôle essentiel dans la nature. En butinant, elles transportent le pollen d'une fleur à l'autre et permettent ainsi la reproduction de nombreuses plantes. On estime qu'une grande partie de notre alimentation dépend de cette pollinisation. Malheureusement, leur nombre diminue à cause des pesticides, de la perte d'habitats et du changement climatique. Pour les protéger, des apiculteurs et des associations plantent des fleurs sauvages et réclament des règles plus strictes sur les produits chimiques. Chacun peut aussi agir en installant un jardin accueillant sur son balcon.", [
        ("Que font les abeilles en butinant ?", "Elles transportent le pollen d'une fleur à l'autre", ["Elles fabriquent du plastique", "Elles mangent les fleurs", "Elles détruisent les plantes", "Elles dorment sur les feuilles"], "Deuxième phrase."),
        ("De quoi dépend une grande partie de notre alimentation ?", "De la pollinisation", ["Du bruit des insectes", "De la pluie seule", "Des routes", "Des machines"], "Troisième phrase."),
        ("Pourquoi leur nombre diminue-t-il ?", "À cause des pesticides, de la perte d'habitats et du climat", ["À cause de trop de fleurs", "À cause du miel", "À cause des apiculteurs", "À cause du froid seulement"], "Quatrième phrase."),
        ("Que font des associations pour les protéger ?", "Elles plantent des fleurs sauvages", ["Elles coupent les arbres", "Elles ferment les jardins", "Elles vendent du miel pas cher", "Elles construisent des routes"], "Cinquième phrase."),
        ("Que peut faire chacun ?", "Installer un jardin accueillant sur son balcon", ["Acheter plus de pesticides", "Fermer ses fenêtres", "Éviter toutes les fleurs", "Chasser les insectes"], "Dernière phrase."),
    ])
    o += reading(53, "Le système scolaire français est organisé en trois grands niveaux : l'école primaire, le collège et le lycée. L'école est obligatoire de trois à seize ans. À la fin du lycée, les élèves passent le baccalauréat, un examen national qui ouvre l'accès à l'université. L'enseignement public est gratuit, ce qui garantit à tous le droit à l'éducation. Toutefois, des inégalités persistent entre les territoires. Le gouvernement cherche donc à renforcer l'aide aux écoles des quartiers défavorisés.", [
        ("Combien de niveaux comporte le système scolaire ?", "Trois grands niveaux", ["Deux niveaux", "Cinq niveaux", "Un seul niveau", "Dix niveaux"], "Première phrase."),
        ("À quel âge l'école est-elle obligatoire ?", "De trois à seize ans", ["De dix à vingt ans", "À partir de dix-huit ans", "Jusqu'à six ans", "Seulement à sept ans"], "Deuxième phrase."),
        ("À quoi sert le baccalauréat ?", "À ouvrir l'accès à l'université", ["À entrer à l'école maternelle", "À obtenir un permis", "À quitter le pays", "À trouver un logement"], "Troisième phrase."),
        ("Que garantit l'enseignement public gratuit ?", "Le droit à l'éducation pour tous", ["Des vacances sans fin", "Des salaires élevés", "Des écoles privées seulement", "Des examens supprimés"], "Quatrième phrase."),
        ("Que cherche le gouvernement ?", "Renforcer l'aide aux écoles défavorisées", ["Fermer ces écoles", "Supprimer le baccalauréat", "Réduire l'école obligatoire", "Augmenter les inégalités"], "Dernière phrase."),
    ])
    o += reading(58, "L'intelligence artificielle transforme de nombreux secteurs. En médecine, elle aide à détecter plus tôt certaines maladies grâce à l'analyse d'images. Dans l'industrie, elle permet d'optimiser la production et de réduire les pannes. Cependant, cette évolution inquiète : certains métiers pourraient disparaître et les données personnelles doivent être mieux protégées. L'Union européenne prépare donc des règles pour encadrer son usage. Les experts insistent sur la nécessité de former les citoyens afin qu'ils comprennent ces outils.", [
        ("À quoi sert l'IA en médecine ?", "À détecter plus tôt certaines maladies", ["À remplacer les hôpitaux", "À fabriquer des médicaments seuls", "À fermer les cliniques", "À vendre des images"], "Deuxième phrase."),
        ("Que permet-elle dans l'industrie ?", "Optimiser la production et réduire les pannes", ["Augmenter les pannes", "Supprimer les usines", "Arrêter la production", "Éviter tout contrôle"], "Troisième phrase."),
        ("Qu'est-ce qui inquiète ?", "La disparition de métiers et la protection des données", ["La météo", "Le prix du pain", "La longueur des journées", "Le nombre de touristes"], "Quatrième phrase."),
        ("Que prépare l'Union européenne ?", "Des règles pour encadrer l'usage de l'IA", ["Un voyage spatial", "Un nouveau sport", "Une monnaie unique", "Un parc d'attractions"], "Cinquième phrase."),
        ("Sur quoi insistent les experts ?", "Sur la formation des citoyens", ["Sur l'interdiction de l'IA", "Sur la vente de robots", "Sur la fermeture des écoles", "Sur la baisse des salaires"], "Dernière phrase."),
    ])
    o += [
        D(63, "— Bonjour, j'ai rendez-vous avec le docteur Martin.\n— ------\n— Merci, je patienterai là-bas.", "Veuillez vous asseoir dans la salle d'attente, il vous recevra dans quelques minutes.", ["Le docteur Martin est un écrivain célèbre.", "La salle a été construite au Moyen Âge.", "J'aime boire du thé vert.", "L'été est ma saison préférée."], "Médecin."),
        D(64, "— Puis-je vous aider ?\n— ------\n— Alors je vais à la caisse.", "Je cherche une veste chaude pour l'hiver, en taille M.", ["Ma voiture est dans le garage.", "Hier, j'étais à la piscine.", "L'enfant a de la fièvre.", "Le train va partir."], "Magasin."),
        D(65, "— Comment trouvez-vous votre nouveau bureau ?\n— ------\n— Tant mieux, ça me fait plaisir.", "Il est lumineux et moderne, et les collègues sont très sympathiques.", ["Les bureaux sont construits en bois.", "J'habite près d'une rivière.", "Le concert commence à huit heures.", "La clé est sur la table."], "Bureau."),
        D(66, "— Tu as appris que le concert est annulé ?\n— ------\n— Dommage, je m'en faisais une joie.", "Non, que s'est-il passé ? Le chanteur est tombé malade ?", ["Les concerts ont lieu seulement l'hiver.", "Je porte volontiers des chemises bleues.", "Le train est parti hier.", "Le pain est rassis."], "Annulation."),
        D(67, "— Quel est le moyen le plus rapide pour aller à l'aéroport ?\n— ------\n— Merci pour le conseil.", "Prenez le RER, il passe toutes les dix minutes.", ["L'aéroport est situé dans une forêt.", "Les avions sont très grands.", "Je bois mon café sans sucre.", "Aujourd'hui, c'est mercredi."], "Transport."),
        C(68, "Elle a obtenu le poste bien qu'elle ait peu d'expérience.", "Malgré son manque d'expérience, elle a été engagée.", ["À cause de sa grande expérience, elle a été refusée.", "Elle n'a jamais postulé.", "Elle a été licenciée pour trop d'expérience.", "Elle a obtenu le poste sans candidature."], "Concession."),
        C(69, "Il ne faut pas tirer de conclusions hâtives.", "Il vaut mieux ne pas juger trop vite.", ["Il faut toujours décider immédiatement.", "On n'a jamais le droit d'avoir une opinion.", "Il faut tout croire.", "On ne doit lire que la presse."], "Prudence."),
        C(70, "Il s'est fait à l'idée de déménager.", "Il a accepté de devoir déménager.", ["Il refuse de préparer le déménagement.", "Il a déjà annulé le déménagement.", "Il ne se réjouit pas de rentrer.", "Il a chassé cette idée."], "Acceptation."),
        C(71, "Elle est amoureuse jusqu'aux oreilles.", "Elle est éperdument amoureuse de lui.", ["Elle n'a aucun intérêt pour lui.", "Elle n'entend rien avec ses oreilles.", "Elle l'aime un tout petit peu.", "Elle s'est mariée hier."], "Expression."),
        P(72, "Les médias numériques font désormais partie du quotidien scolaire. ------. En même temps, les enseignants doivent apprendre à les utiliser intelligemment.", "Les tablettes et les logiciels permettent d'apprendre à son propre rythme", ["Les tableaux et la craie sont interdits par la loi", "Les élèves apprennent toujours moins avec les écrans", "Les ordinateurs ne s'utilisent que pendant les vacances", "Il n'y a plus de livres dans aucune école"], "'En même temps'."),
        P(73, "Le changement climatique transforme l'agriculture. ------. C'est pourquoi les agriculteurs adaptent leurs méthodes.", "Les sécheresses prolongées et les pluies violentes menacent les récoltes", ["Les hivers doux font geler toutes les plantes", "Les récoltes augmentent automatiquement chaque année", "Les agriculteurs n'ont aucun souci avec la météo", "Les fruits poussent seulement en hiver sous serre"], "'C'est pourquoi'."),
        P(74, "Beaucoup de personnes s'engagent comme bénévoles. ------. Pourtant, les associations souhaitent davantage de jeunes volontaires.", "Elles aident dans des clubs sportifs, chez les pompiers ou dans des structures sociales", ["Elles reçoivent pour cela un salaire élevé chaque mois", "Elles évitent toute forme de vie collective", "Elles travaillent uniquement à l'étranger", "Elles n'ont jamais de temps pour les autres"], "'Pourtant'."),
        P(75, "Le nombre de cyclistes augmente dans les villes. ------. Les municipalités prévoient donc de nouvelles pistes cyclables.", "Le vélo est économique, écologique et souvent plus rapide que la voiture dans les embouteillages", ["Le vélo coûte plus cher que n'importe quelle voiture", "Les voitures seront bientôt interdites partout", "Les piétons n'utilisent plus que des escalators", "Les pistes cyclables sont inutiles à la campagne"], "'donc'."),
        irr(76, ["La Loire est le plus long fleuve de France.", "Elle prend sa source dans le Massif central.", "Ses rives sont ponctuées de nombreux châteaux.", "Les dauphins sont des mammifères marins très intelligents.", "Beaucoup de touristes y font des croisières."], 4, "(IV) yunus."),
        irr(77, ["Le marché de Noël de Strasbourg est célèbre dans toute l'Europe.", "Il a lieu chaque année pendant l'Avent.", "On peut y déguster du vin chaud et des biscuits.", "La Terre tourne sur elle-même en vingt-quatre heures.", "On y trouve aussi de l'artisanat en bois."], 4, "(IV) dünya."),
        irr(78, ["L'Assemblée nationale est l'une des deux chambres du Parlement français.", "Ses députés sont élus pour cinq ans.", "Ils votent les lois.", "Les manchots vivent dans l'hémisphère sud.", "Le gouvernement doit avoir leur confiance."], 4, "(IV) penguen."),
        irr(79, ["Les études à l'université publique en France sont peu coûteuses.", "Les étudiants paient seulement des frais d'inscription modestes.", "Ils bénéficient souvent de tarifs réduits dans les transports.", "Un cube possède six faces.", "Beaucoup d'étudiants étrangers apprécient ces conditions."], 4, "(IV) küp."),
        irr(80, ["Le port du Havre est l'un des plus grands ports de France.", "De nombreux porte-conteneurs y font escale chaque jour.", "Il offre des emplois à beaucoup de personnes.", "Les roses fleurissent surtout au début de l'été.", "Il est aussi apprécié des touristes."], 4, "(IV) gül."),
    ]
    return o
