"use strict";
// Todos los mares del planeta, para mirarlos en el mapa. Diez se juegan: los que llevan la clave de MB.MARES al final.
// Cada mar: [nombre, longitud, latitud, grados de ancho que se ven al acercarse, dónde está, clave]. No hay una lista única en el mundo: esta sigue la de Wikipedia, sin golfos ni bahías.
MB.MARES_MUNDO = {
  "Atlántico": [
    ["Mar Caribe",-75,15,60,"Entre las Antillas y América Central y del Sur.","caribe"],
    ["Mar de los Sargazos",-60,28,80,"En medio del Atlántico. No tiene costas: lo rodean corrientes."],
    ["Mar del Norte",3,56.5,34,"Entre Gran Bretaña, Noruega, Dinamarca y los Países Bajos.","norte"],
    ["Mar de Frisia",7.2,53.8,16,"Junto a las islas de los Países Bajos, Alemania y Dinamarca. Es muy poco hondo."],
    ["Mar Báltico",19,56.5,34,"Entre Suecia, Finlandia, Polonia y los países bálticos."],
    ["Mar de Botnia",19,61.3,24,"Entre Suecia y Finlandia, al norte del Báltico."],
    ["Mar de Åland",19.3,60,16,"Entre Suecia y las islas de Åland."],
    ["Mar del Archipiélago",21.6,60.1,16,"En el suroeste de Finlandia. Está lleno de islas pequeñas."],
    ["Väinameri",23.2,58.8,16,"Entre Estonia y sus islas grandes."],
    ["Mar de Irlanda",-5,53.7,20,"Entre Irlanda y Gran Bretaña."],
    ["Mar Céltico",-8,50.3,26,"Al sur de Irlanda."],
    ["Mar de las Hébridas",-6.9,57,18,"En el oeste de Escocia, entre sus islas."],
    ["Mar Cantábrico",-4.5,44.2,24,"En el norte de España."],
    ["Mar de Noruega",2,67,60,"Entre Noruega e Islandia."],
    ["Mar de Irminger",-34,62,50,"Entre Islandia y Groenlandia."],
    ["Mar del Labrador",-53,58,56,"Entre Canadá y Groenlandia."],
    ["Mar Argentino",-61,-45,60,"En la costa de Argentina."]
  ],
  "Mediterráneo": [
    ["Mar Mediterráneo",17.5,34.8,56,"Entre Europa, África y Asia.","mediterraneo"],
    ["Mar Menor",-0.66,37.7,14,"Una laguna salada en Murcia, España."],
    ["Mar de Alborán",-3.3,36,18,"Entre el sur de España y Marruecos."],
    ["Mar Balear",2,40.4,20,"Entre las islas Baleares y la costa de España."],
    ["Mar de Cerdeña",6.3,40.6,22,"Al oeste de la isla de Cerdeña."],
    ["Mar de Liguria",8.7,43.5,18,"Entre el norte de Italia y Córcega."],
    ["Mar Tirreno",12,39.9,22,"Entre Italia, Cerdeña y Sicilia."],
    ["Mar Adriático",15.5,42.9,24,"Entre Italia y los Balcanes."],
    ["Mar Jónico",18.8,38,24,"Entre el sur de Italia y Grecia."],
    ["Mar de Libia",21.5,33.6,28,"Entre Libia y la isla de Creta."],
    ["Mar Egeo",25,38.9,20,"Entre Grecia y Turquía."],
    ["Mar de Tracia",25,40.5,14,"Al norte del Egeo."],
    ["Mar Mirtoico",23.8,36.9,14,"Entre el Peloponeso y las islas Cícladas, en Grecia."],
    ["Mar Icario",26.2,37.4,14,"Junto a la isla de Icaria, en Grecia."],
    ["Mar de Creta",25,35.9,14,"Al norte de la isla de Creta."],
    ["Mar de Kárpatos",26.9,36.3,14,"Junto a la isla griega de Kárpatos."],
    ["Mar de Levante",31,33.9,26,"En el este: entre Chipre, Turquía, Líbano y Egipto."],
    ["Mar de Mármara",28.2,40.7,14,"En Turquía. Une el Egeo con el Negro."],
    ["Mar Negro",34.5,43.3,30,"Entre Turquía, Ucrania, Rusia, Georgia, Rumanía y Bulgaria."],
    ["Mar de Azov",36.6,46,18,"Al norte del Mar Negro. Es el menos hondo del mundo."],
    ["Mar Caspio",50.7,41.8,34,"Entre Europa y Asia. Es un lago salado enorme: no llega al océano."],
    ["Mar de Aral",59.6,45,26,"Entre Kazajistán y Uzbekistán. Es un lago que casi se ha secado."],
    ["Mar Muerto",35.5,31.5,14,"Entre Israel, Jordania y Cisjordania. Es un lago tan salado que flotas."]
  ],
  "Pacífico": [
    ["Mar de Bering",-178,58,60,"Entre Rusia y Alaska.","bering"],
    ["Mar de Ojotsk",150,54.5,50,"Entre Rusia y el norte de Japón."],
    ["Mar de Shantar",138,55.2,26,"Junto a las islas Shantar, en Rusia."],
    ["Mar de Japón",134.5,40,34,"Entre Japón, Corea y Rusia.","japon"],
    ["Mar Interior de Seto",133.3,34.2,26,"Entre las islas grandes de Japón."],
    ["Mar Amarillo",123.4,35.8,28,"Entre China y Corea."],
    ["Mar de Bohai",119.7,38.7,26,"En el norte de China."],
    ["Mar de China Oriental",125,29.5,34,"Entre China, Japón y Taiwán."],
    ["Mar de China Meridional",114,14,50,"Entre China, Vietnam, Filipinas y Borneo."],
    ["Mar de Filipinas",133,18,60,"Al este de Filipinas. Guarda el sitio más hondo del planeta."],
    ["Mar de Sibuyán",122.5,12.7,26,"En el centro de Filipinas."],
    ["Mar de Bisayas",123.7,11.7,26,"En el centro de Filipinas."],
    ["Mar de Camotes",124.3,10.7,26,"En Filipinas, entre Cebú y Leyte."],
    ["Mar de Bohol",124.4,9.1,26,"En Filipinas, al norte de Mindanao."],
    ["Mar de Joló",119.9,8.3,26,"Entre Filipinas y Borneo."],
    ["Mar de Célebes",122.3,3.4,26,"Entre Filipinas, Borneo y Célebes."],
    ["Mar de las Molucas",125.8,-0.4,26,"En Indonesia, al este de Célebes."],
    ["Mar de Halmahera",129.3,-0.6,26,"En Indonesia, junto a la isla de Halmahera."],
    ["Mar de Ceram",129.5,-2.5,26,"En Indonesia, al norte de la isla de Ceram."],
    ["Mar de Banda",127.5,-5.7,26,"En Indonesia, rodeado de islas y volcanes."],
    ["Mar de Flores",120.8,-7.5,26,"En Indonesia, al norte de la isla de Flores."],
    ["Mar de Bali",115.6,-7.8,26,"En Indonesia, al norte de la isla de Bali."],
    ["Mar de Java",111.5,-5,28,"En Indonesia, entre Java y Borneo."],
    ["Mar de Savu",122,-9.6,26,"En Indonesia, al sur de Flores."],
    ["Mar de Arafura",135.5,-9.7,30,"Entre Australia y Nueva Guinea."],
    ["Mar de Bismarck",148.8,-3.8,26,"Al norte de Papúa Nueva Guinea."],
    ["Mar de Salomón",153.8,-8.3,26,"Entre Papúa Nueva Guinea y las islas Salomón."],
    ["Mar del Coral",154,-17,50,"Al noreste de Australia. Aquí está la Gran Barrera de Coral.","coral"],
    ["Mar de Tasmania",160,-37,56,"Entre Australia y Nueva Zelanda."],
    ["Mar de Koro",179.6,-18,26,"En las islas Fiyi."],
    ["Mar de Salish",-123.2,48.9,26,"Entre Canadá y Estados Unidos, junto a la isla de Vancouver."],
    ["Mar de Cortés",-111,27,30,"En México. También se llama golfo de California."],
    ["Mar de Grau",-80.5,-12,40,"En la costa de Perú."],
    ["Mar de Chile",-76.5,-33,50,"En la costa de Chile."]
  ],
  "Índico": [
    ["Mar Rojo",38.6,20.5,34,"Entre África y Asia.","rojo"],
    ["Mar Arábigo",64,15,50,"Entre la península arábiga y la India.","arabigo"],
    ["Mar de Laquedivas",75.2,8.3,26,"Entre la India, Sri Lanka y las Maldivas."],
    ["Mar de Andamán",96,10.5,30,"Entre Birmania, Tailandia y las islas Andamán."],
    ["Mar de Timor",127.3,-11.3,28,"Entre Timor y Australia."]
  ],
  "Ártico": [
    ["Mar de Groenlandia",-8,76,70,"Entre Groenlandia y las islas Svalbard."],
    ["Mar de Barents",38,74,60,"Al norte de Noruega y de Rusia.","barents"],
    ["Mar de Pechora",54,70,34,"En Rusia, al sureste del mar de Barents."],
    ["Mar Blanco",38.3,65.5,30,"En el noroeste de Rusia. Se hiela en invierno."],
    ["Mar de Kara",74,75.5,60,"En el norte de Rusia, al este de Nueva Zembla."],
    ["Mar de Láptev",125,76.3,60,"En el norte de Siberia, en Rusia."],
    ["Mar de Siberia Oriental",162,73,60,"En el noreste de Siberia, en Rusia."],
    ["Mar de Chukotka",-172,69.8,50,"Entre Rusia y Alaska, al norte de Bering."],
    ["Mar de Beaufort",-138,72.5,56,"Al norte de Alaska y de Canadá."],
    ["Mar del Príncipe Gustavo Adolfo",-107.5,79.2,50,"Entre las islas del norte de Canadá."],
    ["Mar de la Reina Victoria",37,81.5,50,"Al norte del mar de Barents, entre Svalbard y la Tierra de Francisco José."],
    ["Mar de Lincoln",-56,83.6,50,"Al norte de Groenlandia y de Canadá. Casi siempre está helado."],
    ["Mar de Wandel",-13,82.6,50,"Al noreste de Groenlandia."]
  ],
  "Antártico": [
    ["Mar de Weddell",-45,-72,70,"En la Antártida, al este de su península.","antartida"],
    ["Mar del Scotia",-48,-57,60,"Entre América del Sur y la Antártida."],
    ["Mar de Bellingshausen",-84,-70,60,"En la Antártida, al oeste de su península."],
    ["Mar de Amundsen",-112,-71.5,60,"En la Antártida, frente a glaciares enormes."],
    ["Mar de Ross",-175,-74.5,60,"En la Antártida, al sur de Nueva Zelanda."],
    ["Mar de D'Urville",140,-64.7,50,"En la Antártida, al sur de Australia."],
    ["Mar de Davis",92,-64.8,50,"En la Antártida, al sur del Índico."],
    ["Mar de Mawson",108,-64.5,50,"En el este de la Antártida. Es un nombre propuesto: aún no es oficial en todo el mundo."],
    ["Mar de Somov",160,-68,50,"En la Antártida, al oeste del mar de Ross. Es un nombre propuesto: aún no es oficial en todo el mundo."],
    ["Mar de Cooperación",72,-65.5,50,"En el este de la Antártida. Es un nombre propuesto: aún no es oficial en todo el mundo."],
    ["Mar de los Cosmonautas",40,-66.5,50,"En el este de la Antártida. Es un nombre propuesto: aún no es oficial en todo el mundo."],
    ["Mar de Riiser-Larsen",22,-67.8,50,"En la Antártida, al sur de África. Es un nombre propuesto: aún no es oficial en todo el mundo."],
    ["Mar de Lazarev",7,-68,50,"En la Antártida, al sur de África. Es un nombre propuesto: aún no es oficial en todo el mundo."],
    ["Mar del Rey Haakon VII",-9,-67,50,"En la Antártida, al este del mar de Weddell. Es un nombre propuesto: aún no es oficial en todo el mundo."]
  ]
};
// Contornos muy sencillos, hechos a mano, para la bolita del mundo. El mapa grande usa los de costas_mundo.js (MB.TIERRAS)
MB.TIERRAS_LEJOS = [[[-168,66],[-156,71],[-128,70],[-115,68],[-95,68],[-82,69],[-82,64],[-94,60],[-92,57],[-82,55],[-79,51],[-78,58],[-77,62],[-70,61],[-64,59],[-56,52],[-65,49],[-64,45],[-70,43],[-74,40],[-76,35],[-81,31],[-80,25.5],[-82.5,28],[-84,30],[-90,29.5],[-97,28],[-97.5,22],[-94.5,18],[-91,18.7],[-90,21],[-87,21.3],[-88.5,16],[-83.5,15],[-83.5,11],[-79.5,9.5],[-77.5,8.5],[-80,7.4],[-85.5,10],[-92,14.5],[-96,15.8],[-105.5,20],[-109,25.5],[-114.5,31.3],[-110,23],[-115,29],[-117,32.5],[-121,35],[-124,40],[-124.4,48],[-122.4,48],[-122.4,49.2],[-125.5,50.9],[-127.5,51.5],[-130,54.5],[-140,60],[-151,60],[-160,55.5],[-158,58.5],[-165,61]],[[-77.5,8.5],[-72,12],[-62,10.5],[-52,5],[-50,0],[-35,-6],[-39,-15],[-41,-22],[-48,-26],[-53,-33],[-57.5,-36],[-62,-39],[-65,-43],[-69,-51],[-66,-55],[-72,-53.5],[-75,-47],[-73,-38],[-71,-30],[-70,-18],[-76,-14],[-81,-5],[-80,1],[-77.5,4]],[[-73,78],[-60,82],[-33,83.4],[-18,80],[-22,72],[-40,65],[-43,60],[-52,65],[-54,71]],[[-24,65.5],[-16,66.4],[-14,64.8],[-19,63.4]],[[-6,50],[1.5,51.2],[1.5,53],[-2,56],[-3,58.6],[-6,57],[-3,54.5],[-5,53]],[[-10,52],[-6,52.2],[-6,55],[-10,54]],[[-85,22],[-80,23],[-74,20.2],[-78,20]],[[-74,18.3],[-68.5,18.3],[-70,19.9],[-73,19.9]],[[-9,43.5],[-9,37],[-5.6,36],[-2,36.8],[0,39.5],[3.2,42.3],[7,43.6],[9,44.3],[12.3,41.8],[16,38],[17,39],[18.4,40.2],[13.7,43.5],[13.5,45.6],[19.3,42],[21.5,37],[23.5,37],[23,40.4],[26.3,41],[27,37],[36,36.7],[35,33],[34.3,31.2],[32.5,31],[35,28],[39,21.5],[43,13],[52,16],[59.8,22.5],[56.3,26],[51.5,25],[50.5,26.5],[48,30],[52,27.8],[57,27],[61.5,25],[67,24.8],[70,21],[72.8,20],[74,15],[77.5,8],[80,13],[82,16.5],[87,21],[91.5,22.5],[94.3,16],[97.5,16.5],[98.5,8],[103.5,1.4],[103.3,4.5],[100.3,13.4],[105,8.6],[109.3,12],[106,19.5],[108,21.7],[114,22.3],[120,26],[122,31],[119.3,35],[122.5,37.3],[118,39],[121.5,40.8],[125,39.5],[126.5,34.5],[129.4,36],[127.5,39.7],[130.7,42.3],[135.5,43.8],[140.5,49],[141,53],[135.5,54.7],[143,59.3],[155,59.3],[164,62.5],[156,57.5],[157,51],[163,57.5],[170.5,60],[179.5,62.5],[190,66],[180,69],[160,69.8],[140,72.5],[127,73],[113,74],[104,77.7],[87,75],[80,72.5],[69,73],[68,68.5],[54,68.5],[44,68],[40,64.8],[33,66.7],[41,67],[31,70.3],[25,71],[15,68.5],[5,62],[6,58.2],[10.5,59.3],[12.8,55.5],[16.5,57],[18.8,60],[17.1,60.9],[17.2,61.9],[18.6,63.2],[21.3,64.5],[22.1,65.6],[24.4,65.8],[25.3,65],[23.6,64],[21.4,63],[21.4,61.9],[21.4,60.9],[23,60],[30,60],[23.5,59],[21,56],[14,54],[10,54.5],[10.5,57.5],[8,56.5],[8.5,53.8],[4,52],[1.7,50.8],[-4.7,48.4],[-1.3,46],[-1.8,43.4]],[[-5.8,35.8],[10.5,37.2],[11,33.8],[19.5,30.4],[21,32.8],[32.4,31.2],[32.6,29.8],[37.2,21],[39.3,15.8],[43,11.6],[51.2,11.8],[47,4],[40,-3],[40.5,-14.5],[35,-20],[35.3,-24],[32,-28.5],[26,-34],[18.5,-34.3],[12.5,-18],[13.5,-9],[9,-1],[9.5,4],[4,6.3],[-7.5,4.4],[-13,9],[-17.3,14.7],[-16.2,20],[-13,27.6],[-9.7,30]],[[44,-25],[47,-25],[50.3,-15.5],[49.2,-12],[44.3,-16.5]],[[80,9.6],[81.8,7],[80.3,6]],[[120.2,22.9],[121.6,25.2],[121,22]],[[142,46.2],[143.5,49.3],[143.2,54],[142,53]],[[114,-22],[122,-18],[126,-14],[130.8,-12],[136.8,-12.2],[135.6,-15],[140.8,-17.6],[142.5,-10.8],[145.5,-15],[149,-20.3],[153.2,-25],[152.8,-31.5],[150,-37.4],[146.3,-39],[140,-38],[137.8,-33],[135.8,-34.8],[131,-31.5],[124,-33],[118,-35],[115,-34],[113.5,-26]],[[144.8,-40.8],[148.2,-40.9],[146.8,-43.6]],[[172.8,-34.5],[178.4,-37.7],[175.2,-41.6],[174.6,-37.5]],[[172.7,-40.6],[174.2,-41.8],[169,-46.6],[166.6,-45.8]],[[-180,-78],[-150,-77],[-100,-73],[-75,-72],[-66,-67],[-58,-63.4],[-61,-68],[-61,-75],[-40,-78],[-25,-75],[-10,-70.5],[30,-69],[55,-66],[90,-66],[135,-66],[165,-71],[165,-78],[180,-78],[180,-92],[-180,-92]],[[11,79.5],[16,80],[27,80.2],[22,78.5],[17,76.7],[13.5,78]],[[52,71],[55,73.5],[60,76],[68,76.9],[62,75],[56.5,72],[57,70.7]],[[95,79],[97,81],[104,79.5],[100,78]],[[138,75.5],[145,75.9],[150,75.2],[142,74.8]],[[47,80.3],[55,81],[62,80.6],[54,80.1]],[[178.7,71],[180.5,71.5],[182.4,71],[180,70.8]],[[-80,73.5],[-72,71.5],[-62,66.5],[-66,62],[-73,64.5],[-73,68],[-88,70.5]],[[-117,70],[-112,73],[-104,73],[-102,69],[-113,68.7]],[[-125,72],[-121,74.3],[-116,73],[-121,71.4]],[[-90,77],[-90,81],[-70,83],[-63,82],[-77,78.5],[-80,76.3]],[[-95,75],[-92,76.6],[-81,75.6],[-83,74.6]],[[-117,75.5],[-105,75],[-106,76.5],[-117,76.4]],[[-97,79],[-92,81],[-88,79]],[[-101,72.5],[-95,74],[-90,73.5],[-95,71.8]],[[123.5,-10.3],[127.2,-8.4],[125,-9.4]],[[116.8,-9],[119,-8.3],[123,-8.3],[120,-8.9]],[[119,-9.5],[120.8,-10.2],[120,-9.3]],[[114.5,-8.2],[115.2,-8.1],[116.6,-8.4],[115.2,-8.8]],[[127.5,-0.8],[127.6,2],[128.7,1.2],[128,0.2]],[[128,-3.1],[130.8,-3.2],[130,-3.6]],[[126,-3.2],[127.2,-3.3],[126.6,-3.8]],[[148.4,-5.7],[152,-4.3],[151.5,-5.6],[149,-6.3]],[[150.8,-2.6],[153,-4.6],[152.6,-3.6]],[[154.7,-5.4],[155.9,-6.8],[155.3,-6.6]],[[156.6,-6.7],[158.5,-7.6],[160.8,-8.6],[161.4,-9.6],[159.8,-9.9],[159.5,-9.2]],[[164,-20.2],[167,-22.2],[165.5,-21.7]],[[177.3,-17.9],[178,-17.4],[178.6,-18],[177.7,-18.3]],[[178.5,-16.8],[180,-16.2],[179.2,-16.9]],[[166.6,-14.7],[167.2,-15.6],[166.7,-15.4]],[[108.7,19.3],[110.5,20],[110.5,18.7],[109.2,18.3]],[[117.2,8.4],[119.5,11.3],[119.2,10]],[[121.9,10.5],[122,11.8],[123.1,11.5],[122.6,10.7]],[[122.4,9.6],[123,10.9],[123.5,10.6],[123,9.1]],[[123.4,9.6],[124,11.2],[123.9,10.3]],[[124.3,12.5],[125.4,12.1],[125.7,11],[125,10.2],[124.4,10.8]],[[123.8,9.7],[124.5,10.1],[124.5,9.7]],[[-128.3,50.7],[-125,50],[-123.4,48.4],[-125,48.7]],[[-156,20.2],[-155,19.6],[-155.8,19]],[[-61,-51.4],[-58,-51.4],[-59.5,-52.2]],[[-37.8,-54],[-36,-54.5],[-36.2,-54.9]],[[137.2,55],[138.2,55.1],[137.7,54.7]],[[147.8,45.3],[149,46],[147,44.4]],[[-168,53.3],[-164,54.6],[-166,53.6]],[[92.8,13.5],[93,12],[92.6,11.7]],[[132.5,34.05],[134.6,34.2],[134,33.4],[132.7,33.1]],[[95.3,5.6],[97.5,5.2],[100.3,2.8],[103,0.6],[103.7,-1],[106,-3],[105.8,-5.8],[104.5,-5.8],[102.3,-4],[100.4,-1],[98.7,1.7],[96.5,3.7]],[[105.2,-6.7],[106.1,-5.9],[108.5,-6.6],[110.8,-6.4],[112.6,-6.9],[114.4,-7.7],[114.4,-8.7],[111,-8.2],[108.5,-7.8],[106.4,-7.4]],[[109,1.5],[109.7,2],[111.3,2.4],[113,3.2],[114.6,4.8],[116.7,6.9],[117.7,6.4],[119.2,5.2],[117.9,4.1],[117.8,2.4],[119,1],[117.5,0.4],[116.5,-1.5],[116.2,-3.8],[114.5,-4.1],[113,-3.1],[111.7,-3.4],[110.2,-2.9],[109.9,-1.2],[109.1,-0.2]],[[119.8,0.3],[120.8,1.3],[123,0.9],[124.4,1.6],[125.2,1.5],[124.3,0.4],[122.9,0.5],[121,0.5],[120.1,0.1],[120.1,-0.9],[121.6,-0.9],[123.3,-0.7],[123,-1],[121.6,-1.9],[122.4,-3.2],[122.6,-4.5],[121.6,-4.7],[121.4,-3.6],[120.9,-2.7],[120.3,-3.2],[120.4,-5.6],[119.5,-5.5],[119.5,-3.5],[118.8,-2.7],[119.3,-1.2]],[[131,-0.8],[132.7,-0.4],[134.1,-0.8],[134.4,-2.8],[135.5,-3.3],[137.4,-1.7],[139.8,-2.4],[141.9,-3],[144.5,-3.9],[145.8,-5.4],[147.8,-6.1],[147,-6.8],[148.6,-9],[150.7,-10.4],[149.8,-10.4],[147.2,-9.5],[144.7,-7.6],[143.3,-8.3],[142.6,-9.3],[140.1,-8.3],[137.7,-8.3],[138.7,-7.2],[138.4,-6.2],[135.9,-4.5],[132.9,-4],[132.8,-2.8],[133.8,-2.4],[132.1,-2.2]],[[120.3,16.1],[120.6,18.5],[122.2,18.4],[122.2,16.5],[121.5,15.5],[121.7,14.2],[123.3,13.9],[124.1,12.7],[123.3,13],[122.5,13.6],[121.2,13.6],[120.6,14],[120.1,15]],[[120.3,13.4],[121.4,13.2],[121.2,12.2]],[[122,7],[122.4,8],[123.5,8.7],[124.7,8.5],[125.5,9.7],[126.3,8.5],[126.5,7],[126,6.3],[125.4,5.7],[125.4,6.8],[124.2,6.4],[123.9,7.5]],[[129.8,32.7],[130.9,33.9],[131.9,33.2],[131.4,31.5],[130.6,31.1],[130.2,31.4]],[[130.9,34],[132.6,35.4],[135.7,35.6],[136.8,37.3],[138.5,37.3],[139.7,38.7],[140,40.6],[141.3,41.4],[142,39.6],[140.9,38],[140.8,35.8],[139.8,35],[138.8,34.7],[137,34.6],[135.8,33.5],[135.1,34.4],[133.5,34.4],[132.2,33.9]],[[140,42],[140.4,43.3],[141.7,43.4],[141.8,45.4],[143.3,44.2],[145.3,44.2],[145.5,43.2],[143.3,42],[141,42.5]]];
MB.LAGOS_MUNDO = [[[47,45],[49,46.5],[52,46.9],[53.1,46.4],[51.2,45.2],[51,44.4],[50.4,44.4],[52.5,42.8],[52.7,41.8],[53.8,41.8],[52.9,41],[53.7,39],[53.9,37.2],[51,36.8],[49.2,37.6],[49.4,39.4],[50.3,40.3],[48.6,41.8],[47.5,43]],[[58.3,44.3],[58.4,46],[61.2,46.7],[60.5,44.6],[59,43.7]],[[35.4,31.1],[35.5,31.8],[35.62,31.75],[35.55,31.1]]];
(() => {
  const F = '"Lilita One",system-ui,sans-serif', K = 1.18, LISTA = Object.entries(MB.MARES_MUNDO).flatMap(([o, l]) => l.map(q => ({ nombre: q[0], lon: q[1], lat: q[2], ancho: q[3], donde: q[4], clave: q[5], oceano: o })));
  const marco = f => f.reduce((a, q) => [Math.min(a[0], q[0]), Math.min(a[1], q[1]), Math.max(a[2], q[0]), Math.max(a[3], q[1])], [999, 999, -999, -999]), con = l => l.map(f => { const m = marco(f); return { f, m, col: m[1] < -62 || (m[1] + m[3]) / 2 > 73 || (m[0] < -50 && m[2] > -20 && m[1] > 55) ? "#f3f8fb" : "#a9d071" }; });
  let cerca, lagos;
  const vuelta = d => ((d + 180) % 360 + 360) % 360 - 180;
  MB.mundo = {
    LISTA, busca: n => LISTA.find(q => q.nombre === n),
    // Que el mapa no se salga por arriba ni por abajo
    ajusta: (c, w, h) => { c.an = Math.max(12, Math.min(235, c.an)); const alto = h / (w / c.an * K) / 2; c.lat = Math.max(-86 + alto, Math.min(86 - alto, c.lat)); if (alto > 86) c.lat = 0; c.lon = vuelta(c.lon); return c; },
    toca: (c, w, h, x, y) => { const e = w / c.an; let m = null, d = 30; for (const q of LISTA) { const X = vuelta(q.lon - c.lon) * e + w / 2, Y = (c.lat - q.lat) * e * K + h / 2, r = Math.hypot(X - x, Y - y); if (r < d) { d = r; m = q; } } return m; },
    // c = { lon, lat, an }: centro y grados de ancho. sel = mar elegido
    fondo: (g, w, h, t, c) => {
      cerca = cerca || con(MB.TIERRAS); lagos = lagos || MB.LAGOS_MUNDO; const e = w / c.an, px = (a, b) => [(a - c.lon) * e + w / 2, (c.lat - b) * e * K + h / 2], medio = h / (e * K) / 2;
      const mar = g.createLinearGradient(0, 0, 0, h); mar.addColorStop(0, "#2f9cc6"); mar.addColorStop(1, "#36b3c6"); g.fillStyle = mar; g.fillRect(0, 0, w, h); g.lineJoin = g.lineCap = "round";
      g.strokeStyle = "#ffffff2e"; g.lineWidth = 1.2; for (let i = 0; i < 34; i++) { const x = (i * 71.3 + Math.sin(t * .8 + i) * 4) % w, y = (i * 43.7) % h; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x - 3, y - 3, x, y); g.quadraticCurveTo(x + 3, y - 3, x + 6, y); g.stroke(); }
      const borde = Math.min(2.6, 1 + e * .16), redonda = (f, o) => { const P = f.map(q => px(q[0] + o, q[1])), n = P.length, m = (i, j) => { const a = P[(i + n) % n], b = P[(j + n) % n]; return [a[0] + (b[0] - a[0]) * .3, a[1] + (b[1] - a[1]) * .3]; }; g.beginPath(); for (let i = 0; i < n; i++) { const q = m(i, i - 1); i ? g.lineTo(...q) : g.moveTo(...q); g.quadraticCurveTo(...P[i], ...m(i, i + 1)); } g.closePath(); }, recta = (f, o) => { g.beginPath(); f.forEach((q, i) => { const [x, y] = px(q[0] + o, q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); }, ve = (m, o) => m[2] + o > c.lon - c.an / 2 - 2 && m[0] + o < c.lon + c.an / 2 + 2 && m[3] > c.lat - medio - 2 && m[1] < c.lat + medio + 2;
      const capa = (l, o, traza) => { const v = l.filter(q => ve(q.m, o)); for (const [an, col] of [[borde + 4, "#c9f6ee55"], [borde * 2, "#1b2a41"]]) v.forEach(q => { traza(q.f, o); g.lineWidth = an; g.strokeStyle = col; g.stroke(); }); v.forEach(q => { traza(q.f, o); g.fillStyle = q.col; g.fill(); }); };
      for (const o of [-360, 0, 360]) { if (!ve([-180, -90, 180, 90], o)) continue; capa(cerca, o, recta);
        lagos.forEach(f => { redonda(f, o); g.fillStyle = "#36a6c8"; g.fill(); g.lineWidth = borde; g.strokeStyle = "#1b2a41"; g.stroke(); }); }
      return [e, px];
    },
    dibuja: (g, w, h, t, c, sel, oceano) => {
      const [e] = MB.mundo.fondo(g, w, h, t, c);
      // Puntos y nombres. Un nombre solo sale si no pisa a otro
      const orden = [...LISTA].sort((a, b) => (b === sel) - (a === sel) || !!b.clave - !!a.clave || (b.oceano === oceano) - (a.oceano === oceano) || b.ancho - a.ancho), puestos = [], cabe = r => !puestos.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]); g.textAlign = "center";
      const sitio = orden.map(q => [q, vuelta(q.lon - c.lon) * e + w / 2, (c.lat - q.lat) * e * K + h / 2]).filter(([, x, y]) => x > -6 && x < w + 6 && y > -6 && y < h + 6);
      for (const [q, x, y] of [...sitio].reverse()) { const s = q === sel, r = s ? 6.5 + Math.sin(t * 4) : q.clave ? 5.5 : 3.4; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = s ? "#ff6b4a" : q.clave ? "#35a862" : "#ffd34d"; g.fill(); g.lineWidth = 1.8; g.strokeStyle = "#1b2a41"; g.stroke(); }
      for (const [q, x, y] of sitio) { const s = q === sel, tam = s ? 15 : q.clave ? 13 : 11.5; if (!s && c.an > 150 && !q.clave && q.oceano !== oceano) continue; g.font = `400 ${tam}px ${F}`; const an = g.measureText(q.nombre).width / 2 + 3, X = Math.max(an + 2, Math.min(w - an - 2, x)), Y = y + tam + 7 > h - 3 ? y - 10 : y + tam + 6, r = [X - an, Y - tam, X + an, Y + 3]; if (!s && (!cabe(r) || Math.abs(X - x) > an * .8)) continue; puestos.push(r); g.lineWidth = tam * .3; g.strokeStyle = "#1b2a41"; g.strokeText(q.nombre, X, Y); g.fillStyle = s ? "#ffe07a" : q.clave ? "#c4f7d2" : "#fff"; g.fillText(q.nombre, X, Y); }
    }
  };
})();
