import { useAudioPlayer } from "expo-audio";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Polyline } from "react-native-maps";

const LABERINTO = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 1, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

const PESTANAS = [
  { id: "mapa", titulo: "🗺️ Mapa" },
  { id: "pedir", titulo: "🚕 Pedir Taxi" },
  { id: "ciudades", titulo: "🏙️ Ciudades" },
  { id: "agenda", titulo: "📅 Agenda Turística" },
  { id: "monedero", titulo: "💰 Monedero" },
  { id: "apps", titulo: "📱 Apps Taxi" },
  { id: "perfil", titulo: "👤 Perfil" },
  { id: "juego", titulo: "🎮 Juego" },
];

const CIUDADES_ALLHERE = [
  { id: "universitaria", nombre: "🎓 Universitaria" },
  { id: "salud", nombre: "🏥 Salud" },
  { id: "hospedaje", nombre: "🏨 Hospedaje" },
  { id: "gourmet", nombre: "🍽️ Gourmet" },
  { id: "turismo", nombre: "🏖️ Turismo" },
  { id: "campestre", nombre: "🌿 Campestre" },
  { id: "teatros", nombre: "🎭 Teatros" },
];

const UNIVERSIDADES_ANEXOS = [
  {
    nombre: "UCV - César Vallejo",
    total: 4,
    desc: "4 anexos en Lima",
    anexos: [
      {
        nombre: "UCV Lima Norte",
        direccion: "Av. Alfredo Mendiola 6232, Los Olivos",
        lat: -11.9892,
        lng: -77.0818,
      },
      {
        nombre: "UCV Lima Este - San Juan de Lurigancho",
        direccion: "Av. Próceres de la Independencia 1981, SJL",
        lat: -12.0295,
        lng: -77.0115,
      },
      {
        nombre: "UCV Ate",
        direccion: "Carretera Central Km 8.2, Ate",
        lat: -12.0265,
        lng: -76.9255,
      },
      {
        nombre: "UCV Callao",
        direccion: "Av. Argentina 1795, Callao",
        lat: -12.0485,
        lng: -77.1155,
      },
    ],
  },
  {
    nombre: "UTP - Universidad Tecnológica del Perú",
    total: 4,
    desc: "4 anexos en Lima",
    anexos: [
      {
        nombre: "UTP Lima Centro",
        direccion: "Av. Arequipa 265, Cercado de Lima",
        lat: -12.0605,
        lng: -77.0375,
      },
      {
        nombre: "UTP Lima Norte - Los Olivos",
        direccion: "Av. Alfredo Mendiola 6377, Los Olivos",
        lat: -11.9855,
        lng: -77.0825,
      },
      {
        nombre: "UTP Lima Sur - Villa El Salvador",
        direccion: "Av. Pachacútec 2850, Villa El Salvador",
        lat: -12.2155,
        lng: -76.9375,
      },
      {
        nombre: "UTP Ate",
        direccion: "Av. Nicolás Ayllón 3720, Ate",
        lat: -12.0455,
        lng: -76.9555,
      },
    ],
  },
  {
    nombre: "UPC - Universidad Peruana de Ciencias Aplicadas",
    total: 4,
    desc: "4 anexos en Lima",
    anexos: [
      {
        nombre: "UPC Monterrico",
        direccion: "Av. Primavera 2390, Santiago de Surco",
        lat: -12.1055,
        lng: -76.9645,
      },
      {
        nombre: "UPC San Isidro",
        direccion: "Av. Salaverry 2255, San Isidro",
        lat: -12.0875,
        lng: -77.0355,
      },
      {
        nombre: "UPC Villa - Chorrillos",
        direccion: "Av. Alameda San Marcos 11, Chorrillos",
        lat: -12.1955,
        lng: -77.0055,
      },
      {
        nombre: "UPC San Miguel",
        direccion: "Av. La Marina 2810, San Miguel",
        lat: -12.0755,
        lng: -77.0855,
      },
    ],
  },
  {
    nombre: "USMP - Universidad San Martín de Porres",
    total: 3,
    desc: "3 anexos en Lima",
    anexos: [
      {
        nombre: "USMP Santa Anita",
        direccion: "Av. Las Calandrias 151, Santa Anita",
        lat: -12.0435,
        lng: -76.9655,
      },
      {
        nombre: "USMP La Molina",
        direccion: "Av. La Molina 1100, La Molina",
        lat: -12.0755,
        lng: -76.9255,
      },
      {
        nombre: "USMP Chiclayo - Sede Lima Norte",
        direccion: "Av. Tomás Valle 1200, Los Olivos",
        lat: -11.9955,
        lng: -77.0755,
      },
    ],
  },
  {
    nombre: "UNMSM - San Marcos",
    total: 2,
    desc: "2 anexos en Lima",
    anexos: [
      {
        nombre: "UNMSM Ciudad Universitaria",
        direccion: "Av. Germán Amézaga s/n, Cercado de Lima",
        lat: -12.0561,
        lng: -77.0844,
      },
      {
        nombre: "UNMSM San Fernando - Medicina",
        direccion: "Av. Grau 755, Cercado de Lima",
        lat: -12.0555,
        lng: -77.0255,
      },
    ],
  },
  {
    nombre: "PUCP - Pontificia Universidad Católica",
    total: 1,
    desc: "1 sede principal en Lima",
    anexos: [
      {
        nombre: "PUCP San Miguel",
        direccion: "Av. Universitaria 1801, San Miguel",
        lat: -12.0692,
        lng: -77.0789,
      },
    ],
  },
  {
    nombre: "UNI - Universidad Nacional de Ingeniería",
    total: 1,
    desc: "1 sede principal en Lima",
    anexos: [
      {
        nombre: "UNI Rímac",
        direccion: "Av. Túpac Amaru 210, Rímac",
        lat: -12.0238,
        lng: -77.0482,
      },
    ],
  },
  {
    nombre: "ULIMA - Universidad de Lima",
    total: 1,
    desc: "1 sede principal en Lima",
    anexos: [
      {
        nombre: "ULIMA Monterrico",
        direccion: "Av. Javier Prado Este 4600, Surco",
        lat: -12.0855,
        lng: -76.9755,
      },
    ],
  },
];

const LUGARES = [
  {
    categoria: "Mercados",
    ciudad: "universitaria",
    nombre: "Mayorista Santa Anita",
    direccion: "Santa Anita",
    lat: -12.0415,
    lng: -76.9685,
    precio: 12.5,
    km: "9.1",
    minutos: 24,
  },
  {
    categoria: "Mercados",
    ciudad: "universitaria",
    nombre: "Productores",
    direccion: "La Victoria",
    lat: -12.0662,
    lng: -77.0155,
    precio: 12.5,
    km: "6.0",
    minutos: 16,
  },
  {
    categoria: "Mercados",
    ciudad: "universitaria",
    nombre: "Mercado Central",
    direccion: "Av. Abancay, Cercado de Lima",
    lat: -12.0488,
    lng: -77.0335,
    precio: 11,
    km: "5.5",
    minutos: 15,
  },
  {
    categoria: "Hospitales",
    ciudad: "salud",
    nombre: "Hospital Rebagliati",
    direccion: "Av. Edgardo Rebagliati 490, Jesús María",
    lat: -12.0775,
    lng: -77.0408,
    precio: 12.5,
    km: "5.1",
    minutos: 14,
  },
  {
    categoria: "Hospitales",
    ciudad: "salud",
    nombre: "Hospital Almenara",
    direccion: "Av. Grau 800, La Victoria",
    lat: -12.0585,
    lng: -77.0235,
    precio: 11.5,
    km: "4.8",
    minutos: 13,
  },
  {
    categoria: "Hospitales",
    ciudad: "salud",
    nombre: "Hospital Dos de Mayo",
    direccion: "Av. Grau 13, Cercado",
    lat: -12.0568,
    lng: -77.0302,
    precio: 10,
    km: "4.2",
    minutos: 12,
  },
  {
    categoria: "Gourmet",
    ciudad: "gourmet",
    nombre: "Central Restaurante",
    direccion: "Av. Pedro de Osma 301, Barranco",
    lat: -12.1504,
    lng: -77.0215,
    precio: 14,
    km: "6.1",
    minutos: 16,
  },
  {
    categoria: "Gourmet",
    ciudad: "gourmet",
    nombre: "Maido Miraflores",
    direccion: "Calle San Martín 399, Miraflores",
    lat: -12.1218,
    lng: -77.0295,
    precio: 12,
    km: "3.1",
    minutos: 10,
  },
  {
    categoria: "Turismo",
    ciudad: "turismo",
    nombre: "Parque Kennedy",
    direccion: "Av. Diagonal, Miraflores",
    lat: -12.1212,
    lng: -77.0304,
    precio: 10,
    km: "2.8",
    minutos: 9,
  },
  {
    categoria: "Turismo",
    ciudad: "turismo",
    nombre: "Malecón Miraflores",
    direccion: "Malecón de la Marina, Miraflores",
    lat: -12.1265,
    lng: -77.0345,
    precio: 10.5,
    km: "3.5",
    minutos: 11,
  },
  {
    categoria: "Turismo",
    ciudad: "turismo",
    nombre: "Plaza Mayor",
    direccion: "Plaza Mayor, Cercado de Lima",
    lat: -12.0464,
    lng: -77.0428,
    precio: 12,
    km: "8.5",
    minutos: 23,
  },
  {
    categoria: "Campestre",
    ciudad: "campestre",
    nombre: "Parque de las Leyendas",
    direccion: "Av. Parque de las Leyendas 580, San Miguel",
    lat: -12.0731,
    lng: -77.0868,
    precio: 13,
    km: "7.2",
    minutos: 19,
  },
  {
    categoria: "Zoológico",
    ciudad: "campestre",
    nombre: "Zoológico de Huachipa",
    direccion: "Av. Las Torres s/n, Huachipa, Ate",
    lat: -12.0155,
    lng: -76.8855,
    precio: 18,
    km: "14.5",
    minutos: 38,
  },
  {
    categoria: "Hospedaje",
    ciudad: "hospedaje",
    nombre: "Hotel Sheraton Lima",
    direccion: "Av. Paseo de la República 170, Cercado",
    lat: -12.0555,
    lng: -77.0355,
    precio: 12,
    km: "7.0",
    minutos: 18,
  },
  {
    categoria: "Hospedaje",
    ciudad: "hospedaje",
    nombre: "Hotel Hilton Miraflores",
    direccion: "Av. 28 de Julio 151, Miraflores",
    lat: -12.1205,
    lng: -77.0281,
    precio: 9,
    km: "2.5",
    minutos: 8,
  },
  {
    categoria: "Teatros",
    ciudad: "teatros",
    nombre: "Teatro Municipal de Lima",
    direccion: "Jr. Ica 377, Cercado de Lima",
    lat: -12.0458,
    lng: -77.0365,
    precio: 11,
    km: "7.5",
    minutos: 20,
  },
  {
    categoria: "Teatros",
    ciudad: "teatros",
    nombre: "Gran Teatro Nacional",
    direccion: "Av. Javier Prado Este 2225, San Borja",
    lat: -12.0875,
    lng: -77.0025,
    precio: 14,
    km: "9.0",
    minutos: 25,
  },
  {
    categoria: "Teatros",
    ciudad: "teatros",
    nombre: "Teatro Segura",
    direccion: "Jr. Huancavelica 265, Cercado de Lima",
    lat: -12.0455,
    lng: -77.0358,
    precio: 11,
    km: "7.4",
    minutos: 19,
  },
  {
    categoria: "Teatros",
    ciudad: "teatros",
    nombre: "Teatro Británico",
    direccion: "Jr. Bellavista 531, Miraflores",
    lat: -12.1208,
    lng: -77.0308,
    precio: 10,
    km: "2.9",
    minutos: 10,
  },
];

const AGENDA_TURISTICA = [
  {
    id: 1,
    grupo: "Centro Histórico y Rímac",
    nombre: "Plaza Mayor (Plaza de Armas)",
    desc: "El núcleo fundacional de Lima (1535), rodeado por el Palacio de Gobierno, la Municipalidad y balcones coloniales.",
    direccion: "Plaza Mayor, Cercado de Lima",
    lat: -12.0464,
    lng: -77.0428,
    horario: "Abierto 24 horas • Todos los días",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 2,
    grupo: "Centro Histórico y Rímac",
    nombre: "Basílica Catedral de Lima",
    desc: "Templo renacentista y barroco que resguarda los restos de Francisco Pizarro y un museo de arte sacro.",
    direccion: "Plaza Mayor, Cercado de Lima",
    lat: -12.0465,
    lng: -77.0425,
    horario: "Lun a Vie 9:00 - 17:00 • Sáb 10:00 - 13:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 3,
    grupo: "Centro Histórico y Rímac",
    nombre: "Palacio Arzobispal",
    desc: "Edificio neocolonial célebre por sus detallados balcones de madera tallada frente a la plaza.",
    direccion: "Plaza Mayor, Cercado de Lima",
    lat: -12.0462,
    lng: -77.0422,
    horario: "Lun a Vie 9:00 - 17:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 4,
    grupo: "Centro Histórico y Rímac",
    nombre: "Palacio de Gobierno",
    desc: "Sede del Poder Ejecutivo, conocido por su tradicional ceremonia de cambio de guardia al mediodía.",
    direccion: "Plaza Mayor, Cercado de Lima",
    lat: -12.0466,
    lng: -77.0432,
    horario: "Cambio de guardia 12:00 • Visitas guiadas Lun a Vie",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 5,
    grupo: "Centro Histórico y Rímac",
    nombre: "Basílica y Convento de San Francisco",
    desc: "Conjunto colonial famoso por su biblioteca antigua y el recorrido por sus catacumbas subterráneas.",
    direccion: "Jr. Ancash 348, Cercado de Lima",
    lat: -12.0453,
    lng: -77.0412,
    horario: "Todos los días 9:00 - 17:45",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 6,
    grupo: "Centro Histórico y Rímac",
    nombre: "Plaza San Martín",
    desc: "Espacio monumental inaugurado en 1921, rodeado de edificios blancos de estilo neocolonial y Beaux-Arts.",
    direccion: "Av. Nicolás de Piérola, Cercado de Lima",
    lat: -12.0515,
    lng: -77.0345,
    horario: "Abierto 24 horas • Todos los días",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 7,
    grupo: "Centro Histórico y Rímac",
    nombre: "Jirón de la Unión",
    desc: "Bulevar peatonal histórico que conecta la Plaza San Martín con la Plaza Mayor entre comercios, casonas e iglesias.",
    direccion: "Jirón de la Unión, Cercado de Lima",
    lat: -12.0485,
    lng: -77.0385,
    horario: "Abierto 24 horas • Peatonal",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 8,
    grupo: "Centro Histórico y Rímac",
    nombre: "Barrio Chino (Calle Capón)",
    desc: "Centro de la comunidad tusán en Lima, ideal para recorrer sus arcos tradicionales y disfrutar de la gastronomía chifa.",
    direccion: "Calle Capón, Cercado de Lima",
    lat: -12.0525,
    lng: -77.0315,
    horario: "Todos los días 10:00 - 22:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 9,
    grupo: "Centro Histórico y Rímac",
    nombre: "Alameda Chabuca Granda",
    desc: "Mirador cultural junto al río Rímac donde se venden postres típicos limeños y se presentan espectáculos callejeros.",
    direccion: "Alameda Chabuca Granda, Cercado de Lima",
    lat: -12.0438,
    lng: -77.0425,
    horario: "Todos los días 10:00 - 22:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 10,
    grupo: "Centro Histórico y Rímac",
    nombre: "Paseo de Aguas",
    desc: "Paseo colonial del siglo XVIII en el Rímac, con arquerías de piedra y un largo espejo de agua.",
    direccion: "Jr. Manco Cápac, Rímac",
    lat: -12.0415,
    lng: -77.0428,
    horario: "Todos los días 9:00 - 18:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 11,
    grupo: "Centro Histórico y Rímac",
    nombre: "Alameda de los Descalzos",
    desc: "Paseo arbolado de estilo francés en el Rímac, adornado con estatuas de mármol frente al convento.",
    direccion: "Alameda de los Descalzos, Rímac",
    lat: -12.0412,
    lng: -77.0435,
    horario: "Todos los días 8:00 - 18:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 12,
    grupo: "Centro Histórico y Rímac",
    nombre: "Cerro San Cristóbal",
    desc: "Mirador natural que ofrece una vista panorámica de 360 grados de toda la capital.",
    direccion: "Cerro San Cristóbal, Rímac",
    lat: -12.0345,
    lng: -77.0415,
    horario: "Todos los días 9:00 - 17:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 13,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Malecón de Miraflores",
    desc: "Extenso corredor de parques sobre los acantilados frente al Pacífico, ideal para caminar, bicicleta o ver el atardecer.",
    direccion: "Malecón de la Marina, Miraflores",
    lat: -12.1265,
    lng: -77.0345,
    horario: "Abierto 24 horas • Todos los días",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 14,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Parque del Amor",
    desc: "Alberga la escultura El Beso de Víctor Delfín y muros revestidos de mosaicos coloridos.",
    direccion: "Malecón Cisneros, Miraflores",
    lat: -12.1315,
    lng: -77.0295,
    horario: "Abierto 24 horas • Todos los días",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 15,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Larcomar",
    desc: "Centro comercial y gastronómico al aire libre incrustado en el acantilado con vista panorámica al mar.",
    direccion: "Malecón de la Reserva 610, Miraflores",
    lat: -12.1318,
    lng: -77.0305,
    horario: "Todos los días 10:00 - 22:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 16,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Parque Kennedy",
    desc: "El punto más concurrido de Miraflores, rodeado de cafés, ferias de arte y conocido por los gatos que lo habitan.",
    direccion: "Av. Diagonal, Miraflores",
    lat: -12.1212,
    lng: -77.0304,
    horario: "Abierto 24 horas • Todos los días",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 17,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Parque Antonio Raimondi",
    desc: "Punto panorámico junto al Faro de la Marina desde donde despegan los vuelos en parapente sobre la Costa Verde.",
    direccion: "Malecón Cisneros, Miraflores",
    lat: -12.1335,
    lng: -77.0285,
    horario: "Todos los días 9:00 - 18:00 • Parapente 10:00 - 17:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 18,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Parque María Reiche",
    desc: "Parque costero que rinde homenaje a la investigadora de las Líneas de Nazca mediante geoglifos hechos con flores.",
    direccion: "Malecón de la Marina, Miraflores",
    lat: -12.1255,
    lng: -77.0325,
    horario: "Abierto 24 horas • Todos los días",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 19,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Puente de los Suspiros (Barranco)",
    desc: "Ícono romántico del distrito bohemio, rodeado de casonas republicanas, bares y peñas criollas.",
    direccion: "Jr. Ayacucho, Barranco",
    lat: -12.1495,
    lng: -77.0225,
    horario: "Abierto 24 horas • Todos los días",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 20,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Bajada de Baños",
    desc: "Sendero peatonal lleno de murales, buganvilias y galerías que desciende desde el Puente hasta las playas de Barranco.",
    direccion: "Bajada de Baños, Barranco",
    lat: -12.1505,
    lng: -77.0215,
    horario: "Abierto 24 horas • Peatonal",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 21,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Museo MATE",
    desc: "Espacio cultural dedicado a la fotografía y el arte contemporáneo en una casona restaurada de Barranco.",
    direccion: "Av. Pedro de Osma 409, Barranco",
    lat: -12.1485,
    lng: -77.0218,
    horario: "Mar a Dom 10:00 - 18:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 22,
    grupo: "Miraflores y Barranco (Costa Verde)",
    nombre: "Museo de Arte Contemporáneo (MAC)",
    desc: "El único museo de Lima enfocado exclusivamente en arte moderno y contemporáneo, rodeado de jardines y espejos de agua.",
    direccion: "Av. Grau 1511, Barranco",
    lat: -12.1535,
    lng: -77.0205,
    horario: "Mar a Dom 10:00 - 19:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 23,
    grupo: "Museos y Parques Emblemáticos",
    nombre: "Circuito Mágico del Agua",
    desc: "En el Parque de la Reserva, cuenta con 13 fuentes cibernéticas que ofrecen espectáculos nocturnos de agua, música y luces láser.",
    direccion: "Parque de la Reserva, Cercado de Lima",
    lat: -12.0705,
    lng: -77.0325,
    horario: "Mié a Dom 15:00 - 22:30 • Show 19:00, 20:00, 21:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 24,
    grupo: "Museos y Parques Emblemáticos",
    nombre: "Museo de Arte de Lima (MALI)",
    desc: "En el Palacio de la Exposición, presenta 3,000 años de arte peruano, desde épocas precolombinas hasta la actualidad.",
    direccion: "Paseo Colón 125, Cercado de Lima",
    lat: -12.0605,
    lng: -77.0375,
    horario: "Mar a Dom 10:00 - 19:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 25,
    grupo: "Museos y Parques Emblemáticos",
    nombre: "Museo Larco (Pueblo Libre)",
    desc: "Casona virreinal con jardines exuberantes que exhibe más de 45,000 piezas precolombinas, joyas de oro y su conocida sala erótica.",
    direccion: "Av. Bolívar 1515, Pueblo Libre",
    lat: -12.0725,
    lng: -77.0705,
    horario: "Todos los días 9:00 - 19:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 26,
    grupo: "Museos y Parques Emblemáticos",
    nombre: "Museo Nacional de Arqueología, Antropología e Historia del Perú",
    desc: "El museo más antiguo del país, en Pueblo Libre, que resguarda piezas clave de las culturas antiguas y la historia republicana.",
    direccion: "Plaza Bolívar s/n, Pueblo Libre",
    lat: -12.0745,
    lng: -77.0665,
    horario: "Mar a Dom 9:00 - 17:30",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 27,
    grupo: "Museos y Parques Emblemáticos",
    nombre: "Bosque El Olivar (San Isidro)",
    desc: "Monumento nacional con más de 1,500 árboles de olivo centenarios, lagunas y casonas históricas en medio de la zona financiera.",
    direccion: "Av. Los Incas, San Isidro",
    lat: -12.0945,
    lng: -77.0335,
    horario: "Todos los días 7:00 - 18:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 28,
    grupo: "Sitios Arqueológicos (Huacas)",
    nombre: "Huaca Pucllana (Miraflores)",
    desc: "Pirámide escalonada de adobe de la cultura Lima (200–700 d. C.) en plena zona urbana, con visitas guiadas diurnas y nocturnas.",
    direccion: "Ca. General Borgoño 8, Miraflores",
    lat: -12.1105,
    lng: -77.0335,
    horario: "Mié a Lun 9:00 - 17:00 • Nocturno Vie y Sáb 19:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 29,
    grupo: "Sitios Arqueológicos (Huacas)",
    nombre: "Huaca Huallamarca (San Isidro)",
    desc: "Pirámide trunca restaurada en medio de una zona residencial, que cuenta con un museo de sitio con momias y textiles prehispánicos.",
    direccion: "Av. El Rosario 2145, San Isidro",
    lat: -12.0985,
    lng: -77.0345,
    horario: "Mar a Dom 9:00 - 17:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 30,
    grupo: "Sitios Arqueológicos (Huacas)",
    nombre: "Santuario Arqueológico de Pachacámac (Lurín)",
    desc: "El complejo prehispánico más grande e importante de la costa central de Lima, ubicado al sur de la ciudad.",
    direccion: "Antigua Panamericana Sur Km 31.5, Lurín",
    lat: -12.2565,
    lng: -76.9015,
    horario: "Mar a Dom 9:00 - 17:00",
    fecha: "Actualizado Dic 2026",
  },
  {
    id: 31,
    grupo: "Museos y Parques Emblemáticos",
    nombre: "Zoológico de Huachipa",
    desc: "El zoológico más grande de Lima, con más de 200 especies, show de lobos marinos, aviario, acuario y zona de juegos. Ideal para familia.",
    direccion: "Av. Las Torres s/n, Huachipa, Ate",
    lat: -12.0155,
    lng: -76.8855,
    horario: "Todos los días 9:00 - 17:00 • Show lobos marinos 12:00 y 15:00",
    fecha: "Actualizado Dic 2026",
  },
];

const APPS_TAXI = [
  {
    nombre: "DiDi",
    color: "#FF6B00",
    letra: "D",
    url: "https://play.google.com/store/search?q=didi&c=apps",
  },
  {
    nombre: "Yango",
    color: "#FF0000",
    letra: "Y",
    url: "https://play.google.com/store/search?q=yango&c=apps",
  },
  {
    nombre: "Uber",
    color: "#000000",
    letra: "U",
    url: "https://play.google.com/store/search?q=uber&c=apps",
  },
  {
    nombre: "InDrive",
    color: "#00C853",
    letra: "I",
    url: "https://play.google.com/store/search?q=indrive&c=apps",
  },
  {
    nombre: "Cabify",
    color: "#7B1FA2",
    letra: "C",
    url: "https://play.google.com/store/search?q=cabify&c=apps",
  },
];

function distanciaKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function Index() {
  const [pantalla, setPantalla] = useState("inicio");
  const [usuario] = useState({ nombre: "Invitado", telefono: "" });
  const [pestanaActiva, setPestanaActiva] = useState("mapa");
  const [pestanaAnterior, setPestanaAnterior] = useState("mapa");
  const [ciudadActiva, setCiudadActiva] = useState("universitaria");
  const [grupoAgenda, setGrupoAgenda] = useState("Todos");
  const [seleccionado, setSeleccionado] = useState<any>(null);
  const [seleccionadoTuristico, setSeleccionadoTuristico] = useState<any>(null);
  const [universidadExpandida, setUniversidadExpandida] = useState<
    string | null
  >(null);
  const [destino, setDestino] = useState("");
  const [precioManual, setPrecioManual] = useState("10");
  const [saldoMonedero, setSaldoMonedero] = useState(25.5);
  const [pedidoExitoso, setPedidoExitoso] = useState<any>(null);
  const [buscandoRuta, setBuscandoRuta] = useState(false);
  const [historial, setHistorial] = useState<any[]>([
    {
      id: 1,
      destino: "PUCP - San Miguel",
      precio: 12.5,
      fecha: "Hoy",
      estado: "Completado",
    },
    {
      id: 2,
      destino: "Productores - La Victoria",
      precio: 12.5,
      fecha: "Ayer",
      estado: "Completado",
    },
  ]);
  const [posAuto, setPosAuto] = useState({ x: 1, y: 1 });
  const [indicePacman, setIndicePacman] = useState(0);
  const [puntos, setPuntos] = useState(0);
  const [letrasPacman] = useState([
    { x: 2, y: 1, letra: "A" },
    { x: 3, y: 1, letra: "L" },
    { x: 5, y: 1, letra: "L" },
    { x: 6, y: 1, letra: "H" },
    { x: 7, y: 1, letra: "E" },
    { x: 8, y: 1, letra: "R" },
    { x: 9, y: 1, letra: "E" },
  ]);
  const [puntoActualTexto, setPuntoActualTexto] = useState(
    "Buscando tu ubicación real con GPS...",
  );
  const [puntoGPSReal, setPuntoGPSReal] = useState({
    latitude: -12.0432,
    longitude: -77.0282,
  });

  useEffect(() => {
    (async () => {
      try {
        const Location = require("expo-location");
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setPuntoActualTexto("Activa tu GPS para ubicación exacta");
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        setPuntoGPSReal({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        const dir = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        if (dir[0]) {
          setPuntoActualTexto(
            `${dir[0].street || ""} ${dir[0].streetNumber || ""}, ${dir[0].district || ""}, ${dir[0].city || "Lima"} - Tu ubicación actual (GPS)`,
          );
        } else {
          setPuntoActualTexto(
            `GPS: ${loc.coords.latitude.toFixed(4)}, ${loc.coords.longitude.toFixed(4)} - Tu ubicación actual`,
          );
        }
      } catch (e) {
        setPuntoActualTexto("Activa tu GPS para ubicación exacta");
      }
    })();
  }, []);

  const lugaresCiudad = LUGARES.filter((l) => l.ciudad === ciudadActiva);
  const lugarMostrar = seleccionadoTuristico || seleccionado || null;
  const hayDestino = !!lugarMostrar;
  const kmReal = hayDestino
    ? distanciaKm(
        puntoGPSReal.latitude,
        puntoGPSReal.longitude,
        lugarMostrar.lat,
        lugarMostrar.lng,
      )
    : 0;
  const minutosReal = hayDestino
    ? Math.max(5, Math.round(kmReal * 2.8 + 5))
    : 0;
  const precioReal = hayDestino
    ? Math.max(7, Math.round((6 + kmReal * 1.6) * 2) / 2)
    : 0;

  const playerVoz = useAudioPlayer(require("../assets/allhereinicio.mp3"));
  const entrarConVoz = () => {
    try {
      playerVoz.seekTo(0);
      playerVoz.play();
    } catch (e) {}
    setPantalla("app");
  };

  const irAPestana = (id: string) => {
    setPestanaAnterior(pestanaActiva);
    setPestanaActiva(id);
    setPedidoExitoso(null);
  };
  const irAHome = () => {
    setSeleccionado(null);
    setSeleccionadoTuristico(null);
    setDestino("");
    setPedidoExitoso(null);
    setPestanaAnterior("mapa");
    setPestanaActiva("mapa");
  };
  const irAExplore = () => {
    setPestanaAnterior("mapa");
    setPestanaActiva("agenda");
    setPedidoExitoso(null);
  };
  const volverAtras = () => {
    setPedidoExitoso(null);
    if (seleccionadoTuristico) {
      setSeleccionadoTuristico(null);
      setPestanaActiva("agenda");
      return;
    }
    if (seleccionado) {
      setSeleccionado(null);
      setPestanaActiva("ciudades");
      return;
    }
    if (pestanaActiva === "mapa") {
      setPestanaActiva(pestanaAnterior === "mapa" ? "agenda" : pestanaAnterior);
      return;
    }
    setPestanaActiva(pestanaAnterior);
  };

  const elegirAnexo = (anexo: any) => {
    const km = distanciaKm(
      puntoGPSReal.latitude,
      puntoGPSReal.longitude,
      anexo.lat,
      anexo.lng,
    );
    const min = Math.max(5, Math.round(km * 2.8 + 5));
    const precio = Math.max(7, Math.round((6 + km * 1.6) * 2) / 2);
    setSeleccionado(anexo);
    setSeleccionadoTuristico(null);
    setDestino(anexo.nombre);
    setPrecioManual(String(precio));
    setPestanaAnterior("ciudades");
    setPestanaActiva("mapa");
    abrirMapa(anexo.lat, anexo.lng, anexo.nombre, anexo.direccion);
    Alert.alert(
      "ALLHERE 📍 Ruta dibujada",
      `${anexo.nombre}\n${anexo.direccion}\n📏 ${km.toFixed(1)} km • 🕒 ${min} min • 💰 S/ ${precio.toFixed(2)}`,
    );
  };

  // ===== BUSCAR DESTINO ESCRITO A MANO Y DIBUJAR LA RUTA =====
  const buscarDestinoEscrito = async (texto: string) => {
    if (!texto.trim()) return null;
    try {
      const Location = require("expo-location");
      const resultados = await Location.geocodeAsync(`${texto}, Lima, Perú`);
      if (resultados && resultados[0]) {
        const r = resultados[0];
        const nuevoDestino = {
          nombre: texto,
          direccion: texto + ", Lima, Perú",
          lat: r.latitude,
          lng: r.longitude,
        };
        setSeleccionado(nuevoDestino);
        setSeleccionadoTuristico(null);
        const km = distanciaKm(
          puntoGPSReal.latitude,
          puntoGPSReal.longitude,
          r.latitude,
          r.longitude,
        );
        const min = Math.max(5, Math.round(km * 2.8 + 5));
        const precio = Math.max(7, Math.round((6 + km * 1.6) * 2) / 2);
        setPrecioManual(String(precio));
        return { destino: nuevoDestino, km, min, precio };
      }
    } catch (e) {}
    // Si Google no lo encuentra, pon un punto cerca para que igual dibuje la ruta
    const destinoAprox = {
      nombre: texto,
      direccion: texto + ", Lima",
      lat: puntoGPSReal.latitude + 0.03,
      lng: puntoGPSReal.longitude + 0.02,
    };
    setSeleccionado(destinoAprox);
    setSeleccionadoTuristico(null);
    return { destino: destinoAprox, km: 4.2, min: 15, precio: 12 };
  };

  const pedirTaxiManual = async () => {
    const destFinal =
      destino.trim() || (lugarMostrar ? lugarMostrar.nombre : "");
    if (!destFinal) {
      Alert.alert(
        "ALLHERE",
        "Escribe tu destino, por ejemplo: Parque Kennedy.",
      );
      return;
    }
    setBuscandoRuta(true);
    Keyboard.dismiss();
    let destinoFinal = lugarMostrar;
    if (!destinoFinal) {
      const buscado = await buscarDestinoEscrito(destFinal);
      if (buscado) destinoFinal = buscado.destino;
    }
    const p =
      parseFloat(precioManual) ||
      (destinoFinal
        ? Math.max(
            7,
            Math.round(
              (6 +
                distanciaKm(
                  puntoGPSReal.latitude,
                  puntoGPSReal.longitude,
                  destinoFinal.lat,
                  destinoFinal.lng,
                ) *
                  1.6) *
                2,
            ) / 2,
          )
        : 10);
    const nuevo = {
      id: Date.now(),
      destino: destFinal,
      precio: p,
      fecha: "Ahora",
      estado: "En camino",
    };
    setHistorial([nuevo, ...historial]);
    setSaldoMonedero((s) => Math.max(0, s - p));
    setPedidoExitoso(nuevo);
    setBuscandoRuta(false);
    Alert.alert(
      "ALLHERE 🚕 ¡Taxi pedido! Ruta dibujada",
      `De: ${puntoActualTexto}\nA: ${destFinal}\nTu oferta: S/ ${p.toFixed(2)}\n\nMira el mapa arriba, ya está dibujada la línea azul hasta tu destino.`,
    );
  };

  const pedirViajeMapa = async () => {
    const destFinal =
      destino.trim() || (lugarMostrar ? lugarMostrar.nombre : "");
    if (!destFinal) {
      Alert.alert(
        "ALLHERE",
        "Escribe tu destino o elige uno en Agenda Turística o Ciudades.",
      );
      return;
    }
    setBuscandoRuta(true);
    Keyboard.dismiss();
    let destinoFinal = lugarMostrar;
    let kmFinal = kmReal;
    let minFinal = minutosReal;
    let precioFinal = precioReal;
    if (!destinoFinal) {
      const buscado = await buscarDestinoEscrito(destFinal);
      if (buscado) {
        destinoFinal = buscado.destino;
        kmFinal = buscado.km;
        minFinal = buscado.min;
        precioFinal = buscado.precio;
        setPrecioManual(String(precioFinal));
      }
    }
    const p = parseFloat(precioManual) || precioFinal || 10;
    const nuevo = {
      id: Date.now(),
      destino: destFinal,
      precio: p,
      fecha: "Ahora",
      estado: "En camino",
    };
    setHistorial([nuevo, ...historial]);
    setSaldoMonedero((s) => Math.max(0, s - p));
    setPedidoExitoso(nuevo);
    setBuscandoRuta(false);
    Alert.alert(
      "ALLHERE 🚕 ¡Taxi pedido! Ruta dibujada",
      `De: ${puntoActualTexto}\nA: ${destFinal}\nDistancia: ${kmFinal.toFixed(1)} km • ${minFinal} min\nTu oferta: S/ ${p.toFixed(2)} • Sugerido: S/ ${(precioFinal || p).toFixed(2)}\n\nMira el mapa arriba, ya está la línea azul hasta tu destino.`,
    );
    if (destinoFinal) {
      const origen = `${puntoGPSReal.latitude},${puntoGPSReal.longitude}`;
      const destinoDir = encodeURIComponent(
        destinoFinal.nombre + " " + destinoFinal.direccion,
      );
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&origin=${origen}&destination=${destinoDir}&travelmode=driving`,
      );
    }
  };

  const abrirMapa = (
    lat: number,
    lng: number,
    nombre: string,
    direccion: string,
  ) => {
    const origen = `${puntoGPSReal.latitude},${puntoGPSReal.longitude}`;
    const destinoDir = encodeURIComponent(nombre + " " + direccion);
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&origin=${origen}&destination=${destinoDir}&travelmode=driving`,
    );
  };

  const irATuristico = (item: any) => {
    setSeleccionadoTuristico(item);
    setSeleccionado(null);
    setDestino(item.nombre);
    const km = distanciaKm(
      puntoGPSReal.latitude,
      puntoGPSReal.longitude,
      item.lat,
      item.lng,
    );
    const min = Math.max(5, Math.round(km * 2.8 + 5));
    const precio = Math.max(7, Math.round((6 + km * 1.6) * 2) / 2);
    setPrecioManual(String(precio));
    setPestanaAnterior("agenda");
    setPestanaActiva("mapa");
    setPedidoExitoso(null);
    Alert.alert(
      "ALLHERE 📍 Ruta dibujada",
      `${item.nombre}\n📏 ${km.toFixed(1)} km desde donde estás\n🕒 ${min} min\n💰 ALLHERE S/ ${precio.toFixed(2)}\n🕐 ${item.horario}\n\nYa está dibujado en el mapa, abajo puedes pedir el taxi.`,
    );
  };

  const moverAuto = (dx: number, dy: number) => {
    let nx = posAuto.x + dx;
    let ny = posAuto.y + dy;
    if (nx >= LABERINTO[0].length) nx = 0;
    if (nx < 0) nx = LABERINTO[0].length - 1;
    if (ny >= LABERINTO.length) ny = 0;
    if (ny < 0) ny = LABERINTO.length - 1;
    if (LABERINTO[ny][nx] === 1) return;
    setPosAuto({ x: nx, y: ny });
    const idx = letrasPacman.findIndex((lp) => lp.x === nx && lp.y === ny);
    if (idx >= 0 && idx === indicePacman) {
      setPuntos(puntos + 20);
      setIndicePacman(indicePacman + 1);
    }
  };

  const gruposAgenda = [
    "Todos",
    "Centro Histórico y Rímac",
    "Miraflores y Barranco (Costa Verde)",
    "Museos y Parques Emblemáticos",
    "Sitios Arqueológicos (Huacas)",
  ];
  const agendaFiltrada =
    grupoAgenda === "Todos"
      ? AGENDA_TURISTICA
      : AGENDA_TURISTICA.filter((a) => a.grupo === grupoAgenda);

  if (pantalla === "inicio") {
    return (
      <KeyboardAvoidingView
        style={styles.inicio}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <Image
          source={require("../assets/logo_allhere.jpg")}
          style={{ width: 300, height: 300, backgroundColor: "#0A1A2F" }}
          resizeMode="contain"
        />
        <Text style={styles.textoInicio}>
          Descubre lo que te ofrece cada ciudad
        </Text>
        <TouchableOpacity style={styles.botonEntrar} onPress={entrarConVoz}>
          <Text style={styles.textoEntrar}>ENTRAR →</Text>
        </TouchableOpacity>
        <Text style={{ color: "#fff", marginTop: 14, textAlign: "center" }}>
          Universidades • Mercados • Hospitales • Teatros •{"\n"}Gourmet •
          Turismo • Campestre • Agenda Turística
        </Text>
      </KeyboardAvoidingView>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#0A1A2F" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={80}
    >
      <ScrollView
        style={styles.contenedor}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: 350 }}
      >
        <View style={styles.header}>
          <Image
            source={require("../assets/logo_allhere.jpg")}
            style={styles.logoChico}
            resizeMode="contain"
          />
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "bold", color: "#fff", fontSize: 15 }}>
              Hola, {usuario.nombre} 👋
            </Text>
            <Text style={{ color: "#FFD700", fontSize: 12 }}>
              💰 Monedero S/ {saldoMonedero.toFixed(2)} • 🧾 {historial.length}{" "}
              viajes
            </Text>
            <Text style={{ color: "#fff", fontSize: 11 }}>
              📍 {puntoActualTexto}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 10,
            paddingBottom: 6,
          }}
        >
          <TouchableOpacity onPress={volverAtras} style={styles.botonVolver}>
            <Text style={styles.textoVolver}>← Atrás / Volver</Text>
          </TouchableOpacity>
          <Text
            style={{
              color: "#fff",
              fontSize: 12,
              marginLeft: 10,
              marginTop: 8,
            }}
          >
            Estás en:{" "}
            {pestanaActiva === "mapa"
              ? "Mapa"
              : pestanaActiva === "agenda"
                ? "Agenda Turística"
                : pestanaActiva === "ciudades"
                  ? "Ciudades"
                  : pestanaActiva}
          </Text>
        </View>

        <View style={styles.filaPestanas}>
          {PESTANAS.map((p) => (
            <TouchableOpacity
              key={p.id}
              onPress={() => irAPestana(p.id)}
              style={[
                styles.pestana,
                {
                  backgroundColor: pestanaActiva === p.id ? "#FFD700" : "#fff",
                },
              ]}
            >
              <Text style={styles.textoPestana}>{p.titulo}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {pestanaActiva === "mapa" && (
          <View>
            <View
              style={{
                height: 320,
                borderRadius: 16,
                overflow: "hidden",
                marginHorizontal: 10,
              }}
            >
              <MapView
                style={{ flex: 1 }}
                initialRegion={{
                  latitude: puntoGPSReal.latitude,
                  longitude: puntoGPSReal.longitude,
                  latitudeDelta: 0.15,
                  longitudeDelta: 0.15,
                }}
                region={
                  hayDestino
                    ? {
                        latitude: lugarMostrar.lat,
                        longitude: lugarMostrar.lng,
                        latitudeDelta: 0.08,
                        longitudeDelta: 0.08,
                      }
                    : {
                        latitude: puntoGPSReal.latitude,
                        longitude: puntoGPSReal.longitude,
                        latitudeDelta: 0.08,
                        longitudeDelta: 0.08,
                      }
                }
              >
                <Marker
                  coordinate={puntoGPSReal}
                  pinColor="blue"
                  title="Tu estás aquí - Ubicación real GPS"
                />
                {hayDestino && (
                  <Marker
                    coordinate={{
                      latitude: lugarMostrar.lat,
                      longitude: lugarMostrar.lng,
                    }}
                    pinColor="red"
                    title={lugarMostrar.nombre}
                    description={lugarMostrar.direccion}
                  />
                )}
                {hayDestino && (
                  <Polyline
                    coordinates={[
                      {
                        latitude: puntoGPSReal.latitude,
                        longitude: puntoGPSReal.longitude,
                      },
                      {
                        latitude: lugarMostrar.lat,
                        longitude: lugarMostrar.lng,
                      },
                    ]}
                    strokeColor="#007AFF"
                    strokeWidth={5}
                  />
                )}
              </MapView>
              {hayDestino ? (
                <Text
                  style={styles.textoMapa}
                >{`${lugarMostrar.nombre}\n${lugarMostrar.direccion}\n📏 ${kmReal.toFixed(1)} km • 🕒 ${minutosReal} min • 💰 S/ ${precioReal.toFixed(2)}`}</Text>
              ) : (
                <Text style={styles.textoMapa}>
                  📍 Tu ubicación actual{"\n"}Escribe tu destino abajo y aprieta
                  PEDIR ALLHERE para dibujar la ruta
                </Text>
              )}
            </View>

            <View style={styles.caja}>
              <TouchableOpacity
                onPress={volverAtras}
                style={styles.botonVolverChico}
              >
                <Text style={styles.textoVolver}>
                  ← Atrás / Volver a Agenda Turística
                </Text>
              </TouchableOpacity>
              <Text style={styles.titulo}>¿A dónde vas?</Text>
              {buscandoRuta && (
                <View
                  style={{
                    backgroundColor: "#FFF8E1",
                    padding: 10,
                    borderRadius: 12,
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontWeight: "bold" }}>
                    🔍 Buscando tu destino y dibujando la ruta...
                  </Text>
                </View>
              )}
              {pedidoExitoso && (
                <View
                  style={{
                    backgroundColor: "#E8F5E9",
                    padding: 12,
                    borderRadius: 12,
                    marginBottom: 10,
                    borderWidth: 1,
                    borderColor: "#00C853",
                  }}
                >
                  <Text
                    style={{
                      fontWeight: "bold",
                      fontSize: 16,
                      color: "#00C853",
                    }}
                  >
                    ✅ ¡Taxi pedido! En camino 🚕 - Ruta dibujada en el mapa
                  </Text>
                  <Text style={{ marginTop: 4 }}>
                    A: {pedidoExitoso.destino}
                  </Text>
                  <Text>
                    Precio: S/ {pedidoExitoso.precio.toFixed(2)} • Estado:{" "}
                    {pedidoExitoso.estado}
                  </Text>
                  <Text style={{ fontSize: 12, color: "#666" }}>
                    Mira arriba, la línea azul ya está dibujada hasta tu
                    destino.
                  </Text>
                </View>
              )}
              {seleccionadoTuristico && (
                <View
                  style={{
                    backgroundColor: "#E3F2FD",
                    padding: 10,
                    borderRadius: 12,
                    marginBottom: 8,
                  }}
                >
                  <Text style={{ fontWeight: "bold" }}>
                    📅 {seleccionadoTuristico.nombre}
                  </Text>
                  <Text>{seleccionadoTuristico.desc}</Text>
                  <Text style={{ marginTop: 4 }}>
                    🕐 {seleccionadoTuristico.horario}
                  </Text>
                  <Text>📅 {seleccionadoTuristico.fecha}</Text>
                </View>
              )}
              <Text style={styles.label}>📍 Ubicación actual (GPS real):</Text>
              <View style={styles.inputGris}>
                <Text>{puntoActualTexto}</Text>
              </View>
              <Text style={styles.label}>🏁 Mi destino:</Text>
              <TextInput
                placeholder="¿A dónde vas? Ej: Parque Kennedy, Miraflores"
                style={styles.input}
                value={destino}
                onChangeText={(t) => {
                  setDestino(t);
                  setPedidoExitoso(null);
                }}
                returnKeyType="next"
                onSubmitEditing={async () => {
                  Keyboard.dismiss();
                  if (destino.trim())
                    await buscarDestinoEscrito(destino.trim());
                }}
              />
              <TouchableOpacity
                onPress={async () => {
                  if (destino.trim())
                    await buscarDestinoEscrito(destino.trim());
                }}
                style={{
                  backgroundColor: "#E3F2FD",
                  padding: 10,
                  borderRadius: 10,
                  marginTop: 8,
                  alignItems: "center",
                }}
              >
                <Text style={{ fontWeight: "bold", color: "#007AFF" }}>
                  🔍 Buscar destino y dibujar ruta en el mapa
                </Text>
              </TouchableOpacity>
              <Text style={styles.label}>
                💰 ¿Por cuánto? - Tu oferta en otro recuadro:
              </Text>
              <TextInput
                placeholder="Ej: 10"
                style={styles.input}
                value={precioManual}
                onChangeText={setPrecioManual}
                keyboardType="numeric"
                returnKeyType="done"
                onSubmitEditing={() => Keyboard.dismiss()}
              />
              <View
                style={{
                  backgroundColor: "#FFF8E1",
                  padding: 12,
                  borderRadius: 12,
                  marginTop: 10,
                  borderWidth: 1,
                  borderColor: "#FFD700",
                }}
              >
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  💰 Precio Oferta ALLHERE
                </Text>
                <Text style={{ marginTop: 4 }}>
                  Tu oferta: S/ {precioManual || "0"}.00
                </Text>
                {hayDestino ? (
                  <Text>
                    Precio sugerido ALLHERE: S/ {precioReal.toFixed(2)} • 🕒{" "}
                    {minutosReal} min • 📏 {kmReal.toFixed(1)} km desde donde
                    estás
                  </Text>
                ) : (
                  <Text>
                    Escribe tu destino arriba, aprieta Buscar o PEDIR ALLHERE y
                    te dibuja la ruta con precio, distancia y tiempo.
                  </Text>
                )}
                <Text style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
                  Precio calculado con tu GPS real. Si estás cerca sale barato,
                  si estás lejos sale más.
                </Text>
              </View>
              <TouchableOpacity
                style={styles.botonIr}
                onPress={pedirViajeMapa}
                activeOpacity={0.7}
              >
                <Text style={styles.textoIr}>
                  {buscandoRuta
                    ? "BUSCANDO RUTA... 🔍"
                    : `PEDIR ALLHERE 🚕 - S/ ${precioManual || "0"}.00`}
                </Text>
              </TouchableOpacity>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-around",
                  marginTop: 12,
                }}
              >
                <TouchableOpacity onPress={irAHome} style={styles.botonHome}>
                  <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                    🏠 Home
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={irAExplore} style={styles.botonHome}>
                  <Text style={{ fontSize: 16 }}>🔍 Explore</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {pestanaActiva === "pedir" && (
          <View style={styles.caja}>
            <TouchableOpacity
              onPress={volverAtras}
              style={styles.botonVolverChico}
            >
              <Text style={styles.textoVolver}>← Atrás / Volver</Text>
            </TouchableOpacity>
            <Text style={styles.titulo}>🚕 Pedir Taxi ALLHERE</Text>
            {pedidoExitoso && (
              <View
                style={{
                  backgroundColor: "#E8F5E9",
                  padding: 12,
                  borderRadius: 12,
                  marginBottom: 10,
                  borderWidth: 1,
                  borderColor: "#00C853",
                }}
              >
                <Text style={{ fontWeight: "bold", color: "#00C853" }}>
                  ✅ ¡Taxi pedido! En camino 🚕 - A: {pedidoExitoso.destino} -
                  S/ {pedidoExitoso.precio.toFixed(2)} - Ruta dibujada en Mapa
                </Text>
              </View>
            )}
            <Text style={styles.label}>📍 Punto actual (GPS real):</Text>
            <View style={styles.inputGris}>
              <Text>{puntoActualTexto}</Text>
            </View>
            <Text style={styles.label}>🏁 Mi destino:</Text>
            <TextInput
              placeholder="¿A dónde vas?"
              style={styles.input}
              value={destino}
              onChangeText={setDestino}
              returnKeyType="next"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            <Text style={styles.label}>💰 ¿Por cuánto? - Tu oferta:</Text>
            <TextInput
              placeholder="Ej: 10"
              style={styles.input}
              value={precioManual}
              onChangeText={setPrecioManual}
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
            <View
              style={{
                backgroundColor: "#FFF8E1",
                padding: 12,
                borderRadius: 12,
                marginTop: 10,
                borderWidth: 1,
                borderColor: "#FFD700",
              }}
            >
              <Text style={{ fontWeight: "bold" }}>
                💰 Precio Oferta ALLHERE: S/ {precioManual || "0"}.00
              </Text>
              {hayDestino ? (
                <Text>
                  Precio sugerido desde tu GPS: S/ {precioReal.toFixed(2)} •{" "}
                  {kmReal.toFixed(1)} km • {minutosReal} min
                </Text>
              ) : (
                <Text>
                  Escribe tu destino y aprieta PEDIR, te dibuja la ruta.
                </Text>
              )}
            </View>
            <Text style={styles.label}>
              📱 Tus Apps del celular - Toca el icono para abrir su app y
              comparar tú mismo:
            </Text>
            <View style={styles.filaApps}>
              {APPS_TAXI.map((app) => (
                <TouchableOpacity
                  key={app.nombre}
                  onPress={() => Linking.openURL(app.url)}
                  style={[styles.appChip, { backgroundColor: app.color }]}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    {app.letra} {app.nombre}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
              ALLHERE no pone precios de otras apps. Tú comparas en su app.
            </Text>
            <Text style={styles.label}>
              💰 Paga con Monedero - Yape / Plin / Air - Saldo S/{" "}
              {saldoMonedero.toFixed(2)}
            </Text>
            <TouchableOpacity
              style={styles.botonAmarillo}
              onPress={pedirTaxiManual}
              activeOpacity={0.7}
            >
              <Text style={styles.textoBoton}>
                {buscandoRuta
                  ? "BUSCANDO RUTA... 🔍"
                  : `PEDIR ALLHERE 🚕 - S/ ${precioManual || "0"}.00`}
              </Text>
            </TouchableOpacity>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-around",
                marginTop: 12,
              }}
            >
              <TouchableOpacity onPress={irAHome} style={styles.botonHome}>
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  🏠 Home
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={irAExplore} style={styles.botonHome}>
                <Text style={{ fontSize: 16 }}>🔍 Explore</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {pestanaActiva === "ciudades" && (
          <View style={styles.caja}>
            <TouchableOpacity
              onPress={volverAtras}
              style={styles.botonVolverChico}
            >
              <Text style={styles.textoVolver}>← Atrás / Volver</Text>
            </TouchableOpacity>
            <Text style={styles.titulo}>🏙️ Ciudades ALLHERE</Text>
            <Text style={styles.sub}>
              Elige tu ciudad y toca la dirección para ir al mapa con tiempo y
              precio ALLHERE desde tu GPS:
            </Text>
            <View style={styles.filaCiudades}>
              {CIUDADES_ALLHERE.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCiudadActiva(c.id)}
                  style={[
                    styles.pestanaCiudad,
                    {
                      backgroundColor:
                        ciudadActiva === c.id ? "#FFD700" : "#E3F2FD",
                    },
                  ]}
                >
                  <Text style={styles.textoPestana}>{c.nombre}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {ciudadActiva === "universitaria" && (
              <View>
                <Text
                  style={{ fontWeight: "bold", fontSize: 16, marginBottom: 8 }}
                >
                  🎓 Universidades en Lima - Toca para ver sus anexos:
                </Text>
                {UNIVERSIDADES_ANEXOS.map((uni) => {
                  const expandido = universidadExpandida === uni.nombre;
                  return (
                    <View key={uni.nombre} style={styles.tarjeta}>
                      <TouchableOpacity
                        onPress={() =>
                          setUniversidadExpandida(expandido ? null : uni.nombre)
                        }
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontWeight: "bold", fontSize: 15 }}>
                            🎓 {uni.nombre}
                          </Text>
                          <Text
                            style={{
                              color: "#007AFF",
                              fontWeight: "bold",
                              marginTop: 4,
                            }}
                          >
                            📍 {uni.total}{" "}
                            {uni.total === 1 ? "anexo" : "anexos"} en Lima •{" "}
                            {uni.desc}
                          </Text>
                          <Text
                            style={{
                              fontSize: 12,
                              color: "#666",
                              marginTop: 2,
                            }}
                          >
                            {expandido
                              ? "▲ Toca para cerrar"
                              : "▼ Toca para ver los anexos"}
                          </Text>
                        </View>
                        <Text style={{ fontSize: 20 }}>
                          {expandido ? "▲" : "▼"}
                        </Text>
                      </TouchableOpacity>
                      {expandido &&
                        uni.anexos.map((anexo, idx) => {
                          const km = distanciaKm(
                            puntoGPSReal.latitude,
                            puntoGPSReal.longitude,
                            anexo.lat,
                            anexo.lng,
                          );
                          const min = Math.max(5, Math.round(km * 2.8 + 5));
                          const precio = Math.max(
                            7,
                            Math.round((6 + km * 1.6) * 2) / 2,
                          );
                          return (
                            <TouchableOpacity
                              key={idx}
                              onPress={() => elegirAnexo(anexo)}
                              style={{
                                backgroundColor: "#E3F2FD",
                                padding: 10,
                                borderRadius: 10,
                                marginTop: 8,
                              }}
                            >
                              <Text style={{ fontWeight: "bold" }}>
                                🏫 Anexo {idx + 1}: {anexo.nombre}
                              </Text>
                              <Text>{anexo.direccion}</Text>
                              <Text style={{ marginTop: 4 }}>
                                🕒 {min} min • 📏 {km.toFixed(1)} km desde ti •
                                💰 ALLHERE S/ {precio.toFixed(2)}
                              </Text>
                              <Text
                                style={{
                                  color: "#007AFF",
                                  fontWeight: "bold",
                                  marginTop: 4,
                                }}
                              >
                                Toca para dibujar ruta a este anexo ➡️
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                    </View>
                  );
                })}
                <Text
                  style={{
                    fontWeight: "bold",
                    fontSize: 16,
                    marginTop: 10,
                    marginBottom: 8,
                  }}
                >
                  🛒 Mercados:
                </Text>
              </View>
            )}

            {lugaresCiudad.map((lugar, i) => {
              const km = distanciaKm(
                puntoGPSReal.latitude,
                puntoGPSReal.longitude,
                lugar.lat,
                lugar.lng,
              );
              const min = Math.max(5, Math.round(km * 2.8 + 5));
              const precio = Math.max(7, Math.round((6 + km * 1.6) * 2) / 2);
              return (
                <TouchableOpacity
                  key={i}
                  onPress={() => {
                    setSeleccionado(lugar);
                    setSeleccionadoTuristico(null);
                    setDestino(lugar.nombre);
                    setPrecioManual(String(precio));
                    setPestanaAnterior("ciudades");
                    setPestanaActiva("mapa");
                    abrirMapa(
                      lugar.lat,
                      lugar.lng,
                      lugar.nombre,
                      lugar.direccion,
                    );
                  }}
                  style={styles.tarjeta}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 15 }}>
                    📍 {lugar.nombre}
                  </Text>
                  <Text>{lugar.direccion}</Text>
                  <Text style={{ marginTop: 4 }}>
                    🕒 {min} min • 📏 {km.toFixed(1)} km desde ti • 🚕 ALLHERE
                    S/ {precio.toFixed(2)}
                  </Text>
                  <Text
                    style={{
                      color: "#007AFF",
                      fontWeight: "bold",
                      marginTop: 4,
                    }}
                  >
                    Toca para dibujar ruta en el mapa ➡️
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {pestanaActiva === "agenda" && (
          <View style={styles.caja}>
            <TouchableOpacity
              onPress={volverAtras}
              style={styles.botonVolverChico}
            >
              <Text style={styles.textoVolver}>← Atrás / Volver</Text>
            </TouchableOpacity>
            <Text style={styles.titulo}>📅 Agenda Turística - Lima</Text>
            <Text style={styles.sub}>
              Todo lo turístico de Lima. Toca cualquiera y se dibuja en el mapa
              con distancia, tiempo y precio desde donde estás. Horas
              actualizadas Dic 2026.
            </Text>
            <View style={styles.filaCiudades}>
              {gruposAgenda.map((g) => (
                <TouchableOpacity
                  key={g}
                  onPress={() => setGrupoAgenda(g)}
                  style={[
                    styles.pestanaCiudad,
                    {
                      backgroundColor:
                        grupoAgenda === g ? "#FFD700" : "#E3F2FD",
                    },
                  ]}
                >
                  <Text style={styles.textoPestana}>
                    {g === "Todos" ? "📅 Todos (31)" : g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {agendaFiltrada.map((item) => {
              const km = distanciaKm(
                puntoGPSReal.latitude,
                puntoGPSReal.longitude,
                item.lat,
                item.lng,
              );
              const min = Math.max(5, Math.round(km * 2.8 + 5));
              const precio = Math.max(7, Math.round((6 + km * 1.6) * 2) / 2);
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => irATuristico(item)}
                  style={styles.tarjeta}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      color: "#007AFF",
                      fontWeight: "bold",
                    }}
                  >
                    {item.grupo} • #{item.id}
                  </Text>
                  <Text
                    style={{ fontWeight: "bold", fontSize: 15, marginTop: 4 }}
                  >
                    📍 {item.nombre}
                  </Text>
                  <Text>{item.desc}</Text>
                  <Text style={{ marginTop: 4 }}>{item.direccion}</Text>
                  <Text style={{ marginTop: 4 }}>🕐 {item.horario}</Text>
                  <Text style={{ fontSize: 12, color: "#666" }}>
                    📅 {item.fecha}
                  </Text>
                  <Text style={{ fontWeight: "bold", marginTop: 6 }}>
                    📏 {km.toFixed(1)} km desde ti • 🕒 {min} min • 💰 ALLHERE
                    S/ {precio.toFixed(2)}
                  </Text>
                  <Text
                    style={{
                      color: "#007AFF",
                      fontWeight: "bold",
                      marginTop: 4,
                    }}
                  >
                    Toca para dibujar ruta en el mapa ➡️
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {pestanaActiva === "monedero" && (
          <View style={styles.caja}>
            <TouchableOpacity
              onPress={volverAtras}
              style={styles.botonVolverChico}
            >
              <Text style={styles.textoVolver}>← Atrás / Volver</Text>
            </TouchableOpacity>
            <Text style={styles.titulo}>💰 Monedero ALLHERE</Text>
            <Text
              style={{ fontSize: 24, fontWeight: "bold", marginVertical: 8 }}
            >
              Saldo: S/ {saldoMonedero.toFixed(2)}
            </Text>
            <Text>Recarga con Yape 💜 - Plin 💙 - Air ✈️</Text>
            <TouchableOpacity
              style={styles.chipYape}
              onPress={() => setSaldoMonedero(saldoMonedero + 10)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                💜 Recargar S/ 10 con Yape
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.chipPlin}
              onPress={() => setSaldoMonedero(saldoMonedero + 20)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                💙 Recargar S/ 20 con Plin
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.chipAir}
              onPress={() => setSaldoMonedero(saldoMonedero + 30)}
            >
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                ✈️ Recargar S/ 30 con Air
              </Text>
            </TouchableOpacity>
            <Text style={styles.label}>🧾 Historial con monedero:</Text>
            {historial.map((h) => (
              <View key={h.id} style={styles.filaViaje}>
                <Text style={{ fontWeight: "bold" }}>{h.destino}</Text>
                <Text>
                  S/ {h.precio.toFixed(2)} • {h.fecha} • {h.estado}
                </Text>
              </View>
            ))}
          </View>
        )}

        {pestanaActiva === "apps" && (
          <View style={styles.caja}>
            <TouchableOpacity
              onPress={volverAtras}
              style={styles.botonVolverChico}
            >
              <Text style={styles.textoVolver}>← Atrás / Volver</Text>
            </TouchableOpacity>
            <Text style={styles.titulo}>
              📱 Apps de Taxi del celular - Solo iconos
            </Text>
            <Text style={styles.sub}>
              Toca el icono para abrir su app y comparar tú mismo. ALLHERE no
              pone precios de otras apps.
            </Text>
            {APPS_TAXI.map((app) => (
              <TouchableOpacity
                key={app.nombre}
                onPress={() => Linking.openURL(app.url)}
                style={styles.tarjeta}
              >
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  {app.letra} {app.nombre}
                </Text>
                <Text>Toca para abrir {app.nombre} y comparar tú mismo ➡️</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {pestanaActiva === "perfil" && (
          <View style={styles.caja}>
            <TouchableOpacity
              onPress={volverAtras}
              style={styles.botonVolverChico}
            >
              <Text style={styles.textoVolver}>← Atrás / Volver</Text>
            </TouchableOpacity>
            <Text style={styles.titulo}>👤 Mi Perfil</Text>
            <Text style={styles.label}>
              Monedero: S/ {saldoMonedero.toFixed(2)}
            </Text>
            <Text style={styles.label}>Viajes totales: {historial.length}</Text>
            <Text style={styles.label}>🧾 Historial:</Text>
            {historial.map((h) => (
              <View key={h.id} style={styles.filaViaje}>
                <Text style={{ fontWeight: "bold" }}>{h.destino}</Text>
                <Text>
                  S/ {h.precio.toFixed(2)} • {h.fecha} • {h.estado}
                </Text>
              </View>
            ))}
          </View>
        )}

        {pestanaActiva === "juego" && (
          <View style={styles.caja}>
            <TouchableOpacity
              onPress={volverAtras}
              style={styles.botonVolverChico}
            >
              <Text style={styles.textoVolver}>← Atrás / Volver</Text>
            </TouchableOpacity>
            <Text style={styles.titulo}>
              🎮 Laberinto ALLHERE - Puntos: {puntos}
            </Text>
            <Text style={styles.sub}>
              Rápido! Lleva el auto azul 🚗 a recoger A-L-L-H-E-R-E. Si te sales
              por un lado, apareces por el otro lado. Letra actual:{" "}
              {letrasPacman[indicePacman]?.letra || "¡Completado!"}
            </Text>
            <View style={styles.laberinto}>
              {LABERINTO.map((fila, y) => (
                <View key={y} style={{ flexDirection: "row" }}>
                  {fila.map((celda, x) => {
                    const esAuto = posAuto.x === x && posAuto.y === y;
                    const letraAqui = letrasPacman.find(
                      (lp, idx) =>
                        lp.x === x && lp.y === y && idx === indicePacman,
                    );
                    return (
                      <View
                        key={x}
                        style={[
                          styles.celda,
                          {
                            backgroundColor: esAuto
                              ? "#FFD700"
                              : celda === 1
                                ? "#0A1A2F"
                                : "#E3F2FD",
                            borderColor: esAuto ? "#FFD700" : "#ccc",
                            borderWidth: esAuto ? 3 : 0.5,
                          },
                        ]}
                      >
                        {esAuto && (
                          <View>
                            <Text style={{ fontSize: 22 }}>🚗</Text>
                          </View>
                        )}
                        {!esAuto && letraAqui && (
                          <View style={styles.letraPacman}>
                            <Text style={{ fontWeight: "bold", color: "#000" }}>
                              {letraAqui.letra}
                            </Text>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                gap: 10,
                marginTop: 10,
              }}
            >
              <TouchableOpacity
                style={styles.botonFlecha}
                onPress={() => moverAuto(-1, 0)}
              >
                <Text style={{ fontSize: 22 }}>⬅️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonFlecha}
                onPress={() => moverAuto(0, -1)}
              >
                <Text style={{ fontSize: 22 }}>⬆️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonFlecha}
                onPress={() => moverAuto(0, 1)}
              >
                <Text style={{ fontSize: 22 }}>⬇️</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botonFlecha}
                onPress={() => moverAuto(1, 0)}
              >
                <Text style={{ fontSize: 22 }}>➡️</Text>
              </TouchableOpacity>
            </View>
            <Text style={{ textAlign: "center", marginTop: 8, color: "#666" }}>
              Si te sales por derecha → apareces por izquierda. Si te sales por
              arriba → apareces por abajo.
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  inicio: {
    flex: 1,
    backgroundColor: "#0A1A2F",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  textoInicio: {
    color: "#fff",
    marginTop: 10,
    textAlign: "center",
    fontSize: 18,
  },
  botonEntrar: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 50,
    paddingVertical: 16,
    borderRadius: 30,
    marginTop: 20,
  },
  textoEntrar: { fontSize: 20, fontWeight: "bold", color: "#000" },
  contenedor: { flex: 1, backgroundColor: "#0A1A2F" },
  header: { flexDirection: "row", alignItems: "center", padding: 10, gap: 8 },
  logoChico: { width: 110, height: 70, backgroundColor: "#0A1A2F" },
  filaPestanas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  pestana: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20 },
  textoPestana: { fontWeight: "bold", fontSize: 12, color: "#000" },
  caja: { backgroundColor: "#fff", margin: 10, borderRadius: 16, padding: 14 },
  titulo: { fontWeight: "bold", fontSize: 18, marginBottom: 10 },
  sub: { marginBottom: 10, color: "#555" },
  label: { fontWeight: "bold", marginTop: 10, marginBottom: 6 },
  input: {
    backgroundColor: "#F5F5F5",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  inputGris: { backgroundColor: "#E3F2FD", borderRadius: 12, padding: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  botonIr: {
    backgroundColor: "#0A1A2F",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },
  textoIr: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  botonAmarillo: {
    backgroundColor: "#FFD700",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  textoBoton: { fontWeight: "bold", color: "#000", fontSize: 15 },
  filaApps: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  appChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  filaCiudades: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  pestanaCiudad: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
  },
  tarjeta: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 8,
  },
  filaViaje: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  chipYape: {
    backgroundColor: "#7B1FA2",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  chipPlin: {
    backgroundColor: "#1976D2",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  chipAir: {
    backgroundColor: "#0097A7",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  textoMapa: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 12,
    fontWeight: "bold",
  },
  footer: { color: "#fff", textAlign: "center", padding: 16 },
  laberinto: { alignItems: "center", marginVertical: 10 },
  celda: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  letraPacman: {
    backgroundColor: "#FFD700",
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  botonFlecha: { backgroundColor: "#E3F2FD", padding: 12, borderRadius: 12 },
  cajaConductorViaje: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  botonVolver: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  textoVolver: { fontWeight: "bold", color: "#000", fontSize: 14 },
  botonVolverChico: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  botonHome: {
    backgroundColor: "#E3F2FD",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
  },
});
