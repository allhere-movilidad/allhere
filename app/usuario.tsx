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
  { nombre: "Ayacucho", lat: -13.1588, lon: -74.2236 },
  { nombre: "Huaraz", lat: -9.5261, lon: -77.5288 },
  { nombre: "Chimbote", lat: -9.08, lon: -78.59 },
  { nombre: "Ica", lat: -14.0678, lon: -75.7286 },
  { nombre: "Pucallpa", lat: -8.3791, lon: -74.5539 },
  { nombre: "Tarapoto", lat: -6.4811, lon: -76.3728 },
  { nombre: "Juliaca", lat: -15.5, lon: -70.1333 },
  { nombre: "Tumbes", lat: -3.5669, lon: -80.4514 },
  { nombre: "Moquegua", lat: -17.1939, lon: -70.9358 },
  { nombre: "Huanuco", lat: -9.9306, lon: -76.2422 },
  { nombre: "Madre de Dios - Puerto Maldonado", lat: -12.6, lon: -69.1833 },
  { nombre: "Madrid, España", lat: 40.4168, lon: -3.7038 },
  { nombre: "Barcelona, España", lat: 41.3874, lon: 2.1686 },
  { nombre: "Ciudad de Mexico, Mexico", lat: 19.4326, lon: -99.1332 },
  { nombre: "Bogota, Colombia", lat: 4.7109, lon: -74.0721 },
  { nombre: "Medellin, Colombia", lat: 6.2442, lon: -75.5812 },
  { nombre: "Buenos Aires, Argentina", lat: -34.6037, lon: -58.3816 },
  { nombre: "Santiago, Chile", lat: -33.4489, lon: -70.6693 },
  { nombre: "Sao Paulo, Brasil", lat: -23.5505, lon: -46.6333 },
  { nombre: "Quito, Ecuador", lat: -0.1807, lon: -78.4678 },
  { nombre: "La Paz, Bolivia", lat: -16.4897, lon: -68.1193 },
  { nombre: "Caracas, Venezuela", lat: 10.4806, lon: -66.9036 },
  { nombre: "Nueva York, USA", lat: 40.7128, lon: -74.006 },
  { nombre: "Los Angeles, USA", lat: 34.0522, lon: -118.2437 },
  { nombre: "Miami, USA", lat: 25.7617, lon: -80.1918 },
  { nombre: "Paris, Francia", lat: 48.8566, lon: 2.3522 },
  { nombre: "Londres, Inglaterra", lat: 51.5074, lon: -0.1278 },
  { nombre: "Roma, Italia", lat: 41.9028, lon: 12.4964 },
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
    .replace(/[^a-z0-9]/g, "");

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
  // JUEGO
  const [puntosJuego, setPuntosJuego] = useState(0);
  const [tiempoJuego, setTiempoJuego] = useState(30);
  const [jugando, setJugando] = useState(false);
  const [posAuto, setPosAuto] = useState(40);
  const [mensajeJuego, setMensajeJuego] = useState("");
  const [ganoDescuento, setGanoDescuento] = useState(false);
  const [conductor] = useState({
    nombre: "Carlos Quispe",
    auto: "Toyota Yaris",
    tipoAuto: "Sedan",
    color: "Blanco",
    placa: "B-123-ABC",
    tipoServicio: "Economico",
  });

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

  // TIMER DEL JUEGO
  useEffect(() => {
    if (!jugando) return;
    if (tiempoJuego <= 0) {
      setJugando(false);
      if (puntosJuego >= 20) {
        setMensajeJuego("¡GANASTE! S/ 2 de descuento");
        setGanoDescuento(true);
      } else {
        setMensajeJuego(
          `Casi! Hiciste ${puntosJuego} puntos. Te faltaron ${20 - puntosJuego}. ¡Inténtalo otra vez!`,
        );
        setGanoDescuento(false);
      }
      return;
    }
    const t = setTimeout(() => setTiempoJuego(tiempoJuego - 1), 1000);
    return () => clearTimeout(t);
  }, [jugando, tiempoJuego]);

  const iniciarJuego = () => {
    setPuntosJuego(0);
    setTiempoJuego(30);
    setMensajeJuego("");
    setGanoDescuento(false);
    setPosAuto(40);
    setJugando(true);
  };

  const tocarAuto = () => {
    if (!jugando) return;
    const nuevos = puntosJuego + 1;
    setPuntosJuego(nuevos);
    setPosAuto(Math.floor(Math.random() * 75));
    if (nuevos >= 20) {
      setJugando(false);
      setMensajeJuego("¡GANASTE! S/ 2 de descuento");
      setGanoDescuento(true);
    }
  };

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

  const buscarCoordenadas = async (texto: string) => {
    if (!texto || texto.length < 4) return null;
    let corregido = texto
      .replace(/cajuide/gi, "Cahuide")
      .replace(/av\./gi, "Avenida ")
      .replace(/^av /gi, "Avenida ");
    const intentos = [
      `${corregido} ${ciudad}`,
      `${corregido}, ${ciudad}`,
      corregido,
      `${corregido} Peru`,
    ];
    for (let q of intentos) {
      try {
        let r1 = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=es&lat=${centroCiudad.latitude}&lon=${centroCiudad.longitude}`,
        );
        let d1 = await r1.json();
        if (d1.features && d1.features[0]) {
          const c = d1.features[0].geometry.coordinates;
          return { latitude: c[1], longitude: c[0] };
        }
      } catch (e) {}
      try {
        let r2 = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5`,
        );
        let d2 = await r2.json();
        if (d2 && d2[0])
          return {
            latitude: parseFloat(d2[0].lat),
            longitude: parseFloat(d2[0].lon),
          };
      } catch (e) {}
    }
    return null;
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
        const nuevaCiudad = { nombre: busquedaCiudad, lat: c[1], lon: c[0] };
        cambiarCiudad(nuevaCiudad);
      } else
        Alert.alert(
          "ALLHERE",
          "No encontre esa ciudad en el mundo, escribe otra",
        );
    } catch (e) {
      Alert.alert("ALLHERE", "Sin internet para buscar esa ciudad");
    }
  };

  const actualizarRuta = async (
    nuevoOrigenCoord: any,
    nuevoDestinoCoord: any,
  ) => {
    if (!nuevoOrigenCoord || !nuevoDestinoCoord) return;
    const km = calcularKm(nuevoOrigenCoord, nuevoDestinoCoord);
    setDistancia(km);
    setRuta([nuevoOrigenCoord, nuevoDestinoCoord]);
    setTimeout(() => {
      mapRef.current?.fitToCoordinates([nuevoOrigenCoord, nuevoDestinoCoord], {
        edgePadding: { top: 100, right: 60, bottom: 200, left: 60 },
        animated: true,
      });
    }, 400);
  };

  const verRutaEnMapa = async () => {
    setBuscando(true);
    let oCoord = origenCoord;
    let dCoord = destinoCoord;
    if (origen && !oCoord) {
      oCoord = await buscarCoordenadas(origen);
      if (oCoord) setOrigenCoord(oCoord);
    }
    if (destino && !dCoord) {
      dCoord = await buscarCoordenadas(destino);
      if (dCoord) setDestinoCoord(dCoord);
    }
    setBuscando(false);
    if (oCoord && dCoord) actualizarRuta(oCoord, dCoord);
    else if (oCoord && !dCoord)
      Alert.alert(
        "ALLHERE",
        "Encontre tu origen pero no tu destino. Escribe con distrito y numero. Ej: Av Leticia 718 Alto Selva Alegre, Arequipa",
      );
    else if (!oCoord && dCoord)
      Alert.alert(
        "ALLHERE",
        "Encontre tu destino pero no tu origen. Escribe con distrito y numero.",
      );
    else
      Alert.alert(
        "ALLHERE",
        "No encontre esas calles. Escribe asi: Calle + numero + distrito + ciudad. Ej: Ceres Medio, Ate, Lima. O toca PONER PIN.",
      );
  };

  const tocarMapa = async (e: any) => {
    if (!modoPin) return;
    const coord = e.nativeEvent.coordinate;
    if (modoPin === "origen") {
      setOrigenCoord(coord);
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

  const buscarSugerencias = async (texto: string, esOrigen: boolean) => {
    if (esOrigen) {
      setOrigen(texto);
      setOrigenCoord(null);
    } else {
      setDestino(texto);
      setDestinoCoord(null);
    }
    if (texto.length < 3) {
      if (esOrigen) setSugerenciasOrigen([]);
      else setSugerencias([]);
      return;
    }
    try {
      const res = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(texto + " " + ciudad)}&limit=10&lang=es&lat=${centroCiudad.latitude}&lon=${centroCiudad.longitude}`,
      );
      const data = await res.json();
      let lista = (data.features || []).map((f: any) => ({
        place_id: f.properties.osm_id + Math.random(),
        lat: f.geometry.coordinates[1],
        lon: f.geometry.coordinates[0],
        display_name:
          f.properties.name +
          ", " +
          (f.properties.district || f.properties.city || ciudad),
      }));
      if (esOrigen) setSugerenciasOrigen(lista);
      else setSugerencias(lista);
    } catch (e) {}
  };

  const elegirDestino = (item: any) => {
    const coord = {
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    };
    setDestino(item.display_name.split(",")[0]);
    setDestinoCoord(coord);
    setSugerencias([]);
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
    setOrigen(item.display_name.split(",")[0]);
    setOrigenCoord(coord);
    setSugerenciasOrigen([]);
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
    setPuntosJuego(0);
    setTiempoJuego(30);
    setMensajeJuego("");
    setGanoDescuento(false);
    setJugando(false);
  };

  const compartirRuta = async () => {
    try {
      await Share.share({
        message: `Estoy viajando con ALLHERE en ${ciudad} De: ${origen} A: ${destino} Conductor: ${conductor.nombre} - ${conductor.auto} ${conductor.color} ${conductor.tipoAuto} Placa: ${conductor.placa} Tipo: ${conductor.tipoServicio} Distancia: ${distancia.toFixed(1)} km - Precio: S/ ${precioEconomico}`,
      });
    } catch (e) {}
  };

  const terminarYCalificar = () => {
    setViajeActivo(false);
    setMostrarCalificacion(true);
    setJugando(false);
  };

  const enviarCalificacion = () => {
    setMostrarCalificacion(false);
    Alert.alert(
      "Gracias!",
      `Calificaste a ${conductor.nombre} con ${estrellas} estrellas`,
    );
    const ciudadOrigen = CIUDADES.find((c) => c.nombre === ciudadReal);
    setCiudad(ciudadReal);
    setDestino("");
    setDestinoCoord(null);
    setRuta([]);
    setDistancia(0);
    setOrigenCoord(ubicacion);
    if (ubicacion)
      Location.reverseGeocodeAsync(ubicacion).then((dir: any) => {
        if (dir[0])
          setOrigen(
            `${dir[0].street || ""} ${dir[0].streetNumber || ""} ${dir[0].district || ""}`.trim(),
          );
      });
    if (ubicacion) centrarEnMiUbicacion(ubicacion);
    else if (ciudadOrigen)
      mapRef.current?.animateToRegion(
        {
          latitude: ciudadOrigen.lat,
          longitude: ciudadOrigen.lon,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        1000,
      );
  };

  const precioEconomico = (distancia * 2.5 + 5).toFixed(2);
  const precioPremium = (distancia * 4 + 8).toFixed(2);
  const precioMoto = (distancia * 1.5 + 3).toFixed(2);
  const precioFinal = ganoDescuento
    ? Math.max(0, parseFloat(precioEconomico) - 2).toFixed(2)
    : precioEconomico;
  const abrirFlotante = (campo: "origen" | "destino") => {
    setEditando(campo);
    setFlotante(true);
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
          A donde vamos en {ciudad}?{" "}
          {estoyEnEstaCiudad ? "" : "Estas pidiendo para otra ciudad del mundo"}
        </Text>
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
                Recogida: {origen || "Donde estas? Escribe tu ubicacion"}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => abrirFlotante("destino")}>
            <View style={styles.inputFalso}>
              <Text
                style={[styles.textoInput, !destino && styles.placeholder]}
                numberOfLines={1}
              >
                Destino: {destino || "A donde vas? Escribe tu destino"}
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
              ? `${distancia.toFixed(1)} km - Economico S/ ${precioEconomico} - 2 puntos en mapa`
              : "Escribe origen y destino y dale VER PUNTOS"}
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
        <ScrollView style={styles.panelViaje}>
          <Text style={styles.tituloViaje}>Tu conductor viene en camino</Text>
          <Text style={styles.conductorNombre}>
            {conductor.nombre} - 4.9 estrellas
          </Text>
          <View style={styles.cajaPrecioViaje}>
            <Text style={styles.precioViajeLabel}>
              PRECIO TOTAL - {conductor.tipoServicio.toUpperCase()}
              {ganoDescuento ? " - CON DESCUENTO" : ""}
            </Text>
            <Text style={styles.precioViaje}>S/ {precioFinal}</Text>
            <Text style={styles.distanciaViaje}>
              {distancia.toFixed(1)} km {ganoDescuento ? "- Ganaste S/ 2" : ""}
            </Text>
          </View>
          <View style={styles.cajaAuto}>
            <Text style={styles.textoAuto}>🚗 Auto: {conductor.auto}</Text>
            <Text style={styles.textoAuto}>
              Tipo de auto: {conductor.tipoAuto}
            </Text>
            <Text style={styles.textoAuto}>Color: {conductor.color}</Text>
            <Text style={styles.textoAuto}>Placa: {conductor.placa}</Text>
            <Text style={styles.textoAuto}>
              Movilidad: {conductor.tipoServicio} - {conductor.tipoAuto}
            </Text>
          </View>
          <Text style={styles.detalleViaje}>
            De: {origen}
            {"\n"}A: {destino}
          </Text>

          {/* JUEGO - RECUADRO RECTANGULAR */}
          <View style={styles.cajaJuego}>
            <Text style={styles.tituloJuego}>
              🎮 JUEGO: ATRAPA EL AUTO DORADO
            </Text>
            <Text style={styles.subJuego}>
              Toca el auto 20 veces en 30 segundos y gana S/ 2 de descuento
            </Text>
            <View style={styles.filaJuego}>
              <Text style={styles.puntosJuego}>Puntos: {puntosJuego} / 20</Text>
              <Text style={styles.tiempoJuego}>Tiempo: {tiempoJuego}s</Text>
            </View>
            {!jugando && mensajeJuego === "" && (
              <TouchableOpacity
                style={styles.botonJuego}
                onPress={iniciarJuego}
              >
                <Text style={styles.botonJuegoTexto}>▶ EMPEZAR JUEGO</Text>
              </TouchableOpacity>
            )}
            {jugando && (
              <View style={styles.pistaJuego}>
                <TouchableOpacity
                  onPress={tocarAuto}
                  style={[styles.autoJuego, { left: `${posAuto}%` }]}
                >
                  <Text style={styles.autoEmoji}>🚗</Text>
                </TouchableOpacity>
              </View>
            )}
            {mensajeJuego !== "" && (
              <View>
                <Text style={styles.mensajeJuego}>{mensajeJuego}</Text>
                <TouchableOpacity
                  style={styles.botonJuego}
                  onPress={iniciarJuego}
                >
                  <Text style={styles.botonJuegoTexto}>🔄 JUGAR OTRA VEZ</Text>
                </TouchableOpacity>
              </View>
            )}
            {jugando && (
              <Text style={styles.instruccionJuego}>
                ¡Toca el auto dorado, rápido!
              </Text>
            )}
          </View>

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
            <Text style={styles.subFlotante}>
              {estoyEnEstaCiudad
                ? "Estas en " + ciudad
                : "Estas pidiendo para " + ciudad}
            </Text>
            {editando === "origen" ? (
              <>
                <TextInput
                  style={styles.inputReal}
                  autoFocus
                  autoCorrect={false}
                  autoCapitalize="sentences"
                  placeholder="Ej: Av Alianza 322 Alto Selva Alegre"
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
                  placeholder="Ej: Av Leticia 718 Alto Selva Alegre"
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
                  </TouchableOpacity>
                ))}
              </>
            )}
            <Text style={styles.distanciaTexto}>
              Escribe con distrito y ciudad. Ej: Ceres Medio, Ate, Lima
            </Text>
            <TouchableOpacity
              style={styles.botonListo}
              onPress={cerrarFlotante}
            >
              <Text style={styles.botonListoTexto}>LISTO - PONER PINES</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
      <Modal visible={false} transparent animationType="fade">
        <View style={styles.fondoModal}>
          <View style={styles.cajaModal}>
            <Text style={styles.tituloModal}>
              Elige tu ciudad - Todo el mundo
            </Text>
            <TextInput
              style={styles.buscadorCiudad}
              autoCorrect={false}
              autoCapitalize="sentences"
              placeholder="Buscar ciudad... Ej: Madrid, Paris, Lima"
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
            <ScrollView style={{ maxHeight: 300 }}>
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
              {ciudadesFiltradas.length === 0 && (
                <Text
                  style={{ textAlign: "center", padding: 15, color: "#888" }}
                >
                  No esta en la lista, pero dale IR y te llevo igual.
                </Text>
              )}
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
  logoAmarillo: { color: "#4FC3F7" },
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
  filaJuego: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 5,
  },
  puntosJuego: { fontWeight: "bold", fontSize: 16, color: "#000" },
  tiempoJuego: { fontWeight: "bold", fontSize: 16, color: "red" },
  botonJuego: {
    backgroundColor: "#4FC3F7",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },
  botonJuegoTexto: { fontWeight: "bold", color: "#fff", fontSize: 15 },
  pistaJuego: {
    backgroundColor: "#E3F2FD",
    height: 70,
    borderRadius: 10,
    position: "relative",
    overflow: "hidden",
    marginTop: 5,
  },
  autoJuego: {
    position: "absolute",
    top: 10,
    width: 60,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFD700",
    borderRadius: 10,
  },
  autoEmoji: { fontSize: 32 },
  mensajeJuego: {
    textAlign: "center",
    fontWeight: "bold",
    fontSize: 15,
    color: "#000",
    marginVertical: 8,
  },
  instruccionJuego: {
    textAlign: "center",
    color: "#000",
    marginTop: 5,
    fontWeight: "bold",
  },
});
