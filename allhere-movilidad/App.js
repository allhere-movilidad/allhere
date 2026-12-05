// =======================================================
// ✅ ALLHERE v3.6 - MAPA REAL SIN ERRORES
// 1. SIN Google Maps, SIN llave, SIN pagar - OpenStreetMap con UrlTile
// 2. Cruce REAL con Overpass - no punto medio
// 3. Ya no se queda anclado - borra pin y ruta vieja antes de buscar
// =======================================================
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Polyline, UrlTile } from "react-native-maps";

let SpeechModule: any = null;
try { SpeechModule = require("expo-speech"); } catch (e) {}
let AudioModule: any = null;
try { AudioModule = require("expo-av").Audio; } catch (e) {}

const hablar = async (texto: string) => {
  try {
    if (!SpeechModule) return;
    if (SpeechModule.stop) SpeechModule.stop();
    SpeechModule.speak(texto, { language: "es", rate: 0.95, pitch: 1.0 });
  } catch (e) {}
};

const BLUE = "#0B2FA0";
const YELLOW = "#FFD400";
const GREEN_LIGHT = "#A5D61A";
const YAPE = "#742BE8";

// URL de mapa gratis OpenStreetMap - NO necesita llave
const OSM_TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const OSM_TILES_2 = "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png";

const CIUDADES: any[] = [
  { nombre: "Mi GPS", pais: "Perú", lat: null, lon: null, real: true, icono: "📍" },
  { nombre: "Lima", pais: "Perú", lat: -12.0464, lon: -77.0428, direccion: "Plaza Mayor, Lima, Perú", icono: "🏙️", ejemplos: ["Plaza Mayor Lima", "Mall Puruchuco", "Parque de la Exposición"] },
  { nombre: "Arequipa", pais: "Perú", lat: -16.409, lon: -71.5375, direccion: "Plaza de Armas, Arequipa, Perú", icono: "🌋", ejemplos: ["Plaza de Armas Arequipa"] },
  { nombre: "Trujillo", pais: "Perú", lat: -8.1116, lon: -79.0288, direccion: "Plaza de Armas, Trujillo, Perú", icono: "🏛️", ejemplos: ["Plaza de Armas Trujillo"] },
  { nombre: "Cusco", pais: "Perú", lat: -13.5319, lon: -71.9675, direccion: "Plaza de Armas, Cusco, Perú", icono: "🏔️", ejemplos: ["Plaza de Armas Cusco"] },
  { nombre: "Chiclayo", pais: "Perú", lat: -6.7714, lon: -79.8409, direccion: "Parque Principal, Chiclayo, Perú", icono: "🌴", ejemplos: ["Parque Principal Chiclayo"] },
  { nombre: "Piura", pais: "Perú", lat: -5.1945, lon: -80.6328, direccion: "Plaza de Armas, Piura, Perú", icono: "☀️", ejemplos: ["Plaza de Armas Piura"] },
  { nombre: "Huancayo", pais: "Perú", lat: -12.0651, lon: -75.2049, direccion: "Plaza Constitución, Huancayo, Perú", icono: "🏔️", ejemplos: ["Plaza Constitución Huancayo"] },
  { nombre: "Tacna", pais: "Perú", lat: -18.0147, lon: -70.2536, direccion: "Paseo Cívico, Tacna, Perú", icono: "🇵🇪", ejemplos: ["Paseo Cívico Tacna"] },
  { nombre: "Ica", pais: "Perú", lat: -14.0678, lon: -75.7286, direccion: "Plaza de Armas, Ica, Perú", icono: "🏜️", ejemplos: ["Plaza de Armas Ica"] },
];

const HISTORIAL_INICIAL: any[] = [
  { nombre: "Institución Educativa 1244 Micaela Bastidas", sub: "Comercial, Ate", display_name: "Institución Educativa 1244 Micaela Bastidas, Comercial, Ate, Lima, Perú", lat: "-12.0655", lon: "-76.9365", place_id: "hist-1244", esHist: true },
  { nombre: "Hospital Jorge Voto Bernales Corpancho", sub: "Carretera Central, Santa Anita", display_name: "Hospital Jorge Voto Bernales Corpancho, Carretera Central, Santa Anita, Lima, Perú", lat: "-12.0435", lon: "-76.9615", place_id: "hist-hospital", esHist: true },
];

const DESTINOS_FIJOS = [
  { place_id: "fijo-puruchuco", display_name: "Mall Aventura Puruchuco, Av. Javier Prado Este, Ate, Lima, Perú", lat: "-12.0562", lon: "-76.9688", fijo: true, claves: ["puruchuco", "mall aventura"] },
  { place_id: "fijo-cruz-sur", display_name: "Transportes Cruz del Sur, Av. Javier Prado Este 1109, La Victoria, Lima, Perú", lat: "-12.0865", lon: "-77.0135", fijo: true, claves: ["cruz del sur", "cruz"] },
  { place_id: "fijo-exposicion", display_name: "Parque de la Exposición, Av. 28 de Julio, Lima, Perú", lat: "-12.0615", lon: "-77.0365", fijo: true, claves: ["exposicion", "exposición", "parque de la exposicion"] },
];

function decodePolyline(str: string) {
  let index = 0, lat = 0, lng = 0, coords: any[] = [];
  while (index < str.length) {
    let b, shift = 0, result = 0;
    do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1; lat += dlat;
    shift = 0; result = 0;
    do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1; lng += dlng;
    coords.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return coords;
}
function distanciaKm(a: any, b: any) {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos((a.latitude * Math.PI) / 180) * Math.cos((b.latitude * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x))).toFixed(1).replace(".", ",");
}
function distMetros(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const INICIO_TEMP = { latitude: -12.0965, longitude: -77.0337 };

export default function App() {
  const [step, setStep] = useState("home");
  const [myLoc, setMyLoc] = useState(INICIO_TEMP);
  const [myAddress, setMyAddress] = useState("Ubicándote con GPS...");
  const [gpsListo, setGpsListo] = useState(false);
  const [destText, setDestText] = useState("");
  const [destFinal, setDestFinal] = useState("");
  const [destCoord, setDestCoord] = useState<any>(null);
  const [routeCoords, setRouteCoords] = useState<any[]>([]);
  const [distanceKm, setDistanceKm] = useState("");
  const [durationMin, setDurationMin] = useState("15");
  const [sugerencias, setSugerencias] = useState<any[]>([]);
  const [buscandoSug, setBuscandoSug] = useState(false);
  const [mensajeBusqueda, setMensajeBusqueda] = useState("");
  const [tipoViaje, setTipoViaje] = useState("Viaje");
  const [precioViaje, setPrecioViaje] = useState("21,90");
  const [precioConfort, setPrecioConfort] = useState("26,20");
  const [precioPlus, setPrecioPlus] = useState("24,10");
  const [miOferta, setMiOferta] = useState("21,90");
  const [timer, setTimer] = useState(119);
  const [sonidoOn, setSonidoOn] = useState(true);
  const [ciudadSimulada, setCiudadSimulada] = useState<any>(CIUDADES[0]);
  const [siguiendoMapa, setSiguiendoMapa] = useState(true);
  const [busquedaId, setBusquedaId] = useState(0);

  const mapRef = useRef<any>(null);
  const timeoutRef = useRef<any>(null);
  const ultimaDireccionRef = useRef("");
  const gpsRealRef = useRef(INICIO_TEMP);
  const yaSonoInicio = useRef(false);

  // ===== CENTRAR SIN ANCLARSE =====
  const centrarEn = (coord: any, zoom = 0.008) => {
    setTimeout(() => {
      mapRef.current?.animateToRegion({ ...coord, latitudeDelta: zoom, longitudeDelta: zoom }, 600);
    }, 250);
  };
  const forzarCentrar = (coord: any, zoom = 0.008) => {
    setSiguiendoMapa(true);
    centrarEn(coord, zoom);
  };

  // ===== LIMPIAR TODO ANTES DE NUEVA BÚSQUEDA - CLAVE PARA NO ANCLAR =====
  const limpiarDestinoAnterior = () => {
    setDestCoord(null);
    setRouteCoords([]);
    setDistanceKm("");
    setDestFinal("");
    setSugerencias([]);
    setMensajeBusqueda("");
  };

  useEffect(() => {
    if (!yaSonoInicio.current && sonidoOn) {
      yaSonoInicio.current = true;
      setTimeout(() => hablar("Bienvenido a Allhere. ¿A dónde vamos hoy?"), 800);
    }
  }, []);

  const actualizarDireccion = async (coord: any) => {
    try {
      let rev: any = await Location.reverseGeocodeAsync(coord);
      if (rev && rev[0]) {
        const r = rev[0];
        const calle = r.street ? r.street + (r.streetNumber ? " " + r.streetNumber : "") : "";
        const distrito = r.district || r.city || "";
        const ciudad = r.city || "";
        const full = `${calle ? calle + ", " : ""}${distrito ? distrito + ", " : ""}${ciudad}`.replace(/,\s*$/, "");
        if (full && full !== ultimaDireccionRef.current) {
          ultimaDireccionRef.current = full;
          setMyAddress(full);
        }
      }
    } catch (e) {}
  };

  const cambiarCiudad = async (ciudad: any) => {
    limpiarDestinoAnterior();
    setCiudadSimulada(ciudad);
    setDestText("");
    setStep("home");
    if (ciudad.real) {
      const c = gpsRealRef.current;
      setMyLoc(c);
      forzarCentrar(c, 0.008);
      await actualizarDireccion(c);
      return;
    }
    const c = { latitude: ciudad.lat, longitude: ciudad.lon };
    setMyLoc(c);
    setGpsListo(true);
    setMyAddress(ciudad.direccion);
    ultimaDireccionRef.current = ciudad.direccion;
    forzarCentrar(c, 0.02);
  };

  useEffect(() => {
    let sub: any = null;
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;
      let loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const c = { latitude: loc.coords.latitude, longitude: loc.coords.longitude };
      gpsRealRef.current = c;
      if (ciudadSimulada.real) {
        setMyLoc(c);
        setGpsListo(true);
        centrarEn(c);
        actualizarDireccion(c);
      }
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 2000, distanceInterval: 5 },
        (pos) => {
          const nc = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          gpsRealRef.current = nc;
          if (ciudadSimulada.real) {
            setMyLoc(nc);
            setGpsListo(true);
            // Solo sigue si el usuario no está buscando destino
            if (siguiendoMapa && !destCoord) {
              mapRef.current?.animateToRegion({ ...nc, latitudeDelta: 0.008, longitudeDelta: 0.008 }, 500);
            }
          }
        }
      );
    })();
    return () => { if (sub) sub.remove(); };
  }, []);

  // ===== BÚSQUEDA =====
  const ciudadParaBuscar = () => {
    if (ciudadSimulada.real) return "Lima, Perú";
    return `${ciudadSimulada.nombre}, ${ciudadSimulada.pais}`;
  };

  const buscarEnNominatim = async (query: string, conVista = true) => {
    try {
      // viewbox alrededor de mi ubicación para que no te mande a otro país
      const vb = conVista ? `&viewbox=${myLoc.longitude - 0.3},${myLoc.latitude + 0.3},${myLoc.longitude + 0.3},${myLoc.latitude - 0.3}&bounded=1` : "";
      const esPeru = ciudadSimulada.pais === "Perú" || ciudadSimulada.real;
      const cc = esPeru ? "&countrycodes=pe" : "";
      const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=15&addressdetails=1&accept-language=es${cc}${vb}`;
      const res = await fetch(url, { headers: { "User-Agent": "Allhere-App" } });
      const j = await res.json();
      // FILTRO: si está a más de 80km, no es el lugar que buscas, descártalo
      return j.filter((it: any) => distMetros(myLoc.latitude, myLoc.longitude, parseFloat(it.lat), parseFloat(it.lon)) < 80000);
    } catch (e) { return []; }
  };

  const buscarEnPhoton = async (query: string) => {
    try {
      const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10&lang=es&lat=${myLoc.latitude}&lon=${myLoc.longitude}`;
      const res = await fetch(url);
      const j = await res.json();
      const feats = j.features || [];
      return feats.map((f: any) => {
        const p = f.properties || {};
        const nombre = [p.name, p.street, p.city, p.state, p.country].filter(Boolean).join(", ");
        return { display_name: nombre || query, lat: String(f.geometry.coordinates[1]), lon: String(f.geometry.coordinates[0]), place_id: "photon-" + (p.osm_id || Math.random()) };
      }).filter((it: any) => distMetros(myLoc.latitude, myLoc.longitude, parseFloat(it.lat), parseFloat(it.lon)) < 80000);
    } catch (e) { return []; }
  };

  // ===== CRUCE REAL CON OVERPASS - NO PUNTO MEDIO =====
  const buscarCruceReal = async (textoOriginal: string) => {
    try {
      const partes = textoOriginal.toLowerCase().split(/\s+con\s+|\s+y\s+|\s*,\s*/).map((p: string) => p.trim()).filter((p: string) => p.length > 3);
      if (partes.length < 2) return null;
      const calleA = partes[0].replace(/^(calle|av|avenida|jr|jiron)\s+/i, "").trim();
      const calleB = partes[1].replace(/^(calle|av|avenida|jr|jiron)\s+/i, "").trim();
      const ciudad = ciudadParaBuscar();

      // 1. Intentar directo: "Calle A y Calle B"
      let directo = await buscarEnNominatim(`${partes[0]} y ${partes[1]}, ${ciudad}`, false);
      if (directo && directo[0]) return { ...directo[0], display_name: `Cruce: ${partes[0]} con ${partes[1]}, ${ciudad}`, esCruce: true };

      // 2. Overpass: buscar geometría de las 2 calles y encontrar donde se cruzan de verdad
      const queryOverpass = `[out:json][timeout:15];
        (
          way["name"~"${calleA}",i](around:15000,${myLoc.latitude},${myLoc.longitude});
          way["name"~"${calleB}",i](around:15000,${myLoc.latitude},${myLoc.longitude});
        );
        out geom;`;
      const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: queryOverpass, headers: { "Content-Type": "text/plain" } });
      const j = await res.json();
      const ways = j.elements || [];
      const waysA = ways.filter((w: any) => (w.tags?.name || "").toLowerCase().includes(calleA));
      const waysB = ways.filter((w: any) => (w.tags?.name || "").toLowerCase().includes(calleB));
      let mejor: any = null;
      let mejorDist = 999999;
      for (const wa of waysA) {
        for (const wb of waysB) {
          for (const pa of (wa.geometry || [])) {
            for (const pb of (wb.geometry || [])) {
              const d = distMetros(pa.lat, pa.lon, pb.lat, pb.lon);
              if (d < mejorDist) {
                mejorDist = d;
                mejor = { lat: (pa.lat + pb.lat) / 2, lon: (pa.lon + pb.lon) / 2 };
              }
            }
          }
        }
      }
      // Si las 2 calles se acercan a menos de 150m, ese ES el cruce real
      if (mejor && mejorDist < 150) {
        return { display_name: `Cruce: ${partes[0]} con ${partes[1]}, ${ciudad}`, lat: String(mejor.lat), lon: String(mejor.lon), place_id: "cruce-real-" + Date.now(), esCruce: true };
      }

      // 3. Fallback: usar la primera calle cerca de mi ubicación
      const res1 = await buscarEnNominatim(partes[0] + ", " + ciudad);
      if (res1 && res1[0]) return { ...res1[0], display_name: `${partes[0]} (cerca del cruce con ${partes[1]}), ${ciudad}`, esCruce: true };
      return null;
    } catch (e) { return null; }
  };

  const buscarSugerencias = (texto: string) => {
    setDestText(texto);
    setMensajeBusqueda("");
    const miId = busquedaId + 1;
    setBusquedaId(miId);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (texto.trim().length < 2) { setSugerencias([]); return; }
    setBuscandoSug(true);
    timeoutRef.current = setTimeout(async () => {
      try {
        const limpio = texto.trim().toLowerCase();
        const esCruce = limpio.includes(" con ") || limpio.includes(" y ");
        const histCoincide = HISTORIAL_INICIAL.filter((h: any) => h.nombre.toLowerCase().includes(limpio)).map((h: any) => ({ ...h, km: distanciaKm(myLoc, { latitude: parseFloat(h.lat), longitude: parseFloat(h.lon) }), _puntos: 900 }));
        const fijosCoinciden = DESTINOS_FIJOS.filter((f: any) => f.claves.some((clave: string) => limpio.includes(clave) || limpio.includes(clave.replace("ó", "o")))).map((f: any) => ({ ...f, km: distanciaKm(myLoc, { latitude: parseFloat(f.lat), longitude: parseFloat(f.lon) }), _puntos: 1000 }));
        let cruce: any = null;
        if (esCruce) cruce = await buscarCruceReal(texto);
        let json: any[] = [];
        if (!esCruce) {
          json = await buscarEnNominatim(texto + ", " + ciudadParaBuscar());
          if (!json || json.length === 0) json = await buscarEnNominatim(texto, false);
        }
        let photon: any[] = [];
        if ((!json || json.length === 0) && !cruce) photon = await buscarEnPhoton(texto + " " + ciudadParaBuscar());
        const todosRaw = [...(json || []), ...photon];
        const conPuntaje = todosRaw.map((it: any) => {
          const nombre = (it.display_name || "").toLowerCase();
          const kmNum = parseFloat(distanciaKm(myLoc, { latitude: parseFloat(it.lat), longitude: parseFloat(it.lon) }).replace(",", "."));
          let puntos = 0;
          texto.toLowerCase().split(" ").filter((p: string) => p.length > 2).forEach((palabra: string) => { if (nombre.includes(palabra)) puntos += 80; });
          puntos -= kmNum * 0.2;
          return { ...it, km: kmNum.toFixed(1).replace(".", ","), _puntos: puntos };
        });
        const todos = [...fijosCoinciden, ...histCoincide, ...(cruce ? [{ ...cruce, km: distanciaKm(myLoc, { latitude: parseFloat(cruce.lat), longitude: parseFloat(cruce.lon) }), _puntos: 1100 }] : []), ...conPuntaje];
        todos.sort((a: any, b: any) => b._puntos - a._puntos);
        const vistos = new Set();
        const unicos = todos.filter((it: any) => {
          const k = (it.display_name || it.nombre).split(",")[0].toLowerCase();
          if (vistos.has(k)) return false; vistos.add(k); return true;
        });
        // No mostrar resultados viejos si el usuario ya escribió otra cosa
        if (miId !== busquedaId + 0 && texto !== destText) return;
        setSugerencias(unicos.slice(0, 10));
        if (unicos.length === 0) setMensajeBusqueda("No encontré exacto, toca 'Usar tu texto como destino' y te llevo al cruce aproximado.");
      } catch (e) { setSugerencias([]); }
      setBuscandoSug(false);
    }, 350);
  };

  const elegirSugerencia = async (item: any) => {
    Keyboard.dismiss();
    // 🔥 CLAVE: borrar TODO lo viejo ANTES de poner lo nuevo
    const idActual = Date.now();
    limpiarDestinoAnterior();
    setSugerencias([]);
    const found = { latitude: parseFloat(item.lat), longitude: parseFloat(item.lon) };
    // Validar que no esté en otro país por error
    if (distMetros(myLoc.latitude, myLoc.longitude, found.latitude, found.longitude) > 80000) {
      setMensajeBusqueda("Ese lugar está muy lejos, parece que no es en tu ciudad. Intenta con más detalle.");
      return;
    }
    const nombreFinal = item.display_name || item.nombre;
    setDestFinal(nombreFinal);
    setDestText(nombreFinal.split(",").slice(0, 2).join(","));
    setDestCoord(found);
    setSiguiendoMapa(false);
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${myLoc.longitude},${myLoc.latitude};${found.longitude},${found.latitude}?overview=full&geometries=polyline`;
      const rres = await fetch(url);
      const rjson = await rres.json();
      if (rjson.routes && rjson.routes[0]) {
        const r = rjson.routes[0];
        setRouteCoords(decodePolyline(r.geometry));
        const km = r.distance / 1000;
        setDistanceKm(km.toFixed(1));
        setDurationMin(String(Math.ceil(r.duration / 60)));
        const base = 8 + km * 0.85;
        setPrecioViaje(base.toFixed(2).replace(".", ","));
        setPrecioConfort((base * 1.2).toFixed(2).replace(".", ","));
        setPrecioPlus((base * 1.1).toFixed(2).replace(".", ","));
        setMiOferta(base.toFixed(2).replace(".", ","));
      } else {
        setDistanceKm(distanciaKm(myLoc, found));
        setDurationMin("15");
      }
      setStep("elegir");
      // Mover mapa al destino NUEVO, no al viejo
      setTimeout(() => {
        mapRef.current?.fitToCoordinates([myLoc, found], { edgePadding: { top: 40, right: 40, bottom: 300, left: 40 }, animated: true });
      }, 600);
    } catch (e) { setStep("elegir"); }
  };

  const usarTextoComoDestino = async () => {
    const texto = destText.trim();
    if (!texto) return;
    Keyboard.dismiss();
    if (texto.toLowerCase().includes(" con ") || texto.toLowerCase().includes(" y ")) {
      const cruce = await buscarCruceReal(texto);
      if (cruce) { elegirSugerencia(cruce); return; }
    }
    const res = await buscarEnPhoton(texto + " " + ciudadParaBuscar());
    if (res && res[0]) { elegirSugerencia(res[0]); return; }
    const res2 = await buscarEnNominatim(texto + ", " + ciudadParaBuscar());
    if (res2 && res2[0]) { elegirSugerencia(res2[0]); return; }
    setMensajeBusqueda(`No encontré "${texto}" exacto. Intenta solo la calle principal, ej: Calle los jazmines, Los Olivos.`);
  };

  // ===== MAPA REAL - 1 SOLO COMPONENTE =====
  const MapaReal = ({ altura = 200, mostrarRuta = false, mostrarDestino = true }: any) => (
    <View style={{ height: altura, borderRadius: 14, overflow: "hidden", borderWidth: 2, borderColor: BLUE, marginTop: 10 }}>
      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        initialRegion={{ ...myLoc, latitudeDelta: 0.008, longitudeDelta: 0.008 }}
        showsUserLocation={true}
        showsMyLocationButton={true}
        showsCompass={true}
        showsScale={true}
        onPanDrag={() => setSiguiendoMapa(false)}
      >
        {/* Tiles reales de OpenStreetMap - sin llave */}
        <UrlTile urlTemplate={OSM_TILES} maximumZ={19} flipY={false} />
        <UrlTile urlTemplate={OSM_TILES_2} maximumZ={19} flipY={false} />
        <Marker coordinate={myLoc} anchor={{ x: 0.5, y: 0.5 }}>
          <View style={{ alignItems: "center" }}>
            <View style={{ backgroundColor: "#fff", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: BLUE }}>
              <Text style={{ fontWeight: "900", fontSize: 11, color: BLUE }}>📍 Tú • EN VIVO</Text>
            </View>
            <View style={{ backgroundColor: BLUE, width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "#fff", marginTop: 2 }}>
              <Text style={{ fontSize: 24 }}>🧍</Text>
            </View>
          </View>
        </Marker>
        {mostrarDestino && destCoord && (
          <Marker coordinate={destCoord} pinColor="green">
            <Text style={{ fontSize: 32 }}>📍</Text>
          </Marker>
        )}
        {mostrarRuta && routeCoords.length > 0 && <Polyline coordinates={routeCoords} strokeColor={BLUE} strokeWidth={5} />}
      </MapView>
      <TouchableOpacity onPress={() => forzarCentrar(myLoc, 0.008)} style={{ position: "absolute", bottom: 8, right: 8, backgroundColor: BLUE, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 }}>
        <Text style={{ color: "#fff", fontWeight: "900", fontSize: 11 }}>◎ Centrar en mí • {siguiendoMapa ? "Siguiendo" : "Toca para seguir"}</Text>
      </TouchableOpacity>
      <View style={{ position: "absolute", top: 8, left: 8, backgroundColor: "#fff", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, borderWidth: 1, borderColor: BLUE }}>
        <Text style={{ fontSize: 11, fontWeight: "900", color: BLUE }}>{gpsListo ? "🟢 GPS EN VIVO • Calles reales OSM" : "🟡 Ubicando GPS..."}</Text>
      </View>
    </View>
  );

  const PestañasCiudades = () => (
    <View style={{ backgroundColor: "#fff", borderRadius: 12, paddingVertical: 8, paddingHorizontal: 6, elevation: 4, marginTop: 8 }}>
      <Text style={{ fontWeight: "900", color: BLUE, fontSize: 11, paddingHorizontal: 4 }}>🧪 CIUDADES • Estás en: {ciudadSimulada.real ? "Mi GPS real" : `${ciudadSimulada.nombre}, ${ciudadSimulada.pais}`}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6 }}>
        <View style={{ flexDirection: "row" }}>
          {CIUDADES.map((c: any, i: number) => {
            const activo = ciudadSimulada.nombre === c.nombre;
            return (
              <TouchableOpacity key={i} onPress={() => cambiarCiudad(c)} style={{ backgroundColor: activo ? BLUE : c.real ? YELLOW : "#F0F0F0", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16, marginRight: 6, borderWidth: 1, borderColor: BLUE }}>
                <Text style={{ fontWeight: "900", fontSize: 12, color: activo ? "#fff" : BLUE }}>{c.icono} {c.nombre}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  useEffect(() => {
    if (step !== "buscando") return;
    const t = setInterval(() => setTimer((p) => Math.max(0, p - 1)), 1000);
    return () => clearInterval(t);
  }, [step]);
  const fmtTimer = () => `${Math.floor(timer / 60)}:${String(timer % 60).padStart(2, "0")}`;
  const precioActual = tipoViaje === "Viaje" ? miOferta : tipoViaje === "Confort" ? precioConfort : precioPlus;

  if (step === "home") return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={{ flex: 1 }}>
        <MapView ref={mapRef} style={{ flex: 1 }} initialRegion={{ ...INICIO_TEMP, latitudeDelta: 0.008, longitudeDelta: 0.008 }} showsUserLocation={true} onPanDrag={() => setSiguiendoMapa(false)}>
          <UrlTile urlTemplate={OSM_TILES} maximumZ={19} flipY={false} />
          <Marker coordinate={myLoc} anchor={{ x: 0.5, y: 0.5 }}>
            <View style={{ alignItems: "center" }}>
              <View style={{ backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 2, borderColor: BLUE, maxWidth: 260 }}>
                <Text style={{ fontWeight: "900", fontSize: 12, color: BLUE }}>📍 {ciudadSimulada.real ? "Mi ubicación" : `Simulando en ${ciudadSimulada.nombre}`} {gpsListo ? "• EN VIVO" : "• Ubicando..."}</Text>
                <Text style={{ fontSize: 11 }}>{myAddress}</Text>
              </View>
              <View style={{ backgroundColor: BLUE, width: 46, height: 46, borderRadius: 23, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "#fff", marginTop: 4 }}>
                <Text style={{ fontSize: 28 }}>🧍</Text>
              </View>
            </View>
          </Marker>
        </MapView>
      </View>
      <View style={{ position: "absolute", top: 12, left: 12, right: 12 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ backgroundColor: BLUE, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 20 }}><Text style={{ color: YELLOW, fontWeight: "900", fontSize: 14 }}>ALLHERE</Text></View>
          <TouchableOpacity onPress={() => { const n = !sonidoOn; setSonidoOn(n); if (n) hablar("Bienvenido a Allhere"); }} style={{ backgroundColor: sonidoOn ? YELLOW : "#DDD", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: BLUE }}>
            <Text style={{ fontWeight: "900", fontSize: 12, color: BLUE }}>{sonidoOn ? "🔊 Mi voz ON" : "🔇 Audio OFF"}</Text>
          </TouchableOpacity>
        </View>
        <PestañasCiudades />
        <TouchableOpacity onPress={() => setStep("ruta")} style={{ backgroundColor: "#fff", borderRadius: 16, padding: 14, marginTop: 10, flexDirection: "row", alignItems: "center", borderWidth: 2, borderColor: BLUE }}>
          <Text style={{ fontSize: 20 }}>🔍</Text><Text style={{ fontSize: 17, marginLeft: 10, color: "#555" }}>¿A dónde y por cuánto? • Allhere</Text>
        </TouchableOpacity>
        <View style={{ backgroundColor: "#fff", borderRadius: 16, padding: 12, marginTop: 8 }}>
          <Text style={{ fontSize: 11, color: BLUE, fontWeight: "900" }}>TU UBICACIÓN {ciudadSimulada.real ? "REAL" : "SIMULADA"} AHORA:</Text>
          <Text style={{ fontWeight: "700", marginTop: 2 }}>{myAddress}</Text>
          <Text style={{ fontSize: 11, fontWeight: "900", color: BLUE, marginTop: 8 }}>🕒 RUTAS EXISTENTES • Toca una y va directo:</Text>
          {HISTORIAL_INICIAL.map((h, i) => (
            <TouchableOpacity key={i} onPress={() => elegirSugerencia(h)} style={{ flexDirection: "row", paddingVertical: 10, alignItems: "center", borderTopWidth: 1, borderTopColor: "#EEE", marginTop: 6, backgroundColor: "#FFF8E1", borderRadius: 10, paddingHorizontal: 6 }}>
              <Text style={{ fontSize: 18 }}>🕒</Text><View style={{ marginLeft: 10, flex: 1 }}><Text style={{ fontWeight: "700" }} numberOfLines={1}>{h.nombre}</Text><Text style={{ color: "#777", fontSize: 12 }}>{h.sub} • Toca para ir directo →</Text></View><Text style={{ color: BLUE, fontWeight: "900", fontSize: 16 }}>→</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  if (step === "ruta") return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={{ flex: 1, backgroundColor: "#fff", padding: 16, paddingTop: 40 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontSize: 20, fontWeight: "900" }}>Introduce tu ruta</Text>
          <Text style={{ fontWeight: "900", color: BLUE }}>ALLHERE</Text>
        </View>
        <TouchableOpacity onPress={() => setStep("home")} style={{ alignSelf: "flex-end", marginTop: 6 }}><Text style={{ fontSize: 22 }}>✕</Text></TouchableOpacity>
        <MapaReal altura={200} />
        <Text style={{ fontSize: 11, color: BLUE, fontWeight: "700", marginTop: 4 }}>🗺️ Mapa en vivo OSM • Calles reales • Sin llave, sin pagar</Text>
        <PestañasCiudades />
        <View style={{ backgroundColor: "#EEF2FF", borderRadius: 12, padding: 12, marginTop: 12, borderWidth: 1, borderColor: BLUE }}>
          <Text style={{ color: BLUE, fontSize: 11, fontWeight: "900" }}>De • {ciudadSimulada.real ? "TU UBICACIÓN REAL EN VIVO" : `SIMULANDO EN ${ciudadSimulada.nombre.toUpperCase()}`} {gpsListo ? "🟢" : "🟡"}</Text>
          <Text style={{ fontWeight: "700", fontSize: 15 }}>{myAddress}</Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: "#F0F0F0", borderRadius: 14, padding: 12, borderWidth: 2, borderColor: BLUE, marginTop: 12 }}>
          <Text style={{ fontSize: 20 }}>🔍</Text><Text style={{ marginLeft: 6, fontWeight: "700" }}>A </Text>
          <TextInput style={{ flex: 1, fontSize: 17 }} placeholder="Ej: Calle los jazmines con Av. Los próceres" value={destText} onChangeText={buscarSugerencias} autoFocus returnKeyType="search" onSubmitEditing={usarTextoComoDestino} />
          {destText !== "" && (<TouchableOpacity onPress={() => { setDestText(""); setSugerencias([]); setMensajeBusqueda(""); limpiarDestinoAnterior(); }}><Text style={{ fontSize: 18 }}>✕</Text></TouchableOpacity>)}
          <Text style={{ fontSize: 20 }}>📍</Text>
        </View>
        <Text style={{ fontSize: 11, color: "#777", marginTop: 4 }}>💡 Puedes escribir cruce: "Calle los jazmines con Av. Los próceres" o solo "Calle los jazmines, Los Olivos"</Text>
        {buscandoSug && <Text style={{ marginTop: 12, color: BLUE }}>🌍 Buscando calles reales cerca de ti...</Text>}
        {mensajeBusqueda !== "" && <Text style={{ marginTop: 8, color: BLUE, fontSize: 12 }}>{mensajeBusqueda}</Text>}
        <FlatList style={{ marginTop: 12 }} data={destText.trim().length >= 2 ? sugerencias : HISTORIAL_INICIAL} keyExtractor={(item: any, i) => item.place_id ? String(item.place_id) : "h" + i}
          ListEmptyComponent={destText.trim().length >= 2 && !buscandoSug ? (
            <View style={{ alignItems: "center", marginTop: 20 }}>
              <Text style={{ textAlign: "center", color: "#888" }}>No encontré exacto, pero puedo llevarte al cruce aproximado.</Text>
              <TouchableOpacity onPress={usarTextoComoDestino} style={{ backgroundColor: YELLOW, padding: 12, borderRadius: 12, marginTop: 10, borderWidth: 1, borderColor: BLUE }}>
                <Text style={{ fontWeight: "900", color: BLUE }}>Usar "{destText}" como destino →</Text>
              </TouchableOpacity>
            </View>
          ) : null}
          renderItem={({ item }: any) => (
            <TouchableOpacity onPress={() => elegirSugerencia(item)} style={{ flexDirection: "row", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#EEE", alignItems: "center", backgroundColor: item.fijo || item.esHist || item.esCruce ? "#FFF8E1" : "#fff", paddingHorizontal: 6, borderRadius: 8 }}>
              <Text style={{ fontSize: 20 }}>{item.esHist ? "🕒" : item.esCruce ? "🚦" : "📍"}</Text>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={{ fontWeight: "700" }}>{item.esHist ? item.nombre : item.display_name.split(",").slice(0, 3).join(",")}</Text>
                <Text style={{ color: "#777", fontSize: 12 }}>{item.esHist ? item.sub : item.display_name.split(",").slice(3, 5).join(",")}</Text>
                {(item.esCruce) && <Text style={{ color: BLUE, fontSize: 11, fontWeight: "900" }}>✅ Cruce real • Toca y sale mapa + ruta</Text>}
              </View>
              <Text style={{ color: BLUE, fontWeight: "900" }}>→</Text>
            </TouchableOpacity>
          )}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );

  if (step === "elegir") return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={{ flex: 1 }}>
        <MapView ref={mapRef} style={{ flex: 1 }} initialRegion={{ ...myLoc, latitudeDelta: 0.08, longitudeDelta: 0.08 }}>
          <UrlTile urlTemplate={OSM_TILES} maximumZ={19} flipY={false} />
          {destCoord && <Marker coordinate={destCoord}><Text style={{ fontSize: 32 }}>📍</Text></Marker>}
          <Marker coordinate={myLoc}><Text style={{ fontSize: 32 }}>🧍</Text></Marker>
          {routeCoords.length > 0 && <Polyline coordinates={routeCoords} strokeColor={BLUE} strokeWidth={5} />}
        </MapView>
      </View>
      <View style={{ backgroundColor: "#fff", padding: 16, borderTopLeftRadius: 20, borderTopRightRadius: 20, elevation: 5 }}>
        <TouchableOpacity onPress={() => { limpiarDestinoAnterior(); setStep("ruta"); }}><Text style={{ color: BLUE, fontWeight: "900" }}>← Cambiar destino</Text></TouchableOpacity>
        <Text style={{ fontWeight: "900", fontSize: 16, marginTop: 8 }}>🎯 Destino:</Text>
        <Text numberOfLines={2}>{destFinal}</Text>
        <Text style={{ color: "#555", marginTop: 4 }}>📏 {distanceKm} km • ⏱️ {durationMin} min • Desde: {myAddress}</Text>
        <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
          {["Viaje", "Confort", "Plus"].map((t) => (
            <TouchableOpacity key={t} onPress={() => setTipoViaje(t)} style={{ flex: 1, backgroundColor: tipoViaje === t ? BLUE : "#EEE", padding: 12, borderRadius: 12, alignItems: "center" }}>
              <Text style={{ fontWeight: "900", color: tipoViaje === t ? "#fff" : "#000" }}>{t}</Text>
              <Text style={{ color: tipoViaje === t ? YELLOW : "#555", fontWeight: "900" }}>S/ {t === "Viaje" ? miOferta : t === "Confort" ? precioConfort : precioPlus}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 12 }}>
          <TouchableOpacity onPress={() => { const n = Math.max(5, parseFloat(miOferta.replace(",", ".")) - 1); setMiOferta(n.toFixed(2).replace(".", ",")); }} style={{ backgroundColor: "#EEE", padding: 12, borderRadius: 10 }}><Text style={{ fontSize: 20, fontWeight: "900" }}>-</Text></TouchableOpacity>
          <Text style={{ fontSize: 22, fontWeight: "900", marginHorizontal: 16 }}>Tu oferta: S/ {miOferta}</Text>
          <TouchableOpacity onPress={() => { const n = parseFloat(miOferta.replace(",", ".")) + 1; setMiOferta(n.toFixed(2).replace(".", ",")); }} style={{ backgroundColor: YELLOW, padding: 12, borderRadius: 10 }}><Text style={{ fontSize: 20, fontWeight: "900" }}>+</Text></TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => { setTimer(119); setStep("buscando"); if (sonidoOn) hablar("Listo, ya pediste tu movilidad en Allhere. Estamos buscando tu conductor."); }} style={{ backgroundColor: GREEN_LIGHT, paddingVertical: 18, borderRadius: 14, alignItems: "center", marginTop: 12, borderWidth: 1, borderColor: "#000" }}>
          <Text style={{ fontWeight: "900", fontSize: 17 }}>🚕 PEDIR ALLHERE • S/ {precioActual}</Text>
        </TouchableOpacity>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: YAPE, alignItems: "center", justifyContent: "center" }}><Text style={{ color: "#fff", fontWeight: "900", fontSize: 18, fontStyle: "italic" }}>Y</Text></View>
            <Text style={{ marginLeft: 8, fontWeight: "700" }}>Yape • Pago Allhere</Text>
          </View><Text>›</Text>
        </View>
      </View>
    </View>
  );

  if (step === "buscando") return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 20, paddingTop: 50 }}>
      <Text style={{ fontSize: 22, fontWeight: "900", textAlign: "center" }}>🔍 Buscando tu conductor...</Text>
      <Text style={{ textAlign: "center", marginTop: 8 }}>{destFinal}</Text>
      <Text style={{ textAlign: "center", fontSize: 32, fontWeight: "900", marginTop: 20 }}>{fmtTimer}</Text>
      <Text style={{ textAlign: "center", color: BLUE }}>Tu oferta: S/ {miOferta} • {distanceKm} km</Text>
      <MapaReal altura={220} mostrarRuta={true} />
      <TouchableOpacity onPress={() => { setTimer(119); setStep("enViaje"); if (sonidoOn) hablar("Tu conductor Allhere aceptó. Ya viene por ti."); }} style={{ backgroundColor: BLUE, padding: 16, borderRadius: 14, alignItems: "center", marginTop: 16 }}>
        <Text style={{ color: "#fff", fontWeight: "900" }}>✅ SIMULAR: Conductor aceptó (prueba)</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => setStep("elegir")} style={{ alignItems: "center", marginTop: 12 }}><Text style={{ color: "red", fontWeight: "900" }}>Cancelar solicitud</Text></TouchableOpacity>
      <View style={{ backgroundColor: "#FFF8E1", borderRadius: 14, padding: 12, marginTop: 12, borderWidth: 2, borderColor: YELLOW }}>
        <Text style={{ fontWeight: "900" }}>🎮 OLJIER GAMES - Juega mientras esperas</Text>
        <Text style={{ fontSize: 12, color: "#555" }}>Tu conductor viene en camino...</Text>
      </View>
    </View>
  );

  if (step === "enViaje") return (
    <View style={{ flex: 1, backgroundColor: "#fff", padding: 20, paddingTop: 50 }}>
      <Text style={{ fontSize: 22, fontWeight: "900", textAlign: "center" }}>🚕 Tu conductor viene por ti</Text>
      <Text style={{ textAlign: "center", marginTop: 8 }}>{destFinal}</Text>
      <MapaReal altura={300} mostrarRuta={true} />
      <TouchableOpacity onPress={() => { if (sonidoOn) hablar("Llegaste a tu destino. Gracias por viajar con Allhere. Paga con Yape."); Alert.alert("🎉 Llegaste", `Pagado con Yape S/ ${miOferta} • Allhere`); limpiarDestinoAnterior(); setDestText(""); setStep("home"); }} style={{ backgroundColor: GREEN_LIGHT, padding: 16, borderRadius: 14, alignItems: "center", marginTop: 16, borderWidth: 1, borderColor: "#000" }}>
        <Text style={{ fontWeight: "900" }}>✅ Llegué • Pagar con Yape S/ {miOferta}</Text>
      </TouchableOpacity>
    </View>
  );

  return null;
}

const styles = StyleSheet.create({});