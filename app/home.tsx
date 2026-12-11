import { useAudioPlayer } from "expo-audio";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Callout, Circle, Marker, Polyline } from "react-native-maps";

const AVENIDAS_PRINCIPALES: any = {
  abancay: {
    nombre: "Avenida Abancay",
    distrito: "Lima Cercado",
    lat: -12.0465,
    lon: -77.0225,
  },
  arequipa: {
    nombre: "Avenida Arequipa",
    distrito: "Lima",
    lat: -12.0715,
    lon: -77.0345,
  },
  javierprado: {
    nombre: "Avenida Javier Prado",
    distrito: "San Isidro",
    lat: -12.0885,
    lon: -77.0245,
  },
  tacna: {
    nombre: "Avenida Tacna",
    distrito: "Lima Cercado",
    lat: -12.0445,
    lon: -77.0335,
  },
  grau: {
    nombre: "Avenida Grau",
    distrito: "La Victoria",
    lat: -12.0605,
    lon: -77.0235,
  },
};
const LUGARES_RAPIDOS = [
  {
    nombre: "Estacion La Cultura",
    distrito: "San Borja",
    lat: -12.0879,
    lon: -77.0055,
  },
  {
    nombre: "Mercado Unicachi Comas",
    distrito: "Comas",
    lat: -11.9475,
    lon: -77.0495,
  },
  {
    nombre: "Mercado Unicachi Villa",
    distrito: "Villa El Salvador",
    lat: -12.2132,
    lon: -76.9375,
  },
  {
    nombre: "Museo Cementerio Barrios Altos",
    distrito: "Barrios Altos",
    lat: -12.0455,
    lon: -77.0085,
  },
];
const PALABRA_ALLHERE = ["A", "L", "L", "H", "E", "R", "E"];
const PALABRA_OLJIER = ["O", "L", "J", "I", "E", "R"];
const calcularKm = (a: any, b: any) => {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((a.latitude * Math.PI) / 180) *
      Math.cos((b.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(s), Math.sqrt(1 - s));
};
const limpiar = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
const LABERINTO = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 1, 0, 0, 0, 1],
  [1, 1, 1, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];
const crearBolas = (palabras: string[], nivel: number) => {
  const posiciones = [
    { x: 4, y: 8 },
    { x: 28, y: 52 },
    { x: 52, y: 8 },
    { x: 74, y: 52 },
    { x: 10, y: 68 },
    { x: 38, y: 68 },
    { x: 64, y: 20 },
    { x: 20, y: 20 },
    { x: 45, y: 45 },
    { x: 68, y: 68 },
    { x: 5, y: 40 },
    { x: 80, y: 30 },
    { x: 35, y: 5 },
  ];
  return palabras.map((letra, i) => ({
    id: i,
    letra,
    color:
      nivel === 1
        ? i % 2 === 0
          ? "#FFD700"
          : "#00E5FF"
        : nivel === 2
          ? "#FF6D00"
          : i < 7
            ? "#FFD700"
            : "#00E5FF",
    x: posiciones[i % posiciones.length].x,
    y: posiciones[i % posiciones.length].y,
    vx: (i % 2 === 0 ? 1 : -1) * (1 + nivel * 0.3),
    vy: (i % 3 === 0 ? 1 : -1) * (1 + nivel * 0.3),
    acertada: false,
  }));
};
const AutoDibujo = ({ colorNombre }: any) => {
  const colorAuto =
    colorNombre === "Blanco"
      ? "#FFFFFF"
      : colorNombre === "Negro"
        ? "#222222"
        : colorNombre === "Rojo"
          ? "#FF3B30"
          : colorNombre === "Azul"
            ? "#1976D2"
            : "#FFFFFF";
  const colorTexto = colorNombre === "Blanco" ? "#000" : "#FFF";
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View
        style={{
          width: 74,
          height: 34,
          backgroundColor: colorAuto,
          borderWidth: 2,
          borderColor: "#000",
          borderRadius: 10,
          justifyContent: "center",
          alignItems: "center",
          position: "relative",
        }}
      >
        <View
          style={{
            width: 44,
            height: 14,
            backgroundColor: colorAuto,
            borderWidth: 2,
            borderColor: "#000",
            borderRadius: 6,
            marginTop: -16,
          }}
        />
        <Text
          style={{
            fontSize: 10,
            fontWeight: "bold",
            color: colorTexto,
            marginTop: 2,
          }}
        >
          ALLHERE
        </Text>
        <View
          style={{
            position: "absolute",
            bottom: -6,
            left: 8,
            width: 16,
            height: 16,
            backgroundColor: "#000",
            borderRadius: 8,
          }}
        />
        <View
          style={{
            position: "absolute",
            bottom: -6,
            right: 8,
            width: 16,
            height: 16,
            backgroundColor: "#000",
            borderRadius: 8,
          }}
        />
      </View>
    </View>
  );
};
const buscarConCelular = async (
  texto: string,
  ciudadActual: string,
  paisActual: string,
) => {
  const textoBusqueda = limpiar(texto).includes("ucal")
    ? "Universidad de Ciencias y Artes de America Latina Av La Molina 3755 La Molina Lima Peru"
    : `${texto}, ${ciudadActual}, ${paisActual}`;
  try {
    const res: any = await Location.geocodeAsync(textoBusqueda);
    if (res && res.length > 0)
      return {
        latitude: res[0].latitude,
        longitude: res[0].longitude,
        distrito: res[0].district || res[0].city || ciudadActual,
        nombre: texto,
        direccionReal: `${res[0].street || ""} ${res[0].streetNumber || ""} ${res[0].district || ""}`,
      };
  } catch (e) {}
  try {
    const res2: any = await Location.geocodeAsync(texto);
    if (res2 && res2.length > 0)
      return {
        latitude: res2[0].latitude,
        longitude: res2[0].longitude,
        distrito: res2[0].district || ciudadActual,
        nombre: texto,
      };
  } catch (e) {}
  return null;
};

export default function App() {
  const mapRef = useRef<MapView>(null);
  const playerInicio = useAudioPlayer(require("../assets/allhereinicio.mp3"));
  const playerLlegaste = useAudioPlayer(require("../assets/llegaste.mp3"));
  const playerFelicidadesLlegaste = useAudioPlayer(
    require("../assets/felicidades_llegaste.mp3"),
  );
  const playerMientras = useAudioPlayer(require("../assets/mientras.mp3"));
  const playerUnMinuto = useAudioPlayer(require("../assets/unminuto.mp3"));
  const detenerTodos = () => {
    try {
      playerInicio.pause();
      playerLlegaste.pause();
      playerFelicidadesLlegaste.pause();
      playerMientras.pause();
      playerUnMinuto.pause();
    } catch (e) {}
  };
  const sonarInicio = () => {
    try {
      detenerTodos();
      playerInicio.seekTo(0);
      playerInicio.play();
    } catch (e) {}
  };
  const sonar = (cual: string) => {
    try {
      detenerTodos();
      if (cual === "llegaste") {
        playerLlegaste.seekTo(0);
        playerLlegaste.play();
      }
      if (cual === "felicidadesLlegaste") {
        playerFelicidadesLlegaste.seekTo(0);
        playerFelicidadesLlegaste.play();
      }
      if (cual === "mientras") {
        playerMientras.seekTo(0);
        playerMientras.play();
      }
      if (cual === "unminuto") {
        playerUnMinuto.seekTo(0);
        playerUnMinuto.play();
      }
    } catch (e) {}
  };

  const [mostrarInicio, setMostrarInicio] = useState(true);
  const [ciudad, setCiudad] = useState("Lima");
  const [ciudadReal, setCiudadReal] = useState("Lima");
  const [paisReal, setPaisReal] = useState("Peru");
  const [ubicacion, setUbicacion] = useState<any>(null);
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [distritoDestino, setDistritoDestino] = useState("");
  const [referenciaDestino, setReferenciaDestino] = useState("");
  const [destinoCoord, setDestinoCoord] = useState<any>(null);
  const [origenCoord, setOrigenCoord] = useState<any>(null);
  const [sugerencias, setSugerencias] = useState<any[]>([]);
  const [sugerenciasOrigen, setSugerenciasOrigen] = useState<any[]>([]);
  const [distancia, setDistancia] = useState(0);
  const [ruta, setRuta] = useState<any[]>([]);
  const [flotante, setFlotante] = useState(false);
  const [editando, setEditando] = useState<"origen" | "destino">("destino");
  const [viajeActivo, setViajeActivo] = useState(false);
  const [mostrarCalificacion, setMostrarCalificacion] = useState(false);
  const [estrellas, setEstrellas] = useState(5);
  const [comentario, setComentario] = useState("");
  // ✅ JUEGO - SOLO PUNTOS, SIN DINERO
  const [nivel, setNivel] = useState(1);
  const [puntos, setPuntos] = useState(0);
  const [letras, setLetras] = useState<any[]>(
    crearBolas(["●", "●", "●", "●", "●", "●", "●"], 1),
  );
  const [indiceActual, setIndiceActual] = useState(0);
  const [tiempoJuego, setTiempoJuego] = useState(30);
  const [jugando, setJugando] = useState(false);
  const [mensajeJuego, setMensajeJuego] = useState("");
  const [posAuto, setPosAuto] = useState({ x: 1, y: 1 });
  const [letrasPacman, setLetrasPacman] = useState<any[]>([]);
  const [indicePacman, setIndicePacman] = useState(0);
  const [historial, setHistorial] = useState<any[]>([
    {
      texto: "Estacion La Cultura",
      distrito: "San Borja",
      lat: -12.0879,
      lon: -77.0055,
    },
  ]);
  const [conductor] = useState({
    nombre: "Carlos Quispe",
    auto: "Toyota Yaris",
    tipoAuto: "Sedan",
    color: "Blanco",
    placa: "B-123-ABC",
    tipoServicio: "Economico",
    foto: null as any,
    iniciales: "CQ",
  });
  const ultimoDestinoRef = useRef("");
  const centrarEnMiUbicacion = (coords: any) => {
    setTimeout(() => {
      mapRef.current?.animateToRegion(
        {
          latitude: coords.latitude,
          longitude: coords.longitude,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        1200,
      );
    }, 500);
  };
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      let loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const coords = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setUbicacion(coords);
      setOrigenCoord(coords);
      let dir: any = await Location.reverseGeocodeAsync(coords);
      if (dir && dir[0]) {
        const d = dir[0];
        setOrigen(
          `${d.street || ""} ${d.streetNumber || ""} ${d.district || d.subregion || ""}`.trim() ||
            "Mi ubicacion actual",
        );
        if (d.city) {
          setCiudadReal(d.city);
          setCiudad(d.city);
        }
        if (d.country) setPaisReal(d.country);
      }
      centrarEnMiUbicacion(coords);
    })();
  }, []);
  useEffect(() => {
    if (mostrarInicio) {
      const t = setTimeout(() => sonarInicio(), 500);
      return () => clearTimeout(t);
    }
  }, [mostrarInicio]);
  const dibujarRutaExacta = async (o: any, d: any) => {
    if (!o || !d) return;
    setDistancia(calcularKm(o, d));
    setRuta([o, d]);
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${o.longitude},${o.latitude};${d.longitude},${d.latitude}?overview=full&geometries=geojson`;
      const r = await fetch(url);
      const data = await r.json();
      if (data.routes && data.routes[0]) {
        const coords = data.routes[0].geometry.coordinates.map((c: any) => ({
          latitude: c[1],
          longitude: c[0],
        }));
        setRuta(coords);
        const kmReal = data.routes[0].distance / 1000;
        if (kmReal > 0) setDistancia(kmReal);
      }
    } catch (e) {}
    setTimeout(() => {
      mapRef.current?.fitToCoordinates([o, d], {
        edgePadding: { top: 60, right: 50, bottom: 60, left: 50 },
        animated: true,
      });
    }, 600);
  };
  useEffect(() => {
    if (origenCoord && destinoCoord)
      dibujarRutaExacta(origenCoord, destinoCoord);
  }, [origenCoord, destinoCoord]);
  useEffect(() => {
    if (!jugando) return;
    if (tiempoJuego <= 0) {
      setJugando(false);
      setMensajeJuego(`⏰ Tiempo! Nivel ${nivel} - ${indiceActual} letras`);
      return;
    }
    const t = setTimeout(() => setTiempoJuego(tiempoJuego - 1), 1000);
    return () => clearTimeout(t);
  }, [jugando, tiempoJuego]);
  useEffect(() => {
    if (!jugando || nivel === 4) return;
    const mover = setInterval(() => {
      setLetras((prev) =>
        prev.map((l) => {
          if (l.acertada) return l;
          let nx = l.x + l.vx;
          let ny = l.y + l.vy;
          let nvx = l.vx,
            nvy = l.vy;
          if (nx <= 0 || nx >= 75) {
            nvx = -nvx;
            nx = Math.max(0, Math.min(75, nx));
          }
          if (ny <= 0 || ny >= 65) {
            nvy = -nvy;
            ny = Math.max(0, Math.min(65, ny));
          }
          return { ...l, x: nx, y: ny, vx: nvx, vy: nvy };
        }),
      );
    }, 70);
    return () => clearInterval(mover);
  }, [jugando, nivel]);
  const iniciarJuego = (nivelNuevo?: number) => {
    const n = nivelNuevo || nivel;
    setNivel(n);
    setMensajeJuego("");
    setTiempoJuego(n === 4 ? 60 : 30);
    setIndiceActual(0);
    setIndicePacman(0);
    if (n === 1) {
      setLetras(crearBolas(["●", "●", "●", "●", "●", "●", "●"], 1));
    }
    if (n === 2) {
      setLetras(crearBolas(PALABRA_OLJIER, 2));
    }
    if (n === 3) {
      setLetras(crearBolas([...PALABRA_ALLHERE, ...PALABRA_OLJIER], 3));
    }
    if (n === 4) {
      setPosAuto({ x: 1, y: 1 });
      setLetrasPacman([
        { letra: "A", x: 3, y: 1 },
        { letra: "L", x: 7, y: 1 },
        { letra: "L", x: 1, y: 3 },
        { letra: "H", x: 5, y: 3 },
        { letra: "E", x: 8, y: 4 },
        { letra: "R", x: 3, y: 6 },
        { letra: "E", x: 7, y: 6 },
      ]);
    }
    setJugando(true);
    sonar("mientras");
  };
  const tocarLetra = (id: number) => {
    if (!jugando) return;
    const letraTocada = letras.find((l) => l.id === id);
    if (!letraTocada || letraTocada.acertada) return;
    if (nivel === 1) {
      setLetras((prev) =>
        prev.map((l) => (l.id === id ? { ...l, acertada: true } : l)),
      );
      const nuevo = indiceActual + 1;
      setIndiceActual(nuevo);
      if (nuevo >= 7) {
        setJugando(false);
        setPuntos((p) => p + 100);
        setMensajeJuego("🎉 NIVEL 1 LISTO! +100 PUNTOS - Ahora viene OLJIER");
        setTimeout(() => iniciarJuego(2), 1200);
      }
      return;
    }
    const palabraEsperada =
      nivel === 2 ? PALABRA_OLJIER : [...PALABRA_ALLHERE, ...PALABRA_OLJIER];
    if (letraTocada.letra === palabraEsperada[indiceActual]) {
      setLetras((prev) =>
        prev.map((l) => (l.id === id ? { ...l, acertada: true } : l)),
      );
      const nuevo = indiceActual + 1;
      setIndiceActual(nuevo);
      if (nivel === 2 && nuevo >= 6) {
        setJugando(false);
        setPuntos((p) => p + 200);
        setMensajeJuego("🎉 OLJIER COMPLETO! +200 PUNTOS");
        setTimeout(() => iniciarJuego(3), 1200);
      }
      if (nivel === 3 && nuevo >= 13) {
        setJugando(false);
        setPuntos((p) => p + 300);
        setMensajeJuego("🏆 ¡ERES CRACK! +300 PUNTOS - Ahora PACMAN");
        setTimeout(() => iniciarJuego(4), 1200);
      }
    } else {
      setTiempoJuego((t) => Math.max(0, t - 2));
      setLetras((prev) =>
        prev.map((l) =>
          l.id === id ? { ...l, vx: -l.vx * 1.5, vy: -l.vy * 1.5 } : l,
        ),
      );
      setMensajeJuego(`❌ Esa no, toca la "${palabraEsperada[indiceActual]}"`);
      setTimeout(() => setMensajeJuego(""), 1000);
    }
  };
  const moverPacman = (dx: number, dy: number) => {
    if (!jugando || nivel !== 4) return;
    const nx = posAuto.x + dx;
    const ny = posAuto.y + dy;
    if (nx < 0 || nx >= 10 || ny < 0 || ny >= 8) return;
    if (LABERINTO[ny][nx] === 1) {
      setMensajeJuego("🧱 ¡Pared! Busca otro camino");
      setTimeout(() => setMensajeJuego(""), 800);
      return;
    }
    setPosAuto({ x: nx, y: ny });
    const letraEnPos = letrasPacman[indicePacman];
    if (letraEnPos && letraEnPos.x === nx && letraEnPos.y === ny) {
      const nuevo = indicePacman + 1;
      setIndicePacman(nuevo);
      if (nuevo >= 7) {
        setJugando(false);
        setPuntos((p) => p + 500);
        setMensajeJuego("🏆 ¡GANASTE PACMAN! +500 PUNTOS");
      }
    }
  };
  const guardarHistorial = (item: any) => {
    if (!item) return;
    setHistorial((prev) => {
      const sin = prev.filter(
        (h) => h.texto.toLowerCase() !== item.texto.toLowerCase(),
      );
      return [item, ...sin].slice(0, 5);
    });
  };
  const buscarCoordenadas = async (texto: string) => {
    const clave = limpiar(texto);
    for (let k in AVENIDAS_PRINCIPALES) {
      if (clave.includes(k)) {
        const a = AVENIDAS_PRINCIPALES[k];
        return {
          latitude: a.lat,
          longitude: a.lon,
          distrito: a.distrito,
          nombre: a.nombre,
        };
      }
    }
    for (let l of LUGARES_RAPIDOS) {
      const nl = limpiar(l.nombre);
      const palabras = nl.split(" ").filter((w) => w.length > 3);
      let c = 0;
      for (let p of palabras) if (clave.includes(p)) c++;
      if (c >= 2)
        return {
          latitude: l.lat,
          longitude: l.lon,
          distrito: l.distrito,
          nombre: l.nombre,
        };
    }
    const resCel: any = await buscarConCelular(texto, ciudadReal, paisReal);
    if (resCel) return resCel;
    try {
      const r = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(texto + " " + ciudadReal)}&limit=3&lang=es`,
      );
      const d = await r.json();
      if (d.features && d.features.length > 0) {
        const f = d.features[0];
        return {
          latitude: f.geometry.coordinates[1],
          longitude: f.geometry.coordinates[0],
          distrito: f.properties.district || ciudadReal,
          nombre: f.properties.name || texto,
        };
      }
    } catch (e) {}
    return null;
  };
  const irAMiUbicacion = async () => {
    if (ubicacion) {
      centrarEnMiUbicacion(ubicacion);
      return;
    }
    let loc = await Location.getCurrentPositionAsync({});
    const coords = {
      latitude: loc.coords.latitude,
      longitude: loc.coords.longitude,
    };
    setUbicacion(coords);
    centrarEnMiUbicacion(coords);
  };
  const verDestinoEnMapa = () => {
    if (destinoCoord && origenCoord)
      mapRef.current?.fitToCoordinates([origenCoord, destinoCoord], {
        edgePadding: { top: 60, right: 50, bottom: 60, left: 50 },
        animated: true,
      });
    else if (destinoCoord)
      mapRef.current?.animateToRegion(
        {
          latitude: destinoCoord.latitude,
          longitude: destinoCoord.longitude,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        1000,
      );
  };
  const buscarSugerencias = async (texto: string, esOrigen: boolean) => {
    if (esOrigen) {
      setOrigen(texto);
      setOrigenCoord(null);
    } else {
      setDestino(texto);
      if (texto !== ultimoDestinoRef.current) {
        setDestinoCoord(null);
        setRuta([]);
        setDistancia(0);
        setDistritoDestino("");
        setReferenciaDestino("");
      }
    }
    if (texto.length < 2) {
      if (esOrigen) setSugerenciasOrigen([]);
      else setSugerencias([]);
      return;
    }
    const clave = limpiar(texto);
    if (clave.includes("ucal")) {
      const resCel: any = await buscarConCelular("Ucal", ciudadReal, paisReal);
      if (resCel) {
        const una = [
          {
            place_id: "ucal-google",
            lat: resCel.latitude,
            lon: resCel.longitude,
            display_name: `Ucal - La Molina - ${resCel.direccionReal || "Av. La Molina 3755"}`,
            distrito: "La Molina",
            nombre: "Ucal",
          },
        ];
        if (esOrigen) setSugerenciasOrigen(una);
        else setSugerencias(una);
        return;
      }
    }
    const locales: any[] = [];
    for (let k in AVENIDAS_PRINCIPALES) {
      if (clave.includes(k)) {
        const a = AVENIDAS_PRINCIPALES[k];
        locales.push({
          place_id: "av-" + k,
          lat: a.lat,
          lon: a.lon,
          display_name: `${a.nombre} - ${a.distrito} (Principal)`,
          distrito: a.distrito,
          nombre: a.nombre,
        });
      }
    }
    for (let l of LUGARES_RAPIDOS) {
      const nl = limpiar(l.nombre);
      const palabras = nl.split(" ").filter((w) => w.length > 3);
      let c = 0;
      for (let p of palabras) if (clave.includes(p)) c++;
      if (c >= 1)
        locales.push({
          place_id: "local-" + l.nombre,
          lat: l.lat,
          lon: l.lon,
          display_name: `${l.nombre} - ${l.distrito}`,
          distrito: l.distrito,
          nombre: l.nombre,
        });
    }
    const hist = historial
      .filter((h) => limpiar(h.texto).includes(clave))
      .map((h) => ({
        place_id: "hist-" + h.texto,
        lat: h.lat,
        lon: h.lon,
        display_name: `${h.texto} - ${h.distrito}`,
        distrito: h.distrito,
        nombre: h.texto,
      }));
    const combinados = [...locales, ...hist];
    if (combinados.length > 0) {
      if (esOrigen) setSugerenciasOrigen(combinados);
      else setSugerencias(combinados);
      return;
    }
    const resCel: any = await buscarConCelular(texto, ciudadReal, paisReal);
    if (resCel) {
      const una = [
        {
          place_id: "cel-" + texto,
          lat: resCel.latitude,
          lon: resCel.longitude,
          display_name: `${texto} - ${resCel.direccionReal || resCel.distrito}`,
          distrito: resCel.distrito,
          nombre: texto,
        },
      ];
      if (esOrigen) setSugerenciasOrigen(una);
      else setSugerencias(una);
      return;
    }
  };
  const elegirDestino = async (item: any) => {
    const coord = {
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    };
    const nombreElegido = item.nombre || item.display_name.split("-")[0].trim();
    setDestino(nombreElegido);
    ultimoDestinoRef.current = nombreElegido;
    setDistritoDestino(item.distrito || "");
    setReferenciaDestino(`${item.display_name || nombreElegido}`);
    setDestinoCoord(coord);
    setRuta([]);
    setDistancia(0);
    setSugerencias([]);
    guardarHistorial({
      texto: nombreElegido,
      distrito: item.distrito || ciudadReal,
      lat: coord.latitude,
      lon: coord.longitude,
    });
    setTimeout(() => {
      if (origenCoord) dibujarRutaExacta(origenCoord, coord);
      else
        mapRef.current?.animateToRegion(
          { ...coord, latitudeDelta: 0.015, longitudeDelta: 0.015 },
          1000,
        );
    }, 300);
  };
  const elegirOrigen = async (item: any) => {
    const coord = {
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    };
    setOrigen(item.nombre || item.display_name.split("-")[0].trim());
    setOrigenCoord(coord);
    setSugerenciasOrigen([]);
    mapRef.current?.animateToRegion(
      { ...coord, latitudeDelta: 0.02, longitudeDelta: 0.02 },
      1000,
    );
  };
  const cerrarFlotante = async () => {
    setFlotante(false);
    setSugerencias([]);
    setSugerenciasOrigen([]);
    if (destino && (destino !== ultimoDestinoRef.current || !destinoCoord)) {
      const c: any = await buscarCoordenadas(destino);
      if (c) {
        ultimoDestinoRef.current = destino;
        setDestinoCoord(c);
        setDistritoDestino(c.distrito || "");
        setReferenciaDestino(`${c.direccionReal || c.nombre} - ${c.distrito}`);
        if (origenCoord) dibujarRutaExacta(origenCoord, c);
      } else {
        Alert.alert("ALLHERE", `No encontré "${destino}" en ${ciudadReal}.`);
      }
    }
    if (origen && !origenCoord) {
      const c2: any = await buscarCoordenadas(origen);
      if (c2) setOrigenCoord(c2);
    }
  };
  const pedir = async () => {
    if (!origen || !destino) {
      Alert.alert("ALLHERE", "Falta tu origen o destino");
      return;
    }
    let dCoord = destinoCoord;
    let oCoord = origenCoord;
    if (!dCoord || destino !== ultimoDestinoRef.current) {
      const c: any = await buscarCoordenadas(destino);
      if (c) {
        dCoord = c;
        ultimoDestinoRef.current = destino;
        setDestinoCoord(c);
        setDistritoDestino(c.distrito || "");
        setReferenciaDestino(`${c.direccionReal || c.nombre} - ${c.distrito}`);
      } else {
        Alert.alert(
          "ALLHERE",
          `No encontré "${destino}". Toca una opción de la lista.`,
        );
        return;
      }
    }
    if (!oCoord) {
      const c2: any = await buscarCoordenadas(origen);
      if (c2) {
        oCoord = c2;
        setOrigenCoord(c2);
      } else if (ubicacion) {
        oCoord = ubicacion;
        setOrigenCoord(oCoord);
      }
    }
    if (oCoord && dCoord) dibujarRutaExacta(oCoord, dCoord);
    setViajeActivo(true);
    setNivel(1);
    setLetras(crearBolas(["●", "●", "●", "●", "●", "●", "●"], 1));
    setIndiceActual(0);
    setTiempoJuego(30);
    setMensajeJuego("");
    setJugando(false);
  };
  const cancelarViaje = () => {
    Alert.alert("Cancelar viaje", "¿Seguro?", [
      { text: "No", style: "cancel" },
      {
        text: "Si",
        style: "destructive",
        onPress: () => {
          setViajeActivo(false);
          setJugando(false);
          setDestino("");
          ultimoDestinoRef.current = "";
          setDestinoCoord(null);
          setRuta([]);
          setDistancia(0);
          setDistritoDestino("");
        },
      },
    ]);
  };
  const compartirRuta = async () => {
    try {
      await Share.share({
        message: `Estoy viajando con ALLHERE De: ${origen} A: ${destino} - ${distritoDestino}`,
      });
    } catch (e) {}
  };
  const terminarYCalificar = () => {
    setViajeActivo(false);
    setJugando(false);
    detenerTodos();
    playerFelicidadesLlegaste.seekTo(0);
    playerFelicidadesLlegaste.play();
    setTimeout(() => {
      setMostrarCalificacion(true);
    }, 1200);
  };
  const enviarCalificacion = () => {
    setMostrarCalificacion(false);
    Alert.alert(
      "Gracias!",
      `Calificaste a ${conductor.nombre} con ${estrellas} estrellas.`,
    );
    setComentario("");
    setCiudad(ciudadReal);
    setDestino("");
    ultimoDestinoRef.current = "";
    setDestinoCoord(null);
    setRuta([]);
    setDistancia(0);
    setOrigenCoord(ubicacion);
    setDistritoDestino("");
    if (ubicacion)
      Location.reverseGeocodeAsync(ubicacion).then((dir: any) => {
        if (dir[0])
          setOrigen(
            `${dir[0].street || ""} ${dir[0].streetNumber || ""} ${dir[0].district || ""}`.trim(),
          );
      });
    if (ubicacion) centrarEnMiUbicacion(ubicacion);
  };
  const precioEconomico = (distancia * 2.5 + 5).toFixed(2);
  const precioPremium = (distancia * 4 + 8).toFixed(2);
  const precioMoto = (distancia * 1.5 + 3).toFixed(2);
  const abrirFlotante = (campo: "origen" | "destino") => {
    setEditando(campo);
    setFlotante(true);
  };
  const palabraActual =
    nivel === 1
      ? "● ● ● ● ● ● ●"
      : nivel === 2
        ? PALABRA_OLJIER.map((l, i) => (i < indiceActual ? l : "_")).join(" ")
        : nivel === 3
          ? [...PALABRA_ALLHERE, ...PALABRA_OLJIER]
              .map((l, i) => (i < indiceActual ? l : "_"))
              .join(" ")
          : PALABRA_ALLHERE.map((l, i) => (i < indicePacman ? l : "_")).join(
              " ",
            );
  const tituloNivel =
    nivel === 1
      ? "NIVEL 1 - ATRAPA LAS BOLAS"
      : nivel === 2
        ? "NIVEL 2 - ATRAPA OLJIER"
        : nivel === 3
          ? "NIVEL 3 - ALLHERE + OLJIER"
          : "NIVEL 4 - PACMAN - TU AUTO AZUL";

  if (mostrarInicio) {
    return (
      <View style={styles.inicio}>
        <Image
          source={require("../assets/images/allhere.png")}
          style={styles.logoReal}
          resizeMode="contain"
        />
        <TouchableOpacity
          style={styles.botonEntrar}
          onPress={() => {
            setMostrarInicio(false);
            if (ubicacion) centrarEnMiUbicacion(ubicacion);
          }}
        >
          <Text style={styles.botonEntrarTexto}>ENTRAR →</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require("../assets/images/allhere.png")}
          style={styles.logoChico}
          resizeMode="contain"
        />
        <Text style={styles.subHeader}>
          A donde vamos en {ciudad} - {paisReal}?
        </Text>
      </View>
      {(origen || destino) && (
        <View style={styles.cartelMapa}>
          <Text style={styles.cartelTexto}>
            🟢 Recogida: {origen || "Tu ubicacion"}
          </Text>
          <Text style={styles.cartelTexto}>
            🔴 Destino: {destino || "Falta elegir"}{" "}
            {distritoDestino ? `- ${distritoDestino}` : ""}
          </Text>
          {distancia > 0 && (
            <Text style={styles.cartelTexto}>
              📏 Ruta exacta: {distancia.toFixed(1)} km - S/ {precioEconomico}
            </Text>
          )}
          {referenciaDestino ? (
            <Text style={styles.cartelTexto}>
              📍 Pin en: {referenciaDestino}
            </Text>
          ) : null}
        </View>
      )}
      <MapView
        ref={mapRef}
        style={viajeActivo ? styles.mapaViaje : styles.mapa}
        initialRegion={{
          latitude: -12.0464,
          longitude: -77.0428,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {origenCoord && (
          <Marker coordinate={origenCoord} pinColor="#00C853">
            <Callout>
              <View style={{ width: 180 }}>
                <Text style={{ fontWeight: "bold" }}>🟢 RECOGIDA</Text>
                <Text>{origen}</Text>
              </View>
            </Callout>
          </Marker>
        )}
        {destinoCoord && (
          <>
            <Marker coordinate={destinoCoord} pinColor="red">
              <Callout>
                <View style={{ width: 220 }}>
                  <Text style={{ fontWeight: "bold" }}>
                    🔴 DESTINO: {destino}
                  </Text>
                  <Text>Distrito: {distritoDestino}</Text>
                  <Text>Pin en: {referenciaDestino}</Text>
                </View>
              </Callout>
            </Marker>
            <Circle
              center={destinoCoord}
              radius={200}
              strokeColor="red"
              fillColor="rgba(255,0,0,0.15)"
            />
          </>
        )}
        {ruta.length > 0 && (
          <Polyline coordinates={ruta} strokeColor="#FFD700" strokeWidth={5} />
        )}
      </MapView>
      <TouchableOpacity style={styles.botonGPS} onPress={irAMiUbicacion}>
        <Text style={styles.botonGPSTexto}>Mi ubicacion</Text>
      </TouchableOpacity>
      {!viajeActivo ? (
        <ScrollView
          style={styles.panel}
          contentContainerStyle={{ paddingBottom: 30 }}
        >
          <TouchableOpacity onPress={() => abrirFlotante("origen")}>
            <View style={styles.inputFalso}>
              <Text style={styles.textoInput} numberOfLines={1}>
                Recogida: {origen || "Donde estas?"}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => abrirFlotante("destino")}>
            <View style={styles.inputFalso}>
              <Text
                style={[styles.textoInput, !destino && styles.placeholder]}
                numberOfLines={1}
              >
                Destino: {destino || "A donde vas?"}{" "}
                {distritoDestino ? `- ${distritoDestino}` : ""}
              </Text>
            </View>
          </TouchableOpacity>
          <View style={styles.cajaPrecioUsuario}>
            <Text style={styles.precioUsuarioLabel}>
              💰 TU PRECIO - ECONOMICO
            </Text>
            <Text style={styles.precioUsuario}>S/ {precioEconomico}</Text>
            <Text style={styles.precioUsuarioSub}>
              {distancia > 0
                ? `${distancia.toFixed(1)} km - Paga el usuario`
                : `Escribe destino para ver tu precio`}
            </Text>
          </View>
          {destinoCoord && (
            <View style={styles.cajaRefChica}>
              <Text style={styles.textoRef}>📍 Destino:</Text>
              <Text style={styles.textoRef2}>
                {destino} - {distritoDestino}
              </Text>
              <Text style={styles.textoRef2}>Pin en: {referenciaDestino}</Text>
            </View>
          )}
          <View style={styles.precios}>
            <View style={styles.cajaPrecio}>
              <Text style={styles.tPrecio}>Economico</Text>
              <Text style={styles.precio}>S/ {precioEconomico}</Text>
            </View>
            <View style={styles.cajaPrecio}>
              <Text style={styles.tPrecio}>Premium</Text>
              <Text style={styles.precio}>S/ {precioPremium}</Text>
            </View>
            <View style={styles.cajaPrecio}>
              <Text style={styles.tPrecio}>Moto</Text>
              <Text style={styles.precio}>S/ {precioMoto}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.boton} onPress={pedir}>
            <Text style={styles.botonTexto}>PEDIR ALLHERE - OLJIER</Text>
          </TouchableOpacity>
          {destinoCoord && (
            <TouchableOpacity
              style={styles.botonVerDestino}
              onPress={verDestinoEnMapa}
            >
              <Text style={styles.botonVerDestinoTexto}>
                📍 VER RUTA EXACTA
              </Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      ) : (
        <ScrollView style={styles.panelViaje}>
          <Text style={styles.tituloViaje}>
            Tu conductor viene - Arriba tu mapa 🗺️
          </Text>
          <View style={styles.cajaPrecioViaje}>
            <Text style={styles.precioViajeLabel}>
              💰 TU PRECIO - LO QUE PAGAS TÚ
            </Text>
            <Text style={styles.precioViaje}>S/ {precioEconomico}</Text>
            <Text style={styles.distanciaViaje}>
              {distancia.toFixed(1)} km - Economico
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 8,
            }}
          >
            {conductor.foto ? (
              <Image
                source={conductor.foto}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  borderWidth: 3,
                  borderColor: "#FFD700",
                }}
              />
            ) : (
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: "#FFD700",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 3,
                  borderColor: "#fff",
                }}
              >
                <Text
                  style={{ fontSize: 22, fontWeight: "bold", color: "#000" }}
                >
                  {conductor.iniciales}
                </Text>
              </View>
            )}
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.conductorNombre}>{conductor.nombre}</Text>
              <Text style={{ color: "#FFD700", fontWeight: "bold" }}>
                ⭐ 4.9 - 1,250 viajes
              </Text>
            </View>
          </View>
          <View style={styles.cajaAuto}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View>
                <Text style={styles.textoAuto}>
                  {conductor.auto} - {conductor.tipoAuto}
                </Text>
                <Text style={styles.textoAuto}>Color: {conductor.color}</Text>
                <Text style={styles.textoAuto}>Placa: {conductor.placa}</Text>
              </View>
              <AutoDibujo colorNombre={conductor.color} />
            </View>
            <Text style={{ fontSize: 12, color: "#666", marginTop: 6 }}>
              ✅ El auto que te recoge es este color - verifica antes de subir
            </Text>
          </View>
          <Text style={styles.detalleViaje}>
            De: {origen}
            {"\n"}A: {destino} - {distritoDestino}
          </Text>
          <View style={styles.cajaRef}>
            <Text style={styles.textoRef}>📍 DESTINO:</Text>
            <Text style={styles.textoRef2}>
              {destino} - {distritoDestino}
            </Text>
            <Text style={styles.textoRef2}>Pin en: {referenciaDestino}</Text>
            <TouchableOpacity
              style={styles.botonVerDestino}
              onPress={verDestinoEnMapa}
            >
              <Text style={styles.botonVerDestinoTexto}>
                VER PIN ROJO + RUTA
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.cajaJuego}>
            <Text style={styles.tituloJuego}>
              🎮 Oljier Game - {tituloNivel}
            </Text>
            <Text style={styles.subJuego}>
              {nivel === 1
                ? "Toca cualquier bola, 7 bolas para pasar"
                : nivel === 2
                  ? "Toca en orden O-L-J-I-E-R"
                  : nivel === 3
                    ? "Primero ALLHERE, luego OLJIER - 13 letras"
                    : "Mueve tu auto azul con las flechas, busca A-L-L-H-E-R-E en orden"}
            </Text>
            <Text style={styles.recordJuego}>
              ⭐ Tus puntos: {puntos} puntos
            </Text>
            <View style={styles.palabraArmada}>
              <Text style={styles.letraALL}>ALL</Text>
              <Text style={styles.letraHERE}>HERE</Text>
              <Text style={styles.palabraTexto}> {palabraActual}</Text>
            </View>
            <Text style={styles.siguienteLetra}>
              👆 Ahora toca:{" "}
              <Text style={{ fontSize: 24, color: "#FFB300" }}>
                {nivel === 4
                  ? indicePacman < 7
                    ? PALABRA_ALLHERE[indicePacman]
                    : "¡LISTO!"
                  : nivel === 1
                    ? "CUALQUIER BOLA"
                    : nivel === 2
                      ? PALABRA_OLJIER[indiceActual]
                      : [...PALABRA_ALLHERE, ...PALABRA_OLJIER][indiceActual] ||
                        "¡LISTO!"}
              </Text>
            </Text>
            <View style={styles.filaJuego}>
              <Text style={styles.puntosJuego}>Nivel: {nivel} / 4</Text>
              <Text style={styles.tiempoJuego}>Tiempo: {tiempoJuego}s</Text>
            </View>
            {!jugando && mensajeJuego === "" && (
              <TouchableOpacity
                style={styles.botonJuego}
                onPress={() => iniciarJuego()}
              >
                <Text style={styles.botonJuegoTexto}>
                  ▶ EMPEZAR NIVEL {nivel}
                </Text>
              </TouchableOpacity>
            )}
            {nivel !== 4 ? (
              <View style={styles.pistaJuego}>
                {letras.map((l) => (
                  <TouchableOpacity
                    key={l.id}
                    onPress={() => tocarLetra(l.id)}
                    style={[
                      styles.letraMovil,
                      {
                        left: `${l.x}%`,
                        top: l.y,
                        backgroundColor: l.acertada ? "#E0E0E0" : l.color,
                        opacity: l.acertada ? 0.3 : 1,
                      },
                    ]}
                  >
                    <Text style={styles.letraTexto}>{l.letra}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View>
                <View style={styles.laberinto}>
                  {LABERINTO.map((fila, y) => (
                    <View key={y} style={{ flexDirection: "row" }}>
                      {fila.map((celda, x) => {
                        const esAuto = posAuto.x === x && posAuto.y === y;
                        const letraAqui = letrasPacman.find(
                          (lp, idx) =>
                            lp.x === x && lp.y === y && idx === indicePacman,
                        );
                        const letraYa = letrasPacman.find(
                          (lp, idx) =>
                            lp.x === x && lp.y === y && idx < indicePacman,
                        );
                        return (
                          <View
                            key={x}
                            style={[
                              styles.celda,
                              {
                                backgroundColor:
                                  celda === 1 ? "#0A1A2F" : "#E3F2FD",
                              },
                            ]}
                          >
                            {esAuto && (
                              <View style={styles.autoPacman}>
                                <View style={styles.llantaPacman} />
                                <Text
                                  style={{
                                    fontSize: 10,
                                    fontWeight: "bold",
                                    color: "#fff",
                                  }}
                                >
                                  🚗
                                </Text>
                                <View style={styles.llantaPacman} />
                              </View>
                            )}
                            {!esAuto && letraAqui && (
                              <View style={styles.letraPacman}>
                                <Text
                                  style={{ fontWeight: "bold", color: "#000" }}
                                >
                                  {letraAqui.letra}
                                </Text>
                              </View>
                            )}
                            {!esAuto && letraYa && (
                              <Text style={{ color: "#aaa" }}>✓</Text>
                            )}
                          </View>
                        );
                      })}
                    </View>
                  ))}
                </View>
                <View style={styles.flechas}>
                  <TouchableOpacity
                    style={styles.flecha}
                    onPress={() => moverPacman(0, -1)}
                  >
                    <Text style={styles.flechaTexto}>⬆️</Text>
                  </TouchableOpacity>
                  <View style={{ flexDirection: "row", gap: 10 }}>
                    <TouchableOpacity
                      style={styles.flecha}
                      onPress={() => moverPacman(-1, 0)}
                    >
                      <Text style={styles.flechaTexto}>⬅️</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.flecha}
                      onPress={() => moverPacman(1, 0)}
                    >
                      <Text style={styles.flechaTexto}>➡️</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    style={styles.flecha}
                    onPress={() => moverPacman(0, 1)}
                  >
                    <Text style={styles.flechaTexto}>⬇️</Text>
                  </TouchableOpacity>
                </View>
                <Text
                  style={{ textAlign: "center", fontSize: 12, color: "#666" }}
                >
                  🚗 Auto azul, llantas amarillas - No choques con pared azul
                </Text>
              </View>
            )}
            {mensajeJuego !== "" && (
              <View>
                <Text style={styles.mensajeJuego}>{mensajeJuego}</Text>
                <TouchableOpacity
                  style={styles.botonJuego}
                  onPress={() => iniciarJuego(nivel)}
                >
                  <Text style={styles.botonJuegoTexto}>🔄 JUGAR OTRA VEZ</Text>
                </TouchableOpacity>
                {nivel < 4 && (
                  <TouchableOpacity
                    style={[styles.botonJuego, { backgroundColor: "#FFD700" }]}
                    onPress={() => iniciarJuego(nivel + 1)}
                  >
                    <Text style={[styles.botonJuegoTexto, { color: "#000" }]}>
                      ⏭️ SALTAR A NIVEL {nivel + 1}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
              {[1, 2, 3, 4].map((n) => (
                <TouchableOpacity
                  key={n}
                  onPress={() => iniciarJuego(n)}
                  style={{
                    flex: 1,
                    backgroundColor: nivel === n ? "#FFD700" : "#eee",
                    padding: 8,
                    borderRadius: 8,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                    NIVEL {n}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <TouchableOpacity
            style={styles.botonCompartir}
            onPress={compartirRuta}
          >
            <Text style={styles.botonCompartirTexto}>COMPARTIR MI RUTA</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.botonCalificar}
            onPress={terminarYCalificar}
          >
            <Text style={styles.botonCalificarTexto}>
              ⭐ YA LLEGUE - CALIFICAR TAXI
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.botonCancelar}
            onPress={cancelarViaje}
          >
            <Text style={styles.botonCancelarTexto}>✖ CANCELAR VIAJE</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
      <Modal visible={flotante} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.fondoFlotante}
        >
          <View style={styles.cajaFlotante}>
            <Text style={styles.tituloFlotante}>
              {editando === "origen" ? "Donde te recogen?" : "A donde vas?"}
            </Text>
            <Text style={{ color: "#FFD700", marginBottom: 8 }}>
              ⚠️ TOCA una opción - verifica que diga Av. La Molina, no Las
              Laderas
            </Text>
            {editando === "origen" ? (
              <>
                <TextInput
                  style={styles.inputReal}
                  autoFocus
                  autoCorrect={false}
                  placeholder={`Ej: Cualquier calle de ${ciudad}`}
                  placeholderTextColor="#888"
                  value={origen}
                  onChangeText={(t) => buscarSugerencias(t, true)}
                />
                {origen.trim().length < 2 &&
                  historial.map((h: any) => (
                    <TouchableOpacity
                      key={h.texto}
                      onPress={() =>
                        elegirOrigen({
                          lat: h.lat,
                          lon: h.lon,
                          nombre: h.texto,
                          distrito: h.distrito,
                        })
                      }
                      style={styles.sugerenciaHist}
                    >
                      <Text numberOfLines={1}>
                        🕒 {h.texto} - {h.distrito}
                      </Text>
                    </TouchableOpacity>
                  ))}
                {sugerenciasOrigen.map((item: any) => (
                  <TouchableOpacity
                    key={item.place_id}
                    onPress={() => elegirOrigen(item)}
                    style={styles.sugerencia}
                  >
                    <Text style={{ fontWeight: "bold" }}>{item.nombre}</Text>
                    <Text style={{ fontSize: 12, color: "#666" }}>
                      Distrito: {item.distrito}
                    </Text>
                  </TouchableOpacity>
                ))}
              </>
            ) : (
              <>
                <TextInput
                  style={styles.inputReal}
                  autoFocus
                  autoCorrect={false}
                  placeholder={`Ej: Ucal`}
                  placeholderTextColor="#888"
                  value={destino}
                  onChangeText={(t) => buscarSugerencias(t, false)}
                />
                {destino.trim().length < 2 &&
                  historial.map((h: any) => (
                    <TouchableOpacity
                      key={h.texto}
                      onPress={() =>
                        elegirDestino({
                          lat: h.lat,
                          lon: h.lon,
                          nombre: h.texto,
                          distrito: h.distrito,
                        })
                      }
                      style={styles.sugerenciaHist}
                    >
                      <Text numberOfLines={1}>
                        🕒 {h.texto} - {h.distrito}
                      </Text>
                    </TouchableOpacity>
                  ))}
                {sugerencias.map((item: any) => (
                  <TouchableOpacity
                    key={item.place_id}
                    onPress={() => elegirDestino(item)}
                    style={styles.sugerencia}
                  >
                    <Text style={{ fontWeight: "bold" }}>{item.nombre}</Text>
                    <Text style={{ fontSize: 12, color: "#666" }}>
                      {item.display_name || `Distrito: ${item.distrito}`}
                    </Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
            <TouchableOpacity
              style={styles.botonListo}
              onPress={cerrarFlotante}
            >
              <Text style={styles.botonListoTexto}>LISTO - VER EN MAPA</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      <Modal visible={mostrarCalificacion} transparent animationType="fade">
        <View style={styles.fondoModal}>
          <View style={styles.cajaModal}>
            <Text style={styles.tituloModal}>⭐ Califica a tu taxi</Text>
            <View style={{ alignItems: "center", marginBottom: 8 }}>
              {conductor.foto ? (
                <Image
                  source={conductor.foto}
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 35,
                    borderWidth: 3,
                    borderColor: "#FFD700",
                  }}
                />
              ) : (
                <View
                  style={{
                    width: 70,
                    height: 70,
                    borderRadius: 35,
                    backgroundColor: "#FFD700",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text style={{ fontSize: 24, fontWeight: "bold" }}>
                    {conductor.iniciales}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={{
                textAlign: "center",
                marginBottom: 5,
                fontWeight: "bold",
              }}
            >
              {conductor.nombre} - {conductor.auto} {conductor.placa} -{" "}
              {conductor.color}
            </Text>
            <Text
              style={{
                textAlign: "center",
                marginBottom: 5,
                fontWeight: "bold",
              }}
            >
              Pagaste: S/ {precioEconomico}
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                marginBottom: 10,
              }}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity key={n} onPress={() => setEstrellas(n)}>
                  <Text style={{ fontSize: 42 }}>
                    {n <= estrellas ? "⭐" : "☆"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text
              style={{
                textAlign: "center",
                marginBottom: 10,
                fontWeight: "bold",
              }}
            >
              {estrellas} estrellas
            </Text>
            <TextInput
              style={styles.inputComentario}
              placeholder="Escribe un comentario..."
              placeholderTextColor="#888"
              value={comentario}
              onChangeText={setComentario}
              multiline
            />
            <TouchableOpacity
              style={styles.botonListo}
              onPress={enviarCalificacion}
            >
              <Text style={styles.botonListoTexto}>ENVIAR CALIFICACIÓN</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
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
  logoReal: { width: 320, height: 320, borderRadius: 30 },
  logoChico: { width: 130, height: 65 },
  botonEntrar: {
    backgroundColor: "#FFD700",
    padding: 16,
    borderRadius: 14,
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
  botonEntrarTexto: { fontWeight: "bold", fontSize: 18, color: "#000" },
  container: { flex: 1, backgroundColor: "#0A1A2F" },
  header: {
    paddingTop: 40,
    paddingHorizontal: 15,
    paddingBottom: 5,
    backgroundColor: "#0A1A2F",
  },
  subHeader: { color: "#ccc", fontSize: 13, marginTop: 2, marginBottom: 8 },
  cartelMapa: {
    backgroundColor: "#fff",
    padding: 10,
    marginHorizontal: 10,
    marginBottom: 6,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#FFD700",
  },
  cartelTexto: { fontSize: 13, fontWeight: "bold", color: "#000" },
  mapa: { flex: 1 },
  mapaViaje: { height: 260, width: "100%" },
  botonGPS: {
    position: "absolute",
    top: 190,
    right: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    elevation: 5,
  },
  botonGPSTexto: { fontWeight: "bold", fontSize: 13 },
  panel: {
    backgroundColor: "#0A1A2F",
    padding: 12,
    paddingTop: 8,
    paddingBottom: 10,
    maxHeight: 380,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  inputFalso: {
    backgroundColor: "#fff",
    padding: 13,
    borderRadius: 12,
    marginBottom: 8,
  },
  textoInput: { fontSize: 15, color: "#000" },
  placeholder: { color: "#888" },
  distanciaPanel: {
    color: "#FFD700",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 6,
    fontWeight: "bold",
  },
  cajaPrecioUsuario: {
    backgroundColor: "#FFD700",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  precioUsuarioLabel: { fontWeight: "bold", fontSize: 12, color: "#000" },
  precioUsuario: { fontWeight: "bold", fontSize: 30, color: "#000" },
  precioUsuarioSub: { fontSize: 12, color: "#000" },
  precios: { flexDirection: "row", gap: 8, padding: 2 },
  cajaPrecio: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  tPrecio: { fontSize: 12, color: "#666" },
  precio: { fontSize: 16, fontWeight: "bold", color: "#000" },
  boton: {
    backgroundColor: "#FFD700",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  botonTexto: { fontWeight: "bold", fontSize: 16, color: "#000" },
  botonVerDestino: {
    backgroundColor: "#fff",
    padding: 11,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  botonVerDestinoTexto: { fontWeight: "bold", color: "#000", fontSize: 13 },
  fondoModal: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  cajaModal: { backgroundColor: "#fff", borderRadius: 15, padding: 15 },
  tituloModal: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  inputComentario: {
    backgroundColor: "#f0f0f0",
    padding: 12,
    borderRadius: 10,
    marginBottom: 12,
    minHeight: 60,
    color: "#000",
  },
  fondoFlotante: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  cajaFlotante: {
    backgroundColor: "#0A1A2F",
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 16,
    paddingBottom: 28,
  },
  tituloFlotante: {
    color: "#fff",
    fontSize: 19,
    fontWeight: "bold",
    marginBottom: 10,
  },
  inputReal: {
    backgroundColor: "#fff",
    color: "#000",
    padding: 14,
    borderRadius: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  sugerencia: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 8,
    marginBottom: 5,
  },
  sugerenciaHist: {
    backgroundColor: "#FFF8DC",
    padding: 12,
    borderRadius: 8,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  botonListo: {
    backgroundColor: "#FFD700",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  botonListoTexto: { fontWeight: "bold", fontSize: 16, color: "#000" },
  panelViaje: {
    flex: 1,
    backgroundColor: "#0A1A2F",
    padding: 14,
    paddingBottom: 28,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  tituloViaje: {
    color: "#FFD700",
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  conductorNombre: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  detalleViaje: {
    color: "#fff",
    textAlign: "center",
    marginBottom: 10,
    lineHeight: 20,
  },
  botonCompartir: {
    backgroundColor: "#fff",
    padding: 13,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  botonCompartirTexto: { fontWeight: "bold", color: "#000" },
  botonCalificar: {
    backgroundColor: "#FFD700",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 8,
  },
  botonCalificarTexto: { fontWeight: "bold", color: "#000", fontSize: 15 },
  botonCancelar: {
    backgroundColor: "#FF3B30",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  botonCancelarTexto: { fontWeight: "bold", color: "#fff", fontSize: 15 },
  cajaPrecioViaje: {
    backgroundColor: "#FFD700",
    borderRadius: 12,
    padding: 12,
    alignItems: "center",
    marginVertical: 10,
  },
  precioViajeLabel: { fontWeight: "bold", fontSize: 12, color: "#000" },
  precioViaje: { fontWeight: "bold", fontSize: 28, color: "#000" },
  distanciaViaje: { fontSize: 13, color: "#000" },
  cajaAuto: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  textoAuto: {
    fontSize: 15,
    color: "#000",
    fontWeight: "bold",
    marginBottom: 2,
  },
  cajaRef: {
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: "#00E5FF",
  },
  cajaRefChica: {
    backgroundColor: "#E3F2FD",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  textoRef: { fontWeight: "bold", fontSize: 13, color: "#000" },
  textoRef2: { fontSize: 14, color: "#000", marginVertical: 2 },
  cajaJuego: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 3,
    borderColor: "#FFD700",
  },
  tituloJuego: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
  },
  subJuego: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
    marginVertical: 5,
  },
  recordJuego: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
  },
  palabraArmada: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0A1A2F",
    padding: 10,
    borderRadius: 10,
    marginVertical: 6,
  },
  letraALL: { color: "#FFD700", fontWeight: "bold", fontSize: 20 },
  letraHERE: { color: "#00E5FF", fontWeight: "bold", fontSize: 20 },
  palabraTexto: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  siguienteLetra: {
    textAlign: "center",
    fontWeight: "bold",
    color: "#000",
    marginVertical: 4,
  },
  filaJuego: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 5,
  },
  puntosJuego: { fontWeight: "bold", fontSize: 16, color: "#000" },
  tiempoJuego: { fontWeight: "bold", fontSize: 16, color: "red" },
  botonJuego: {
    backgroundColor: "#00E5FF",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },
  botonJuegoTexto: { fontWeight: "bold", color: "#fff", fontSize: 15 },
  pistaJuego: {
    backgroundColor: "#E3F2FD",
    height: 210,
    borderRadius: 10,
    position: "relative",
    overflow: "hidden",
    marginTop: 5,
  },
  letraMovil: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#000",
    elevation: 5,
  },
  letraTexto: { color: "#fff", fontWeight: "bold", fontSize: 22 },
  mensajeJuego: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
    color: "#000",
    marginVertical: 8,
  },
  laberinto: {
    backgroundColor: "#0A1A2F",
    padding: 6,
    borderRadius: 10,
    marginTop: 5,
    alignSelf: "center",
  },
  celda: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0.5,
    borderColor: "#ccc",
  },
  autoPacman: {
    width: 24,
    height: 18,
    backgroundColor: "#1976D2",
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#000",
  },
  llantaPacman: {
    width: 6,
    height: 6,
    backgroundColor: "#FFD700",
    borderRadius: 3,
    position: "absolute",
    bottom: -2,
    left: 2,
  },
  letraPacman: {
    width: 22,
    height: 22,
    backgroundColor: "#FFD700",
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#000",
  },
  flechas: { alignItems: "center", marginTop: 8, gap: 6 },
  flecha: {
    backgroundColor: "#0A1A2F",
    width: 56,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  flechaTexto: { fontSize: 22 },
});
