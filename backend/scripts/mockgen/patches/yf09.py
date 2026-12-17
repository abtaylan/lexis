"""YDS Fransızca 9."""
from authoring import irr, reading, cloze
from yf06 import V, G, S, D, C, P, T1, T2


def build():
    o = [
        V(1, "La ville de Strasbourg est connue pour sa ------ cathédrale et son centre historique.", "impressionnante", ["silencieuse", "humide", "cassée", "assoiffée"], "Etkileyici."),
        V(2, "Pour améliorer la qualité de l'air, plusieurs villes ont créé des ------ à faibles émissions.", "zones", ["lunettes", "contes", "anniversaires", "recettes"], "Bölge."),
        V(3, "Le patron a ------ ses employés pour leur excellent travail.", "félicité", ["interdit", "quitté", "brûlé", "confondu"], "Tebrik."),
        V(4, "Faute de pluie, la récolte de cette année a été très ------.", "mauvaise", ["joyeuse", "bruyante", "ronde", "fraîche"], "Kötü."),
        V(5, "Le chercheur a fait une ------ qui pourrait faire avancer la médecine.", "découverte", ["absence", "livraison", "décoration", "habitude"], "Keşif."),
        V(6, "L'entreprise a enregistré de fortes ------ et a dû réduire ses effectifs.", "pertes", ["fêtes", "vacances", "récompenses", "cadeaux"], "Zarar."),
        G(7, "Elle a dit qu'elle ------ au cinéma la veille.", "était allée", ["serait allée", "va", "allait aller", "ira"], "Discours indirect."),
        G(8, "Il attend l'autobus ------ deux heures.", "depuis", ["il y a", "pendant que", "dans", "pour que"], "Depuis."),
        G(9, "Le film ------ nous avons vu hier était excellent.", "que", ["dont", "où", "qui", "quoi"], "Relatif."),
        G(10, "Si tu me l'avais dit, je t'------ aidé.", "aurais", ["ai", "avais", "aurai", "aie"], "Irréel."),
        G(11, "Le bâtiment ------ construit en 1900.", "a été", ["est eu", "a", "avait", "serait"], "Passif."),
        G(12, "Il se plaint toujours ------ la chaleur.", "de", ["à", "sur", "contre", "pour de"], "'se plaindre de'."),
        G(13, "Ce sont les ------ résultats de l'année.", "meilleurs", ["meilleur", "mieux", "plus bons", "bons"], "Superlatif."),
        G(14, "Je me demande ------ elle a fait hier soir.", "ce qu'", ["que", "qui", "où que", "quoi"], "Interrogation indirecte."),
        G(15, "Elle a discuté ------ ses amis de ce projet.", "avec", ["sur", "chez", "par", "vers de"], "Préposition."),
        G(16, "Il fait si chaud ------ je n'arrive pas à dormir.", "que", ["car", "donc", "mais", "ni"], "Si... que."),
    ]
    o += cloze(17, "Strasbourg se situe en Alsace, près de la frontière allemande. La ville abrite le Parlement européen, (1) ------ attire de nombreux visiteurs. La cathédrale, construite au Moyen Âge, (2) ------ l'un des plus beaux édifices gothiques. Chaque hiver, le marché de Noël (3) ------ des millions de personnes. Pour (4) ------ la ville autrement, on peut faire une promenade en bateau sur l'Ill. Malgré le tourisme, Strasbourg (5) ------ une ville agréable à vivre.", [
        ("ce qui", ["ce que", "dont", "où", "qui que"], "Relatif."),
        ("passe pour", ["passent", "passait de", "passer", "passant"], "Présent."),
        ("attire", ["attirent", "attirer", "attiré", "attirant"], "Présent."),
        ("découvrir", ["découvert", "découvre", "découvrant", "découvrait"], "Infinitif."),
        ("reste", ["restent", "restait être", "rester", "restant"], "Présent."),
    ])
    o += cloze(22, "Le nombre de voitures électriques augmente en France chaque année. L'État (1) ------ l'achat avec un bonus. Parallèlement, on (2) ------ de plus en plus de bornes de recharge. Pourtant, l'autonomie reste souvent (3) ------. Les voitures électriques coûtent aussi plus cher à l'achat (4) ------ les modèles essence. Mais sur le long terme, elles reviennent moins cher, (5) ------ le coût de l'électricité est inférieur à celui du carburant.", [
        ("soutient", ["soutiennent", "soutenait de", "soutenir", "soutenu"], "Présent."),
        ("installe", ["installent", "est installe", "installer", "installant"], "On + présent."),
        ("limitée", ["limité", "limitant", "limiter", "limitent"], "Accord."),
        ("que", ["comme", "de", "dont", "où"], "Comparatif."),
        ("parce que", ["bien que", "avant que", "pour que", "sans que"], "Cause."),
    ])
    o += [
        S(27, "Comme le prix de l'énergie a augmenté, ------.", "beaucoup de ménages essaient d'économiser l'électricité", ["tous laissent les lumières allumées toute la nuit", "on dépense moins pour le chauffage qu'avant", "les salaires baissent automatiquement", "les gens ont plus d'argent disponible"], "Conséquence."),
        S(28, "Bien qu'il fît mauvais temps, ------.", "nous sommes partis en randonnée comme prévu", ["nous sommes restés à cause du soleil", "il ne pleuvait pas du tout", "nous n'avions pas envie de pizza", "la randonnée a été remise à l'an dernier"], "Concession."),
        S(29, "Si j'avais plus de temps, ------.", "j'irais plus souvent au théâtre", ["je suis allé au théâtre hier", "je n'allais jamais au théâtre", "je n'ai plus de temps du tout", "le théâtre aurait été fermé"], "Conditionnel."),
        S(30, "Il parlait si vite que ------.", "personne ne pouvait le suivre", ["tous le comprenaient parfaitement", "il avait pourtant parlé lentement", "ses auditeurs l'écoutaient longtemps", "les gens lui demandaient de parler"], "Conséquence."),
        S(31, "Avant de quitter la maison, ------.", "tu devrais éteindre la lumière", ["tu as allumé la lumière", "tu n'éteins pas la lumière", "la maison était déjà sombre", "tu es déjà parti"], "Temps."),
        S(32, "Elle prépare sa thèse ------.", "pour rester à l'université après le doctorat", ["sans connaître son sujet", "bien qu'elle n'ait jamais étudié", "parce qu'elle ne veut pas travailler", "au lieu d'écrire"], "But."),
        S(33, "Plus il vieillissait, ------.", "plus il devenait calme et serein", ["moins son frère était jeune", "plus il restait enfant", "comme s'il était un enfant", "moins il dormait jamais"], "Plus... plus."),
        S(34, "Après avoir fini ses études, ------.", "elle a commencé à travailler dans une société internationale", ["elle commence maintenant ses études", "elle étudie toujours tous les jours", "elle n'a jamais été à l'université", "elle redevient étudiante"], "Antériorité."),
        S(35, "Au lieu de s'excuser, ------.", "il a en plus accusé les autres", ["il a prié tout le monde de lui pardonner", "il a poliment embrassé chacun", "il s'est excusé plusieurs fois", "il est resté modestement silencieux"], "Au lieu de."),
        S(36, "Sans son manteau, ------.", "il aurait eu très froid ce soir-là", ["il avait trop chaud tout l'hiver", "il joue très bien au tennis", "il vole comme un oiseau", "il ne sort jamais au printemps"], "Condition."),
        T1(37, "Les experts avertissent que le nombre de jours de forte chaleur continuera d'augmenter dans les années à venir.", "Uzmanlar, önümüzdeki yıllarda aşırı sıcak gün sayısının artmaya devam edeceği konusunda uyarıyor.", ["Uzmanlar sıcak günlerin azalacağını söylüyor.", "Uzmanlar geçmişte sıcak günlerin arttığını belirtti.", "Sıcak günler yüzünden uzmanlar uyarıdan vazgeçti.", "Uzmanlar sıcak gün sayısının sabit kalacağını açıkladı."], "'avertir'."),
        T1(38, "Bien qu'elle habite ici depuis dix ans, elle ne connaît toujours pas ses voisins.", "On yıldır burada oturmasına rağmen komşularını hâlâ tanımıyor.", ["On yıldır burada oturduğu için komşularını çok iyi tanıyor.", "Buraya yeni taşındığı için komşularını tanımıyor.", "Komşularını tanıdığından on yıldır burada oturuyor.", "On yıl önce komşularını tanıyordu, şimdi tanımıyor."], "'bien que'."),
        T1(39, "Si j'avais accepté l'offre, je serais riche maintenant.", "Teklifi kabul etseydim şimdi zengin olurdum.", ["Teklifi kabul ettiğim için şimdi zenginim.", "Teklifi reddettiğim hâlde şimdi zenginim.", "Zengin olmasaydım teklifi kabul ederdim.", "Teklif şimdi kabul edilecek."], "Irréel."),
        T2(40, "Yeni müfredatın gelecek yıl uygulanacağı duyuruldu.", "On a annoncé que le nouveau programme serait appliqué l'année prochaine.", ["Le programme a annoncé l'année prochaine.", "On a annoncé que le programme était appliqué l'an dernier.", "L'année prochaine applique le programme annoncé.", "Le nouveau programme n'est plus appliqué."], "Passif."),
        T2(41, "Daha erken çıksaydın treni kaçırmazdın.", "Si tu étais parti plus tôt, tu n'aurais pas manqué le train.", ["Si tu pars plus tôt, tu manques le train hier.", "Tu as manqué le train parce que tu es parti plus tôt.", "Si tu avais manqué le train, tu serais parti plus tôt.", "Si tu manques le train, tu partiras plus tôt."], "Irréel."),
        T2(42, "Herkesin görüşünü almamız gerekiyor.", "Nous devons recueillir l'avis de tout le monde.", ["Nous ne devons recueillir l'avis de personne.", "Tout le monde doit nous recueillir.", "L'avis ne nous est pas nécessaire.", "Nous avons perdu tous les avis."], "Obligation."),
    ]
    o += reading(43, "Strasbourg est à la fois une ville française et un symbole de l'Europe. Elle accueille le Parlement européen et le Conseil de l'Europe. La Grande-Île, son centre historique, est classée au patrimoine mondial. La ville est aussi réputée pour sa gastronomie alsacienne, comme la choucroute et la tarte flambée. Beaucoup d'étudiants étrangers y viennent grâce à son université. Cependant, le logement y devient de plus en plus cher.", [
        ("Quelles institutions européennes y siègent ?", "Le Parlement européen et le Conseil de l'Europe", ["La Banque mondiale", "L'ONU", "L'OTAN", "La FIFA"], "Deuxième phrase."),
        ("Qu'est-ce qui est classé au patrimoine mondial ?", "La Grande-Île", ["L'aéroport", "La gare", "Le pont seul", "Le stade"], "Troisième phrase."),
        ("Pour quoi la ville est-elle réputée ?", "Pour sa gastronomie alsacienne", ["Pour ses plages", "Pour ses déserts", "Pour ses volcans", "Pour ses glaciers"], "Quatrième phrase."),
        ("Pourquoi beaucoup d'étudiants étrangers y viennent-ils ?", "Grâce à son université", ["Grâce à sa mer", "Grâce à ses montagnes", "Grâce à son climat chaud", "Grâce à ses taxes basses"], "Cinquième phrase."),
        ("Quel problème est mentionné ?", "Le logement devient plus cher", ["Le logement devient gratuit", "La ville est vide", "Les universités ferment", "Les trains s'arrêtent"], "Dernière phrase."),
    ])
    o += reading(48, "Les cafés jouent un rôle important dans la vie sociale française. On s'y retrouve pour discuter, lire le journal ou travailler. Depuis le dix-septième siècle, les écrivains et les artistes y trouvent l'inspiration. Aujourd'hui, la plupart des cafés proposent aussi la connexion internet gratuite. Cependant, beaucoup de petits cafés de village ont fermé ces dernières années. Pour les sauver, certaines communes les rachètent et les gèrent elles-mêmes.", [
        ("Pourquoi va-t-on au café ?", "Pour discuter, lire ou travailler", ["Pour dormir", "Pour faire du sport", "Pour voter", "Pour prendre l'avion"], "Deuxième phrase."),
        ("Qui y trouve l'inspiration depuis le XVIIe siècle ?", "Les écrivains et les artistes", ["Les pompiers", "Les juges", "Les pilotes", "Les facteurs"], "Troisième phrase."),
        ("Que proposent la plupart des cafés aujourd'hui ?", "Internet gratuit", ["Des chambres", "Des voitures", "Des billets d'avion", "Des cours de danse"], "Quatrième phrase."),
        ("Qu'est-ce qui s'est passé ces dernières années ?", "Beaucoup de petits cafés de village ont fermé", ["Tous les cafés ont ouvert", "Les cafés ont doublé de taille", "Les villages ont disparu", "Les cafés sont devenus gratuits"], "Cinquième phrase."),
        ("Que font certaines communes ?", "Elles rachètent des cafés et les gèrent", ["Elles les détruisent", "Elles les interdisent", "Elles les vendent à l'étranger", "Elles les transforment en routes"], "Dernière phrase."),
    ])
    o += reading(53, "Le Festival de Cannes est l'un des événements cinématographiques les plus célèbres du monde. Il a lieu chaque année en mai sur la Côte d'Azur. Des films du monde entier y sont présentés et un jury décerne la Palme d'or. Les acteurs et réalisateurs montent les marches du Palais des festivals devant les photographes. Le festival est aussi un lieu où les producteurs négocient des contrats. Pour le public ordinaire, l'accès aux projections est toutefois très limité.", [
        ("Quand a lieu le Festival de Cannes ?", "Chaque année en mai", ["Chaque hiver", "Tous les dix ans", "Chaque dimanche", "En septembre seulement"], "Deuxième phrase."),
        ("Que décerne le jury ?", "La Palme d'or", ["Le Ballon d'or", "Le Prix Nobel", "La Coupe du monde", "Le Tour de France"], "Troisième phrase."),
        ("Qui monte les marches ?", "Les acteurs et les réalisateurs", ["Les facteurs", "Les agriculteurs", "Les pêcheurs", "Les boulangers"], "Quatrième phrase."),
        ("Que négocient les producteurs ?", "Des contrats", ["Des maisons", "Des vêtements", "Des voitures", "Des fruits"], "Cinquième phrase."),
        ("Que dit le texte du public ordinaire ?", "Son accès aux projections est très limité", ["Il entre partout librement", "Il juge les films", "Il décerne la Palme", "Il organise le festival"], "Dernière phrase."),
    ])
    o += reading(58, "Le marathon est une course de plus de quarante kilomètres qui attire des millions de passionnés. Pour s'y préparer, les spécialistes conseillent un entraînement progressif de plusieurs mois. Il faut aussi soigner son alimentation et son sommeil. Les coureurs débutants sous-estiment souvent l'importance du repos. Les blessures, notamment aux genoux, sont fréquentes quand on augmente trop vite la distance. Un bon équipement, et surtout de bonnes chaussures, réduit nettement ces risques.", [
        ("Quelle est la distance d'un marathon ?", "Plus de quarante kilomètres", ["Dix kilomètres", "Cent kilomètres", "Cinq kilomètres", "Mille mètres"], "Première phrase."),
        ("Que conseillent les spécialistes ?", "Un entraînement progressif de plusieurs mois", ["Une préparation d'un jour", "Aucun entraînement", "Courir sans repos", "Manger beaucoup de sucre"], "Deuxième phrase."),
        ("Qu'est-ce qu'il faut aussi soigner ?", "L'alimentation et le sommeil", ["Les lunettes", "Les vacances", "Les voitures", "Les voisins"], "Troisième phrase."),
        ("Que sous-estiment les débutants ?", "L'importance du repos", ["Le prix du billet", "La longueur du ruban", "La météo", "Leur nom"], "Quatrième phrase."),
        ("Qu'est-ce qui réduit les risques de blessure ?", "Un bon équipement, surtout de bonnes chaussures", ["Un sac lourd", "Des chaussettes mouillées", "Un casque", "Un vélo"], "Dernière phrase."),
    ])
    o += [
        D(63, "— Excusez-moi, où se trouve la poste, s'il vous plaît ?\n— ------\n— Merci, c'est très aimable.", "Continuez tout droit, puis prenez la deuxième rue à gauche.", ["La poste a été fondée au Moyen Âge.", "Je suis professeur.", "Mon chien est malade.", "L'été, je pars en Espagne."], "Direction."),
        D(64, "— Vous avez réservé une table ?\n— ------\n— Je vous montre votre place tout de suite.", "Oui, au nom de Durand, pour quatre personnes à vingt heures.", ["La table est en chêne.", "Je n'ai pas d'animaux.", "Hier, j'ai lu un livre.", "Il fait beau aujourd'hui."], "Restaurant."),
        D(65, "— Comment se sont passées tes vacances ?\n— ------\n— Ça a l'air superbe, j'aimerais y aller aussi.", "Formidables, nous avons passé deux semaines en Bretagne et il a fait un temps magnifique.", ["Vacances est un mot français.", "J'ai perdu ma clé.", "L'examen commence à neuf heures.", "Mon frère habite à Lyon."], "Vacances."),
        D(66, "— Désirez-vous autre chose ?\n— ------\n— Avec plaisir, je vous apporte l'addition.", "Non merci, nous voudrions régler.", ["La soupe était faite avec des légumes.", "J'aime lire des polars.", "Demain, je vais à Lille.", "Il a une nouvelle voiture."], "Addition."),
        D(67, "— Pourquoi es-tu si fatigué aujourd'hui ?\n— ------\n— Alors couche-toi plus tôt.", "J'ai révisé toute la nuit pour l'examen et j'ai à peine dormi.", ["La fatigue est un nom.", "Ma sœur joue du piano.", "Le bus passe toutes les dix minutes.", "Les roses fleurissent au jardin."], "Fatigue."),
        C(68, "Il a réussi l'examen de justesse.", "Il a réussi l'examen mais de très peu.", ["Il l'a réussi avec la meilleure note.", "Il n'a pas passé l'examen.", "Il l'a réussi sans effort.", "Il a échoué."], "Expression."),
        C(69, "Cette fille m'est devenue très chère.", "Je me suis beaucoup attaché à elle.", ["Je ne l'ai jamais aimée.", "Elle coûte très cher.", "Je l'ai oubliée.", "Elle habite très loin."], "Expression."),
        C(70, "Cela me paraît louche.", "Cela me semble suspect.", ["Cela me plaît beaucoup.", "Cela est évident.", "Cela est très simple.", "Cela me rend heureux."], "Expression."),
        C(71, "Je fais fausse route.", "Je me trompe dans mon raisonnement.", ["Je roule sur l'autoroute.", "J'ai raison.", "Je construis une route.", "Je travaille dans une mine."], "Expression."),
        P(72, "Beaucoup de personnes travaillent désormais à domicile. ------. Pourtant, le contact avec les collègues manque à beaucoup.", "Elles gagnent du temps de transport et organisent plus librement leur journée", ["Elles perdent automatiquement leur emploi", "Elles doivent voyager trois heures par jour", "Elles n'ont pas le droit de quitter leur logement", "Elles n'ont pas accès à l'ordinateur"], "'Pourtant'."),
        P(73, "Le prix des aliments a nettement augmenté ces dernières années. ------. Aussi, beaucoup de consommateurs surveillent davantage les promotions.", "Parmi les causes figurent la hausse des coûts d'énergie et les difficultés d'approvisionnement", ["Parmi les causes figurent les bas salaires agricoles seulement", "Parmi les causes figurent des transports bon marché et de bonnes récoltes", "Cela vient du fait que plus personne ne fait ses courses", "Cela vient du fait que les supermarchés sont interdits"], "'Aussi'."),
        P(74, "De nombreux adolescents passent plusieurs heures par jour sur leur téléphone. ------. Parents et enseignants s'inquiètent donc.", "Il leur reste ainsi moins de temps pour le sport, le sommeil et les rencontres", ["Ils ont ainsi beaucoup plus de temps pour le sport et le sommeil", "Ils ne lisent plus que des livres imprimés", "Ils perdent immédiatement leurs téléphones", "La consommation d'électricité baisse partout"], "'donc'."),
        P(75, "La numérisation transforme le monde du travail. ------. C'est pourquoi la formation continue prend de l'importance.", "De nombreuses tâches simples sont automatisées tandis que de nouveaux métiers apparaissent", ["Tous les métiers restent éternellement inchangés", "Les ordinateurs sont retirés des bureaux", "Il n'apparaît que des emplois sans technologie", "Personne n'a plus besoin d'apprendre"], "'C'est pourquoi'."),
        irr(76, ["Le Rhin est l'un des plus longs fleuves d'Europe.", "Il prend sa source dans les Alpes suisses.", "Il traverse plusieurs pays avant la mer du Nord.", "Le café est fait de grains torréfiés.", "Beaucoup de châteaux bordent ses rives."], 4, "(IV) kahve."),
        irr(77, ["La Fête de la musique a lieu le 21 juin dans toute la France.", "Des concerts gratuits se tiennent dans les rues et les parcs.", "Musiciens amateurs et professionnels s'y retrouvent.", "Les baleines sont les plus grands mammifères.", "Elle a été créée en 1982."], 4, "(IV) balina."),
        irr(78, ["Les scientifiques étudient les effets du changement climatique.", "Ils mesurent les températures et le niveau des mers.", "Leurs données montrent une tendance nette.", "Le vélo a été inventé au dix-neuvième siècle.", "Les responsables politiques s'en servent pour décider."], 4, "(IV) bisiklet."),
        irr(79, ["La cathédrale de Chartres est un chef-d'œuvre de l'art gothique.", "Sa construction a pris plusieurs décennies.", "Elle est inscrite au patrimoine mondial de l'UNESCO.", "Les requins sont des poissons carnivores.", "Chaque année, des milliers de visiteurs la découvrent."], 4, "(IV) köpekbalığı."),
        irr(80, ["Un petit-déjeuner équilibré donne de l'énergie pour la journée.", "Pain complet, fruits et yaourt sont de bons choix.", "Beaucoup de gens prennent aussi du café ou du thé.", "Le premier avion a volé en 1903.", "Celui qui ne déjeune pas se fatigue souvent plus vite."], 4, "(IV) uçak."),
    ]
    return o
