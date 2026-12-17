"""YDS Fransızca 10."""
from authoring import irr, reading, cloze
from yf06 import V, G, S, D, C, P, T1, T2


def build():
    o = [
        V(1, "La mairie a décidé d'investir davantage dans les ------ en commun.", "transports", ["placards", "boîtes aux lettres", "anniversaires", "vocabulaires"], "Toplu taşıma."),
        V(2, "Le témoin a fait une déclaration ------ devant le tribunal.", "crédible", ["assoiffée", "colorée", "molle", "ensoleillée"], "Güvenilir."),
        V(3, "Après le long hiver, la nature ------ au printemps.", "renaît", ["gèle", "dort", "meurt", "fond"], "Canlanmak."),
        V(4, "Le gouvernement veut ------ les impôts des petites entreprises.", "réduire", ["offrir", "penser", "diriger", "abreuver"], "Azaltmak."),
        V(5, "C'est une personne très ------ qui aide volontiers tout le monde.", "serviable", ["sournoise", "avare", "négligente", "indifférente"], "Yardımsever."),
        V(6, "Les résultats de l'étude sont très ------ et ne laissent aucun doute.", "clairs", ["flous", "contradictoires", "aléatoires", "incertains"], "Net."),
        G(7, "Il a demandé si je ------ l'aider.", "pouvais", ["peux", "pourrai", "ai pu avoir", "pu"], "Discours indirect."),
        G(8, "La femme avec ------ j'ai parlé est médecin.", "qui", ["que", "laquelle de", "dont", "où"], "Relatif."),
        G(9, "Elle s'intéresse ------ l'art moderne.", "à", ["de", "pour", "sur", "en"], "'s'intéresser à'."),
        G(10, "S'il ne pleut pas demain, nous ------ une excursion.", "ferons", ["ferions", "avons fait", "faisons fait", "fassions"], "Futur."),
        G(11, "L'enfant a été ------ par ses parents.", "félicité", ["félicitant", "félicite", "féliciter", "félicitait"], "Participe passé."),
        G(12, "Il a oublié ------ la porte à clé.", "de fermer", ["fermer", "à fermer", "fermé", "ferme"], "Oublier de."),
        G(13, "Plus il s'entraînait, ------ il jouait bien.", "mieux", ["meilleur", "bon", "plus bien", "beaucoup"], "Plus... mieux."),
        G(14, "Le train ------ à Lyon à dix heures.", "arrive", ["arrivent", "arrivais", "arriver", "arrivant"], "Présent."),
        G(15, "Je me réjouis ------ ta visite.", "de", ["à", "sur", "pour", "dans"], "'se réjouir de'."),
        G(16, "Il est ------ en forme que son frère.", "moins", ["le moins", "peu", "plus que", "très"], "Comparatif."),
    ]
    o += cloze(17, "En France, le tri des déchets est de plus en plus important. Chaque foyer (1) ------ plusieurs poubelles pour le papier, le verre, le plastique et les déchets organiques. Celui qui trie mal (2) ------ risquer un avertissement. Les bouteilles consignées peuvent être rapportées au magasin et l'on récupère de l'argent (3) ------. Ces mesures ont contribué à ce que la France (4) ------ les pays qui recyclent le plus. Néanmoins, réduire les déchets reste (5) ------ objectif de la politique environnementale.", [
        ("dispose de", ["dispose en", "disposent", "disposait pour", "disposant"], "Disposer de."),
        ("peut", ["pouvons", "pouvaient", "puisse", "pu"], "Pouvoir."),
        ("en retour", ["en haut", "au loin", "à côté", "en bas"], "Retour."),
        ("fasse partie de", ["fait de", "fassent", "faisait en", "fait à"], "Faire partie de."),
        ("le principal", ["la principale", "les principaux", "plus principal", "principal"], "Accord."),
    ])
    o += cloze(22, "La chute du mur de Berlin, le 9 novembre 1989, est un moment historique. Pendant des semaines, des habitants de l'Allemagne de l'Est (1) ------ réclamé davantage de liberté. Quand le porte-parole du gouvernement annonça par erreur que les frontières (2) ------ ouvertes immédiatement, des milliers de personnes se précipitèrent aux postes-frontières. Les gardes, qui n'avaient (3) ------ reçu d'instructions claires, ouvrirent finalement les barrières. Les gens se prirent dans les bras et (4) ------ ensemble sur le mur. Moins d'un an plus tard, l'Allemagne (5) ------ réunifiée.", [
        ("avaient", ["ont eu", "avait", "ayant", "auront"], "Plus-que-parfait."),
        ("étaient", ["soient", "serait", "seraient été", "étant"], "Discours indirect."),
        ("pourtant", ["jamais", "plutôt", "assez", "bientôt de"], "Adverbe."),
        ("fêtèrent", ["fêter", "fêtés", "fête", "fêtant"], "Passé simple."),
        ("fut", ["est", "serait", "sera", "étant"], "Passé simple."),
    ])
    o += [
        S(27, "Puisque les prix de l'énergie ont augmenté, ------.", "de nombreux foyers essaient d'économiser l'électricité", ["tous laissent les lampes allumées la nuit", "les salaires baissent automatiquement", "les gens ont plus d'argent disponible", "on dépense moins pour le chauffage qu'avant"], "Conséquence."),
        S(28, "Bien qu'il ait fait mauvais, ------.", "nous avons fait la randonnée comme prévu", ["nous sommes restés à cause du soleil", "il ne pleuvait pas du tout", "nous n'avions pas envie de pizza", "la randonnée est tombée dans l'eau"], "Concession."),
        S(29, "Si j'avais plus de temps, ------.", "j'irais plus souvent au théâtre", ["je suis allé hier au théâtre", "je n'allais jamais au théâtre", "je n'aurais plus de temps du tout", "le théâtre aurait fermé"], "Conditionnel."),
        S(30, "Il parlait si vite que ------.", "personne ne pouvait le suivre", ["tout le monde le comprenait bien", "il avait pourtant parlé lentement", "les gens lui demandaient de continuer", "ses amis l'écoutaient très longtemps"], "Conséquence."),
        S(31, "Avant de quitter la maison, ------.", "il vaut mieux éteindre la lumière", ["tu as déjà allumé la lumière", "tu n'éteins jamais la lumière", "la maison était déjà sombre", "tu es déjà parti"], "Temps."),
        S(32, "Elle travaille à sa thèse ------.", "pour rester à l'université après son doctorat", ["sans connaître son sujet", "bien qu'elle n'ait jamais étudié", "parce qu'elle ne veut pas travailler", "au lieu d'écrire"], "But."),
        S(33, "Plus il vieillissait, ------.", "plus il devenait calme et serein", ["moins son frère était jeune", "plus il restait un enfant", "comme s'il était redevenu bébé", "moins il se réveillait"], "Plus... plus."),
        S(34, "Après avoir terminé ses études, ------.", "elle a commencé à travailler dans une entreprise internationale", ["elle commence maintenant ses études", "elle étudie toujours chaque jour", "elle n'a jamais été à l'université", "elle redevient étudiante"], "Antériorité."),
        S(35, "Au lieu de présenter ses excuses, ------.", "il a accusé en plus les autres", ["il a prié tout le monde de lui pardonner", "il a embrassé chacun poliment", "il s'est excusé plusieurs fois", "il est resté modestement silencieux"], "Au lieu de."),
        S(36, "Sans ses lunettes, ------.", "il ne peut presque rien lire", ["il lit particulièrement bien", "il n'a jamais été malade", "il joue très bien au football", "il voit comme un aigle"], "Condition."),
        T1(37, "Les experts préviennent que le nombre de jours de forte chaleur continuera d'augmenter.", "Uzmanlar, aşırı sıcak gün sayısının artmaya devam edeceği konusunda uyarıyor.", ["Uzmanlar sıcak günlerin azalacağını müjdeliyor.", "Uzmanlar sıcak gün sayısının arttığını geçmişte belirtti.", "Sıcak günler yüzünden uzmanlar uyarıdan vazgeçti.", "Uzmanlar sıcak gün sayısının sabit kalacağını söyledi."], "'continuer à'."),
        T1(38, "Si j'avais su cela, j'aurais décidé autrement.", "Bunu bilseydim farklı karar verirdim.", ["Bunu bildiğim için farklı karar verdim.", "Bunu bilmediğim için hâlâ karar vermedim.", "Farklı karar verseydim bunu bilirdim.", "Bunu bildiğim hâlde aynı kararı verdim."], "Irréel."),
        T1(39, "On a informé les employés que le bureau déménagerait la semaine suivante.", "Çalışanlara ofisin ertesi hafta taşınacağı bildirildi.", ["Çalışanlar ofisi ertesi hafta taşıdı.", "Ofis çalışanları ertesi hafta bilgilendirecek.", "Çalışanlar geçen hafta ofisten ayrıldı.", "Ofis taşınma konusunda çalışanlardan bilgi aldı."], "Discours indirect."),
        T2(40, "Bu yılın enflasyon oranının geçen yıldan düşük olması bekleniyor.", "On s'attend à ce que le taux d'inflation soit plus bas cette année que l'an dernier.", ["On s'attend à ce que l'inflation ait été plus haute hier.", "L'inflation attend que l'année soit plus basse.", "On n'attend rien du taux de cette année.", "Le taux de cette année était déjà plus bas qu'avant."], "Attente."),
        T2(41, "Daha çok çalışsaydın sınavı geçerdin.", "Si tu avais plus travaillé, tu aurais réussi l'examen.", ["Si tu travailles plus, tu réussis l'examen hier.", "Tu as réussi l'examen parce que tu as moins travaillé.", "Si tu avais réussi l'examen, tu aurais moins travaillé.", "Si tu réussis l'examen, tu travailleras plus."], "Irréel."),
        T2(42, "Bu kuralın istisnaları da var.", "Cette règle a aussi des exceptions.", ["Cette règle ignore toutes les règles.", "Les exceptions ont aussi fait cette règle.", "Cette exception est la seule règle.", "Les exceptions valent sans cette règle."], "Exception."),
    ]
    o += reading(43, "La réunification de l'Allemagne, le 3 octobre 1990, a mis fin à quarante ans de division. Ce processus a toutefois apporté des défis. L'économie de l'ex-RDA était moins performante, de nombreuses entreprises ont dû fermer et le chômage a fortement augmenté. L'État fédéral a soutenu la reconstruction de l'Est avec des milliards d'euros. Aujourd'hui, les écarts entre l'Est et l'Ouest se sont réduits, mais n'ont pas complètement disparu. De nombreux experts voient donc dans l'égalisation des conditions de vie une tâche toujours importante.", [
        ("Qu'a mis fin la réunification ?", "Quarante ans de division du pays", ["La Seconde Guerre mondiale", "L'époque romaine", "Le Moyen Âge", "L'industrialisation"], "Première phrase."),
        ("Qu'est-il arrivé à beaucoup d'entreprises de la RDA ?", "Elles ont dû fermer", ["Elles ont été agrandies", "Elles ont reçu des prix", "Elles ont déménagé", "Elles ont construit des châteaux"], "Troisième phrase."),
        ("Comment l'État fédéral a-t-il soutenu l'Est ?", "Avec des milliards d'euros", ["Avec des interdictions", "Avec des droits de douane", "Avec des voyages", "Avec des paiements de la RDA"], "Quatrième phrase."),
        ("Où en sont les écarts aujourd'hui ?", "Réduits, mais pas disparus", ["Plus grands qu'avant", "Complètement disparus", "Jamais existé", "Toujours aussi grands"], "Cinquième phrase."),
        ("Que voient les experts comme une tâche importante ?", "L'égalisation des conditions de vie", ["La construction de nouveaux murs", "La division du pays", "La baisse de tous les impôts", "La suppression des entreprises"], "Dernière phrase."),
    ])
    o += reading(48, "La météo influence beaucoup notre humeur. Par temps ensoleillé, beaucoup de gens se sentent plus énergiques et plus heureux, car le corps fabrique de la vitamine D et davantage de sérotonine. En hiver, au contraire, certains souffrent d'une dépression saisonnière causée par le manque de lumière. Les médecins conseillent alors des promenades en plein jour ou des lampes de luminothérapie. Une activité physique régulière et une alimentation équilibrée aident aussi à améliorer l'humeur.", [
        ("Comment le soleil agit-il sur le corps ?", "Il produit de la vitamine D et plus de sérotonine", ["Il fait perdre de l'eau", "Il le fait geler", "Il le fait dormir", "Il le rend plus lourd"], "Deuxième phrase."),
        ("Qu'est-ce qui peut provoquer une dépression saisonnière ?", "Le manque de lumière", ["Trop de soleil", "La chaleur", "Le bruit", "Les sucreries"], "Troisième phrase."),
        ("Que conseillent les médecins ?", "Des promenades en plein jour ou des lampes de luminothérapie", ["Rester couché toute la journée", "Rester dans le noir", "Éviter tout mouvement", "Travailler la nuit"], "Quatrième phrase."),
        ("Qu'est-ce qui aide aussi ?", "L'activité physique et une alimentation équilibrée", ["L'alcool", "Un sommeil irrégulier", "Les repas rapides", "La télévision pendant des heures"], "Dernière phrase."),
        ("Quelle est l'idée principale du texte ?", "La météo influence l'humeur", ["La météo est sans importance", "L'hiver est sain", "La vitamine D est nuisible", "Le soleil fatigue"], "Texte entier."),
    ])
    o += reading(53, "De célèbres inventeurs ont changé le monde. Louis Braille a mis au point au dix-neuvième siècle un système d'écriture en relief qui permet aux aveugles de lire. Les frères Lumière ont présenté en 1895 le premier film projeté devant un public payant. Louis Pasteur a développé des vaccins et montré l'importance de l'hygiène. Marie Curie a découvert le radium et le polonium, et reçu deux prix Nobel. Beaucoup de ces découvertes influencent encore notre vie quotidienne.", [
        ("Qu'a mis au point Louis Braille ?", "Un système d'écriture en relief", ["Le cinéma", "Le vaccin", "L'automobile", "Le téléphone"], "Deuxième phrase."),
        ("À quoi sert ce système ?", "À permettre aux aveugles de lire", ["À voyager", "À cuisiner", "À dessiner", "À naviguer"], "Deuxième phrase."),
        ("Que présentent les frères Lumière en 1895 ?", "Le premier film projeté devant un public payant", ["Le premier avion", "Le premier téléphone", "Un vaccin", "Un satellite"], "Troisième phrase."),
        ("Que développe Louis Pasteur ?", "Des vaccins", ["Des fusées", "Des livres", "Des ponts", "Des trains"], "Quatrième phrase."),
        ("Qu'a reçu Marie Curie ?", "Deux prix Nobel", ["Un prix de sport", "Aucun prix", "Un prix de cuisine", "Un seul prix de musique"], "Cinquième phrase."),
    ])
    o += reading(58, "Dans les villes françaises, le trafic de livraison ne cesse de croître. Avec l'essor du commerce en ligne, des milliers de camionnettes circulent chaque jour et s'arrêtent souvent en double file. Cela provoque des embouteillages et des situations dangereuses pour les cyclistes. Plusieurs villes testent donc des vélos cargos qui livrent les colis sans polluer. Des micro-dépôts apparaissent aussi, d'où le dernier trajet se fait sans émissions. Les critiques soulignent que ces solutions ne fonctionnent que sur de courtes distances. Elles sont néanmoins considérées comme un élément important de la ville de demain.", [
        ("Pourquoi le trafic de livraison augmente-t-il ?", "À cause de l'essor du commerce en ligne", ["À cause de moins de voitures", "À cause de nouveaux ponts", "À cause de l'hiver", "À cause de moins d'habitants"], "Deuxième phrase."),
        ("Quelles en sont les conséquences ?", "Embouteillages et situations dangereuses pour les cyclistes", ["Plus de places de parking", "Moins de bruit", "Un air pur", "Des rues vides"], "Troisième phrase."),
        ("Que testent plusieurs villes ?", "Des vélos cargos pour livrer les colis", ["Des voitures volantes", "Des zeppelins", "Des bateaux", "Des trains"], "Quatrième phrase."),
        ("Que sont les micro-dépôts ?", "Des lieux d'où le dernier trajet se fait sans émissions", ["De grands entrepôts", "Des stations-service", "Des parkings pour camions", "Des bureaux de poste à l'étranger"], "Cinquième phrase."),
        ("Que critiquent les détracteurs ?", "Ces solutions ne marchent que sur de courtes distances", ["Elles sont trop bruyantes", "Elles sont interdites", "Elles sont trop rapides", "Elles polluent beaucoup"], "Sixième phrase."),
    ])
    o += [
        D(63, "— Avez-vous déjà réservé une table ?\n— ------\n— Alors je vous montre votre place.", "Oui, au nom de Martin, pour quatre personnes à vingt heures.", ["La table est en chêne massif.", "Je n'ai pas d'animal.", "Hier, j'ai lu un livre.", "Il fait beau aujourd'hui."], "Restaurant."),
        D(64, "— Pourriez-vous m'indiquer la mairie, s'il vous plaît ?\n— ------\n— Merci, c'est très aimable.", "Allez tout droit, puis tournez à gauche après le feu.", ["La mairie date du Moyen Âge.", "Je suis enseignant.", "Mon chien est malade.", "En été, je pars en Espagne."], "Direction."),
        D(65, "— Comment étaient tes vacances ?\n— ------\n— Ça a l'air merveilleux, j'aimerais y aller aussi.", "Formidables, deux semaines au bord de la mer avec un temps parfait.", ["Vacances est un mot français.", "J'ai perdu ma clé.", "L'examen commence à neuf heures.", "Mon frère habite à Bordeaux."], "Vacances."),
        D(66, "— Puis-je vous apporter autre chose ?\n— ------\n— Avec plaisir, je vous apporte l'addition tout de suite.", "Non merci, nous voudrions payer.", ["La soupe était à base de légumes.", "J'aime les romans policiers.", "Demain, je vais à Lille.", "Il a une nouvelle voiture."], "Addition."),
        D(67, "— Pourquoi es-tu si fatigué ?\n— ------\n— Alors couche-toi plus tôt.", "J'ai travaillé toute la nuit pour l'examen et je n'ai presque pas dormi.", ["La fatigue est un nom féminin.", "Ma sœur joue du piano.", "Le bus passe toutes les dix minutes.", "Les roses fleurissent au jardin."], "Fatigue."),
        C(68, "Il a réussi son examen de justesse.", "Il a réussi son examen, mais de très peu.", ["Il a eu la meilleure note.", "Il n'a pas passé l'examen.", "Il l'a réussi sans effort.", "Il a échoué."], "Expression."),
        C(69, "Elle m'est devenue très chère.", "Je me suis beaucoup attaché à elle.", ["Je ne l'ai jamais aimée.", "Elle coûte très cher.", "Je l'ai oubliée.", "Elle habite très loin."], "Expression."),
        C(70, "Ça me paraît louche.", "Cela me semble étrange et suspect.", ["Cela me plaît beaucoup.", "Cela est évident.", "Cela est très simple.", "Cela me rend heureux."], "Expression."),
        C(71, "Je fais fausse route.", "Je me trompe dans mon raisonnement.", ["Je roule sur l'autoroute.", "J'ai raison.", "Je construis une route.", "Je travaille dans une mine."], "Expression."),
        P(72, "Beaucoup de gens travaillent aujourd'hui à domicile. ------. Pourtant, le contact personnel avec les collègues manque à beaucoup.", "Ils économisent le trajet et organisent leur temps plus librement", ["Ils perdent ainsi automatiquement leur emploi", "Ils doivent voyager trois heures par jour", "Ils n'ont pas le droit de quitter leur logement", "Ils n'ont pas accès à des ordinateurs"], "'Pourtant'."),
        P(73, "Les prix des denrées alimentaires ont fortement augmenté. ------. C'est pourquoi les consommateurs font davantage attention aux promotions.", "Parmi les causes figurent la hausse des coûts d'énergie et les difficultés de livraison", ["Parmi les causes figurent les bas salaires agricoles seulement", "Parmi les causes figurent des transports bon marché et de bonnes récoltes", "Plus personne ne fait ses courses", "Les supermarchés ont été interdits"], "'C'est pourquoi'."),
        P(74, "Beaucoup d'adolescents passent plusieurs heures par jour sur leur smartphone. ------. Parents et enseignants s'en inquiètent donc.", "Il leur reste moins de temps pour le sport, le sommeil et les rencontres", ["Ils ont alors beaucoup plus de temps pour le sport et le sommeil", "Ils ne lisent désormais que des livres imprimés", "Ils perdent aussitôt leurs téléphones", "La consommation d'électricité baisse partout"], "'donc'."),
        P(75, "La numérisation transforme le monde du travail. ------. C'est pourquoi la formation continue gagne en importance.", "De nombreuses tâches simples sont automatisées alors que de nouveaux métiers apparaissent", ["Tous les métiers restent inchangés pour toujours", "Les ordinateurs sont retirés des bureaux", "Il n'apparaît que des emplois sans technologie", "Plus personne n'a besoin d'apprendre"], "'C'est pourquoi'."),
        irr(76, ["Le Danube est le deuxième plus long fleuve d'Europe.", "Il prend sa source en Forêt-Noire.", "Il traverse plusieurs capitales avant la mer Noire.", "Le café est fabriqué à partir de grains torréfiés.", "Beaucoup de châteaux bordent ses rives."], 4, "(IV) kahve."),
        irr(77, ["Le Carnaval de Nice est célèbre dans le monde entier.", "Il a lieu chaque année en février.", "Des chars fleuris défilent dans les rues.", "Les baleines sont les plus grands mammifères.", "Des milliers de spectateurs assistent aux défilés."], 4, "(IV) balina."),
        irr(78, ["Les climatologues étudient les effets du réchauffement.", "Ils mesurent les températures et le niveau de la mer.", "Leurs données montrent une tendance claire.", "Le vélo a été inventé au dix-neuvième siècle.", "Les responsables politiques s'appuient sur ces résultats."], 4, "(IV) bisiklet."),
        irr(79, ["La langue française compte de nombreux dialectes régionaux.", "Le provençal et le breton sont très différents.", "Malgré cela, les locuteurs se comprennent bien.", "Les volcans naissent du mouvement des plaques.", "À l'école, on enseigne le français standard."], 4, "(IV) volkan."),
        irr(80, ["Le gâteau basque est une pâtisserie traditionnelle du sud-ouest.", "Il est garni de crème ou de confiture de cerises.", "De nombreux touristes le goûtent dans les boulangeries locales.", "La Lune tourne autour de la Terre.", "La recette se transmet de génération en génération."], 4, "(IV) ay."),
    ]
    return o
