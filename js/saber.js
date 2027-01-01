"use strict";
// Aprender jugando. Un dato y una pregunta corta de cada pez del juego, en el orden de sus mares.
// Regla de la casa: nada inventado. Cada dato sale de la ficha de ese pez en FishBase (fishbase.se/summary/Genero-especie.html), leída el 1 de enero de 2027.
// Los nombres científicos están comprobados uno a uno en WoRMS, el registro mundial de especies marinas. Lo que dice la ficha de cada pez está apuntado en docs/peces.md
// Cada línea: nombre científico: [dato, pregunta, respuesta buena, dos respuestas que no son]
MB.FUENTE = "FishBase";
MB.SABER = {
  // Mar Caribe
  "Ocyurus chrysurus": ["Busca su comida sobre todo de noche.", "¿Cuándo come sobre todo la rabirrubia?", "De noche", "Al mediodía", "Solo en invierno"],
  "Haemulon sciurus": ["Los ronquitos pequeños crecen entre las plantas del fondo, en las praderas marinas.", "¿Dónde crecen muchos roncos pequeños?", "En las praderas marinas", "En los ríos de montaña", "En el fondo del océano"],
  "Lutjanus synagris": ["Se junta en grupos muy grandes, sobre todo cuando llega el momento de criar.", "¿Cuándo se juntan más las biajaibas?", "Cuando van a criar", "Cuando tienen frío", "Cuando sale el sol"],
  "Coryphaena hippurus": ["Crece muy deprisa: puede medir 2 metros, pero solo vive unos 4 años.", "¿Cuántos años puede vivir un dorado?", "Unos 4", "Unos 40", "Más de 100"],
  "Holacanthus ciliaris": ["Come casi solo esponjas de mar. De pequeña limpia la piel a otros peces.", "¿Qué come la isabelita reina?", "Esponjas de mar", "Otros peces grandes", "Hojas de palmera"],
  "Sparisoma viride": ["Sus dientes no dejan de crecer. Con ellos muerde la roca del arrecife.", "¿Qué les pasa a los dientes del loro verde?", "No dejan de crecer", "Se le caen todos", "Son de color azul"],
  "Pterois volitans": ["Caza de noche. Abre sus grandes aletas para acorralar a los peces pequeños.", "¿Para qué abre sus aletas al cazar?", "Para acorralar a su presa", "Para salir volando", "Para hacer un nido"],
  "Istiophorus albicans": ["Las hembras crecen más que los machos. A veces nadan en grupos de 3 a 30.", "En el pez vela, ¿quién es más grande?", "La hembra", "El macho", "Son iguales"],
  // Mar Mediterráneo
  "Sardina pilchardus": ["De día nada más hondo y de noche sube hacia la superficie.", "¿Qué hacen las sardinas por la noche?", "Suben hacia la superficie", "Bajan a lo más hondo", "Salen a la arena"],
  "Mullus surmuletus": ["Come gambas, gusanos y almejas que viven en el fondo.", "¿Dónde encuentra su comida el salmonete?", "En el fondo del mar", "En la superficie", "En los ríos"],
  "Diplodus sargus": ["Le gusta la zona donde rompen las olas, sobre todo al amanecer.", "¿Cuándo va más el sargo a donde rompen las olas?", "Al amanecer", "A medianoche", "Cuando nieva"],
  "Thunnus thynnus": ["Puede pesar 900 kilos y vivir 40 años.", "¿Cuánto puede pesar un atún rojo?", "Hasta 900 kilos", "Hasta 90 kilos", "Hasta 9 kilos"],
  "Epinephelus marginatus": ["Vive solo entre las rocas y puede llegar a los 60 años.", "¿Cuántos años puede vivir un mero?", "Hasta 60", "Hasta 6", "Hasta 600"],
  "Xiphias gladius": ["En verano viaja a aguas más frías y en otoño vuelve a las cálidas.", "¿A dónde va el pez espada en verano?", "A aguas más frías", "A los ríos", "A la playa"],
  "Mola mola": ["No tiene una cola como los demás peces. A veces flota tumbado de lado en la superficie.", "¿Cómo se ve a veces al pez luna?", "Flotando de lado", "Enterrado en la arena", "Saltando entre rocas"],
  "Hippocampus guttulatus": ["La hembra pone los huevos en una bolsa que tiene el macho debajo de la cola.", "¿Quién lleva los huevos del caballito de mar?", "El papá", "La mamá", "Nadie: los dejan en una roca"],
  // Mar Rojo
  "Cephalopholis miniata": ["Un macho vive con un grupo de 2 a 12 hembras, y defienden su trozo de arrecife.", "¿Qué defiende el grupo del mero coral?", "Su trozo de arrecife", "Un barco hundido", "Una isla"],
  "Lethrinus nebulosus": ["De pequeños nadan en grupos grandes, en zonas de arena con poca agua.", "¿Cómo viven los emperadores pequeños?", "En grupos grandes", "Cada uno en su cueva", "Dentro de una concha"],
  "Hipposcarus harid": ["Come las algas que crecen en el fondo.", "¿Qué come el pez loro del Mar Rojo?", "Algas", "Tiburones", "Medusas gigantes"],
  "Scomberomorus commerson": ["Suele cazar solo y puede hacer viajes muy largos siguiendo la costa.", "¿Cómo suele cazar el carite?", "Solo", "En grupos de mil", "Con ayuda de delfines"],
  "Pterois miles": ["Vive también en el este del Mediterráneo. Sus espinas tienen un veneno muy fuerte.", "¿Qué tienen las espinas del pez fuego?", "Veneno", "Luz", "Tinta"],
  "Cheilinus undulatus": ["De noche descansa en cuevas del arrecife. Puede vivir 32 años.", "¿Dónde duerme el pez napoleón?", "En cuevas del arrecife", "En la superficie", "En la playa"],
  "Chaetodon semilarvatus": ["A veces se queda quieto mucho rato debajo de un coral, como si fuera su techo.", "¿Dónde se queda quieto el pez mariposa?", "Debajo de un coral", "Dentro de una botella", "Encima de una ola"],
  "Taeniura lymma": ["Cuando sube la marea va en grupo a la arena a comer. Cuando baja, se esconde en cuevas.", "¿Cuándo va a comer esta raya a la arena?", "Cuando sube la marea", "Cuando hay tormenta", "Cuando baja la marea"],
  // Mar Arábigo
  "Pampus argenteus": ["Come medusas y otros animales blandos que flotan en el agua.", "¿Qué come el pámpano plateado?", "Medusas", "Piedras", "Aves"],
  "Rastrelliger kanagurta": ["Ha entrado en el Mediterráneo por el canal de Suez.", "¿Por dónde entró en el Mediterráneo?", "Por el canal de Suez", "Por un río de Francia", "Por el Polo Norte"],
  "Lutjanus malabaricus": ["Puede vivir 48 años. Los pequeños están cerca de la costa y los grandes, más hondo.", "¿Dónde viven los pargos malabares grandes?", "En aguas más hondas", "En la orilla", "En los ríos"],
  "Thunnus albacares": ["Nada en grupos con otros atunes de su tamaño.", "¿Con quién nada el atún de aleta amarilla?", "Con atunes de su tamaño", "Siempre solo", "Con las gaviotas"],
  "Acanthurus leucosternon": ["Come las algas que crecen en las grietas del arrecife, a veces en grupos muy grandes.", "¿Dónde busca algas este cirujano?", "En las grietas del arrecife", "En la arena de la playa", "En mar abierto"],
  "Pomacanthus imperator": ["A veces limpia a peces mucho más grandes que él, como el pez luna.", "¿Qué hace por otros peces más grandes?", "Los limpia", "Les canta", "Los persigue"],
  "Ostracion cubicum": ["Come sobre todo algas. Los pequeños se esconden en grietas muy estrechas.", "¿Dónde se esconden los peces cofre pequeños?", "En grietas estrechas", "En botellas", "Debajo de las aves"],
  "Rhincodon typus": ["Es el pez más grande del mundo: puede medir 20 metros. No hace daño a las personas.", "¿Cuál es el pez más grande del mundo?", "El tiburón ballena", "El atún rojo", "El mero"],
  // Mar del Coral
  "Lutjanus sebae": ["De pequeño nada entre las púas de los erizos de mar.", "¿Entre qué nadan los pargos pequeños?", "Entre púas de erizos", "Entre las olas", "Entre barcos"],
  "Caesio cuning": ["Come plancton: animales diminutos que flotan en el agua.", "¿Qué come el fusilero?", "Animales diminutos", "Cangrejos gigantes", "Algas secas"],
  "Siganus doliatus": ["De jóvenes forman parejas, y las parejas van juntas a comer con la marea.", "¿Cómo van a comer los peces conejo jóvenes?", "En parejas", "Siempre solos", "En filas de cien"],
  "Caranx ignobilis": ["Caza cangrejos, langostas y peces por la noche.", "¿Cuándo caza el jurel gigante?", "Por la noche", "Solo a mediodía", "Solo cuando llueve"],
  "Amphiprion percula": ["En cada grupo manda una hembra. Si ella muere, el macho más grande se vuelve hembra.", "¿Quién es el pez payaso más grande del grupo?", "La hembra", "El macho", "El más joven"],
  "Paracanthurus hepatus": ["Cuando se asusta, se mete muy apretado entre las ramas de un coral.", "¿Qué hace el cirujano azul si se asusta?", "Se mete en un coral", "Salta a un barco", "Cambia a color rojo"],
  "Synchiropus splendidus": ["Al criar, la pareja sube muy junta hacia la superficie.", "¿Cómo sube la pareja de peces mandarín al criar?", "Muy junta", "Cada uno por un lado", "Dormida"],
  "Mobula alfredi": ["Espera a su cría 12 o 13 meses, más que una persona.", "¿Cuánto tarda en nacer una cría de manta?", "Unos 12 meses", "Una semana", "Diez años"],
  // Mar de Japón
  "Pagrus major": ["En Japón se come en bodas y fiestas.", "¿Cuándo se come mucho este pez en Japón?", "En bodas y fiestas", "Solo en verano", "Nunca"],
  "Trachurus japonicus": ["De pequeño vive junto a las algas que flotan a la deriva.", "¿Junto a qué viven los jureles pequeños?", "Junto a algas que flotan", "Junto a pingüinos", "Dentro de conchas"],
  "Paralichthys olivaceus": ["Es el lenguado más apreciado de Japón.", "¿En qué país es muy apreciado este lenguado?", "En Japón", "En Islandia", "En Cuba"],
  "Seriola quinqueradiata": ["Los jóvenes se crían en granjas de mar. Este pez se come mucho como sashimi, es decir, crudo.", "¿Qué es el sashimi?", "Pescado crudo", "Pescado frito", "Una red de pesca"],
  "Takifugu rubripes": ["Pega sus huevos a las rocas, a unos 20 metros de hondo.", "¿Dónde pone sus huevos el pez globo tigre?", "Pegados a las rocas", "En una rama", "En la arena seca"],
  "Monocentris japonica": ["Vive en grupo, en cuevas y bajo los salientes de las rocas.", "¿Dónde vive el pez piña?", "En cuevas de roca", "En árboles", "En los ríos"],
  "Chelidonichthys spinosus": ["Vive sobre fondos de arena o de barro.", "¿En qué fondo vive el rubio japonés?", "De arena o barro", "De hielo", "De hierba"],
  "Regalecus russellii": ["Puede soltar el final de su cuerpo y seguir vivo. Mide hasta 8 metros.", "¿Qué puede hacer el pez remo?", "Soltar un trozo de cola", "Volar", "Cambiar de cabeza"],
  // Mar de Bering
  "Oncorhynchus nerka": ["De mayor vuelve al río donde nació para poner sus huevos.", "¿Dónde pone sus huevos el salmón rojo?", "En el río donde nació", "En mar abierto", "Debajo del hielo"],
  "Gadus chalcogrammus": ["Come sobre todo kril, que son animales parecidos a gambas muy pequeñas.", "¿Qué come sobre todo el abadejo de Alaska?", "Kril", "Algas", "Aves"],
  "Anoplopoma fimbria": ["Puede vivir más de 90 años.", "¿Cuántos años puede vivir el bacalao negro?", "Más de 90", "Solo 2", "Unos 10"],
  "Hippoglossus stenolepis": ["En invierno vive hondo. En verano sube a aguas menos hondas cerca de la costa.", "¿Cuándo se acerca a la costa el fletán del Pacífico?", "En verano", "En invierno", "Nunca"],
  "Oncorhynchus tshawytscha": ["Puede nadar más de 4.800 kilómetros río arriba para criar.", "¿Hacia dónde nada el salmón real para criar?", "Río arriba", "Al fondo del mar", "Hacia el hielo"],
  "Pleurogrammus monopterygius": ["El macho abanica los huevos con sus aletas hasta que nacen, de 40 a 45 días.", "¿Qué hace el macho de la lorcha con los huevos?", "Los abanica", "Se los come", "Los lleva en la boca"],
  "Bathyraja aleutica": ["Sus crías ya miden de 12 a 15 centímetros al salir del huevo.", "¿Cuánto mide una cría de esta raya al nacer?", "Como una mano", "Como un barco", "Como una hormiga"],
  "Aptocyclus ventricosus": ["Entre diciembre y junio viaja a la orilla para poner los huevos.", "¿Adónde va el pez ventosa a poner los huevos?", "A la orilla", "A un río de montaña", "A lo más hondo"],
  // Mar de Barents
  "Melanogrammus aeglefinus": ["Come animales pequeños del fondo: cangrejos, gusanos, moluscos y peces.", "¿Dónde busca su comida el eglefino?", "En el fondo", "En la orilla seca", "En los ríos"],
  "Mallotus villosus": ["Llega a la costa en grandes grupos para criar. Los machos suelen llegar primero.", "¿Quién suele llegar primero a la costa, en el capelán?", "Los machos", "Las hembras", "Las crías"],
  "Sebastes norvegicus": ["No pone huevos en el agua: da a luz miles de crías de 8 milímetros.", "¿Cómo nacen las crías de la gallineta nórdica?", "Su madre las da a luz", "En un nido de arena", "Dentro de una concha"],
  "Gadus morhua": ["De día nada en grupo. De noche se separa para buscar comida.", "¿Qué hace el bacalao por la noche?", "Busca comida", "Sale del agua", "Canta"],
  "Anarhichas minor": ["Hace un nido en el fondo y allí deja un montón grande de huevos.", "¿Dónde pone sus huevos el pez lobo moteado?", "En un nido en el fondo", "En una rama", "Sobre el hielo"],
  "Chimaera monstrosa": ["La espina de su lomo tiene un poco de veneno. Sus crías tardan de 9 a 12 meses en salir del huevo.", "¿Dónde tiene la quimera su espina con veneno?", "En el lomo", "En la boca", "En la cola"],
  "Boreogadus saida": ["Vive en agua tan fría que puede estar a 2 grados bajo cero.", "¿Cómo es el agua donde vive el bacalao polar?", "Casi helada", "Templada", "Caliente"],
  "Reinhardtius hippoglossoides": ["Sus larvas viajan con la corriente unos 4 meses antes de quedarse en el fondo.", "¿Cuánto viajan con la corriente sus larvas?", "Unos 4 meses", "Un día", "Diez años"],
  // Mar del Norte
  "Clupea harengus": ["Oye muy bien. De día está más hondo y de noche sube.", "¿Qué sentido tiene muy bueno el arenque?", "El oído", "El olfato", "El tacto"],
  "Pleuronectes platessa": ["De día se entierra en la arena. De noche sale a moverse donde hay poca agua.", "¿Qué hace la solla durante el día?", "Se entierra en la arena", "Salta sobre las olas", "Sube a los ríos"],
  "Scomber scombrus": ["Pasa el invierno en aguas hondas y en primavera se acerca a la costa.", "¿Cuándo se acerca la caballa a la costa?", "En primavera", "En pleno invierno", "Nunca"],
  "Molva molva": ["Una sola hembra puede poner más de 20 millones de huevos.", "¿Cuántos huevos puede poner una maruca?", "Más de 20 millones", "Unos 20", "Solo 2"],
  "Lophius piscatorius": ["Caza medio enterrado: espera quieto a que un pez se acerque a su caña.", "¿Cómo caza el rape?", "Espera quieto y escondido", "Persigue a los barcos", "Salta fuera del agua"],
  "Cyclopterus lumpus": ["Al criar, la barriga del macho se pone roja y la hembra se vuelve verde azulada.", "¿De qué color se le pone la barriga al lumpo macho al criar?", "Roja", "Negra", "Blanca"],
  "Callionymus lyra": ["Para criar, el macho y la hembra hacen una danza y suben juntos.", "¿Qué hacen los dragoncillos para criar?", "Una danza", "Una cueva de hielo", "Un viaje al río"],
  "Raja clavata": ["Está despierta de noche. Una hembra puede poner hasta 170 huevos en un año.", "¿Cuándo está más activa la raya de clavos?", "De noche", "Al mediodía", "Solo cuando nieva"],
  // Mar de Weddell
  "Champsocephalus gunnari": ["Pone sus huevos en otoño y en invierno.", "¿Cuándo pone sus huevos el draco rayado?", "En otoño e invierno", "Solo en verano", "Una vez cada diez años"],
  "Notothenia rossii": ["De joven vive en bahías con poca agua. De mayor se va a mar más abierto.", "¿Dónde vive de joven la nototenia jaspeada?", "En bahías poco hondas", "En lagos", "En lo más hondo"],
  "Trematomus bernacchii": ["Vive en agua a casi 2 grados bajo cero.", "¿Cómo está el agua donde vive este pez?", "A casi 2 grados bajo cero", "A 20 grados", "A 40 grados"],
  "Dissostichus mawsoni": ["Solo vive en los mares que rodean la Antártida. Puede llegar a los 39 años.", "¿Dónde vive la austromerluza?", "Solo en la Antártida", "En todos los mares", "En los ríos de Europa"],
  "Chaenocephalus aceratus": ["De mayor come sobre todo peces y kril. La hembra cría por primera vez a los 6 u 8 años.", "¿Qué come el draco de aleta negra?", "Peces y kril", "Algas y fruta", "Aves"],
  "Gymnodraco acuticeps": ["Come peces pequeños, gusanos de mar y huevos de otros peces.", "¿Qué come el dragón antártico?", "Peces, gusanos y huevos", "Solo algas", "Pingüinos"],
  "Pleuragramma antarcticum": ["Es casi el único pez de la Antártida que pasa toda la vida nadando en mar abierto.", "¿Dónde pasa su vida el pez plata antártico?", "En mar abierto", "Bajo una roca", "En la orilla"],
  "Electrona antarctica": ["Es muy pequeño y solo vive unos 4 años.", "¿Cuántos años vive el pez linterna antártico?", "Unos 4", "Unos 40", "Unos 100"],

};
for (const k in MB.SABER) { const [dato, q, si, ...no] = MB.SABER[k]; MB.SABER[k] = { dato, q, si, no }; }
(() => {
  const p = MB.p;
  // Los peces de un mar que ya has pescado: son los que pueden salir en las preguntas
  const vistos = k => { const m = MB.MARES[k]; return [...m.peces.map((f, i) => ({ ciencia: f.ciencia, pez: f, n: p.albumes[k][i], cromo: { tipo: "pez", mar: k, clave: i } })), ...m.raros.map((f, i) => ({ ciencia: f.ciencia, pez: f, n: p.coleccion.raros[k + i] || 0, cromo: { tipo: "raro", mar: k, clave: i } }))].filter(q => q.n > 0 && MB.SABER[q.ciencia]); };
  const azar = L => L[Math.floor(Math.random() * L.length)];
  let ultima = "";
  // Una pregunta al ganar el día: primero los peces que aún no conoces de este mar; después, los de otros mares; si ya los sabes todos, un repaso
  MB.pregunta = () => {
    if (MB.ensayo) return null; const aqui = vistos(p.mar), otros = Object.keys(MB.MARES).filter(k => k !== p.mar).flatMap(vistos), falta = L => L.filter(q => !p.sabe[q.ciencia]);
    const L = [falta(aqui), falta(otros), aqui].find(l => l.length); if (!L) return null; const resto = L.filter(q => q.ciencia !== ultima), q = azar(resto.length ? resto : L), s = MB.SABER[q.ciencia]; ultima = q.ciencia;
    const op = [s.si, ...s.no]; for (let i = op.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [op[i], op[j]] = [op[j], op[i]]; }
    return { ...q, op, premio: Math.max(10, Math.round(p.meta * .05 / 5) * 5), xp: 15 };
  };
  MB.datoSuelto = () => { const L = vistos(p.mar); const q = L.length ? azar(L).pez : MB.MARES[p.mar].peces[0]; return [q.ciencia, q.nombre]; };
  MB.conoce = q => !!((q.tipo === "pez" || q.tipo === "raro") && p.sabe[MB.MARES[q.mar][q.tipo === "pez" ? "peces" : "raros"][q.clave].ciencia]);
})();
