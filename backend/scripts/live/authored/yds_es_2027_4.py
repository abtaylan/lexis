"""Canlı sınav: YDS İspanyolca 2027/4 (Kasım)."""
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
        V(1, "El gobierno presentó un plan para ---- el acceso a la atención médica en el campo.", "facilitar", ["envenenar", "carbonizar", "ordenar un cajón", "salpicar"], "Kolaylaştırmak."),
        V(2, "El orador consiguió ---- la atención del público desde los primeros minutos.", "captar", ["reembolsar", "rellenar", "exprimir", "cavar"], "Dikkat çekmek."),
        V(3, "Los resultados de la encuesta son ----: casi la mitad de los encuestados está satisfecha.", "alentadores", ["comestibles", "afilados", "ruidosos", "mojados"], "Cesaret verici."),
        V(4, "Perdió la cartera y tuvo que ---- una denuncia en la comisaría.", "presentar", ["beber", "saltar", "romper", "coser"], "Bildirim."),
        V(5, "Los precios de la energía han ---- bruscamente desde el comienzo del invierno.", "subido", ["enmohecido", "dormitado", "saltado de la cama", "llorado"], "Artmak."),
        V(6, "Esta norma ---- a todos los empleados sin excepción.", "se aplica", ["se dibuja", "se esconde", "se duerme", "se evapora"], "Uygulanır."),
        G(7, "Si me hubieran avisado antes, ---- venido.", "habría", ["había", "he", "haya", "hubiera"], "Üçüncü tip."),
        G(8, "Dudamos que este proyecto ---- viable antes del verano.", "sea", ["es", "será", "sería", "fue"], "Subjuntivo."),
        G(9, "La ciudad de ---- procede está cerca de la frontera.", "la que", ["lo que", "las que", "el que", "cuyo"], "Ilgi zamiri."),
        G(10, "Cuando era niño, siempre ---- las vacaciones en la playa.", "pasábamos", ["pasaremos", "pasamos ya", "pasaríamos", "pasando"], "Alışkanlık."),
        G(11, "Se marchó sin ---- adiós a nadie.", "decir", ["dijo", "dicho", "diciendo ya", "dirá"], "Sin + mastar."),
        G(12, "El puente ---- reconstruido tras la gran inundación de 1990.", "fue", ["era", "será", "ha", "haya"], "Edilgen."),
        G(13, "Quiero que me ---- la verdad sobre este asunto.", "digas", ["dices", "dirás", "decías", "dirías"], "Subjuntivo."),
        G(14, "Se quedó en la cama ---- tenía fiebre.", "porque", ["para que", "aunque", "antes de que", "sin que"], "Neden."),
        G(15, "Los estudiantes ---- padres asistieron a la ceremonia están orgullosos.", "cuyos", ["cuyas", "cuyo", "quien", "los que"], "İyelik."),
        G(16, "Este libro es ---- interesante que el anterior.", "tan", ["tanto", "más de", "muy", "mucho"], "Eşitlik."),
    ]
    o += cloze(17, "El Día de Muertos es una de las tradiciones más importantes de México y se celebra el 1 y el 2 de noviembre. Según la creencia, durante esos días las almas de los difuntos (17) ---- a visitar a sus familias. Para recibirlas, las familias montan altares con fotografías, flores de cempasúchil, velas y la comida (18) ---- más gustaba al difunto. El pan de muerto y las calaveras de azúcar son (19) ---- típicos de la fiesta. Lejos de ser una ocasión triste, se trata de una celebración alegre, (20) ---- se recuerda a los seres queridos con cariño. En 2008, la UNESCO la (21) ---- Patrimonio Cultural Inmaterial de la Humanidad.", [
        ("vuelven", ["volver", "volviendo", "volvió ya", "volverían"], "Çoğul."),
        ("que", ["quien", "cuyo", "donde", "cual"], "Ilgi."),
        ("elementos", ["elemento", "elementos de", "elementales", "ellos"], "Çoğul."),
        ("en la que", ["lo que", "por la cual de", "cuyos", "quien"], "Ilgi."),
        ("declaró", ["declarar", "declarando", "declarará", "declarado"], "Geçmiş."),
    ])
    o += cloze(22, "Los churros con chocolate son uno de los desayunos más populares de España. Se preparan con una masa de harina, agua y sal que se fríe en aceite caliente y se (22) ---- con azúcar. Se acompañan de una taza de chocolate espeso, (23) ---- se moja el churro antes de comerlo. Algunos historiadores sostienen que (24) ---- inspiraron en un pan chino, mientras (25) ---- creen que fueron inventados por pastores españoles. Hoy se encuentran en muchas ciudades del país, (26) ---- en las chocolaterías abiertas hasta la madrugada.", [
        ("espolvorea", ["espolvorear", "espolvoreando", "espolvoreado", "espolvorearon"], "Dönüşlü."),
        ("donde", ["cuando", "quien", "lo cual de", "cuyo"], "Yer."),
        ("se", ["les", "lo", "la", "los"], "Dönüşlü."),
        ("otros", ["otro", "otra", "ninguno", "alguien"], "mientras otros."),
        ("sobre todo", ["a pesar de", "en lugar de", "ni siquiera", "con tal de"], "Özellikle."),
    ])
    o += [
        S(27, "Aunque tuviera razón, ----.", "nadie le escucharía en esta reunión", ["siempre se equivocó desde ayer", "todos le escucharon con mucha atención", "nunca tuvo razón en sus discursos", "por eso todos lo felicitaron ayer"], "Karşıtlık."),
        S(28, "Mientras vivas en nuestra casa, ----.", "tendrás que respetar las normas", ["respetaste todas las normas ayer", "no tenemos ninguna norma", "habrías respetado las normas", "respetarías las normas sin problema"], "Süre."),
        S(29, "Con tal de que haga buen tiempo, ----.", "iremos a la playa el domingo", ["fuimos a la playa ayer por la noche", "no nos gusta nada el mar", "el verano pasado llovió mucho", "nos quedamos en la cama toda la mañana"], "Şart."),
        S(30, "Con el fin de mejorar los resultados, ----.", "el colegio contrató a dos profesores nuevos", ["el colegio está cerca de la estación", "a los alumnos les encanta el chocolate", "el director nació en junio", "el patio está rodeado de árboles"], "Amaç."),
        S(31, "Aunque todos lo daban por perdido, ----.", "el perro volvió a casa sano y salvo", ["el perro estuvo perdido durante años", "todos acabaron olvidándolo", "nadie volvió a saber de él", "por eso lo vendieron ayer"], "Karşıtlık."),
        S(32, "Ni su hermano ni su hermana ----.", "fueron a la fiesta de cumpleaños", ["fueron a la fiesta con gusto", "irán sin duda con nosotros", "disfrutaron mucho de la fiesta", "estarán encantados de recibirnos"], "Ni... ni."),
        S(33, "En lugar de quedarse en casa, ----.", "prefirió salir con sus amigos", ["se quedó todo el día frente al televisor", "no vio a nadie en toda la semana", "sus amigos se quedaron en su casa ayer", "se negó a salir de la cama"], "Yerine."),
        S(34, "Dado que el restaurante estaba lleno, ----.", "reservamos mesa para el día siguiente", ["cenamos en la mesa del fondo ayer", "conocimos al cocinero en persona", "el restaurante estaba casi vacío", "cenamos temprano aquella noche"], "Sebep."),
        S(35, "Más vale tarde ----.", "que nunca", ["y nunca", "o siempre", "pero temprano", "sino siempre"], "Atasözü."),
        S(36, "El libro, ---- por un autor desconocido, tuvo un gran éxito entre los jóvenes.", "escrito", ["escribiendo", "escribir", "escribirá", "escritura"], "Participio."),
        T1(37, "Pasó las vacaciones leyendo novelas y paseando por el bosque.", "Tatilini roman okuyarak ve ormanda yürüyerek geçirdi.", ["Tatilini şehirde alışveriş yaparak geçirdi.", "Roman okuduğu için tatile çıkamadı.", "Ormanda yürüdüğü için romanları bitiremedi.", "Tatilden sonra roman yazmaya karar verdi."], "Tatil."),
        T1(38, "Decir la verdad no siempre es fácil, pero a menudo es la mejor solución.", "Doğruyu söylemek her zaman kolay değildir ama çoğu zaman en iyi çözümdür.", ["Doğruyu söylemek her zaman kolay ve en iyi çözümdür.", "Doğruyu söylemek zordur ve asla iyi çözüm değildir.", "Yalan söylemek kolaydır ama önerilmez.", "Doğruyu saklamak çoğu zaman daha zordur."], "Nüans."),
        T1(39, "Los ecologistas piden que se prohíban los coches contaminantes en el centro de la ciudad.", "Çevreciler kirletici araçların şehir merkezinde yasaklanmasını istiyor.", ["Çevreciler kirletici araçların satışını artırmak istiyor.", "Kirletici araçlar çevrecileri merkezden uzaklaştırıyor.", "Çevreciler şehir merkezinde araç kullanımını teşvik ediyor.", "Şehir merkezi kirli olduğu için çevreciler kayıp."], "Pedir que."),
        T2(40, "Yeni yasa gelecek yıl yürürlüğe girecek.", "La nueva ley entrará en vigor el año próximo.", ["La nueva ley entró en vigor el año pasado.", "El año próximo la ley entra en el viento.", "La nueva ley entraba en vigor cada año.", "Se votó la nueva ley para el año pasado."], "Yürürlük."),
        T2(41, "Ne kadar çok acele edersen o kadar çok hata yaparsın.", "Cuanto más te apresuras, más errores cometes.", ["Cuanto menos te apresuras, más errores cometes.", "Cometes errores porque eres muy lento.", "Cuantos más errores cometes, menos te apresuras.", "Te apresuras para no cometer errores."], "Cuanto más."),
        T2(42, "Toplantıya gelemeyen herkese not verilecek.", "Se dará una nota a todos los que no puedan venir a la reunión.", ["Todos los que vinieron a la reunión toman una nota.", "La reunión recibió una nota de todos los asistentes.", "Los que no vienen escriben la reunión.", "Alguien tomará una nota para todos los que vienen."], "Gelecek."),
    ]
    o += reading(43, "Pablo Neruda nació en 1904 en Parral, en el sur de Chile, con el nombre de Ricardo Neftalí Reyes. Su madre murió poco después de su nacimiento y su padre, ferroviario, se trasladó con él a Temuco. Publicó su primer libro de poemas a los diecinueve años: Veinte poemas de amor y una canción desesperada. Trabajó como diplomático en Asia y Europa, y también participó en la política de su país. En 1971 recibió el Premio Nobel de Literatura. Murió en 1973, pocos días después del golpe de Estado en Chile.", [
        ("¿Dónde nació Neruda?", "En Parral, en el sur de Chile", ["En Santiago", "En Buenos Aires", "En Madrid", "En Lima"], "Parral."),
        ("¿A qué se dedicaba su padre?", "Era ferroviario", ["Era médico", "Era profesor", "Era marinero", "Era pintor"], "Demiryolcu."),
        ("¿Qué publicó a los diecinueve años?", "Veinte poemas de amor y una canción desesperada", ["Cien años de soledad", "Canto general", "Residencia en la tierra", "Odas elementales"], "İlk kitap."),
        ("¿En qué trabajó además de escribir?", "Como diplomático", ["Como arquitecto", "Como ingeniero", "Como cocinero", "Como maestro de escuela"], "Diplomat."),
        ("¿Qué premio recibió en 1971?", "El Nobel de Literatura", ["El Premio Cervantes", "El Premio Planeta", "El Premio Príncipe de Asturias", "El Premio Pulitzer"], "Nobel."),
    ])
    o += reading(48, "La Alhambra de Granada es un conjunto de palacios, jardines y fortificaciones construido principalmente entre los siglos XIII y XIV por los reyes nazaríes. Su nombre procede del árabe y significa «la roja», por el color de sus muros. Los patios, como el de los Leones, destacan por sus columnas, sus fuentes y los elaborados adornos de yeso. Tras la conquista cristiana de 1492, los Reyes Católicos conservaron el recinto y añadieron algunos edificios. Declarada Patrimonio Mundial, recibe cada año a más de dos millones de visitantes, por lo que las entradas deben reservarse con antelación.", [
        ("¿Qué significa «Alhambra»?", "La roja", ["La blanca", "La alta", "La dorada", "La fuerte"], "Kırmızı."),
        ("¿Quién la construyó principalmente?", "Los reyes nazaríes", ["Los romanos", "Los Reyes Católicos", "Los visigodos", "Los fenicios"], "Nasrîler."),
        ("¿Qué destaca en sus patios?", "Columnas, fuentes y adornos de yeso", ["Rascacielos", "Estatuas de hierro", "Caminos de asfalto", "Lagos artificiales"], "Süsler."),
        ("¿Qué hicieron los Reyes Católicos?", "Conservaron el recinto y añadieron edificios", ["Lo destruyeron", "Lo vendieron", "Lo cerraron", "Lo trasladaron"], "Korudular."),
        ("¿Por qué hay que reservar entradas?", "Porque recibe más de dos millones de visitantes", ["Porque está cerrada al público", "Porque es gratuita", "Porque está en ruinas", "Porque solo abre en invierno"], "Rezervasyon."),
    ])
    o += reading(53, "La Patagonia es una vasta región situada en el extremo sur de Sudamérica, compartida por Argentina y Chile. Se caracteriza por sus paisajes variados: estepas, lagos, bosques, montañas y glaciares como el Perito Moreno, que atrae a numerosos turistas. El clima es frío y el viento sopla con gran fuerza durante casi todo el año. En sus costas viven pingüinos, lobos marinos y ballenas, mientras que en el interior se cría ganado ovino. A pesar de su baja densidad de población, la región está recibiendo cada vez más visitantes, lo que preocupa a los defensores del medio ambiente.", [
        ("¿Dónde está la Patagonia?", "En el extremo sur de Sudamérica", ["En el norte de México", "En Centroamérica", "En el Caribe", "En el centro de Brasil"], "Güney."),
        ("¿Qué países la comparten?", "Argentina y Chile", ["Perú y Bolivia", "Brasil y Uruguay", "Colombia y Ecuador", "México y Cuba"], "Arjantin-Şili."),
        ("¿Cómo es el clima?", "Frío y ventoso", ["Cálido y húmedo", "Seco y caluroso", "Tropical", "Templado todo el año"], "Soğuk."),
        ("¿Qué animales viven en sus costas?", "Pingüinos, lobos marinos y ballenas", ["Jirafas", "Elefantes", "Tigres", "Camellos"], "Hayvanlar."),
        ("¿Qué preocupa a los ecologistas?", "El aumento de visitantes", ["La falta de viento", "El exceso de población", "La escasez de turistas", "La falta de glaciares"], "Turizm."),
    ])
    o += reading(58, "Salvador Dalí nació en Figueres, Cataluña, en 1904. Estudió pintura en Madrid, donde conoció a Federico García Lorca y a Luis Buñuel. Fue uno de los máximos representantes del surrealismo, movimiento que explora el mundo de los sueños y del inconsciente. Sus cuadros, como La persistencia de la memoria, con sus famosos relojes blandos, combinan imágenes imposibles con una técnica muy precisa. Dalí fue también un personaje excéntrico, célebre por su bigote y su gusto por llamar la atención. Murió en 1989 y está enterrado en el museo-teatro que lleva su nombre en su ciudad natal.", [
        ("¿Dónde nació Dalí?", "En Figueres", ["En Madrid", "En Barcelona", "En París", "En Sevilla"], "Figueres."),
        ("¿A quién conoció en Madrid?", "A García Lorca y a Buñuel", ["A Picasso y Miró", "A Goya y Velázquez", "A Cervantes", "A Neruda"], "Lorca, Buñuel."),
        ("¿Qué movimiento representó?", "El surrealismo", ["El cubismo", "El impresionismo", "El barroco", "El realismo"], "Sürrealizm."),
        ("¿Qué aparece en La persistencia de la memoria?", "Relojes blandos", ["Montañas nevadas", "Barcos", "Retratos de reyes", "Flores"], "Yumuşak saatler."),
        ("¿Dónde está enterrado?", "En el museo-teatro de su ciudad natal", ["En Madrid", "En París", "En un monasterio", "En el mar"], "Müze-tiyatro."),
    ])
    o += [
        D(63, "— ¿Podría bajar un poco la música, por favor?\n— ----", "Claro, perdone, no sabía que le molestaba.", ["Sí, la música clásica es muy antigua.", "No, el concierto es mañana a las ocho.", "Prefiero el jazz al rock, en general.", "La música está en el cuarto de baño."], "Rica."),
        D(64, "— ¿Quieres que te ayude con la mudanza el sábado?\n— ----", "Sí, me harías un gran favor, gracias de antemano.", ["No, la ciudad se mudó a la costa.", "El sábado es el sexto día de la semana.", "Las cajas se hacen con papel reciclado.", "Ayer por la mañana fui al médico."], "Yardım."),
        D(65, "— ¿A qué te gustaría dedicarte en el futuro?\n— ----", "Me gustaría ser ingeniero o quizá arquitecto.", ["En el futuro lloverá toda la mañana.", "Nací en un pueblo pequeño del norte.", "Los ingenieros cuestan mucho al Estado.", "La profesión es una mesa de madera."], "Meslek."),
        D(66, "— Perdone, ¿tiene hora, por favor?\n— ----", "Son casi las doce y media.", ["Sí, tengo un reloj muy caro.", "Las horas pasan rápido en invierno.", "Llegué tarde esta mañana.", "No, hoy no tengo ninguna cita."], "Saat."),
        D(67, "— Creo que he perdido el billete del tren.\n— ----", "Busca bien en los bolsillos antes de ponerte nervioso.", ["El tren circula a gran velocidad desde 1981.", "Los bolsillos están cosidos al abrigo.", "Prefiero el avión al coche.", "Un billete de banco vale más."], "Öneri."),
        C(68, "No puede no ir, porque lo prometió.", "Tiene que ir porque lo prometió.", ["No irá porque se le olvidó.", "Prometió no ir nunca.", "Puede ir si quiere.", "Ya no quiere prometer nada."], "No poder no."),
        C(69, "Por mucho que buscó, no encontró nada.", "Buscó en vano.", ["Encontró fácilmente lo que buscaba.", "No buscó en absoluto.", "Encontró muchas cosas bonitas.", "Buscó para encontrar un regalo."], "Por mucho que."),
        C(70, "No pegué ojo en toda la noche.", "No dormí nada esa noche.", ["Dormí profundamente toda la noche.", "Cerré las ventanas antes de dormir.", "Tuve un sueño agradable.", "Me acosté muy temprano esa noche."], "Deyim."),
        C(71, "Basta con pulsar este botón para que la puerta se abra.", "Pulsar el botón es la única acción necesaria.", ["Hay que pulsar mucho rato tres botones.", "La puerta nunca se abre con este botón.", "La puerta se abre sin pulsar nada.", "El botón está roto desde hace tiempo."], "Basta con."),
        P(72, "Aprender un idioma extranjero requiere tiempo y regularidad. ---- Por eso los especialistas aconsejan practicar un poco cada día.", "Las sesiones cortas diarias son más eficaces que las largas y poco frecuentes.", ["Los diccionarios suelen ser muy gruesos.", "Muchos países tienen varias lenguas oficiales.", "Los viajes al extranjero son cada vez más caros.", "Los manuales contienen muchas imágenes."], "Düzenli."),
        P(73, "Venecia se hunde lentamente en la laguna. ---- Para protegerla se construyó un sistema de barreras móviles.", "En los últimos años las inundaciones han sido cada vez más frecuentes.", ["Las góndolas se pintan de negro.", "El carnaval atrae a miles de visitantes.", "Hay muchas palomas en la plaza de San Marcos.", "El cristal de Murano es famoso en el mundo."], "Sel."),
        P(74, "Muchos jóvenes pasan varias horas al día frente a una pantalla. ---- Por eso los médicos aconsejan limitar ese tiempo.", "Una exposición prolongada puede causar cansancio y trastornos del sueño.", ["Las pantallas son cada vez más finas.", "Los teléfonos existen en varios colores.", "Las películas suelen emitirse por la noche.", "Los ordenadores se inventaron en el siglo XX."], "Zarar."),
        P(75, "El teatro griego antiguo tenía una función religiosa y social. ---- El público acudía en masa y permanecía allí todo el día.", "Las representaciones se daban en grandes fiestas en honor del dios Dioniso.", ["El mármol se extraía de las montañas.", "Las máscaras se hacían de tela.", "Los actores viajaban a caballo.", "Las ciudades estaban rodeadas de murallas."], "Bayram."),
        irr(76, ["El chocolate negro contiene más cacao que el chocolate con leche.", "Por eso los nutricionistas lo consideran más saludable.", "Los museos nacionales son gratuitos el primer domingo del mes.", "Aun así, conviene consumirlo con moderación.", "Su sabor es más amargo que el del chocolate con leche."], 3, "(III) müze."),
        irr(77, ["Los murciélagos son los únicos mamíferos capaces de volar.", "En la oscuridad se orientan mediante ultrasonidos.", "La mayoría se alimenta de insectos.", "Los diccionarios bilingües son imprescindibles para los traductores.", "Durante el día duermen boca abajo en cuevas."], 4, "(IV) sözlük."),
        irr(78, ["La fotografía nació en el siglo XIX gracias a Nicéphore Niépce.", "Las primeras imágenes requerían varias horas de exposición.", "Las estaciones se deben a la inclinación del eje terrestre.", "Poco a poco las cámaras se hicieron más rápidas.", "Hoy casi todos llevan una cámara en el móvil."], 3, "(III) mevsim."),
        irr(79, ["El maratón es una carrera de más de cuarenta kilómetros.", "Su nombre procede de una leyenda de la Grecia antigua.", "Los corredores deben entrenar durante varios meses.", "El chocolate caliente es una bebida invernal muy popular.", "En los grandes maratones participan miles de personas."], 4, "(IV) çikolata."),
        irr(80, ["El cobre es un metal que conduce muy bien la electricidad.", "Por eso se utiliza en la fabricación de cables eléctricos.", "Los tulipanes florecen en primavera en muchos jardines.", "También se encuentra en algunos instrumentos musicales.", "Se recicla fácilmente sin perder sus propiedades."], 3, "(III) lale."),
    ]
    return o
