"""Canlı sınav: YDS İspanyolca 2027/2 (Mayıs)."""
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
        V(1, "Los investigadores lograron ---- un nuevo método para purificar el agua potable.", "desarrollar", ["freír", "peinar", "poblar", "alimentar"], "Yöntem geliştirmek."),
        V(2, "El alcalde prometió ---- el desempleo en la región antes de fin de año.", "reducir", ["probar", "doblar un periódico", "arrancar", "charlar"], "İşsizliği azaltmak."),
        V(3, "Los trabajadores convocaron una ---- para exigir mejores salarios.", "huelga", ["siesta", "catástrofe", "vacación", "caminata"], "Grev."),
        V(4, "Hay que ---- las facturas antes de fin de mes para evitar una multa.", "pagar", ["soñar", "plantar", "barrer", "secar"], "Fatura ödemek."),
        V(5, "Este médico es muy ----: trata a cada paciente con mucha atención.", "atento", ["perezoso", "torpe", "ruidoso", "tacaño"], "İlgili."),
        V(6, "El paisaje era tan ---- que todos los turistas sacaron fotos.", "magnífico", ["ordinario", "feo", "peligroso", "polvoriento"], "Muhteşem."),
        G(7, "Si estudiaras con regularidad, ---- los exámenes con más facilidad.", "aprobarías", ["apruebas", "aprobaste", "aprobarás", "aprobar"], "İkinci tip koşul."),
        G(8, "Ella dijo que ---- a Sevilla al año siguiente.", "se mudaría", ["se muda", "se mudó", "se mudara hoy", "se mudando"], "Dolaylı gelecek."),
        G(9, "Los niños de ---- hablamos ganaron el concurso de dibujo.", "quienes", ["que", "cual", "cuyo", "donde"], "Ilgi zamiri."),
        G(10, "Es necesario que ---- el proyecto antes del viernes.", "terminemos", ["terminamos", "terminaremos", "terminábamos", "terminaríamos"], "Subjuntivo."),
        G(11, "Después de ---- la carta, salió de la oficina.", "leer", ["leyó", "leído", "leyendo ya", "leerá"], "Después de + mastar."),
        G(12, "Esta carta ---- escrita por mi abuela hace cincuenta años.", "fue", ["era", "será", "haya", "sería"], "Edilgen."),
        G(13, "Volvimos tarde ---- había mucho tráfico.", "porque", ["para que", "aunque", "antes de que", "sin que"], "Neden."),
        G(14, "Busco un libro que ---- fácil para los principiantes.", "sea", ["es", "era", "será", "fue"], "Belirsiz nesne: subjuntivo."),
        G(15, "El partido se celebró ---- la lluvia.", "a pesar de", ["gracias a", "debido a", "a causa de", "antes de"], "Karşıtlık."),
        G(16, "Ella habla inglés ---- fluidamente que su hermano.", "más", ["tan", "tanto", "muy", "mejor"], "Mukayese."),
    ]
    o += cloze(17, "El tomate llegó a Europa desde América en el siglo XVI, pero durante mucho tiempo (17) ---- considerado una planta decorativa e incluso venenosa. Fueron los cocineros italianos y españoles (18) ---- empezaron a usarlo en la cocina. Hoy el tomate es un ingrediente esencial en platos como el gazpacho, la ensalada o la salsa de pasta. España es uno de los principales productores de Europa, (19) ---- se cultiva sobre todo en el sur. Los médicos recomiendan comerlo crudo, (20) ---- conserva mejor sus vitaminas, y (21) ---- que contiene mucha agua y pocas calorías.", [
        ("fue", ["era un", "será", "sea", "fuera de"], "Edilgen geçmiş."),
        ("quienes", ["donde", "cuyos", "cual", "cuando"], "Bölünmüş cümle: 'fueron ... quienes'."),
        ("donde", ["cuando", "como", "quien", "cuyo"], "Yer."),
        ("porque", ["aunque", "mientras", "para", "pues no"], "Neden."),
        ("ya", ["no", "apenas", "tampoco", "nunca"], "Ek bilgi."),
    ])
    o += cloze(22, "El Camino de Santiago es una ruta de peregrinación que termina en la catedral de Santiago de Compostela, en Galicia. Desde la Edad Media, miles de personas la (22) ---- cada año a pie, en bicicleta o a caballo. El itinerario más conocido, el Camino Francés, (23) ---- unos ochocientos kilómetros y se suele recorrer en cuatro o cinco semanas. Los peregrinos duermen en albergues y llevan una concha como símbolo. Hoy muchos lo hacen (24) ---- razones religiosas, sino por deporte o por el deseo de conocerse mejor. En 1993 fue declarado Patrimonio Mundial, (25) ---- ha aumentado el número de visitantes, (26) ---- plantea problemas de conservación.", [
        ("recorren", ["recorre", "recorrer", "recorriendo", "recorrido ya"], "Çoğul."),
        ("mide", ["midió", "medir", "midiendo", "medido"], "Şimdiki."),
        ("no por", ["sino por", "ni por", "tampoco por", "pero por"], "No por... sino por."),
        ("lo que", ["lo cual no", "donde", "cuyo", "quien"], "Önceki cümleye gönderme."),
        ("lo que", ["cuyo", "quien", "donde", "cual"], "Önceki cümleye gönderme."),
    ])
    o += [
        S(27, "Aunque tenía muy poco tiempo, ----.", "aceptó ayudar a sus compañeros", ["se negó porque tenía mucho tiempo", "no tenía ningún motivo para aceptar", "sus compañeros se fueron sin decir nada", "por eso dejó la empresa"], "Karşıtlık."),
        S(28, "En cuanto recibas la carta, ----.", "contéstame, por favor", ["te contesté ayer por la mañana", "contestábamos cada semana", "habría contestado antes", "contestó el año pasado"], "Gelecek."),
        S(29, "Si el conductor hubiera respetado la velocidad, ----.", "no habría ocurrido el accidente", ["no ocurrirá el accidente mañana", "ocurrió el accidente ayer por la noche", "ocurre el accidente cada mañana", "tal vez ocurra el accidente mañana"], "Gerçek dışı."),
        S(30, "Para que los turistas se sientan bien acogidos, ----.", "el ayuntamiento formó al personal de los hoteles", ["la ciudad está a orillas del mar", "a los vecinos les gustan las fiestas populares", "el alcalde nació en un pueblo pequeño", "las tiendas cierran a las siete"], "Amaç."),
        S(31, "Mientras su hermano prefiere la ciudad, ----.", "ella se siente mucho mejor en el campo", ["él también adora la vida urbana como ella", "viven juntos desde hace diez años", "su casa se vendió ayer", "ambos odian viajar en coche"], "Karşıtlık."),
        S(32, "Por falta de tiempo, ----.", "tuvimos que aplazar la reunión hasta el lunes", ["discutimos el asunto toda la noche", "la reunión acabó antes de lo previsto", "trabajamos con mucha calma", "el director tuvo más tiempo del necesario"], "Sebep."),
        S(33, "Aunque nevó toda la noche, ----.", "las carreteras principales siguieron abiertas", ["las carreteras se cerraron por la nieve", "no hubo nada de nieve", "por eso todos se quedaron en casa", "la nieve impidió cualquier movimiento"], "Karşıtlık."),
        S(34, "A medida que la ciudad crecía, ----.", "los problemas de tráfico se hacían más graves", ["las calles se hacían más pequeñas y vacías", "todos los vecinos abandonaron la zona", "la población se redujo a la mitad", "el tráfico desapareció por completo"], "-dıkça."),
        S(35, "Solo después de leer todo el informe, ----.", "comprendió la gravedad del problema", ["el informe está escrito en italiano", "nunca comprenderá el problema", "ya lo entendía todo ayer", "no entendió nada"], "Ancak."),
        S(36, "La vieja iglesia, ---- en el siglo XII, atrae a muchos visitantes.", "construida", ["construyendo", "construir", "construirá", "construcción"], "Participio."),
        T1(37, "Más vale prevenir que curar.", "Önlem almak tedavi etmekten iyidir.", ["Tedavi etmek her zaman önlem almaktan iyidir.", "Hastalıkları iyileştirmek için doktora gitmek gerekir.", "Önlem almadan tedavi başlamamalıdır.", "Önlem almak da tedavi etmek de gereksizdir."], "Atasözü."),
        T1(38, "La mayoría de los estudiantes no entendió la pregunta que hizo el profesor.", "Öğrencilerin çoğu öğretmenin sorduğu soruyu anlamadı.", ["Öğrencilerin çoğu soruyu hemen cevapladı.", "Birkaç öğrenci öğretmene soru sormaktan çekindi.", "Öğretmen öğrencilerin sorusunu anlayamadı.", "Öğrenciler soruyu anlayınca öğretmeni tebrik etti."], "La mayoría."),
        T1(39, "Si los precios siguen subiendo, muchas familias tendrán que cambiar sus hábitos.", "Fiyatlar yükselmeye devam ederse birçok aile alışkanlıklarını değiştirmek zorunda kalacak.", ["Fiyatlar düşmeye devam ederse aileler alışkanlıklarını koruyacak.", "Birçok aile fiyatları yükselttiği için alışkanlık değiştirdi.", "Fiyatlar yükselince aileler hiçbir şey değiştirmedi.", "Aileler alışkanlıklarını değiştirirse fiyatlar düşecek."], "Koşul."),
        T2(40, "Bu yıl turist sayısı geçen yıla göre yüzde on arttı.", "Este año el número de turistas ha aumentado un diez por ciento respecto al año pasado.", ["Este año el número de turistas ha bajado un diez por ciento desde el año pasado.", "El año pasado aumentó el diez por ciento de los turistas.", "El número de turistas aumentará un diez por ciento el año próximo.", "Han venido diez turistas más que el año pasado."], "Artış."),
        T2(41, "Hastanın ateşi düşünceye kadar doktor yanından ayrılmadı.", "El médico no se apartó del enfermo hasta que le bajó la fiebre.", ["El enfermo no se apartó del médico hasta que subió la fiebre.", "El médico dejó al enfermo en cuanto bajó la fiebre.", "La fiebre del enfermo subía hasta que el médico se fue.", "El enfermo enfermó porque el médico se fue."], "Hasta que."),
        T2(42, "Eğer erken kalksaydık, treni kaçırmazdık.", "Si nos hubiéramos levantado temprano, no habríamos perdido el tren.", ["Si nos levantamos temprano, no perderemos el tren.", "No perdimos el tren porque nos levantamos temprano.", "Si nos levantáramos temprano, perdimos el tren.", "Nos levantábamos temprano para perder el tren."], "Gerçek dışı."),
    ]
    o += reading(43, "Pablo Picasso nació en Málaga en 1881. Su padre era profesor de dibujo y le enseñó los primeros rudimentos del arte. A los catorce años ya pintaba con gran habilidad, y poco después se trasladó a Barcelona y a Madrid para estudiar. En 1904 se estableció en París, donde vivió gran parte de su vida. Junto con Georges Braque creó el cubismo, un movimiento que representa los objetos desde varios puntos de vista a la vez. Entre sus obras más célebres está el Guernica, que denuncia el bombardeo de una ciudad vasca en 1937. Murió en Francia en 1973.", [
        ("¿Dónde nació Picasso?", "En Málaga", ["En Madrid", "En París", "En Barcelona", "En Sevilla"], "Malaga."),
        ("¿Quién le enseñó los primeros rudimentos del arte?", "Su padre", ["Su madre", "Braque", "Un escultor francés", "Un amigo de Madrid"], "Babası."),
        ("¿Con quién creó el cubismo?", "Con Georges Braque", ["Con Dalí", "Con Velázquez", "Con Goya", "Con Miró"], "Braque."),
        ("¿Qué denuncia el Guernica?", "El bombardeo de una ciudad vasca", ["Una guerra en Francia", "La pobreza en París", "Un incendio en Madrid", "El hambre en Málaga"], "Bombardıman."),
        ("¿Dónde murió?", "En Francia", ["En España", "En Italia", "En Portugal", "En Estados Unidos"], "Fransa."),
    ])
    o += reading(48, "Machu Picchu es una antigua ciudad inca situada en los Andes peruanos, a unos 2 400 metros de altitud. Fue construida en el siglo XV, probablemente como residencia del emperador, y abandonada poco tiempo después de la llegada de los españoles. Durante siglos permaneció oculta para el mundo exterior, hasta que el explorador estadounidense Hiram Bingham la dio a conocer en 1911. Sus terrazas, templos y muros de piedra, ensamblados sin argamasa, asombran a los visitantes. Desde 1983 es Patrimonio Mundial, y las autoridades limitan el número de visitantes diarios para proteger el lugar.", [
        ("¿Dónde está Machu Picchu?", "En los Andes peruanos", ["En México", "En la selva brasileña", "En el desierto de Chile", "En Bolivia"], "Peru."),
        ("¿Cuándo fue construida?", "En el siglo XV", ["En el siglo V", "En el siglo XX", "Hace tres mil años", "En el siglo XIX"], "15. yy."),
        ("¿Quién la dio a conocer en 1911?", "Hiram Bingham", ["Cristóbal Colón", "Francisco Pizarro", "Hernán Cortés", "Simón Bolívar"], "Bingham."),
        ("¿Qué asombra a los visitantes?", "Sus muros de piedra sin argamasa", ["Sus rascacielos", "Sus puentes de hierro", "Sus calles asfaltadas", "Sus canales de agua"], "Taş duvarlar."),
        ("¿Qué hacen las autoridades?", "Limitan el número de visitantes diarios", ["Prohíben cualquier visita", "Cobran más a los extranjeros", "Cierran el lugar en verano", "Venden las piedras"], "Sınırlama."),
    ])
    o += reading(53, "Las islas Canarias forman un archipiélago español situado en el océano Atlántico, frente a la costa de África. De origen volcánico, destacan por su clima suave durante todo el año, lo que atrae a millones de turistas. En Tenerife se encuentra el Teide, un volcán de 3 718 metros, que es la montaña más alta de España. Gracias a la limpieza de su cielo, varias islas albergan observatorios astronómicos importantes. Sin embargo, el turismo masivo y la escasez de agua dulce plantean desafíos, y algunos habitantes piden un modelo más sostenible.", [
        ("¿Dónde están las Canarias?", "En el Atlántico, frente a África", ["En el Mediterráneo", "En el mar Cantábrico", "En el Pacífico", "En el Caribe"], "Atlantik."),
        ("¿Cuál es su origen?", "Volcánico", ["Coralino", "Glaciar", "Fluvial", "Artificial"], "Volkanik."),
        ("¿Qué es el Teide?", "El pico más alto de España", ["Una playa famosa", "Un puerto antiguo", "Una ciudad costera", "Un río"], "Teide."),
        ("¿Por qué hay observatorios?", "Por la limpieza del cielo", ["Por la falta de lluvias", "Por la altura de los edificios", "Por el calor", "Por la cercanía a África"], "Gökyüzü."),
        ("¿Qué desafíos hay?", "Turismo masivo y escasez de agua dulce", ["Falta de turistas", "Exceso de lluvia", "Poco sol", "Falta de playas"], "Zorluklar."),
    ])
    o += reading(58, "Gabriel García Márquez nació en 1927 en Aracataca, un pequeño pueblo de Colombia. Fue criado por sus abuelos, quienes le contaron muchas historias que más tarde inspirarían su obra. Estudió derecho, pero abandonó la carrera para dedicarse al periodismo. Su novela Cien años de soledad, publicada en 1967, cuenta la historia de la familia Buendía y es considerada la obra maestra del realismo mágico. En 1982 recibió el Premio Nobel de Literatura. Vivió gran parte de su vida en México y falleció en 2014.", [
        ("¿Dónde nació García Márquez?", "En Aracataca", ["En Bogotá", "En México", "En Madrid", "En Cartagena"], "Aracataca."),
        ("¿Quién lo crio?", "Sus abuelos", ["Sus padres", "Sus tíos", "Un maestro", "Unos monjes"], "Büyükanne-büyükbaba."),
        ("¿Qué estudió y abandonó?", "Derecho", ["Medicina", "Música", "Ingeniería", "Historia"], "Hukuk."),
        ("¿De qué trata Cien años de soledad?", "De la familia Buendía", ["De una guerra mundial", "De un viaje por mar", "De un detective", "De un científico"], "Buendía ailesi."),
        ("¿Cuándo recibió el Nobel?", "En 1982", ["En 1927", "En 1967", "En 2014", "En 1950"], "1982."),
    ])
    o += [
        D(63, "— ¿Sabes dónde puedo encontrar una farmacia por aquí?\n— ----", "Sí, hay una justo en la esquina de la calle.", ["Sí, se fundó a finales del siglo XIX.", "El médico vendrá mañana sin cita previa.", "Prefiero el té con limón y menta.", "Esta calle lleva el nombre de un escritor."], "Yer."),
        D(64, "— Perdona por llegar tarde. Se averió el autobús.\n— ----", "No pasa nada, la reunión acaba de empezar.", ["El autobús funciona bien, es un buen modelo.", "Nunca he viajado en autobús.", "La avería la arregló un taxista ayer.", "Sí, la reunión fue la semana pasada."], "Özür."),
        D(65, "— No sé qué regalarle a mi padre por su cumpleaños.\n— ----", "¿Y si le regalas un libro de historia, que tanto le gusta?", ["Tu padre nació en el mes de marzo.", "El cumpleaños es una fiesta muy antigua.", "No tengo padre desde anoche.", "El libro está en la biblioteca municipal."], "Hediye."),
        D(66, "— ¿Aceptan tarjetas de crédito?\n— ----", "Por supuesto, puede pagar como prefiera.", ["No, el crédito se inventó hace mucho.", "Las tarjetas están en el cajón izquierdo.", "Creo que la tienda abre a las nueve.", "Ella pagó el abrigo con tarjeta ayer."], "Ödeme."),
        D(67, "— ¿Te gustó el concierto de anoche?\n— ----", "Sí, muchísimo, sobre todo la segunda parte.", ["El concierto será mañana a las ocho.", "No, porque nací en Sevilla.", "La entrada se quedó en el bolsillo del abrigo.", "Sí, la sala está junto al río."], "Görüş."),
        C(68, "Preparó tan bien su discurso que convenció al público sin esfuerzo.", "Gracias a su buena preparación convenció fácilmente al público.", ["A pesar de prepararse, convenció al público con dificultad.", "El público se negó a escuchar su discurso.", "No preparó el discurso en absoluto.", "Su discurso era demasiado corto para convencer."], "Tan... que."),
        C(69, "No pasa un día sin que llame a su madre.", "Llama a su madre todos los días.", ["Llama a su madre una vez al mes.", "No llama nunca a su madre.", "Su madre la llama una vez al año.", "Ha dejado de llamar a su madre."], "Her gün."),
        C(70, "Apenas terminó la comida, se quedó dormido.", "Se durmió justo después de comer.", ["Comió después de dormirse.", "Nunca se dormía después de comer.", "Comió muy despacio toda la tarde.", "No terminó la comida."], "Apenas."),
        C(71, "Pocos saben esta regla.", "Casi nadie la conoce.", ["Todos la conocen perfectamente.", "Muchos la aprendieron ayer.", "Es conocida por la mayoría.", "La gente la olvidó en un día."], "Pocos."),
        P(72, "El sueño es imprescindible para la salud. ---- Por eso los médicos aconsejan dormir al menos siete horas diarias.", "Durante la noche el cuerpo repara sus células y recupera energía.", ["Las camas suelen fabricarse con madera.", "Las noches de invierno son más largas que las de verano.", "Algunos animales cazan al atardecer.", "Los colchones se venden mejor en rebajas."], "Sebep."),
        P(73, "A principios del siglo XX, los automóviles eran raros y muy caros. ---- Así se hicieron accesibles para más familias.", "La producción en serie redujo mucho su precio.", ["Muchas carreteras estaban bordeadas de árboles.", "Los caballos fueron siempre animales fieles.", "Los mecánicos abrían temprano.", "Las autopistas se construyeron mucho después."], "Seri üretim."),
        P(74, "Las lenguas cambian constantemente. ---- Por eso los diccionarios deben actualizarse con regularidad.", "Aparecen palabras nuevas mientras otras caen poco a poco en desuso.", ["Los libros antiguos se guardan en museos.", "A muchos lectores les gustan las novelas policíacas.", "Los niños aprenden a leer a los seis años.", "Las imprentas necesitan mucho papel."], "Sözlük."),
        P(75, "Los bosques desempeñan un papel esencial en el clima. ---- Por eso su desaparición agrava el calentamiento global.", "Los árboles absorben gran parte del dióxido de carbono del aire.", ["A los excursionistas les gusta pasear en otoño.", "Muchos cuentos hablan de bosques misteriosos.", "Las aves migran al sur en invierno.", "La madera se usa para fabricar muebles."], "CO2."),
        irr(76, ["Las abejas producen miel a partir del néctar de las flores.", "Una colmena puede albergar más de cincuenta mil abejas.", "Los primeros trenes de vapor circularon en el siglo XIX.", "Cada abeja tiene una función en la colonia.", "La miel puede conservarse años sin estropearse."], 3, "(III) trenler."),
        irr(77, ["Las pirámides de Egipto se construyeron como tumbas de faraones.", "Su construcción exigió el trabajo de miles de obreros.", "El alfabeto más antiguo conocido fue un enigma durante mucho tiempo.", "La pirámide de Keops es la mayor de todas.", "Durante siglos fue la construcción más alta del mundo."], 3, "(III) alfabe."),
        irr(78, ["El fútbol es el deporte más popular del mundo.", "Un partido enfrenta a dos equipos de once jugadores.", "Los cerezos florecen a principios de la primavera.", "Cada cuatro años, el Mundial reúne a millones de espectadores.", "Los mejores jugadores son conocidos en todo el mundo."], 3, "(III) kiraz."),
        irr(79, ["Gutenberg inventó la imprenta en el siglo XV.", "Los libros pudieron producirse más rápido y barato.", "Las ideas nuevas se difundieron por Europa.", "Los volcanes activos suelen estar cerca de los océanos.", "En los siglos siguientes aumentó el número de escuelas."], 4, "(IV) volkan."),
        irr(80, ["El tenis se juega en distintos tipos de superficie.", "El torneo de Roland Garros se disputa en tierra batida.", "Los desiertos se caracterizan por un clima muy seco.", "El jugador debe golpear la pelota antes del segundo bote.", "Los partidos pueden durar varias horas."], 3, "(III) çöl."),
    ]
    return o
