import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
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
import MapView, { Marker, Polyline } from "react-native-maps";

const CIUDADES = [
  { nombre: "Lima", lat: -12.0464, lon: -77.0428 },
  { nombre: "Arequipa", lat: -16.409, lon: -71.5375 },
  { nombre: "Cusco", lat: -13.5319, lon: -71.9675 },
  { nombre: "Trujillo", lat: -8.1116, lon: -79.0299 },
  { nombre: "Chiclayo", lat: -6.7714, lon: -79.8409 },
  { nombre: "Piura", lat: -5.1945, lon: -80.6328 },
  { nombre: "Iquitos", lat: -3.7491, lon: -73.2538 },
  { nombre: "Huancayo", lat: -12.0651, lon: -75.2049 },
  { nombre: "Tacna", lat: -18.0147, lon: -70.2489 },
  { nombre: "Puno", lat: -15.8422, lon: -70.0193 },
  { nombre: "Cajamarca", lat: -7.1638, lon: -78.5 },
  { nombre: "Madrid, España", lat: 40.4168, lon: -3.7038 },
  { nombre: "Ciudad de Mexico, Mexico", lat: 19.4326, lon: -99.1332 },
  { nombre: "Bogota, Colombia", lat: 4.7109, lon: -74.0721 },
  { nombre: "Buenos Aires, Argentina", lat: -34.6037, lon: -58.3816 },
  { nombre: "Santiago, Chile", lat: -33.4489, lon: -70.6693 },
  { nombre: "Paris, Francia", lat: 48.8566, lon: 2.3522 },
];

// DISTRITOS - GENERICO PARA CUALQUIER CALLE: SI NO ENCUENTRA LA CALLE, USA EL DISTRITO
const DISTRITOS = [
  { nombre: "miraflores", ciudad: "Arequipa", lat: -16.395, lon: -71.525 },
  { nombre: "yanahuara", ciudad: "Arequipa", lat: -16.39, lon: -71.54 },
  { nombre: "cayma", ciudad: "Arequipa", lat: -16.375, lon: -71.54 },
  { nombre: "cerro colorado", ciudad: "Arequipa", lat: -16.36, lon: -71.55 },
  { nombre: "alto selva alegre", ciudad: "Arequipa", lat: -16.37, lon: -71.52 },
  { nombre: "selva alegre", ciudad: "Arequipa", lat: -16.37, lon: -71.52 },
  {
    nombre: "jose luis bustamante",
    ciudad: "Arequipa",
    lat: -16.42,
    lon: -71.53,
  },
  { nombre: "paucarpata", ciudad: "Arequipa", lat: -16.42, lon: -71.51 },
  { nombre: "socabaya", ciudad: "Arequipa", lat: -16.44, lon: -71.52 },
  { nombre: "hunter", ciudad: "Arequipa", lat: -16.43, lon: -71.55 },
  { nombre: "sachaca", ciudad: "Arequipa", lat: -16.42, lon: -71.56 },
  { nombre: "cercado", ciudad: "Arequipa", lat: -16.3989, lon: -71.5364 },
  { nombre: "miraflores", ciudad: "Lima", lat: -12.1215, lon: -77.0305 },
  { nombre: "surco", ciudad: "Lima", lat: -12.13, lon: -76.99 },
  { nombre: "la molina", ciudad: "Lima", lat: -12.0772, lon: -76.9234 },
  { nombre: "san borja", ciudad: "Lima", lat: -12.1, lon: -77.0 },
  { nombre: "san isidro", ciudad: "Lima", lat: -12.09, lon: -77.03 },
  { nombre: "ate", ciudad: "Lima", lat: -12.028, lon: -76.92 },
  { nombre: "san martin de porres", ciudad: "Lima", lat: -12.02, lon: -77.08 },
  { nombre: "san miguel", ciudad: "Lima", lat: -12.069, lon: -77.079 },
  { nombre: "chorrillos", ciudad: "Lima", lat: -12.17, lon: -77.02 },
];

// ATAJOS - SOLO PARA QUE SALGAN MAS RAPIDO, NO ES LA LISTA COMPLETA. LO QUE MANDA ES EL BUSCADOR DE INTERNET
const ATAJOS = [
  {
    nombre: "Ucal",
    detalle: "La Molina, Lima",
    ciudad: "Lima",
    lat: -12.0772,
    lon: -76.9234,
  },
  {
    nombre: "Universidad de Lima",
    detalle: "Surco, Lima",
    ciudad: "Lima",
    lat: -12.0845,
    lon: -76.9716,
  },
  {
    nombre: "Coliseo Arequipa",
    detalle: "Av Independencia, Arequipa",
    ciudad: "Arequipa",
    lat: -16.4015,
    lon: -71.537,
  },
];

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
    .replace(/[^a-z0-9 ]/g, "")
    .trim();
const limpiarCalle = (t: string) => {
  let s = limpiar(t);
  s = s
    .replace(/^calle /g, "")
    .replace(/^av /g, "")
    .replace(/^avenida /g, "")
    .replace(/^jr /g, "")
    .replace(/^jiron /g, "")
    .replace(/^psje /g, "")
    .replace(/^pasaje /g, "");
  return s.trim();
};

export default function App() {
  const mapRef = useRef<MapView>(null);
  const [ciudad, setCiudad] = useState("Lima");
  const [ciudadReal, setCiudadReal] = useState("Lima");
  const [mostrarCiudades, setMostrarCiudades] = useState(false);
  const [busquedaCiudad, setBusquedaCiudad] = useState("");
  const [ubicacion, setUbicacion] = useState<any>(null);
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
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
  const [buscando, setBuscando] = useState(false);
  const [modoPin, setModoPin] = useState<"origen" | "destino" | null>(null);
  const [conductor] = useState({
    nombre: "Carlos Quispe",
    auto: "Toyota Yaris Blanco",
    placa: "B-123-ABC",
  });
  const [historial, setHistorial] = useState<any[]>([]);
  const [historialCiudades, setHistorialCiudades] = useState<string[]>([
    "Lima",
    "Arequipa",
  ]);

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
          `${d.street || ""} ${d.streetNumber || ""} ${d.district || d.subregion || ""}`.trim(),
        );
        if (d.city) {
          setCiudadReal(d.city);
          setCiudad(d.city);
        }
      }
      centrarEnMiUbicacion(coords);
    })();
  }, []);

  const estoyEnEstaCiudad = ciudad === ciudadReal;
  const ciudadesFiltradas =
    busquedaCiudad.trim() === ""
      ? CIUDADES
      : CIUDADES.filter((c) =>
          limpiar(c.nombre).includes(limpiar(busquedaCiudad)),
        );
  const ciudadActual = CIUDADES.find((c) => c.nombre === ciudad) || {
    lat: -12.0464,
    lon: -77.0428,
  };
  const centroCiudad = {
    latitude: ciudadActual.lat,
    longitude: ciudadActual.lon,
  };

  const guardarHistorial = (texto: string, coord: any) => {
    if (!texto || !coord) return;
    setHistorial((prev) => {
      const sinDup = prev.filter((h) => limpiar(h.nombre) !== limpiar(texto));
      return [
        {
          nombre: texto,
          detalle: ciudad,
          lat: coord.latitude,
          lon: coord.longitude,
        },
        ...sinDup,
      ].slice(0, 10);
    });
  };

  const buscarDistrito = (texto: string) => {
    const t = limpiar(texto);
    for (let d of DISTRITOS)
      if (d.ciudad === ciudad && t.includes(d.nombre))
        return {
          latitude: d.lat,
          longitude: d.lon,
          esDistrito: true,
          nombreDistrito: d.nombre,
        };
    for (let d of DISTRITOS)
      if (t.includes(d.nombre))
        return {
          latitude: d.lat,
          longitude: d.lon,
          esDistrito: true,
          nombreDistrito: d.nombre,
        };
    return null;
  };

  const buscarEnAtajos = (texto: string) => {
    const t = limpiar(texto);
    if (t.length < 1) return [];
    return ATAJOS.filter(
      (l) => limpiar(l.nombre).includes(t) || t.includes(limpiar(l.nombre)),
    ).map((l) => ({
      place_id: l.nombre + Math.random(),
      lat: l.lat,
      lon: l.lon,
      display_name: l.nombre,
      detalle: l.detalle,
    }));
  };

  // BUSCADOR GENERICO - FUNCIONA PARA CUALQUIER DESTINO, NO SOLO 2 PUNTOS
  const buscarCoordenadas = async (texto: string) => {
    if (!texto) return null;
    // 1. Atajo rapido si es un lugar famoso
    const atajo = buscarEnAtajos(texto);
    if (atajo[0]) return { latitude: atajo[0].lat, longitude: atajo[0].lon };
    // 2. GENERICO: Busca en internet CUALQUIER calle, iglesia, mercado, avenida, etc.
    const sinCalle = limpiarCalle(texto);
    const palabras = sinCalle.split(" ");
    let variantes: string[] = [];
    for (let i = palabras.length; i >= 1; i--)
      variantes.push(palabras.slice(0, i).join(" "));
    variantes.push(sinCalle);
    for (let v of variantes) {
      for (let q of [`${v} ${ciudad}`, `${v}, ${ciudad}`, v, `${v} Peru`]) {
        try {
          let r1 = await fetch(
            `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=3&lang=es&lat=${centroCiudad.latitude}&lon=${centroCiudad.longitude}`,
          );
          let d1 = await r1.json();
          if (d1.features && d1.features[0]) {
            const c = d1.features[0].geometry.coordinates;
            return { latitude: c[1], longitude: c[0] };
          }
        } catch (e) {}
        try {
          let r2 = await fetch(
            `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=3`,
          );
          let d2 = await r2.json();
          if (d2 && d2[0])
            return {
              latitude: parseFloat(d2[0].lat),
              longitude: parseFloat(d2[0].lon),
            };
        } catch (e) {}
      }
    }
    // 3. GENERICO: Si no encontro la calle exacta, busca el DISTRITO que escribiste - FUNCIONA PARA CUALQUIER DISTRITO
    const distrito = buscarDistrito(texto);
    if (distrito) return distrito;
    // 4. GENERICO: Busca el distrito en internet aunque no este en mi lista
    try {
      const partes = sinCalle.split(" ");
      const ultimo = partes[partes.length - 1];
      if (ultimo.length > 3) {
        let r = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(ultimo + " " + ciudad)}&limit=1&lang=es`,
        );
        let d = await r.json();
        if (d.features && d.features[0]) {
          const c = d.features[0].geometry.coordinates;
          return {
            latitude: c[1],
            longitude: c[0],
            esDistrito: true,
            nombreDistrito: ultimo,
          };
        }
      }
    } catch (e) {}
    // 5. Ultimo: centro de la ciudad para que nunca quede vacio
    return {
      latitude: centroCiudad.latitude,
      longitude: centroCiudad.longitude,
      esAproximado: true,
    };
  };

  const buscarCiudadMundo = async () => {
    if (!busquedaCiudad.trim()) return;
    if (ciudadesFiltradas.length > 0) {
      cambiarCiudad(ciudadesFiltradas[0]);
      return;
    }
    try {
      let r = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(busquedaCiudad)}&limit=1&lang=es`,
      );
      let d = await r.json();
      if (d.features && d.features[0]) {
        const c = d.features[0].geometry.coordinates;
        cambiarCiudad({ nombre: busquedaCiudad, lat: c[1], lon: c[0] });
      }
    } catch (e) {}
  };

  const actualizarRuta = (o: any, d: any) => {
    if (!o || !d) return;
    const km = calcularKm(o, d);
    setDistancia(km);
    setRuta([o, d]);
    setTimeout(() => {
      mapRef.current?.fitToCoordinates([o, d], {
        edgePadding: { top: 100, right: 60, bottom: 200, left: 60 },
        animated: true,
      });
    }, 400);
  };

  const verRutaEnMapa = async () => {
    setBuscando(true);
    let oCoord = origenCoord;
    let dCoord = destinoCoord;
    let aviso = "";
    if (origen && !oCoord) {
      oCoord = await buscarCoordenadas(origen);
      if (oCoord) {
        setOrigenCoord(oCoord);
        guardarHistorial(origen, oCoord);
        if ((oCoord as any).esDistrito)
          aviso += `Origen en ${(oCoord as any).nombreDistrito} (aprox). `;
      }
    }
    if (destino && !dCoord) {
      dCoord = await buscarCoordenadas(destino);
      if (dCoord) {
        setDestinoCoord(dCoord);
        guardarHistorial(destino, dCoord);
        if ((dCoord as any).esDistrito)
          aviso += `Destino en ${(dCoord as any).nombreDistrito} (aprox). `;
      }
    }
    setBuscando(false);
    if (oCoord && dCoord) {
      actualizarRuta(oCoord, dCoord);
      if (aviso)
        Alert.alert(
          "ALLHERE",
          aviso + "Toca PONER PIN y muevelo al lugar exacto si quieres.",
        );
    } else
      Alert.alert("ALLHERE", "Escribe y TOCA la sugerencia que sale abajo.");
  };

  const tocarMapa = async (e: any) => {
    if (!modoPin) return;
    const coord = e.nativeEvent.coordinate;
    if (modoPin === "origen") {
      setOrigenCoord(coord);
      guardarHistorial(origen || "Pin en mapa", coord);
      let dir: any = await Location.reverseGeocodeAsync(coord).catch(
        () => null,
      );
      setOrigen(
        dir && dir[0]
          ? `${dir[0].street || ""} ${dir[0].streetNumber || ""} ${dir[0].district || ""}`.trim() ||
              "Pin en mapa"
          : "Pin en mapa",
      );
      if (destinoCoord) actualizarRuta(coord, destinoCoord);
    } else {
      setDestinoCoord(coord);
      guardarHistorial(destino || "Pin en mapa", coord);
      let dir: any = await Location.reverseGeocodeAsync(coord).catch(
        () => null,
      );
      setDestino(
        dir && dir[0]
          ? `${dir[0].street || ""} ${dir[0].streetNumber || ""} ${dir[0].district || ""}`.trim() ||
              "Pin en mapa"
          : "Pin en mapa",
      );
      if (origenCoord) actualizarRuta(origenCoord, coord);
    }
    setModoPin(null);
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

  const cambiarCiudad = (c: any) => {
    setCiudad(c.nombre);
    setMostrarCiudades(false);
    setBusquedaCiudad("");
    setHistorialCiudades((prev) =>
      [c.nombre, ...prev.filter((x) => x !== c.nombre)].slice(0, 5),
    );
    setDestino("");
    setDestinoCoord(null);
    setRuta([]);
    setDistancia(0);
    if (c.nombre !== ciudadReal) {
      setOrigen("");
      setOrigenCoord(null);
    } else {
      setOrigenCoord(ubicacion);
      if (ubicacion)
        Location.reverseGeocodeAsync(ubicacion).then((dir: any) => {
          if (dir[0])
            setOrigen(
              `${dir[0].street || ""} ${dir[0].streetNumber || ""} ${dir[0].district || ""}`.trim(),
            );
        });
      if (ubicacion) centrarEnMiUbicacion(ubicacion);
    }
    mapRef.current?.animateToRegion(
      {
        latitude: c.lat,
        longitude: c.lon,
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      },
      1000,
    );
  };

  // AUTOCOMPLETADO GENERICO - MUESTRA LO QUE SEA QUE ESCRIBAS, NO SOLO 2 PUNTOS
  const buscarSugerencias = async (texto: string, esOrigen: boolean) => {
    if (esOrigen) {
      setOrigen(texto);
      setOrigenCoord(null);
    } else {
      setDestino(texto);
      setDestinoCoord(null);
    }
    const t = limpiar(texto);
    let lista: any[] = [];
    if (t.length >= 1) {
      const hist = historial
        .filter((h) => limpiar(h.nombre).includes(t))
        .map((h) => ({
          place_id: "hist-" + h.nombre + Math.random(),
          lat: h.lat,
          lon: h.lon,
          display_name: h.nombre,
          detalle: "Historial",
          esHistorial: true,
        }));
      lista = [...hist];
    }
    lista = [...lista, ...buscarEnAtajos(texto)];
    const distrito = buscarDistrito(texto);
    if (distrito && texto.length >= 3)
      lista.push({
        place_id: "dist-" + texto,
        lat: distrito.latitude,
        lon: distrito.longitude,
        display_name: `Distrito ${distrito.nombreDistrito} - ${ciudad}`,
        detalle: "Toca para poner pin en el distrito",
        esDistrito: true,
      });
    if (texto.trim().length >= 2)
      lista.push({
        place_id: "usar-" + texto,
        lat: centroCiudad.latitude,
        lon: centroCiudad.longitude,
        display_name: `Usar "${texto}"`,
        detalle: `Poner pin en ${ciudad} y moverlo`,
        esUsarTexto: true,
      });
    if (esOrigen) setSugerenciasOrigen(lista);
    else setSugerencias(lista);
    if (texto.length < 3) return;
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(limpiarCalle(texto) + " " + ciudad)}&limit=5&lang=es&lat=${centroCiudad.latitude}&lon=${centroCiudad.longitude}`,
      );
      const data = await res.json();
      let web = (data.features || []).map((f: any) => ({
        place_id: f.properties.osm_id + Math.random(),
        lat: f.geometry.coordinates[1],
        lon: f.geometry.coordinates[0],
        display_name: f.properties.name,
        detalle: f.properties.district || ciudad,
      }));
      let combinada = [...lista];
      for (let w of web)
        if (
          !combinada.find(
            (c) => limpiar(c.display_name) === limpiar(w.display_name),
          )
        )
          combinada.push(w);
      if (esOrigen) setSugerenciasOrigen(combinada);
      else setSugerencias(combinada);
    } catch (e) {}
  };

  const elegirDestino = (item: any) => {
    const coord = {
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    };
    if (item.esUsarTexto || item.esDistrito) {
      setDestinoCoord(coord);
      setSugerencias([]);
      if (origenCoord) actualizarRuta(origenCoord, coord);
      else
        mapRef.current?.animateToRegion(
          { ...coord, latitudeDelta: 0.03, longitudeDelta: 0.03 },
          1000,
        );
      return;
    }
    setDestino(item.display_name);
    setDestinoCoord(coord);
    setSugerencias([]);
    guardarHistorial(item.display_name, coord);
    if (origenCoord) actualizarRuta(origenCoord, coord);
    else
      mapRef.current?.animateToRegion(
        { ...coord, latitudeDelta: 0.02, longitudeDelta: 0.02 },
        1000,
      );
  };

  const elegirOrigen = (item: any) => {
    const coord = {
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    };
    if (item.esUsarTexto || item.esDistrito) {
      setOrigenCoord(coord);
      setSugerenciasOrigen([]);
      if (destinoCoord) actualizarRuta(coord, destinoCoord);
      return;
    }
    setOrigen(item.display_name);
    setOrigenCoord(coord);
    setSugerenciasOrigen([]);
    guardarHistorial(item.display_name, coord);
    mapRef.current?.animateToRegion(
      { ...coord, latitudeDelta: 0.02, longitudeDelta: 0.02 },
      1000,
    );
    if (destinoCoord) actualizarRuta(coord, destinoCoord);
  };

  const cerrarFlotante = async () => {
    setFlotante(false);
    setSugerencias([]);
    setSugerenciasOrigen([]);
    await verRutaEnMapa();
  };
  const pedir = async () => {
    if (!origen || !destino) {
      Alert.alert("ALLHERE", "Falta tu origen o destino");
      return;
    }
    await verRutaEnMapa();
    setViajeActivo(true);
  };
  const compartirRuta = async () => {
    try {
      await Share.share({
        message: `Estoy viajando con ALLHERE en ${ciudad} De: ${origen} A: ${destino} Conductor: ${conductor.nombre} - ${conductor.auto} ${conductor.placa} Distancia: ${distancia.toFixed(1)} km - Precio: S/ ${precioEconomico}`,
      });
    } catch (e) {}
  };
  const terminarYCalificar = () => {
    setViajeActivo(false);
    setMostrarCalificacion(true);
  };
  const enviarCalificacion = () => {
    setMostrarCalificacion(false);
    Alert.alert(
      "Gracias!",
      `Calificaste a ${conductor.nombre} con ${estrellas} estrellas`,
    );
    setDestino("");
    setDestinoCoord(null);
    setRuta([]);
    setDistancia(0);
    setOrigenCoord(ubicacion);
    if (ubicacion) centrarEnMiUbicacion(ubicacion);
  };

  const precioEconomico = (distancia * 2.5 + 5).toFixed(2);
  const precioPremium = (distancia * 4 + 8).toFixed(2);
  const precioMoto = (distancia * 1.5 + 3).toFixed(2);
  const abrirFlotante = (campo: "origen" | "destino") => {
    setEditando(campo);
    setFlotante(true);
    if (campo === "origen")
      setSugerenciasOrigen(
        historial.map((h) => ({
          place_id: "hist-" + h.nombre,
          lat: h.lat,
          lon: h.lon,
          display_name: h.nombre,
          detalle: "Historial",
          esHistorial: true,
        })),
      );
    else
      setSugerencias(
        historial.map((h) => ({
          place_id: "hist-" + h.nombre,
          lat: h.lat,
          lon: h.lon,
          display_name: h.nombre,
          detalle: "Historial",
          esHistorial: true,
        })),
      );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>
          <Text style={styles.logoA}>A</Text>
          <Text style={styles.logoH}>H</Text>{" "}
          <Text style={styles.logoAmarillo}>ALLHERE</Text>
        </Text>
        <Text style={styles.subHeader}>
          A donde vamos en {ciudad}? Funciona para cualquier destino
        </Text>
        <TouchableOpacity
          style={styles.botonCiudad}
          onPress={() => setMostrarCiudades(true)}
        >
          <Text style={styles.botonCiudadTexto}>{ciudad} - Cambiar ciudad</Text>
        </TouchableOpacity>
      </View>
      {modoPin && (
        <View style={styles.avisoPin}>
          <Text style={styles.avisoPinTexto}>
            Toca el mapa para poner el pin de{" "}
            {modoPin === "origen" ? "RECOGIDA" : "DESTINO"}
          </Text>
        </View>
      )}
      <MapView
        ref={mapRef}
        style={styles.mapa}
        initialRegion={{
          latitude: -12.0464,
          longitude: -77.0428,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsMyLocationButton={false}
        onPress={tocarMapa}
      >
        {origenCoord && (
          <Marker
            coordinate={origenCoord}
            title={"RECOGIDA: " + origen}
            description={origen}
            pinColor="#00C853"
          />
        )}
        {destinoCoord && (
          <Marker
            coordinate={destinoCoord}
            title={"DESTINO: " + destino}
            description={destino}
            pinColor="red"
          />
        )}
        {ruta.length > 0 && (
          <Polyline coordinates={ruta} strokeColor="#FFD700" strokeWidth={5} />
        )}
      </MapView>
      <TouchableOpacity style={styles.botonGPS} onPress={irAMiUbicacion}>
        <Text style={styles.botonGPSTexto}>Mi ubicacion</Text>
      </TouchableOpacity>
      {!viajeActivo ? (
        <View style={styles.panel}>
          <TouchableOpacity onPress={() => abrirFlotante("origen")}>
            <View style={styles.inputFalso}>
              <Text style={styles.textoInput} numberOfLines={1}>
                Recogida: {origen || "Donde estas? Toca y escribe"}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => abrirFlotante("destino")}>
            <View style={styles.inputFalso}>
              <Text
                style={[styles.textoInput, !destino && styles.placeholder]}
                numberOfLines={1}
              >
                Destino: {destino || "A donde vas? Toca y escribe"}
              </Text>
            </View>
          </TouchableOpacity>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              style={[styles.botonVerRuta, { flex: 1 }]}
              onPress={verRutaEnMapa}
            >
              <Text style={styles.botonVerRutaTexto}>
                {buscando ? "BUSCANDO..." : "VER PUNTOS EN MAPA"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.botonPin, { flex: 1 }]}
              onPress={() => setModoPin(modoPin ? null : "destino")}
            >
              <Text style={styles.botonPinTexto}>PONER PIN EN MAPA</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.distanciaPanel}>
            {distancia > 0
              ? `${distancia.toFixed(1)} km - Economico S/ ${precioEconomico}`
              : "Escribe CUALQUIER lugar y TOCA la sugerencia"}
          </Text>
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
            <Text style={styles.botonTexto}>PEDIR ALLHERE</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.panelViaje}>
          <Text style={styles.tituloViaje}>Tu conductor viene en camino</Text>
          <Text style={styles.conductorNombre}>
            {conductor.nombre} - 4.9 estrellas
          </Text>
          <Text style={styles.conductorAuto}>
            {conductor.auto} - {conductor.placa}
          </Text>
          <Text style={styles.detalleViaje}>
            De: {origen}
            {"\n"}A: {destino}
            {"\n"}
            {distancia.toFixed(1)} km - S/ {precioEconomico}
          </Text>
          <TouchableOpacity
            style={styles.botonCompartir}
            onPress={compartirRuta}
          >
            <Text style={styles.botonCompartirTexto}>
              COMPARTIR MI RUTA EN VIVO
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.botonLlegue}
            onPress={terminarYCalificar}
          >
            <Text style={styles.botonLlegueTexto}>YA LLEGUE - CALIFICAR</Text>
          </TouchableOpacity>
        </View>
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
            <Text style={styles.subFlotante}>
              Funciona para CUALQUIER destino - escribe y TOCA la sugerencia
            </Text>
            {editando === "origen" ? (
              <>
                <TextInput
                  style={styles.inputReal}
                  autoFocus
                  autoCorrect={false}
                  autoCapitalize="sentences"
                  placeholder="Ej: Av Ejercito Yanahuara, Mercado San Camilo..."
                  placeholderTextColor="#888"
                  value={origen}
                  onChangeText={(t) => buscarSugerencias(t, true)}
                />
                {sugerenciasOrigen.map((item: any) => (
                  <TouchableOpacity
                    key={item.place_id}
                    onPress={() => elegirOrigen(item)}
                    style={styles.sugerencia}
                  >
                    <Text numberOfLines={1}>{item.display_name}</Text>
                    <Text style={styles.detalleSugerencia}>
                      {item.detalle || ""}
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
                  autoCapitalize="sentences"
                  placeholder="Ej: Av Dolores, Mercado San Camilo..."
                  placeholderTextColor="#888"
                  value={destino}
                  onChangeText={(t) => buscarSugerencias(t, false)}
                />
                {sugerencias.map((item: any) => (
                  <TouchableOpacity
                    key={item.place_id}
                    onPress={() => elegirDestino(item)}
                    style={styles.sugerencia}
                  >
                    <Text numberOfLines={1}>{item.display_name}</Text>
                    <Text style={styles.detalleSugerencia}>
                      {item.detalle || ""}
                    </Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
            <TouchableOpacity
              style={styles.botonListo}
              onPress={cerrarFlotante}
            >
              <Text style={styles.botonListoTexto}>LISTO - PONER PINES</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      <Modal visible={mostrarCiudades} transparent animationType="fade">
        <View style={styles.fondoModal}>
          <View style={styles.cajaModal}>
            <Text style={styles.tituloModal}>
              Elige tu ciudad - Todo el mundo
            </Text>
            <TextInput
              style={styles.buscadorCiudad}
              autoCorrect={false}
              autoCapitalize="sentences"
              placeholder="Escribe Are... te sale Arequipa"
              placeholderTextColor="#888"
              value={busquedaCiudad}
              onChangeText={setBusquedaCiudad}
              onSubmitEditing={buscarCiudadMundo}
              returnKeyType="search"
            />
            {busquedaCiudad.trim() !== "" && (
              <TouchableOpacity
                style={styles.botonIrCiudad}
                onPress={buscarCiudadMundo}
              >
                <Text style={styles.botonIrCiudadTexto}>
                  IR A {busquedaCiudad.toUpperCase()}
                </Text>
              </TouchableOpacity>
            )}
            <ScrollView style={{ maxHeight: 280 }}>
              {ciudadesFiltradas.map((c) => (
                <TouchableOpacity
                  key={c.nombre}
                  onPress={() => cambiarCiudad(c)}
                  style={[
                    styles.ciudadItem,
                    ciudad === c.nombre && styles.ciudadItemActivo,
                  ]}
                >
                  <Text style={styles.ciudadItemTexto}>
                    {c.nombre} {ciudad === c.nombre ? "SI" : ""}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={styles.botonCerrarCiudad}
              onPress={() => {
                setMostrarCiudades(false);
                setBusquedaCiudad("");
              }}
            >
              <Text style={styles.botonCerrarCiudadTexto}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <Modal visible={mostrarCalificacion} transparent animationType="fade">
        <View style={styles.fondoModal}>
          <View style={styles.cajaModal}>
            <Text style={styles.tituloModal}>Llegaste a tu destino!</Text>
            <Text style={{ textAlign: "center", marginBottom: 10 }}>
              Como te trato {conductor.nombre}?
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                marginBottom: 15,
              }}
            >
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity key={n} onPress={() => setEstrellas(n)}>
                  <Text style={{ fontSize: 38 }}>
                    {n <= estrellas ? "ESTRELLA" : "o"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text
              style={{
                textAlign: "center",
                marginBottom: 15,
                fontWeight: "bold",
              }}
            >
              {estrellas} estrellas
            </Text>
            <TouchableOpacity
              style={styles.botonListo}
              onPress={enviarCalificacion}
            >
              <Text style={styles.botonListoTexto}>
                ENVIAR Y VOLVER A {ciudadReal.toUpperCase()}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A1A2F" },
  header: {
    paddingTop: 48,
    paddingHorizontal: 15,
    paddingBottom: 10,
    backgroundColor: "#0A1A2F",
  },
  logo: { color: "#fff", fontSize: 26, fontWeight: "bold" },
  logoA: { color: "#FFD700" },
  logoH: { color: "#4FC3F7" },
  logoAmarillo: { color: "#FFD700" },
  subHeader: { color: "#ccc", fontSize: 13, marginTop: 2, marginBottom: 8 },
  botonCiudad: {
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 20,
    alignItems: "center",
  },
  botonCiudadTexto: { fontWeight: "bold", color: "#000", fontSize: 14 },
  mapa: { flex: 1 },
  avisoPin: { backgroundColor: "#FFD700", padding: 10, alignItems: "center" },
  avisoPinTexto: { fontWeight: "bold", color: "#000" },
  botonGPS: {
    position: "absolute",
    top: 170,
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
    paddingBottom: 28,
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
  botonVerRuta: {
    backgroundColor: "#fff",
    padding: 11,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 6,
  },
  botonVerRutaTexto: { fontWeight: "bold", fontSize: 12, color: "#0A1A2F" },
  botonPin: {
    backgroundColor: "#FFD700",
    padding: 11,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 6,
  },
  botonPinTexto: { fontWeight: "bold", fontSize: 12, color: "#000" },
  distanciaPanel: {
    color: "#FFD700",
    fontSize: 13,
    textAlign: "center",
    marginBottom: 6,
    fontWeight: "bold",
  },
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
  tituloHistorial: {
    color: "#FFD700",
    fontWeight: "bold",
    marginBottom: 6,
    marginTop: 4,
  },
  buscadorCiudad: {
    backgroundColor: "#f0f0f0",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
    fontSize: 15,
    color: "#000",
  },
  botonIrCiudad: {
    backgroundColor: "#FFD700",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },
  botonIrCiudadTexto: { fontWeight: "bold", color: "#000", fontSize: 15 },
  ciudadItem: {
    padding: 13,
    borderRadius: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  ciudadItemActivo: { backgroundColor: "#FFD700" },
  ciudadItemTexto: { fontSize: 16, fontWeight: "bold" },
  botonCerrarCiudad: {
    backgroundColor: "#0A1A2F",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  botonCerrarCiudadTexto: { color: "#fff", fontWeight: "bold" },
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
  tituloFlotante: { color: "#fff", fontSize: 19, fontWeight: "bold" },
  subFlotante: { color: "#FFD700", fontSize: 13, marginBottom: 10 },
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
  detalleSugerencia: { fontSize: 12, color: "#666" },
  distanciaTexto: {
    color: "#fff",
    fontSize: 14,
    marginVertical: 8,
    textAlign: "center",
  },
  botonListo: {
    backgroundColor: "#FFD700",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  botonListoTexto: { fontWeight: "bold", fontSize: 16, color: "#000" },
  panelViaje: {
    backgroundColor: "#0A1A2F",
    padding: 14,
    paddingBottom: 28,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  tituloViaje: {
    color: "#FFD700",
    fontSize: 17,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  conductorNombre: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  conductorAuto: { color: "#ccc", textAlign: "center", marginBottom: 8 },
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
  botonLlegue: {
    backgroundColor: "#FFD700",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  botonLlegueTexto: { fontWeight: "bold", color: "#000" },
});
