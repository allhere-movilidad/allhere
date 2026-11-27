import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from "react-native-maps";

const BLUE = "#0B2FA0";
const YELLOW = "#FFD400";
const GREEN = "#00C853";
// CAMBIO 1 - Verde más fuerte para que el texto negro se lea. Antes era #C6F16D muy clarito
const GREEN_LIGHT = "#A5D61A";
const YAPE = "#742BE8";

// CAMBIO 2 - Estilo único para TODOS los botones verdes, así no falla en ninguna pantalla
const GREEN_BTN = {
  backgroundColor: GREEN_LIGHT,
  paddingVertical: 18,
  paddingHorizontal: 16,
  borderRadius: 14,
  alignItems: "center" as const,
  justifyContent: "center" as const,
  marginTop: 12,
  marginBottom: 8,
  minHeight: 54,
  borderWidth: 1,
  borderColor: "#000",
  elevation: 3,
};
const GREEN_BTN_TEXT = {
  fontWeight: "900" as const,
  fontSize: 17,
  color: "#000",
  textAlign: "center" as const,
};

// SOLO PUNTO INICIAL MIENTRAS CARGA EL GPS - NO ES TU ORIGEN FIJO
const INICIO_TEMP = { latitude: -12.0965, longitude: -77.0337 };

function decodePolyline(str: string) {
  let index = 0,
    lat = 0,
    lng = 0,
    coords: any[] = [];
  while (index < str.length) {
    let b,
      shift = 0,
      result = 0;
    do {
      b = str.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlat = result & 1 ? ~(result >> 1) : result >> 1;
    lat += dlat;
    shift = 0;
    result = 0;
    do {
      b = str.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20);
    const dlng = result & 1 ? ~(result >> 1) : result >> 1;
    lng += dlng;
    coords.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
  }
  return coords;
}

function distanciaKm(a: any, b: any) {
  const R = 6371;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLon = ((b.longitude - a.longitude) * Math.PI) / 180;
  const x =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((a.latitude * Math.PI) / 180) *
      Math.cos((b.latitude * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)))
    .toFixed(1)
    .replace(".", ",");
}

const YapeRow = () => (
  <View
    style={{
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    }}
  >
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: YAPE,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: "#fff",
            fontWeight: "900",
            fontSize: 18,
            fontStyle: "italic",
          }}
        >
          Y
        </Text>
      </View>
      <Text style={{ marginLeft: 8, fontWeight: "700" }}>Yape</Text>
    </View>
    <Text>›</Text>
  </View>
);

export default function App() {
  const [step, setStep] = useState("home");
  const [myLoc, setMyLoc] = useState(INICIO_TEMP);
  const [myAddress, setMyAddress] = useState(
    "Ubicándote con GPS en tiempo real...",
  );
  const [myAddressCorto, setMyAddressCorto] = useState("Ubicándote...");
  const [gpsListo, setGpsListo] = useState(false);
  const [destText, setDestText] = useState("");
  const [destFinal, setDestFinal] = useState("");
  const [destCoord, setDestCoord] = useState<any>(null);
  const [routeCoords, setRouteCoords] = useState<any[]>([]);
  const [distanceKm, setDistanceKm] = useState("");
  const [durationMin, setDurationMin] = useState("52");
  const [sugerencias, setSugerencias] = useState<any[]>([]);
  const [buscandoSug, setBuscandoSug] = useState(false);
  const [historial, setHistorial] = useState<any[]>([
    {
      nombre: "Institución Educativa 1244 Micaela Bastidas",
      sub: "Comercial, Ate",
      km: "2,1 km",
    },
    {
      nombre: "Hospital Jorge Voto Bernales Corpancho",
      sub: "Carretera Central, Santa Anita",
      km: "2,3 km",
    },
  ]);
  const [tipoViaje, setTipoViaje] = useState("Viaje");
  const [precioViaje, setPrecioViaje] = useState("21,90");
  const [precioConfort, setPrecioConfort] = useState("26,20");
  const [precioPlus, setPrecioPlus] = useState("24,10");
  const [miOferta, setMiOferta] = useState("21,90");
  const [autoAceptar, setAutoAceptar] = useState(false);
  const [timer, setTimer] = useState(119);
  const [conductoresCerca, setConductoresCerca] = useState(20);
  const [viendoOferta, setViendoOferta] = useState(2);
  const [showCancelar, setShowCancelar] = useState(false);
  const [showSubirTarifa, setShowSubirTarifa] = useState(false);
  const mapRef = useRef<any>(null);
  const timeoutRef = useRef<any>(null);
  const ultimaDireccionRef = useRef("");

  const centrarEnMi = (coord: any, zoom = 0.008) => {
    setTimeout(() => {
      mapRef.current?.animateToRegion(
        { ...coord, latitudeDelta: zoom, longitudeDelta: zoom },
        800,
      );
    }, 300);
  };

  const actualizarDireccion = async (coord: any) => {
    try {
      let rev: any = await Location.reverseGeocodeAsync(coord);
      if (rev && rev[0]) {
        const r = rev[0];
        const calle = r.street
          ? r.street + (r.streetNumber ? " " + r.streetNumber : "")
          : "";
        const distrito = r.district || r.city || "";
        const ciudad = r.city || "";
        const pais = r.country || "";
        const full =
          `${calle ? calle + ", " : ""}${distrito ? distrito + ", " : ""}${ciudad ? ciudad + ", " : ""}${pais}`.replace(
            /,\s*$/,
            "",
          );
        const corto = calle ? `${calle}` : distrito;
        if (full && full !== ultimaDireccionRef.current) {
          ultimaDireccionRef.current = full;
          setMyAddress(full);
          setMyAddressCorto(corto || full.split(",")[0]);
        }
      }
    } catch (e) {}
  };

  useEffect(() => {
    let sub: any = null;
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permiso GPS",
          "Activa el GPS para que tu origen sea tu ubicación real en tiempo real",
        );
        return;
      }
      let loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const c = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setMyLoc(c);
      setGpsListo(true);
      centrarEnMi(c);
      actualizarDireccion(c);
      sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 3000,
          distanceInterval: 10,
        },
        (pos) => {
          const nc = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
          setMyLoc(nc);
          setGpsListo(true);
          actualizarDireccion(nc);
        },
      );
    })();
    return () => {
      if (sub) sub.remove();
    };
  }, []);

  const refrescarUbicacion = async () => {
    try {
      let loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const c = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      };
      setMyLoc(c);
      centrarEnMi(c);
      await actualizarDireccion(c);
      Alert.alert(
        "Ubicación actualizada",
        "Tu origen ahora es tu ubicación real en este momento",
      );
    } catch (e) {
      Alert.alert("GPS", "No se pudo actualizar, revisa tu GPS");
    }
  };

  useEffect(() => {
    if (step !== "buscando") return;
    const t = setInterval(() => {
      setTimer((p) => Math.max(0, p - 1));
      if (Math.random() > 0.7) setViendoOferta((v) => Math.min(9, v + 1));
      if (Math.random() > 0.8) setConductoresCerca((c) => Math.max(9, c - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [step]);
  useEffect(() => {
    if (step === "buscando" && timer === 105) setShowSubirTarifa(true);
  }, [timer, step]);
  const fmtTimer = () =>
    `${Math.floor(timer / 60)}:${String(timer % 60).padStart(2, "0")}`;

  const buscarSugerencias = (texto: string) => {
    setDestText(texto);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (texto.trim().length < 2) {
      setSugerencias([]);
      return;
    }
    setBuscandoSug(true);
    timeoutRef.current = setTimeout(async () => {
      try {
        const q = encodeURIComponent(texto.trim());
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${q}&limit=50&addressdetails=1&accept-language=es`,
          { headers: { "User-Agent": "Allhere-App" } },
        );
        const json = await res.json();
        const conKm = (json || []).map((it: any) => ({
          ...it,
          km: distanciaKm(myLoc, {
            latitude: parseFloat(it.lat),
            longitude: parseFloat(it.lon),
          }),
        }));
        conKm.sort(
          (a: any, b: any) =>
            parseFloat(a.km.replace(",", ".")) -
            parseFloat(b.km.replace(",", ".")),
        );
        setSugerencias(conKm);
      } catch (e) {
        setSugerencias([]);
      }
      setBuscandoSug(false);
    }, 400);
  };

  const elegirSugerencia = async (item: any) => {
    Keyboard.dismiss();
    setSugerencias([]);
    const found = {
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
    };
    setDestFinal(item.display_name);
    setDestText(item.display_name.split(",")[0]);
    setDestCoord(found);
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
      }
      setStep("elegir");
      setTimeout(() => {
        mapRef.current?.fitToCoordinates([myLoc, found], {
          edgePadding: { top: 40, right: 40, bottom: 280, left: 40 },
          animated: true,
        });
      }, 500);
    } catch (e) {
      setStep("elegir");
    }
  };

  const precioActual =
    tipoViaje === "Viaje"
      ? miOferta
      : tipoViaje === "Confort"
        ? precioConfort
        : precioPlus;
  const numPrecio = parseFloat(precioActual.replace(",", "."));
  const precioMin = (parseFloat(precioViaje.replace(",", ".")) * 0.8)
    .toFixed(2)
    .replace(".", ",");
  const esMinimo = numPrecio < parseFloat(precioMin.replace(",", "."));
  const esBajo =
    !esMinimo && numPrecio < parseFloat(precioViaje.replace(",", "."));
  const cambiarPrecio = (delta: number) => {
    const n = Math.max(1, numPrecio + delta);
    setMiOferta(n.toFixed(2).replace(".", ","));
  };
  const encontrarOfertas = () => {
    setTimer(119);
    setConductoresCerca(20);
    setViendoOferta(2);
    setShowSubirTarifa(false);
    setStep("buscando");
  };
  const cancelarSolicitud = () => {
    setShowCancelar(false);
    setShowSubirTarifa(false);
    setStep("elegir");
    Alert.alert("Solicitud cancelada", "Volviste a elegir tu viaje");
  };

  // ===== 1. HOME =====
  if (step === "home")
    return (
      <View style={{ flex: 1, backgroundColor: "#fff" }}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            ...INICIO_TEMP,
            latitudeDelta: 0.008,
            longitudeDelta: 0.008,
          }}
          showsTraffic={true}
          onMapReady={() => centrarEnMi(myLoc)}
        >
          <Marker coordinate={myLoc} anchor={{ x: 0.5, y: 0.5 }}>
            <View style={{ alignItems: "center" }}>
              <View
                style={{
                  backgroundColor: "#fff",
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 10,
                  borderWidth: 2,
                  borderColor: BLUE,
                  elevation: 4,
                  maxWidth: 260,
                }}
              >
                <Text style={{ fontWeight: "900", fontSize: 12, color: BLUE }}>
                  📍 Mi ubicación {gpsListo ? "• EN VIVO" : "• Ubicando..."}
                </Text>
                <Text style={{ fontSize: 11 }}>{myAddress}</Text>
              </View>
              <View
                style={{
                  backgroundColor: BLUE,
                  width: 46,
                  height: 46,
                  borderRadius: 23,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 3,
                  borderColor: "#fff",
                  marginTop: 4,
                }}
              >
                <Text style={{ fontSize: 28 }}>🧍</Text>
              </View>
            </View>
          </Marker>
        </MapView>
        <View style={{ position: "absolute", top: 12, left: 12, right: 12 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View
              style={{
                backgroundColor: "#fff",
                width: 44,
                height: 44,
                borderRadius: 22,
                alignItems: "center",
                justifyContent: "center",
                elevation: 4,
              }}
            >
              <Text style={{ fontSize: 22 }}>☰</Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                backgroundColor: "#fff",
                borderRadius: 20,
                padding: 4,
                elevation: 4,
                maxWidth: "82%",
              }}
            >
              <TouchableOpacity
                onPress={refrescarUbicacion}
                style={{
                  backgroundColor: "#eee",
                  borderRadius: 16,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  flex: 1,
                }}
              >
                <Text style={{ fontWeight: "900", fontSize: 12 }}>
                  {gpsListo
                    ? "📍 Punto de recogida • EN VIVO"
                    : "📍 Ubicándote..."}
                </Text>
                <Text style={{ fontSize: 11 }} numberOfLines={1}>
                  {myAddressCorto}
                </Text>
                <Text style={{ fontSize: 10, color: BLUE, fontWeight: "700" }}>
                  ↻ Toca para actualizar ahora
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={refrescarUbicacion}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: "#000",
                  alignItems: "center",
                  justifyContent: "center",
                  marginLeft: 4,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 18 }}>◎</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => setStep("ruta")}
            style={{
              backgroundColor: "#fff",
              borderRadius: 16,
              padding: 14,
              marginTop: 10,
              elevation: 4,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 20 }}>🔍</Text>
            <Text style={{ fontSize: 17, marginLeft: 10, color: "#555" }}>
              ¿A dónde y por cuánto?
            </Text>
          </TouchableOpacity>
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 16,
              padding: 12,
              marginTop: 8,
              elevation: 4,
            }}
          >
            <Text style={{ fontSize: 11, color: BLUE, fontWeight: "900" }}>
              TU UBICACIÓN REAL AHORA:
            </Text>
            <Text style={{ fontWeight: "700", marginTop: 2 }}>{myAddress}</Text>
            <Text style={{ fontSize: 11, color: "#777", marginTop: 2 }}>
              {gpsListo
                ? "Se actualiza sola si te mueves • GPS en vivo"
                : "Activando GPS..."}
            </Text>
            {historial.map((h, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => {
                  setDestText(h.nombre);
                  setStep("ruta");
                }}
                style={{
                  flexDirection: "row",
                  paddingVertical: 8,
                  alignItems: "center",
                  borderTopWidth: 1,
                  borderTopColor: "#EEE",
                  marginTop: 6,
                }}
              >
                <Text style={{ fontSize: 18 }}>🕒</Text>
                <View style={{ marginLeft: 10, flex: 1 }}>
                  <Text style={{ fontWeight: "700" }} numberOfLines={1}>
                    {h.nombre}
                  </Text>
                  <Text style={{ color: "#777", fontSize: 12 }}>{h.sub}</Text>
                </View>
                <Text style={{ color: "#777", fontSize: 12 }}>{h.km}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <View style={{ position: "absolute", bottom: 14, left: 14, right: 14 }}>
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 16,
              padding: 12,
              elevation: 4,
            }}
          >
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <TouchableOpacity
                onPress={() => setStep("ruta")}
                style={{ alignItems: "center", flex: 1 }}
              >
                <View
                  style={{
                    backgroundColor: "#E8F5E9",
                    padding: 10,
                    borderRadius: 12,
                  }}
                >
                  <Text style={{ fontSize: 28 }}>🚕</Text>
                </View>
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    textAlign: "center",
                  }}
                >
                  Viajes en la ciudad
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ alignItems: "center", flex: 1 }}>
                <Text style={{ fontSize: 28 }}>📦</Text>
                <Text style={{ fontSize: 11, fontWeight: "800" }}>
                  Entregas
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ alignItems: "center", flex: 1 }}>
                <Text style={{ fontSize: 28 }}>🛒</Text>
                <Text style={{ fontSize: 11, fontWeight: "800" }}>
                  Marketplace
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={{ alignItems: "center", flex: 1 }}>
                <Text style={{ fontSize: 28 }}>🍔</Text>
                <Text style={{ fontSize: 11, fontWeight: "800" }}>
                  Pedir comida
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );

  // ===== 2. INTRODUCE TU RUTA - DE = GPS REAL =====
  if (step === "ruta")
    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#fff",
            padding: 16,
            paddingTop: 40,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 20, fontWeight: "900" }}>
              Introduce tu ruta
            </Text>
            <TouchableOpacity onPress={() => setStep("home")}>
              <Text style={{ fontSize: 22 }}>✕</Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              backgroundColor: "#EEF2FF",
              borderRadius: 12,
              padding: 12,
              marginTop: 16,
              borderWidth: 1,
              borderColor: BLUE,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text style={{ fontSize: 20 }}>🧍</Text>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={{ color: BLUE, fontSize: 11, fontWeight: "900" }}>
                  De • TU UBICACIÓN REAL EN VIVO {gpsListo ? "🟢" : "🟡"}
                </Text>
                <Text style={{ fontWeight: "700", fontSize: 15 }}>
                  {myAddress}
                </Text>
                <Text style={{ fontSize: 11, color: "#555" }}>
                  Si estás en San Isidro, sale San Isidro. Si estás en Ate, sale
                  Ate.
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={refrescarUbicacion}
              style={{ marginTop: 8 }}
            >
              <Text style={{ color: BLUE, fontWeight: "900", fontSize: 12 }}>
                ↻ Actualizar mi ubicación ahora
              </Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#F0F0F0",
              borderRadius: 14,
              padding: 12,
              borderWidth: 2,
              borderColor: BLUE,
              marginTop: 12,
            }}
          >
            <Text style={{ fontSize: 20 }}>🔍</Text>
            <Text style={{ marginLeft: 6, fontWeight: "700" }}>A </Text>
            <TextInput
              style={{ flex: 1, fontSize: 17 }}
              placeholder="A dónde vas? Ej: calle Arca parro, Ceres medio"
              value={destText}
              onChangeText={buscarSugerencias}
              autoFocus
              returnKeyType="search"
            />
            {destText !== "" && (
              <TouchableOpacity
                onPress={() => {
                  setDestText("");
                  setSugerencias([]);
                }}
              >
                <Text style={{ fontSize: 18 }}>✕</Text>
              </TouchableOpacity>
            )}
            <Text style={{ fontSize: 20 }}>📍</Text>
          </View>
          {buscandoSug && (
            <Text style={{ marginTop: 12, color: BLUE }}>
              🌍 Buscando en todo el mundo...
            </Text>
          )}
          <FlatList
            style={{ marginTop: 12 }}
            data={sugerencias.length > 0 ? sugerencias : historial}
            keyExtractor={(item: any, i) =>
              item.place_id ? String(item.place_id) : "h" + i
            }
            renderItem={({ item }: any) => {
              const esHist = !item.place_id;
              return (
                <TouchableOpacity
                  onPress={() =>
                    esHist ? setDestText(item.nombre) : elegirSugerencia(item)
                  }
                  style={{
                    flexDirection: "row",
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: "#EEE",
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontSize: 20 }}>{esHist ? "🕒" : "📍"}</Text>
                  <View style={{ marginLeft: 10, flex: 1 }}>
                    <Text style={{ fontWeight: "700" }}>
                      {esHist ? item.nombre : item.display_name.split(",")[0]}
                    </Text>
                    <Text style={{ color: "#777", fontSize: 12 }}>
                      {esHist
                        ? item.sub
                        : item.display_name.split(",").slice(1, 4).join(",")}
                    </Text>
                  </View>
                  <Text style={{ color: "#777" }}>
                    {esHist ? item.km : item.km + " km"}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
          {sugerencias.length > 0 && (
            <Text
              style={{
                textAlign: "center",
                color: BLUE,
                fontWeight: "900",
                marginTop: 8,
              }}
            >
              🌍 {sugerencias.length} lugares en el mundo - Toca el tuyo
            </Text>
          )}
        </View>
      </KeyboardAvoidingView>
    );

  // ===== 3. ELEGIR VIAJE - BOTÓN VERDE ARREGLADO =====
  if (step === "elegir")
    return (
      <View style={{ flex: 1, backgroundColor: "#fff" }}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            ...myLoc,
            latitudeDelta: 0.08,
            longitudeDelta: 0.08,
          }}
          showsTraffic={true}
        >
          <Marker coordinate={myLoc} anchor={{ x: 0.5, y: 0.5 }}>
            <View
              style={{
                backgroundColor: BLUE,
                width: 42,
                height: 42,
                borderRadius: 21,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 3,
                borderColor: "#fff",
              }}
            >
              <Text style={{ fontSize: 26 }}>🧍</Text>
            </View>
          </Marker>
          {destCoord && (
            <Marker coordinate={destCoord}>
              <View style={{ alignItems: "center" }}>
                <View
                  style={{
                    backgroundColor: "#fff",
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8,
                    borderWidth: 1,
                    borderColor: "green",
                  }}
                >
                  <Text style={{ fontWeight: "900", fontSize: 11 }}>
                    🎯 Destino
                  </Text>
                </View>
                <Text style={{ fontSize: 36 }}>📍</Text>
              </View>
            </Marker>
          )}
          {routeCoords.length > 0 && (
            <Polyline
              coordinates={routeCoords}
              strokeColor="#000"
              strokeWidth={4}
            />
          )}
        </MapView>
        <View
          style={{
            position: "absolute",
            top: 12,
            left: 12,
            right: 12,
            backgroundColor: "#fff",
            borderRadius: 14,
            padding: 12,
            elevation: 4,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "700" }}>
              📍 {myAddressCorto} • TU UBICACIÓN REAL
            </Text>
            <Text style={{ fontWeight: "700" }}>
              🚩 {destFinal.split(",")[0]}
            </Text>
            <Text style={{ color: "#777", fontSize: 12 }}>
              ~{durationMin} min. • {distanceKm} km • Desde donde estás ahora
            </Text>
          </View>
          <View
            style={{
              backgroundColor: "#EEE",
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
            }}
          >
            <Text style={{ fontWeight: "900", fontSize: 11 }}>Portal</Text>
          </View>
        </View>
        {/* CAMBIO 3 - paddingBottom 34 para que la barra de Android no tape el botón */}
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 16,
            paddingBottom: 34,
          }}
        >
          <TouchableOpacity
            onPress={() => setStep("ruta")}
            style={{ alignSelf: "flex-start" }}
          >
            <Text style={{ fontSize: 22 }}>←</Text>
          </TouchableOpacity>
          {[
            {
              t: "Viaje",
              sub: "Viaja a tu precio",
              precio: precioViaje,
              tiempo: "2 min",
              icon: "🚕",
            },
            {
              t: "Confort",
              sub: "Conductores y carros seleccionados",
              precio: precioConfort,
              tiempo: "3 min",
              icon: "🚙",
            },
            {
              t: "Viaje+",
              sub: "Más espacio y comodidad",
              precio: precioPlus,
              tiempo: "4 min",
              icon: "🚗",
            },
          ].map((v: any) => (
            <TouchableOpacity
              key={v.t}
              onPress={() => {
                setTipoViaje(v.t);
                if (v.t === "Viaje") setMiOferta(precioViaje);
                else if (v.t === "Confort") setMiOferta(precioConfort);
                else setMiOferta(precioPlus);
              }}
              style={{
                flexDirection: "row",
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: "#EEE",
                alignItems: "center",
                backgroundColor: tipoViaje === v.t ? "#F0FFF0" : "#fff",
                borderRadius: 10,
                paddingHorizontal: 8,
              }}
            >
              <Text style={{ fontSize: 28 }}>{v.icon}</Text>
              <View style={{ marginLeft: 10, flex: 1 }}>
                <Text style={{ fontWeight: "900" }}>
                  {v.t}{" "}
                  <Text style={{ fontWeight: "400", fontSize: 12 }}>
                    👥 4 • {v.tiempo}
                  </Text>
                </Text>
                <Text style={{ color: "#777", fontSize: 12 }}>{v.sub}</Text>
                {v.t === "Viaje" && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      marginTop: 6,
                      backgroundColor: "#F5F5F5",
                      borderRadius: 20,
                      padding: 4,
                      alignSelf: "flex-start",
                    }}
                  >
                    <TouchableOpacity
                      onPress={() => cambiarPrecio(-1)}
                      style={{
                        backgroundColor: "#fff",
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ fontWeight: "900" }}>−</Text>
                    </TouchableOpacity>
                    <Text style={{ fontWeight: "900", marginHorizontal: 12 }}>
                      {miOferta} S/
                    </Text>
                    <TouchableOpacity
                      onPress={() => cambiarPrecio(1)}
                      style={{
                        backgroundColor: "#fff",
                        width: 28,
                        height: 28,
                        borderRadius: 14,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text style={{ fontWeight: "900" }}>+</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {v.t === "Viaje" && (
                  <Text style={{ fontSize: 11, color: "#777", marginTop: 2 }}>
                    Tarifa recomendada
                  </Text>
                )}
              </View>
              <Text style={{ fontWeight: "900", fontSize: 16 }}>
                {v.t === "Viaje" ? `~${miOferta} S/` : `~${v.precio} S/`}
              </Text>
            </TouchableOpacity>
          ))}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: 10,
            }}
          >
            <Text>↗</Text>
            <Text style={{ marginLeft: 8, flex: 1 }}>
              Aceptar automáticamente la oferta de {miOferta} S/
            </Text>
            <TouchableOpacity
              onPress={() => setAutoAceptar(!autoAceptar)}
              style={{
                width: 46,
                height: 26,
                borderRadius: 13,
                backgroundColor: autoAceptar ? GREEN : "#DDD",
                alignItems: autoAceptar ? "flex-end" : "flex-start",
                justifyContent: "center",
                padding: 3,
              }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: "#fff",
                }}
              />
            </TouchableOpacity>
          </View>
          {/* BOTÓN VERDE 1 - Ahora usa GREEN_BTN */}
          <TouchableOpacity onPress={() => setStep("ofrece")} style={GREEN_BTN}>
            <Text style={GREEN_BTN_TEXT}>Encontrar ofertas</Text>
          </TouchableOpacity>
        </View>
      </View>
    );

  // ===== 4. OFRECE TU TARIFA - BOTÓN VERDE ARREGLADO =====
  if (step === "ofrece")
    return (
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "#fff",
            padding: 16,
            paddingTop: 40,
            paddingBottom: 34,
          }}
        >
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <TouchableOpacity onPress={() => setStep("elegir")}>
              <Text style={{ fontSize: 22 }}>✕</Text>
            </TouchableOpacity>
            <Text style={{ fontWeight: "900", fontSize: 18 }}>
              Ofrece tu tarifa
            </Text>
            <View style={{ width: 22 }} />
          </View>
          <Text style={{ color: "#777", marginTop: 20 }}>
            Puedes modificar la tarifa recomendada
          </Text>
          <TextInput
            style={{
              fontSize: 52,
              fontWeight: "900",
              marginTop: 8,
              color: esMinimo ? "red" : "#000",
            }}
            value={miOferta}
            onChangeText={setMiOferta}
            keyboardType="numeric"
            autoFocus
          />
          <Text style={{ fontSize: 24, fontWeight: "900", marginTop: -8 }}>
            S/
          </Text>
          {esMinimo ? (
            <Text style={{ color: "red", fontWeight: "700", marginTop: 8 }}>
              La tarifa mínima es {precioMin} S/
            </Text>
          ) : esBajo ? (
            <Text style={{ color: "#E65100", fontWeight: "700", marginTop: 8 }}>
              Menos ofertas y más tiempo de espera
            </Text>
          ) : (
            <Text style={{ color: "#777", marginTop: 8 }}>
              Tarifa recomendada
            </Text>
          )}
          <View
            style={{ height: 1, backgroundColor: "#EEE", marginVertical: 16 }}
          />
          <YapeRow />
          <View
            style={{ height: 1, backgroundColor: "#EEE", marginVertical: 16 }}
          />
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text>↗</Text>
            <Text style={{ marginLeft: 8, flex: 1 }}>
              Aceptar automáticamente al conductor más cercano por {miOferta} S/
            </Text>
            <TouchableOpacity
              onPress={() => setAutoAceptar(!autoAceptar)}
              style={{
                width: 46,
                height: 26,
                borderRadius: 13,
                backgroundColor: autoAceptar ? GREEN : "#DDD",
                alignItems: autoAceptar ? "flex-end" : "flex-start",
                justifyContent: "center",
                padding: 3,
              }}
            >
              <View
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: "#fff",
                }}
              />
            </TouchableOpacity>
          </View>
          <View
            style={{
              backgroundColor: "#F8F8F8",
              borderRadius: 12,
              padding: 12,
              marginTop: 16,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text>🧍</Text>
              <Text style={{ marginLeft: 8, flex: 1 }}>
                {myAddress} • TU UBICACIÓN REAL
              </Text>
              <View
                style={{
                  backgroundColor: "#EEE",
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  borderRadius: 10,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: "900" }}>Portal</Text>
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 10,
              }}
            >
              <Text>🚩</Text>
              <Text style={{ marginLeft: 8, flex: 1 }}>{destFinal}</Text>
              <Text style={{ fontSize: 20 }}>+</Text>
            </View>
          </View>
          {/* BOTÓN VERDE 2 - Ahora usa GREEN_BTN, y si es mínimo se pone gris pero el texto sí se lee */}
          <TouchableOpacity
            onPress={encontrarOfertas}
            disabled={esMinimo}
            style={[GREEN_BTN, esMinimo && { backgroundColor: "#DDD" }]}
          >
            <Text style={GREEN_BTN_TEXT}>
              {esMinimo ? `Sube a mínimo ${precioMin} S/` : "Encontrar ofertas"}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );

  // ===== 5. BUSCANDO CONDUCTORES - BOTONES VERDES ARREGLADOS =====
  if (step === "buscando")
    return (
      <View style={{ flex: 1, backgroundColor: "#fff" }}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          provider={PROVIDER_GOOGLE}
          initialRegion={{
            ...myLoc,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
          showsTraffic={true}
        >
          <Marker coordinate={myLoc} anchor={{ x: 0.5, y: 0.5 }}>
            <View
              style={{
                backgroundColor: "#000",
                width: 40,
                height: 40,
                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 22 }}>🧍</Text>
            </View>
          </Marker>
        </MapView>
        <View
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            backgroundColor: "#fff",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 16,
            paddingBottom: 34,
          }}
        >
          <Text style={{ fontWeight: "900", fontSize: 20 }}>
            {showSubirTarifa ? "Ofreciendo tu tarifa" : "Buscando conductores"}{" "}
            <Text style={{ fontWeight: "400" }}>{fmtTimer()}</Text>
          </Text>
          <Text style={{ color: "#555", marginTop: 4 }}>
            {showSubirTarifa
              ? `${conductoresCerca} conductores están cerca`
              : "✅ Todos los conductores están verificados"}
          </Text>
          {showSubirTarifa && (
            <Text style={{ color: "#888", marginTop: 2 }}>
              {viendoOferta} conductores están viendo tu solicitud
            </Text>
          )}
          <View
            style={{
              height: 6,
              backgroundColor: "#EEE",
              borderRadius: 3,
              marginVertical: 12,
            }}
          >
            <View
              style={{
                height: 6,
                backgroundColor: GREEN,
                borderRadius: 3,
                width: `${(timer / 119) * 100}%`,
              }}
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: "#F5F5F5",
              borderRadius: 20,
              padding: 6,
              justifyContent: "space-between",
            }}
          >
            <TouchableOpacity
              onPress={() => cambiarPrecio(-1)}
              style={{
                backgroundColor: "#fff",
                width: 32,
                height: 32,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontWeight: "900" }}>−</Text>
            </TouchableOpacity>
            <Text style={{ fontWeight: "900", fontSize: 18 }}>
              {miOferta} S/
            </Text>
            <TouchableOpacity
              onPress={() => cambiarPrecio(1)}
              style={{
                backgroundColor: "#fff",
                width: 32,
                height: 32,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontWeight: "900" }}>+</Text>
            </TouchableOpacity>
          </View>
          <Text style={{ color: "#777", marginTop: 6 }}>
            Más ofertas a {precioViaje} S/
          </Text>
          <View
            style={{
              backgroundColor: "#F8F8F8",
              borderRadius: 12,
              padding: 12,
              marginTop: 12,
            }}
          >
            <Text style={{ fontWeight: "700" }}>{miOferta} S/ • Yape</Text>
            <Text style={{ marginTop: 6 }}>🧍 {myAddress}</Text>
            <Text style={{ marginTop: 4 }}>🚩 {destFinal}</Text>
          </View>
          <TouchableOpacity
            onPress={() => setShowCancelar(true)}
            style={{
              backgroundColor: "#EEE",
              padding: 14,
              borderRadius: 12,
              alignItems: "center",
              marginTop: 12,
            }}
          >
            <Text style={{ fontWeight: "900" }}>Cancelar solicitud</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              setStep("enViaje");
              setShowSubirTarifa(false);
            }}
            style={{
              backgroundColor: YELLOW,
              padding: 14,
              borderRadius: 12,
              alignItems: "center",
              marginTop: 8,
              marginBottom: 8,
              borderWidth: 2,
              borderColor: BLUE,
            }}
          >
            <Text style={{ fontWeight: "900", color: BLUE }}>
              Simular: Conductor aceptó → Ver viaje
            </Text>
          </TouchableOpacity>
        </View>
        {showSubirTarifa && !showCancelar && (
          <View
            style={{
              position: "absolute",
              bottom: 20,
              left: 16,
              right: 16,
              backgroundColor: "#fff",
              borderRadius: 16,
              padding: 16,
              paddingBottom: 24,
              elevation: 8,
            }}
          >
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={{ fontWeight: "900", fontSize: 18, flex: 1 }}>
                ¿Todavía necesitas un viaje? Busca de nuevo con una tarifa más
                alta
              </Text>
              <TouchableOpacity onPress={() => setShowSubirTarifa(false)}>
                <Text style={{ fontSize: 20 }}>✕</Text>
              </TouchableOpacity>
            </View>
            {/* BOTÓN VERDE 3 */}
            <TouchableOpacity
              onPress={() => {
                setMiOferta(precioViaje);
                setShowSubirTarifa(false);
                setTimer(119);
              }}
              style={GREEN_BTN}
            >
              <Text style={GREEN_BTN_TEXT}>Buscar por S/{precioViaje}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowCancelar(true)}>
              <Text
                style={{
                  textAlign: "center",
                  marginTop: 10,
                  fontWeight: "700",
                }}
              >
                Quiero cancelar
              </Text>
            </TouchableOpacity>
          </View>
        )}
        {showCancelar && (
          <View
            style={{
              position: "absolute",
              bottom: 20,
              left: 16,
              right: 16,
              backgroundColor: "#fff",
              borderRadius: 16,
              padding: 16,
              paddingBottom: 24,
              elevation: 8,
            }}
          >
            <Text style={{ fontWeight: "900", fontSize: 18 }}>
              ¿Cancelar tu solicitud?
            </Text>
            <Text style={{ color: "#555", marginTop: 6 }}>
              Pueden aparecer mejores ofertas. ¿Quieres seguir buscando un poco
              más?
            </Text>
            {/* BOTÓN VERDE 4 */}
            <TouchableOpacity
              onPress={() => setShowCancelar(false)}
              style={GREEN_BTN}
            >
              <Text style={GREEN_BTN_TEXT}>Seguir buscando</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={cancelarSolicitud}
              style={{ padding: 14, alignItems: "center" }}
            >
              <Text style={{ color: "red", fontWeight: "900" }}>
                Cancelar solicitud
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );

  // ===== 6. EN VIAJE =====
  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <View
        style={{
          backgroundColor: BLUE,
          padding: 14,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            backgroundColor: YELLOW,
            color: BLUE,
            fontWeight: "900",
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 20,
          }}
        >
          ALLHERE
        </Text>
        <Text style={{ color: "#fff", fontWeight: "bold", marginLeft: 10 }}>
          En viaje - Conductor aceptó
        </Text>
      </View>
      <MapView
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        initialRegion={{ ...myLoc, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
        showsTraffic={true}
      >
        <Marker coordinate={myLoc}>
          <View
            style={{
              backgroundColor: BLUE,
              width: 42,
              height: 42,
              borderRadius: 21,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 3,
              borderColor: "#fff",
            }}
          >
            <Text style={{ fontSize: 26 }}>🧍</Text>
          </View>
        </Marker>
        {destCoord && (
          <Marker coordinate={destCoord}>
            <Text style={{ fontSize: 36 }}>📍</Text>
          </Marker>
        )}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor={BLUE}
            strokeWidth={5}
          />
        )}
      </MapView>
      <View style={{ padding: 14, paddingBottom: 30 }}>
        <View
          style={{ backgroundColor: "#E8F5E9", padding: 12, borderRadius: 12 }}
        >
          <Text style={{ fontWeight: "900" }}>
            ✅ ¡Conductor aceptó por {miOferta} S/! OlJier viene en 2 min
          </Text>
          <Text>
            Toyota Yaris • ⭐ 4.9 • Yape • {distanceKm} km • {durationMin} min
          </Text>
          <Text>De: {myAddress}</Text>
          <Text>A: {destFinal}</Text>
        </View>
        <TouchableOpacity
          onPress={() =>
            Share.share({
              message: `Voy en Allhere 🚕 De: ${myAddress} A: ${destFinal} Precio: ${miOferta} S/`,
            })
          }
          style={{
            backgroundColor: BLUE,
            padding: 14,
            borderRadius: 12,
            marginTop: 10,
          }}
        >
          <Text
            style={{ color: "#fff", fontWeight: "900", textAlign: "center" }}
          >
            📍 Compartir ubicación en vivo
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => Linking.openURL("tel:105")}
          style={{
            backgroundColor: "red",
            padding: 14,
            borderRadius: 12,
            marginTop: 10,
          }}
        >
          <Text
            style={{ color: "#fff", fontWeight: "900", textAlign: "center" }}
          >
            🚨 LLAMAR 105
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            Alert.alert(
              "🎉 Felicidades",
              `Llegaste - Pagado con Yape ${miOferta} S/`,
            );
            setStep("home");
            setDestText("");
          }}
          style={{
            backgroundColor: YELLOW,
            padding: 16,
            borderRadius: 14,
            alignItems: "center",
            marginTop: 12,
            borderWidth: 2,
            borderColor: BLUE,
          }}
        >
          <Text style={{ fontWeight: "900", color: BLUE }}>
            Ya llegué → Nuevo viaje
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: "#CCC",
    borderRadius: 12,
    padding: 12,
    marginTop: 6,
  },
});
