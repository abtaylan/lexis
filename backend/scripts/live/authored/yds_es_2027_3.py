"""Canlı sınav: YDS İspanyolca 2027/3 (Ağustos)."""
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
        V(1, "El chef decidió ---- el menú añadiendo varios platos vegetarianos.", "enriquecer", ["oxidar", "tragar", "ahogar", "tartamudear"], "Zenginleştirmek."),
        V(2, "Tras meses de investigación, la policía logró ---- al culpable.", "detener", ["felicitar", "cultivar", "tejer", "dibujar"], "Yakalamak."),
        V(3, "Los vecinos se vieron ---- por el ruido de las obras toda la noche.", "molestos", ["premiados", "aplaudidos", "alimentados", "vestidos"], "Rahatsız."),
        V(4, "Este proyecto exige mucha paciencia y ----.", "constancia", ["perfume", "estante", "cortina", "cinturón"], "Azim."),
        V(5, "Los viajeros tuvieron que ---- el vuelo por la tormenta de nieve.", "cancelar", ["silbar", "encerar", "injertar", "cocer a fuego lento"], "İptal."),
        V(6, "Esta región es especialmente ---- por sus viñedos y castillos históricos.", "conocida", ["despreciada", "olvidada", "evitada", "bromeada"], "Ünlü."),
        G(7, "Si hubiéramos tomado el tren de las ocho, ---- a tiempo.", "habríamos llegado", ["llegaríamos hoy", "llegaremos", "llegamos", "hubiéramos llegar"], "Üçüncü tip."),
        G(8, "Es posible que el director ---- nuestra propuesta mañana.", "acepte", ["acepta", "aceptó", "aceptará", "aceptaría"], "Subjuntivo."),
        G(9, "Las personas ---- conocí ayer trabajan en la misma empresa.", "que", ["donde", "cuyas", "quien", "cual"], "Ilgi zamiri."),
        G(10, "Mientras yo ---- la cena, mi hermano veía la televisión.", "preparaba", ["preparo", "prepararé", "prepararía", "preparé ya"], "Eşzamanlı."),
        G(11, "Ella lamenta no ---- sus estudios en el extranjero.", "haber continuado", ["continuar", "continuando", "continuado", "continúa"], "Geçmiş mastar."),
        G(12, "Este cuadro ---- pintado por un artista desconocido en el siglo XVIII.", "fue", ["era", "será", "ha", "haya"], "Edilgen."),
        G(13, "Me alegra que ustedes ---- a visitarnos.", "hayan venido", ["han venido", "vendrán", "vinieron ya", "vendrían"], "Subjuntivo."),
        G(14, "Trabaja mucho ---- pueda pagar sus estudios universitarios.", "para que", ["porque", "aunque", "cuando", "mientras"], "Amaç."),
        G(15, "Dejó la ventana abierta ---- coger frío.", "sin", ["para", "con", "después de", "antes de"], "Sin + mastar."),
        G(16, "De las ciudades visitadas, ---- que más me gustó es Estrasburgo.", "la", ["el", "lo", "las", "los"], "Dişil işaret."),
    ]
    o += cloze(17, "La paella es el plato más conocido de la cocina española fuera del país. Nació en Valencia, (17) ---- los campesinos la preparaban con arroz, verduras y carne de conejo o pollo. Se cocina en una sartén ancha y plana, (18) ---- que el arroz se cuece de forma uniforme. La versión con mariscos, muy popular entre los turistas, se (19) ---- en la costa. Los valencianos defienden que la receta auténtica no lleva chorizo ni (20) ---- ingredientes extraños, y (21) ---- la paella se come tradicionalmente al mediodía.", [
        ("donde", ["cuando", "quien", "cuyo", "cual"], "Yer."),
        ("lo que permite", ["que permitiendo", "para permitir", "lo permitió", "permiso"], "Sonuç."),
        ("popularizó", ["popularizar", "popularizando", "popularizará", "popularizado"], "Dönüşlü/edilgen."),
        ("otros", ["otro", "otras", "otra", "ningún otro"], "Çoğul."),
        ("que", ["porque no", "si bien", "ni siquiera", "con tal de"], "Bağlaç."),
    ])
    o += cloze(22, "El flamenco es un arte originario de Andalucía que combina el cante, el baile y la guitarra. Surgió en el siglo XVIII y (22) ---- las influencias de la cultura gitana, árabe y judía. Los bailaores marcan el ritmo con los pies y con las palmas, (23) ---- los cantaores expresan sentimientos profundos como la pena o la alegría. En 2010, la UNESCO lo declaró Patrimonio Cultural Inmaterial de la Humanidad. Hoy se puede ver (24) ---- en los tablaos de Sevilla y Madrid como en festivales internacionales. Muchos jóvenes (25) ---- este arte desde niños, (26) ---- exige años de práctica.", [
        ("recoge", ["recoger", "recogiendo", "recogido ya", "recogerá"], "Şimdiki."),
        ("mientras", ["porque", "aunque", "para que", "cuando no"], "Eşzamanlı."),
        ("tanto", ["tan", "tampoco", "ni", "menos"], "tanto ... como."),
        ("aprenden", ["aprende", "aprendiendo", "aprendió", "aprenderá"], "Çoğul."),
        ("lo que", ["cuyo", "quien", "donde", "cuando"], "Önceki cümleye gönderme."),
    ])
    o += [
        S(27, "Aunque todavía es muy joven, ----.", "ya dirige una pequeña empresa", ["es demasiado joven para trabajar", "nunca ha trabajado", "se quedó en casa de sus padres ayer", "por eso dejó el colegio"], "Karşıtlık."),
        S(28, "Cuando se publiquen los resultados, ----.", "se los comunicaremos a los candidatos", ["se los comunicamos ayer por la tarde", "se los comunicábamos cada semana", "se los habríamos comunicado antes", "se los comunicaron el año pasado"], "Gelecek."),
        S(29, "Si hubiera sabido la verdad, ----.", "nunca habría firmado el contrato", ["nunca firmará el contrato mañana", "nunca firma el contrato ayer", "nunca firmaría hoy por la noche", "firmará el contrato mañana"], "Gerçek dışı."),
        S(30, "Para reducir la contaminación del aire, ----.", "la ciudad limitó el tráfico en el centro", ["la ciudad está junto al mar", "a los vecinos les gustan las fiestas populares", "el alcalde nació en un pueblo pequeño", "las tiendas cierran a las siete"], "Amaç."),
        S(31, "A pesar de sus grandes esfuerzos, ----.", "no consiguió convencer al jurado", ["por eso convenció a todos los miembros", "ganó el premio porque trabajó mucho", "el jurado quedó muy satisfecho", "como tuvo éxito, recibió el premio"], "Karşıtlık."),
        S(32, "Si no hace buen tiempo, ----.", "se cancelará la excursión al campo", ["la excursión se hizo ayer", "iremos sin duda al mar", "la semana pasada hizo mucho calor", "los niños juegan fuera desde la mañana"], "Koşul."),
        S(33, "En cuanto llegó, ----.", "el director reunió a todo el equipo", ["la reunión fue muy larga ayer", "los documentos estaban en el armario azul", "el café es más caro en este barrio", "la sala suele cerrar a las ocho"], "Hemen."),
        S(34, "Como nadie conocía el camino, ----.", "le preguntamos la dirección a un transeúnte", ["encontramos el camino sin mapa ayer", "el camino mide cien kilómetros", "a nadie le gusta viajar", "el transeúnte conocía toda la ciudad"], "Sebep-sonuç."),
        S(35, "Cuanto menos duerme, ----.", "más cansado está durante el día", ["mejor descansa en el trabajo", "más duerme por la noche", "más éxito tiene en los estudios", "más tranquilo se siente"], "Cuanto ... más."),
        S(36, "Los niños, ---- de jugar, volvieron a casa.", "cansados", ["cansando", "cansar", "cansarán", "cansancio"], "Participio."),
        T1(37, "Más vale prevenir la enfermedad que curarla.", "Hastalığı önlemek, tedavi etmekten iyidir.", ["Hastalığı tedavi etmek, önlemekten daha iyidir.", "Hastalar doktora gitmeden iyileşmelidir.", "Önlem almadan tedavi başlatılmamalıdır.", "Hastalıkta önlem de tedavi de gereksizdir."], "Atasözü."),
        T1(38, "Tuvo que renunciar al viaje por problemas de salud.", "Sağlık sorunları nedeniyle yolculuktan vazgeçmek zorunda kaldı.", ["Sağlık sorunu olduğu için yolculuğa çıkmaya karar verdi.", "Yolculuktan vazgeçince sağlık sorunları başladı.", "Yolculuk sağlık sorunlarını çözdü.", "Sağlığı iyi olduğundan yolculuğa gitmek istedi."], "Renunciar a."),
        T1(39, "El museo, inaugurado el año pasado, ya atrae a miles de visitantes.", "Geçen yıl açılan müze şimdiden binlerce ziyaretçi çekiyor.", ["Müze geçen yıl kapandığı için ziyaretçi çekemiyor.", "Binlerce ziyaretçi müzeyi gelecek yıl açacak.", "Müze ziyaretçiler çekildiği için geçen yıl açıldı.", "Müzeyi açan kişi her yıl binlerce ziyaretçi bekliyor."], "Participio."),
        T2(40, "Bu hafta sonu hava çok güzel olacağı için pikniğe gideceğiz.", "Iremos de picnic este fin de semana porque hará muy buen tiempo.", ["Fuimos de picnic porque ayer hizo buen tiempo.", "Hará buen tiempo, pero no iremos de picnic.", "Iremos de picnic aunque hará muy mal tiempo.", "El picnic irá al encuentro del buen tiempo."], "Gelecek."),
        T2(41, "Kitabı bitirir bitirmez sana vereceğim.", "En cuanto termine el libro, te lo daré.", ["En cuanto terminé el libro, te lo di ayer.", "Cuando termines el libro, me lo darás.", "Te daba el libro cuando lo terminaba.", "No te daré el libro hasta que lo termines."], "En cuanto."),
        T2(42, "Bu şehirde yaşayanların çoğu işe bisikletle gidiyor.", "La mayoría de las personas que viven en esta ciudad van al trabajo en bicicleta.", ["Pocas personas de esta ciudad van en bicicleta.", "Esta ciudad vive con la mayoría de las bicicletas.", "La gente vivió en la ciudad donde la bicicleta va al trabajo.", "La mayoría de las bicicletas de la ciudad van hacia la gente."], "La mayoría."),
    ]
    o += reading(43, "Frida Kahlo nació en 1907 en Coyoacán, en las afueras de Ciudad de México. De niña sufrió poliomielitis, y a los dieciocho años un grave accidente de autobús le causó lesiones de por vida. Durante su larga convalecencia empezó a pintar, y muchos de sus cuadros son autorretratos que reflejan su dolor físico y emocional. Se casó con el muralista Diego Rivera, con quien tuvo una relación tormentosa. Su obra mezcla elementos del arte popular mexicano con el surrealismo. Murió en 1954 en la casa donde había nacido, hoy convertida en museo.", [
        ("¿Dónde nació Frida Kahlo?", "En Coyoacán, cerca de Ciudad de México", ["En Nueva York", "En Madrid", "En Oaxaca", "En Guadalajara"], "Coyoacán."),
        ("¿Qué le ocurrió a los dieciocho años?", "Sufrió un grave accidente de autobús", ["Se casó con Rivera", "Viajó a Europa", "Ganó un premio", "Perdió su casa"], "Kaza."),
        ("¿Cuándo empezó a pintar?", "Durante su convalecencia", ["De adulta mayor", "En la escuela", "En su viaje de bodas", "Tras la muerte de Rivera"], "İyileşme."),
        ("¿Qué reflejan sus autorretratos?", "Su dolor físico y emocional", ["Su alegría constante", "La vida de los ricos", "Escenas de guerra", "Paisajes europeos"], "Acı."),
        ("¿Dónde murió?", "En la casa donde había nacido", ["En un hospital de París", "En una prisión", "En Nueva York", "En el campo"], "Doğduğu ev."),
    ])
    o += reading(48, "El Amazonas es el río más caudaloso del mundo, y su cuenca abarca gran parte de la selva tropical más grande del planeta. Nace en los Andes peruanos y atraviesa Brasil antes de desembocar en el océano Atlántico. En sus aguas viven especies tan singulares como el delfín rosado y la anaconda. La selva alberga además a pueblos indígenas que conservan formas de vida tradicionales. Sin embargo, la deforestación para la ganadería y la agricultura amenaza su equilibrio, y científicos advierten de que la pérdida de bosque afecta al clima de todo el continente.", [
        ("¿Qué distingue al Amazonas?", "Es el río más caudaloso del mundo", ["Es el río más corto", "Es el más frío", "Es un río artificial", "Es el más estrecho"], "En fazla su."),
        ("¿Dónde nace?", "En los Andes peruanos", ["En Brasil", "En Venezuela", "En México", "En Bolivia"], "Peru."),
        ("¿Dónde desemboca?", "En el océano Atlántico", ["En el Pacífico", "En el Caribe", "En el mar Rojo", "En un lago"], "Atlantik."),
        ("¿Qué especie vive en sus aguas?", "El delfín rosado", ["El oso polar", "El pingüino", "El tiburón blanco", "La foca"], "Pembe yunus."),
        ("¿Qué amenaza la selva?", "La deforestación para ganadería y agricultura", ["La falta de ríos", "El exceso de turistas", "La nieve", "La falta de animales"], "Ormansızlaşma."),
    ])
    o += reading(53, "El Museo del Prado, en Madrid, es una de las pinacotecas más importantes del mundo. Fue inaugurado en 1819 con la colección real, formada durante siglos por los monarcas españoles. Alberga obras maestras de Velázquez, Goya, El Greco, Murillo y Zurbarán, además de importantes pinturas flamencas e italianas. Entre sus cuadros más célebres están Las Meninas y Los fusilamientos del tres de mayo. El museo recibe casi tres millones de visitantes al año, y su ampliación en 2007 permitió exponer más piezas y mejorar los servicios.", [
        ("¿Cuándo se inauguró el Prado?", "En 1819", ["En 1519", "En 1936", "En 2007", "En 1700"], "1819."),
        ("¿Con qué colección empezó?", "La colección real", ["Una colección privada de banqueros", "Obras de estudiantes", "Fotografías antiguas", "Esculturas griegas"], "Kraliyet."),
        ("¿Quién pintó Las Meninas?", "Velázquez", ["Goya", "El Greco", "Murillo", "Zurbarán"], "Velázquez."),
        ("¿Cuántos visitantes recibe al año?", "Casi tres millones", ["Unos mil", "Unos diez mil", "Unos cien mil", "Medio millón exacto"], "3 milyon."),
        ("¿Qué permitió la ampliación de 2007?", "Exponer más piezas", ["Cerrar el museo", "Vender cuadros", "Cambiar el edificio", "Prohibir fotografías"], "Genişleme."),
    ])
    o += reading(58, "La cultura del café en Colombia es una tradición que se extiende por varias regiones montañosas del país. Los caficultores suelen cultivar sus plantas en pequeñas fincas familiares, y la cosecha se hace a mano para seleccionar solo los frutos maduros. Después se despulpan, se lavan y se secan al sol los granos. El café colombiano es apreciado por su sabor suave y su aroma equilibrado. En 2011, la UNESCO incluyó el Paisaje Cultural Cafetero en la lista del Patrimonio Mundial. Aun así, los productores afrontan dificultades por la variación de los precios y el cambio climático.", [
        ("¿Dónde se cultiva el café en Colombia?", "En regiones montañosas", ["En el desierto", "En la costa del Caribe solo", "En islas", "En las ciudades grandes"], "Dağlık."),
        ("¿Cómo se hace la cosecha?", "A mano, eligiendo los frutos maduros", ["Con grandes máquinas", "Con aviones", "Con animales", "Con barcos"], "Elle."),
        ("¿Cómo se secan los granos?", "Al sol", ["En hornos eléctricos", "En el hielo", "En la nieve", "En el agua salada"], "Güneşte."),
        ("¿Qué incluyó la UNESCO en 2011?", "El Paisaje Cultural Cafetero", ["Una universidad", "Un museo de arte", "Una ciudad costera", "Una fábrica de café"], "UNESCO."),
        ("¿Qué dificulta la producción?", "La variación de precios y el cambio climático", ["La falta de turistas", "La nieve", "El exceso de fincas", "La falta de agua en el mar"], "Zorluklar."),
    ])
    o += [
        D(63, "— ¿Han reservado mesa para esta noche?\n— ----", "Sí, a nombre de Martín, para cuatro personas a las ocho.", ["No, el restaurante cerró hace diez años.", "Sí, la mesa es de madera de roble.", "El menú cambia a menudo según la temporada.", "Reserva es una palabra de origen latino."], "Rezervasyon."),
        D(64, "— No consigo abrir esta puerta.\n— ----", "Prueba a girar la llave en el otro sentido.", ["La puerta se pintó de azul el año pasado.", "Yo nací en una casa de campo.", "Tienes unas cortinas muy bonitas en el salón.", "Las llaves se venden en la ferretería de al lado."], "Öneri."),
        D(65, "— ¿Qué tiempo hará mañana, según tú?\n— ----", "Según el pronóstico, lloverá toda la mañana.", ["Ayer hubo un sol magnífico en la playa.", "Tomaré un café sin azúcar, gracias.", "El tiempo siempre ha sido un tema de filosofía.", "Mañana es una palabra de origen latino."], "Hava."),
        D(66, "— ¿Cuánto cuesta el billete a Valencia?\n— ----", "Cuarenta euros en segunda clase y sesenta en primera.", ["Valencia es una ciudad a orillas del mar.", "El tren salió de la estación ayer a mediodía.", "El billete se imprimió en papel blanco.", "No me gusta viajar sin mis amigos."], "Fiyat."),
        D(67, "— Perdone, ¿está libre este asiento?\n— ----", "Sí, siéntese, por favor.", ["No, la plaza del ayuntamiento es preciosa.", "Sí, lo compré ayer en el mercado.", "Solo estoy libre el domingo por la tarde.", "Este asiento data del siglo XVII."], "Nazik."),
        C(68, "Solo cuando perdió el empleo comprendió el valor del trabajo.", "Comprendió el valor del trabajo después de perderlo.", ["Comprendió el valor del trabajo antes de perderlo.", "Perdió el empleo porque lo entendió todo.", "Nunca comprendió el valor del trabajo.", "Recuperó el empleo gracias a su comprensión."], "Solo cuando."),
        C(69, "No dejó de darle las gracias por su ayuda.", "Le dio las gracias sin falta por su ayuda.", ["Olvidó darle las gracias por su ayuda.", "No necesitaba su ayuda.", "Lo criticó por su ayuda.", "Rechazó su ayuda educadamente."], "No dejar de."),
        C(70, "Nada me impedirá cumplir mi sueño.", "Cumpliré mi sueño pase lo que pase.", ["Abandono mi sueño por los obstáculos.", "Mi sueño nunca se cumplirá.", "Me han prohibido cumplir mi sueño.", "Sueño con no hacer nada."], "Kararlılık."),
        C(71, "Excepto Pablo, todos los estudiantes aprobaron el examen.", "Solo Pablo suspendió el examen.", ["Solo Pablo aprobó el examen.", "Nadie aprobó el examen.", "Pablo corrigió todos los exámenes.", "Todos suspendieron, incluido Pablo."], "Excepto."),
        P(72, "El ejercicio regular es bueno para la salud. ---- Además, ayuda a dormir mejor y a reducir el estrés.", "La actividad física fortalece el corazón y los músculos.", ["Los estadios suelen estar en las afueras.", "Las camisetas cuestan más en verano.", "El fútbol se juega once contra once.", "Las entradas se venden por internet."], "Spor."),
        P(73, "Antiguamente las cartas tardaban días en llegar. ---- Hoy un mensaje electrónico llega en segundos.", "Los avances técnicos han transformado por completo la comunicación.", ["Muchos sellos son raros y caros.", "Los carteros empezaban su ruta temprano.", "El papel de carta existe en varios colores.", "Los sobres se cierran con pegamento."], "Teknoloji."),
        P(74, "En algunas ciudades las bibliotecas cierran pronto por la tarde. ---- Por eso los estudiantes piden horarios más amplios.", "Eso dificulta el trabajo de quienes no tienen otro lugar tranquilo.", ["Los libros raros se guardan en una sala especial.", "A muchos bibliotecarios les gusta la poesía.", "El catálogo se ordena alfabéticamente.", "Los primeros libros impresos pesaban mucho."], "Talep."),
        P(75, "Las abejas desempeñan un papel clave en la agricultura. ---- Por eso su desaparición preocupa tanto a los científicos.", "Gran parte de los cultivos depende de su polinización.", ["Las colmenas suelen pintarse de blanco.", "La miel de lavanda es muy apreciada.", "Las flores se abren antes en primavera.", "Los apicultores llevan ropa de protección."], "Sonuç."),
        irr(76, ["La sal se usa desde la Antigüedad para conservar alimentos.", "En el pasado era tan valiosa que a veces se pagaba con ella.", "Los globos aerostáticos se inventaron a finales del siglo XVIII.", "Hoy la sal se extrae del mar o de minas subterráneas.", "El exceso de sal perjudica la salud."], 3, "(III) balon."),
        irr(77, ["Los delfines son mamíferos marinos muy inteligentes.", "Se comunican entre sí con sonidos variados.", "Suelen vivir en grupos.", "Bell inventó el teléfono en 1876.", "Algunos delfines incluso ayudan a los pescadores."], 4, "(IV) telefon."),
        irr(78, ["El jazz nació en Nueva Orleans a principios del siglo XX.", "Combina elementos de la música africana y la europea.", "La improvisación es una de sus características principales.", "Los glaciares de los Alpes retroceden cada año.", "Músicos como Louis Armstrong lo hicieron famoso."], 4, "(IV) buzul."),
        irr(79, ["El Sena atraviesa París antes de desembocar en el Canal de la Mancha.", "Sus orillas son Patrimonio Mundial desde 1991.", "El azúcar se extrae de la remolacha o de la caña.", "Numerosos puentes permiten cruzar el río.", "Los barcos ofrecen paseos a los turistas."], 3, "(III) şeker."),
        irr(80, ["Los primeros relojes de pulsera los llevaron soldados.", "Eran más prácticos que los de bolsillo.", "El té es la bebida más consumida después del agua.", "Hoy también miden la actividad física.", "Algunos son objetos de colección."], 3, "(III) çay."),
    ]
    return o
