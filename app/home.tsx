import { useAudioPlayer } from "expo-audio";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ============ 2 y 3 - MAPA RUTA CURVA REAL - YA NO 2 LÍNEAS RECTAS ============
function MapaRuta({ desde, hasta, distrito }: any) {
  // Curva con 25 puntitos - se ve como ruta de verdad, no recta
  const puntosCurva = [];
  for (let i = 0; i <= 25; i++) {
    const t = i / 25;
    // Curva: de izquierda-abajo a derecha-arriba con panza en el medio
    const x = 30 + t * 230;
    const y = 140 - Math.sin(t * Math.PI) * 70 - t * 50;
    puntosCurva.push({ x, y });
  }
  return (
    <View
      style={{
        height: 210,
        borderRadius: 12,
        marginVertical: 8,
        backgroundColor: "#D6EAF8",
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#B0C4FF",
      }}
    >
      <View
        style={{
          position: "absolute",
          top: 40,
          left: 0,
          right: 0,
          height: 18,
          backgroundColor: "#fff",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 110,
          left: 0,
          right: 0,
          height: 18,
          backgroundColor: "#FFE08A",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 60,
          width: 16,
          backgroundColor: "#fff",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 200,
          width: 16,
          backgroundColor: "#FFB0B0",
        }}
      />
      {/* RUTA CURVA - 25 PUNTOS AZULES */}
      {puntosCurva.map((p, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: p.x,
            top: p.y,
            width: 12,
            height: 12,
            backgroundColor: "#007AFF",
            borderRadius: 6,
            borderWidth: 1,
            borderColor: "#fff",
          }}
        />
      ))}
      {/* ORIGEN - DONDE ESTÁ EL USUARIO */}
      <View
        style={{
          position: "absolute",
          left: 10,
          top: 130,
          backgroundColor: "#007AFF",
          padding: 6,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: "#fff",
        }}
      >
        <Text style={{ color: "#fff", fontSize: 11, fontWeight: "bold" }}>
          📍 TÚ - {desde}
        </Text>
      </View>
      {/* DESTINO - A DONDE VA */}
      <View
        style={{
          position: "absolute",
          right: 10,
          top: 15,
          backgroundColor: "#FF4444",
          padding: 6,
          borderRadius: 20,
          borderWidth: 2,
          borderColor: "#fff",
          maxWidth: 170,
        }}
      >
        <Text style={{ color: "#fff", fontSize: 11, fontWeight: "bold" }}>
          🎯 {hasta || "LARCOMAR"}
        </Text>
        <Text style={{ color: "#fff", fontSize: 9 }}>
          {distrito || "Miraflores"}
        </Text>
      </View>
      <Text
        style={{
          position: "absolute",
          bottom: 8,
          left: 8,
          fontSize: 10,
          backgroundColor: "#fff",
          padding: 3,
          borderRadius: 6,
        }}
      >
        Google • Ruta curva • {desde} → {hasta}
      </Text>
    </View>
  );
}

// ============ 5 - JUEGO ARREGLADO - AHORA SÍ SE MUEVE ============
function JuegoCarrito() {
  const [x, setX] = useState(120);
  const [baches, setBaches] = useState([
    { id: 1, x: 100, y: 0 },
    { id: 2, x: 200, y: -150 },
  ]);
  const [puntos, setPuntos] = useState(0);
  const [vivo, setVivo] = useState(false);
  const [empezado, setEmpezado] = useState(false);

  useEffect(() => {
    if (!vivo) return;
    const t = setInterval(() => {
      setBaches((prev) => {
        const nuevos = prev.map((b) => ({ ...b, y: b.y + 10 }));
        // Si chocó
        nuevos.forEach((b) => {
          if (b.y > 150 && b.y < 195 && Math.abs(b.x - x) < 35) setVivo(false);
        });
        if (nuevos[0].y > 260)
          return [
            { id: Math.random(), x: 20 + Math.random() * 220, y: -20 },
            { id: Math.random(), x: 20 + Math.random() * 220, y: -170 },
          ];
        return nuevos;
      });
      setPuntos((p) => p + 1);
    }, 60);
    return () => clearInterval(t);
  }, [vivo, x]);

  const jugar = () => {
    setPuntos(0);
    setX(120);
    setBaches([
      { id: 1, x: 100, y: 0 },
      { id: 2, x: 200, y: -150 },
    ]);
    setVivo(true);
    setEmpezado(true);
  };

  return (
    <View
      style={{
        height: 280,
        backgroundColor: "#111",
        borderRadius: 12,
        overflow: "hidden",
        marginVertical: 8,
      }}
    >
      <Text
        style={{
          color: "#fff",
          textAlign: "center",
          marginTop: 6,
          fontWeight: "bold",
        }}
      >
        🚗 PUNTOS: {puntos} {!vivo && empezado ? "💥 ¡CHOCASTE!" : ""}
      </Text>
      {!empezado || !vivo ? (
        <TouchableOpacity
          onPress={jugar}
          style={{
            backgroundColor: "#FFD700",
            padding: 12,
            borderRadius: 10,
            alignSelf: "center",
            marginTop: 70,
          }}
        >
          <Text style={{ fontWeight: "bold" }}>
            {!empezado ? "▶️ ¡JUGAR AHORA!" : "🔄 JUGAR DE NUEVO"}
          </Text>
        </TouchableOpacity>
      ) : null}
      {vivo &&
        baches.map((b) => (
          <View
            key={b.id}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y,
              width: 42,
              height: 22,
              backgroundColor: "#000",
              borderWidth: 2,
              borderColor: "#FFD700",
              borderRadius: 10,
            }}
          />
        ))}
      {vivo && (
        <View
          style={{
            position: "absolute",
            left: x,
            top: 175,
            width: 52,
            height: 34,
            backgroundColor: "#FFD700",
            borderRadius: 8,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 24 }}>🚕</Text>
        </View>
      )}
      <View
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          flexDirection: "row",
        }}
      >
        <TouchableOpacity
          onPressIn={() => vivo && setX((v) => Math.max(10, v - 45))}
          style={{
            flex: 1,
            backgroundColor: "#00D4FF",
            padding: 18,
            alignItems: "center",
            borderRightWidth: 2,
            borderColor: "#111",
          }}
        >
          <Text style={{ fontSize: 28 }}>◀️</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPressIn={() => vivo && setX((v) => Math.min(230, v + 45))}
          style={{
            flex: 1,
            backgroundColor: "#00D4FF",
            padding: 18,
            alignItems: "center",
          }}
        >
          <Text style={{ fontSize: 28 }}>▶️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Index() {
  const audioInicio = useAudioPlayer(require("../assets/allhereinicio.mp3"));
  const audioFelicidades = useAudioPlayer(require("../assets/felicidades.mp3"));
  const audioCarga = useAudioPlayer(require("../assets/cargaya.mp3"));
  const audioMientras = useAudioPlayer(require("../assets/mientras.mp3"));
  const audioUnMinuto = useAudioPlayer(require("../assets/unminuto.mp3"));

  const [prendido, setPrendido] = useState(false);
  const [vista, setVista] = useState("inicio");
  const [ciudad, setCiudad] = useState("LIMA - SURCO");
  const [enLinea, setEnLinea] = useState(true);
  const [saldo, setSaldo] = useState(245);
  const [puntos, setPuntos] = useState(850);
  const [categoria, setCategoria] = useState("👑 PREMIUM");
  const [plazo, setPlazo] = useState("12 días");
  const [chk1, setChk1] = useState(false);
  const [chk2, setChk2] = useState(false);
  const [chk3, setChk3] = useState(false);
  const [seg, setSeg] = useState(24);
  const [cajaActiva, setCajaActiva] = useState("");
  const [archivoTaxis, setArchivoTaxis] = useState("Ningún archivo todavía");
  const [archivoMonedero, setArchivoMonedero] = useState(
    "Ningún archivo todavía",
  );
  const [destino, setDestino] = useState("");
  const [distritoDestino, setDistritoDestino] = useState("Miraflores");
  const [resultados, setResultados] = useState<any[]>([]);
  const [califPasajero, setCalifPasajero] = useState(0);
  const [viajeActivo, setViajeActivo] = useState<any>(null);
  const [viajesHoy, setViajesHoy] = useState(8);
  const [gananciaHoy, setGananciaHoy] = useState(245);
  const [msgRecarga, setMsgRecarga] = useState("");
  const [puntosJuego, setPuntosJuego] = useState(0);
  const [tiempoJuego, setTiempoJuego] = useState(30);
  const [jugando, setJugando] = useState(false);
  const [posMoneda, setPosMoneda] = useState({ top: 50, left: 100 });
  // 4 - CASILLA PRECIO USUARIO
  const [precioUsuario, setPrecioUsuario] = useState("15");
  const [solicitudes, setSolicitudes] = useState([
    {
      nombre: "María G. ⭐ 4.9",
      detalle: "128 viajes • Comité Surco ✅",
      desde: "Benavides",
      hasta: "Larcomar",
      distrito: "Miraflores",
      km: "4.2 km • 12 min",
      precio: 15,
    },
    {
      nombre: "Juan P. ⭐ 4.8",
      detalle: "86 viajes • Comité Surco ✅",
      desde: "Caminos del Inca",
      hasta: "Jockey Plaza",
      distrito: "Surco",
      km: "3.8 km • 10 min",
      precio: 18,
    },
    {
      nombre: "Lucía R. ⭐ 5.0",
      detalle: "210 viajes • Comité Surco ✅",
      desde: "Av. Primavera",
      hasta: "Parque Kennedy",
      distrito: "Miraflores",
      km: "5.1 km • 15 min",
      precio: 20,
    },
  ]);

  // 1 - BUSCADOR ARREGLADO: TRAE TODAS LAS DIRECCIONES CON DISTRITO
  const buscarDirecciones = async (texto: string) => {
    setDestino(texto);
    if (texto.length < 3) {
      setResultados([]);
      return;
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(texto + ", Lima, Peru")}&format=json&addressdetails=1&limit=20&countrycodes=pe`,
        { headers: { "User-Agent": "AllHereApp" } },
      );
      const datos = await res.json();
      setResultados(datos);
    } catch (e) {}
  };
  // Saca distrito real de cada resultado
  const sacarDistrito = (item: any) =>
    item.address?.city_district ||
    item.address?.suburb ||
    item.address?.town ||
    item.address?.village ||
    item.address?.neighbourhood ||
    item.address?.city ||
    "Lima";

  const empezarJuego = () => {
    setPuntosJuego(0);
    setTiempoJuego(30);
    setJugando(true);
    setPosMoneda({
      top: 40 + Math.random() * 80,
      left: 40 + Math.random() * 180,
    });
  };
  useEffect(() => {
    if (!jugando) return;
    if (tiempoJuego <= 0) {
      setJugando(false);
      return;
    }
    const t = setTimeout(() => setTiempoJuego(tiempoJuego - 1), 1000);
    return () => clearTimeout(t);
  }, [tiempoJuego, jugando]);
  const atraparMoneda = () => {
    setPuntosJuego(puntosJuego + 1);
    setPosMoneda({
      top: 30 + Math.random() * 90,
      left: 30 + Math.random() * 190,
    });
  };
  useEffect(() => {
    const t = setInterval(() => setSeg((s) => (s <= 0 ? 24 : s - 1)), 1000);
    return () => clearInterval(t);
  }, []);
  const sonar = (player: any) => {
    try {
      player.seekTo(0);
      player.play();
    } catch (e) {}
  };
  const prender = () => {
    sonar(audioInicio);
    setTimeout(() => {
      setPrendido(true);
      sonar(audioFelicidades);
    }, 2200);
  };
  const abrirMapaReal = () =>
    Linking.openURL(
      `https://www.google.com/maps/dir/C.+La+Habana,+Surco/${encodeURIComponent(destino || "Larcomar,+Miraflores")}`,
    );

  // ============ 6 - AUDIOS CORRECTOS ============
  // RECARGASTE solo cuando recarga conductor
  const recargar = (monto: number, medio: string) => {
    setSaldo(saldo + monto);
    setPuntos(puntos + 10);
    setMsgRecarga(`🎉 ¡FELICIDADES RECARGASTE! S/ ${monto} por ${medio}`);
    sonar(audioCarga);
  };
  // PASAJERO PIDE -> VA AL CONDUCTOR AUTOMÁTICO
  const pedirTaxi = () => {
    const precio = parseInt(precioUsuario) || 15;
    const nuevo = {
      nombre: "TÚ - Pasajero ⭐ 5.0",
      detalle: "Tu pedido • Ahora • ¡NUEVO!",
      desde: "C. La Habana",
      hasta: destino || "Larcomar",
      distrito: distritoDestino,
      km: "4.2 km • 12 min",
      precio,
    };
    setSolicitudes((prev) => [nuevo, ...prev]);
    setViajeActivo({ ...nuevo, estado: "ESPERANDO CONDUCTOR" });
    Alert.alert(
      "¡Taxi Pedido!",
      `Pediste por S/ ${precio} a ${destino}. Ya le llegó al conductor.`,
    );
  };
  // CONDUCTOR ACEPTA -> SUENA "MIENTRAS ESPERAS DIVIÉRTETE CON OLJIER"
  const aceptar = (
    nombre: string,
    monto: number,
    desde: string,
    hasta: string,
    distrito: string,
  ) => {
    setViajeActivo({
      nombre,
      desde,
      hasta,
      distrito,
      precio: monto,
      estado: "CONDUCTOR EN CAMINO",
    });
    setSolicitudes((prev) => prev.filter((s) => s.nombre !== nombre));
    sonar(audioMientras);
    Alert.alert(
      "¡Aceptado!",
      `Vas por ${nombre} - S/ ${monto} a ${hasta} - ${distrito}`,
    );
  };
  // FALTA 1 MIN -> SUENA "ALLHERE ESTÁ A UN MINUTO"
  const faltaUnMinuto = () => {
    sonar(audioUnMinuto);
    Alert.alert("¡A 1 minuto!", "AllHere está a un minuto de llegar.");
    if (viajeActivo)
      setViajeActivo({ ...viajeActivo, estado: "A 1 MINUTO - YA LLEGA" });
  };
  // LLEGA -> SUENA "LLEGASTE A TU DESTINO" (felicidades)
  const terminarViaje = () => {
    if (!viajeActivo) return;
    const monto = viajeActivo.precio || 15;
    setSaldo((s) => s + monto);
    setPuntos((p) => Math.min(1000, p + 10));
    setViajesHoy((v) => v + 1);
    setGananciaHoy((g) => g + monto);
    setViajeActivo({ ...viajeActivo, estado: "LLEGASTE A TU DESTINO" });
    sonar(audioFelicidades);
    Alert.alert("¡Llegaste a tu destino!", `Ganaste S/ ${monto} - Califícalo.`);
  };
  const calificarPasajero = (estrellas: number) => {
    setCalifPasajero(estrellas);
    sonar(audioFelicidades);
    Alert.alert("¡Gracias!", `Calificaste con ${estrellas} estrellas ⭐`);
    setViajeActivo(null);
  };
  const revisarCategoria = (c1: boolean, c2: boolean, c3: boolean) => {
    const tot = (c1 ? 1 : 0) + (c2 ? 1 : 0) + (c3 ? 1 : 0);
    if (tot === 0) setCategoria("👑 PREMIUM");
    else if (tot === 1) setCategoria("🚗 AUTO SIMPLE");
    else setCategoria("🟡 EN REVISIÓN");
  };
  const subirAppTaxis = () => {
    setCajaActiva("taxi");
    sonar(audioFelicidades);
    Alert.alert("📂 App Taxis", "¿Qué quieres subir?", [
      {
        text: "📱 APK",
        onPress: () => {
          setArchivoTaxis("✅ app-taxis.apk - 12 MB");
          Alert.alert("¡Listo!", "Se subió app-taxis.apk");
        },
      },
      {
        text: "📄 PDF",
        onPress: () => {
          setArchivoTaxis("✅ documento-taxis.pdf");
          Alert.alert("¡Listo!", "Se subió");
        },
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };
  const subirMonedero = () => {
    setCajaActiva("monedero");
    sonar(audioCarga);
    Alert.alert("💰 Monedero", "¿Qué quieres subir?", [
      {
        text: "💰 Monedero",
        onPress: () => {
          setArchivoMonedero("✅ monedero-allhere.pdf");
          Alert.alert("¡Listo!", "Se subió");
        },
      },
      {
        text: "📸 Captura Yape/Plin",
        onPress: () => {
          setArchivoMonedero("✅ captura-yape.jpg");
          Alert.alert("¡Listo!", "Se subió");
        },
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  if (!prendido) {
    return (
      <SafeAreaView style={styles.prendido}>
        <Image
          source={require("../assets/images/allhereinicio.png")}
          style={{ width: 280, height: 280, borderRadius: 30 }}
          resizeMode="contain"
        />
        <Text style={styles.tituloPrendido}>ALLHERE</Text>
        <Text style={{ color: "#B0C4FF", marginTop: 6 }}>
          Tu app de taxis • Hecha en Perú 🇵🇪
        </Text>
        <TouchableOpacity style={styles.btnPrender} onPress={prender}>
          <Text style={{ fontWeight: "bold", fontSize: 16 }}>
            🔑 PRENDER ALLHERE
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (vista === "inicio") {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#F2F2F2" }}>
        <MapaRuta
          desde="C. La Habana"
          hasta={destino || "Larcomar"}
          distrito={distritoDestino}
        />
        <ScrollView style={{ backgroundColor: "#F2F2F2" }}>
          <View
            style={{
              backgroundColor: "#fff",
              margin: 10,
              borderRadius: 16,
              padding: 12,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: "#F2F2F2",
                padding: 14,
                borderRadius: 12,
                flexDirection: "row",
                alignItems: "center",
              }}
              onPress={() => setVista("pasajero")}
            >
              <Text style={{ fontSize: 20 }}>🔍 </Text>
              <Text style={{ fontWeight: "bold", fontSize: 20 }}>
                ¿A dónde y por cuánto?
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 14,
              }}
              onPress={() => {
                setDestino("Institución Educativa Micaela Bastidas");
                setDistritoDestino("Ate");
                setVista("pasajero");
              }}
            >
              <Text style={{ fontSize: 18, marginRight: 10 }}>🕒</Text>
              <View>
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  Institución Edu...caela Bastidas
                </Text>
                <Text style={{ color: "#666" }}>Comercial, Ate</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 12,
              }}
              onPress={() => {
                setDestino("Hospital Jorge...les Corpancho");
                setDistritoDestino("Santa Anita");
                setVista("pasajero");
              }}
            >
              <Text style={{ fontSize: 18, marginRight: 10 }}>🕒</Text>
              <View>
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  Hospital Jorge...les Corpancho
                </Text>
                <Text style={{ color: "#666" }}>
                  Carretera Central, Santa Anita
                </Text>
              </View>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: "row", marginHorizontal: 10, gap: 8 }}>
            <TouchableOpacity
              style={{
                flex: 1.2,
                backgroundColor: "#F5F0E6",
                borderRadius: 16,
                padding: 12,
                height: 170,
              }}
              onPress={() => setVista("pasajero")}
            >
              <Text style={{ fontWeight: "bold", fontSize: 15 }}>
                Viajes en la ciudad
              </Text>
              <Text
                style={{ fontSize: 60, textAlign: "center", marginTop: 20 }}
              >
                🚗
              </Text>
              <Text
                style={{ textAlign: "center", fontSize: 11, color: "#666" }}
              >
                🚖 PEDIR TAXI
              </Text>
            </TouchableOpacity>
            <View style={{ flex: 1, gap: 8 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: "#F5F0E6",
                  borderRadius: 16,
                  padding: 10,
                  height: 81,
                }}
                onPress={() => setVista("pasajero")}
              >
                <Text style={{ fontWeight: "bold" }}>Entregas</Text>
                <Text style={{ fontSize: 30, textAlign: "right" }}>📦</Text>
              </TouchableOpacity>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: "#F5F0E6",
                    borderRadius: 12,
                    padding: 8,
                    alignItems: "center",
                  }}
                  onPress={() => setVista("pasajero")}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                    Marketplace
                  </Text>
                  <Text style={{ fontSize: 28 }}>🛍️</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    flex: 1,
                    backgroundColor: "#F5F0E6",
                    borderRadius: 12,
                    padding: 8,
                    alignItems: "center",
                  }}
                  onPress={() => setVista("pasajero")}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                    Pedir comida
                  </Text>
                  <Text style={{ fontSize: 28 }}>🍔</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: "row", margin: 10, gap: 8 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#fff",
                borderRadius: 14,
                padding: 8,
                alignItems: "center",
              }}
              onPress={() => setVista("pasajero")}
            >
              <Text style={{ fontSize: 36 }}>🚚</Text>
              <Text style={{ fontWeight: "bold", fontSize: 12 }}>Flete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#fff",
                borderRadius: 14,
                padding: 8,
                alignItems: "center",
              }}
              onPress={() => setVista("pasajero")}
            >
              <Text style={{ fontSize: 36 }}>🧳</Text>
              <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                Ciudad ...
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#fff",
                borderRadius: 14,
                padding: 8,
                alignItems: "center",
              }}
              onPress={() => setVista("pasajero")}
            >
              <Text style={{ fontSize: 36 }}>🍟</Text>
              <Text style={{ fontWeight: "bold", fontSize: 12 }}>McDonal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#fff",
                borderRadius: 14,
                padding: 8,
                alignItems: "center",
              }}
              onPress={() => setVista("pasajero")}
            >
              <Text style={{ fontSize: 36 }}>🏪</Text>
              <Text style={{ fontWeight: "bold", fontSize: 12 }}>Tambo</Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 10,
              marginBottom: 10,
              gap: 6,
            }}
          >
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#0A0F2E",
                padding: 12,
                borderRadius: 12,
              }}
              onPress={() => setVista("conductor")}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                👤 SOY CONDUCTOR
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#FF6B00",
                padding: 12,
                borderRadius: 12,
              }}
              onPress={() => setVista("admin")}
            >
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "bold",
                  textAlign: "center",
                }}
              >
                🛡️ SOY ADMIN
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0A0F2E" }}>
      <ScrollView style={{ backgroundColor: "#EAF2FF" }}>
        <View style={styles.top}>
          <TouchableOpacity onPress={() => setVista("inicio")}>
            <Text style={{ color: "#fff", fontSize: 20 }}>←</Text>
          </TouchableOpacity>
          <Image
            source={require("../assets/images/allhere.png")}
            style={{ width: 52, height: 32, borderRadius: 8 }}
            resizeMode="contain"
          />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 18 }}>
              ALLHERE
            </Text>
            <Text style={{ color: "#B0C4FF", fontSize: 10 }}>
              LIMA - SURCO • Comité Surco
            </Text>
          </View>
          <View style={styles.contometro}>
            <Text style={{ fontWeight: "bold", fontSize: 11 }}>
              ⭐ {puntos}/1000
            </Text>
            <Text style={{ fontSize: 9, fontWeight: "bold" }}>
              ●●●●●●●● 8H GRATIS
            </Text>
            <View
              style={{
                height: 6,
                backgroundColor: "#fff",
                borderRadius: 10,
                marginTop: 3,
                width: 90,
              }}
            >
              <View
                style={{
                  height: 6,
                  backgroundColor: "#00AA00",
                  borderRadius: 10,
                  width: `${(puntos / 1000) * 100}%`,
                }}
              />
            </View>
          </View>
        </View>
        <View style={{ flexDirection: "row", margin: 8, gap: 5 }}>
          <TouchableOpacity
            style={[
              styles.tab,
              vista === "conductor" && { backgroundColor: "#00D4FF" },
            ]}
            onPress={() => setVista("conductor")}
          >
            <Text style={{ fontWeight: "bold", fontSize: 12 }}>
              👤 CONDUCTOR
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              vista === "pasajero" && { backgroundColor: "#FFC800" },
            ]}
            onPress={() => setVista("pasajero")}
          >
            <Text style={{ fontWeight: "bold", fontSize: 12 }}>
              🚖 PASAJERO
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              vista === "admin" && { backgroundColor: "#FF6B00" },
            ]}
            onPress={() => setVista("admin")}
          >
            <Text style={{ fontWeight: "bold", fontSize: 12 }}>🛡️ ADMIN</Text>
          </TouchableOpacity>
        </View>

        {vista === "conductor" && (
          <>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>1. 📍 ¿DÓNDE ESTÁS?</Text>
              <Text
                style={{
                  backgroundColor: "#E6FBFF",
                  padding: 6,
                  borderRadius: 8,
                  marginTop: 6,
                  fontSize: 12,
                }}
              >
                📍 {ciudad} • Comité SURCO • S/ 8 • {categoria}
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                <TouchableOpacity
                  style={[styles.btnLinea, { backgroundColor: "#00AA00" }]}
                  onPress={() => {
                    setEnLinea(true);
                    sonar(audioUnMinuto);
                  }}
                >
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    🟢 EN LÍNEA
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnLinea, { backgroundColor: "#EEF2FF" }]}
                  onPress={() => setEnLinea(false)}
                >
                  <Text style={{ fontWeight: "bold" }}>⚪ FUERA</Text>
                </TouchableOpacity>
              </View>
              <Text
                style={{
                  textAlign: "center",
                  marginTop: 5,
                  color: "#00AA00",
                  fontSize: 12,
                }}
              >
                {enLinea
                  ? "🟢 En línea - Te llegan viajes"
                  : "⚪ Fuera de línea"}
              </Text>
              {viajeActivo && (
                <View
                  style={{
                    backgroundColor: "#E6FFEA",
                    padding: 10,
                    borderRadius: 10,
                    marginTop: 8,
                  }}
                >
                  <Text style={{ fontWeight: "bold" }}>
                    🚖 VIAJE ACTIVO: {viajeActivo.estado}
                  </Text>
                  <Text>
                    {viajeActivo.desde} → {viajeActivo.hasta} -{" "}
                    {viajeActivo.distrito} • S/ {viajeActivo.precio}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                2. 🗺️ MAPA - RUTA DEL USUARIO
              </Text>
              {/* AHORA EL MAPA CAMBIA SOLO SEGÚN EL VIAJE */}
              <MapaRuta
                desde={viajeActivo ? viajeActivo.desde : "C. La Habana"}
                hasta={viajeActivo ? viajeActivo.hasta : "Esperando pedido..."}
                distrito={viajeActivo ? viajeActivo.distrito : "Lima"}
              />
              <Text style={styles.calleVerde}>
                🟢 Av. Benavides - Libre • 4 min
              </Text>
              <Text style={styles.calleVerde}>
                🟢 Av. Caminos del Inca - Libre • 6 min
              </Text>
              <Text style={styles.calleAmarilla}>
                🟡 Av. Primavera - Lento • 12 min
              </Text>
              <Text style={styles.calleRoja}>
                🔴 Av. Javier Prado - ¡Tráfico! • 28 min
              </Text>
              <TouchableOpacity
                style={{
                  backgroundColor: "#0A0F2E",
                  padding: 12,
                  borderRadius: 10,
                  marginTop: 8,
                }}
                onPress={abrirMapaReal}
              >
                <Text
                  style={{
                    color: "#fff",
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  🗺️ ABRIR EN GOOGLE MAPS REAL
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.card}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                }}
              >
                <Text style={{ fontWeight: "bold" }}>
                  3. 📩 USUARIOS PIDIENDO TAXI
                </Text>
                <Text
                  style={{
                    backgroundColor: "#FF4444",
                    color: "#fff",
                    padding: 4,
                    borderRadius: 12,
                    fontSize: 11,
                  }}
                >
                  ⏰ {seg}s
                </Text>
              </View>
              {solicitudes.map((s, i) => (
                <View
                  key={i}
                  style={{
                    backgroundColor: s.nombre.includes("TÚ")
                      ? "#FFF8D6"
                      : "#EEF2FF",
                    padding: 10,
                    borderRadius: 12,
                    marginTop: 8,
                    borderWidth: s.nombre.includes("TÚ") ? 2 : 0,
                    borderColor: "#FFC800",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text style={{ fontWeight: "bold" }}>👤 {s.nombre}</Text>
                    <Text
                      style={{
                        fontWeight: "bold",
                        fontSize: 18,
                        color: "#00AA00",
                      }}
                    >
                      S/ {s.precio}
                    </Text>
                  </View>
                  <Text style={{ fontSize: 11 }}>{s.detalle}</Text>
                  <Text style={{ fontSize: 12, marginTop: 4 }}>
                    📍 {s.desde} → 🎯 {s.hasta} - {s.distrito}
                  </Text>
                  <Text style={{ fontSize: 11 }}>{s.km}</Text>
                  <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                    <TouchableOpacity
                      style={{
                        flex: 2,
                        backgroundColor: "#00AA00",
                        padding: 10,
                        borderRadius: 10,
                      }}
                      onPress={() =>
                        aceptar(
                          s.nombre,
                          s.precio,
                          s.desde,
                          s.hasta,
                          s.distrito,
                        )
                      }
                    >
                      <Text
                        style={{
                          color: "#fff",
                          fontWeight: "bold",
                          textAlign: "center",
                        }}
                      >
                        ✅ ACEPTAR S/ {s.precio}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{
                        flex: 1,
                        backgroundColor: "#fff",
                        padding: 10,
                        borderRadius: 10,
                      }}
                      onPress={() =>
                        setSolicitudes((prev) =>
                          prev.filter((_, idx) => idx !== i),
                        )
                      }
                    >
                      <Text style={{ fontWeight: "bold", textAlign: "center" }}>
                        OMITIR
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              {viajeActivo && viajeActivo.estado === "CONDUCTOR EN CAMINO" && (
                <TouchableOpacity
                  style={{
                    backgroundColor: "#FFC800",
                    padding: 12,
                    borderRadius: 10,
                    marginTop: 8,
                  }}
                  onPress={faltaUnMinuto}
                >
                  <Text style={{ fontWeight: "bold", textAlign: "center" }}>
                    ⏰ FALTA 1 MIN - AVISAR AL PASAJERO
                  </Text>
                </TouchableOpacity>
              )}
              {viajeActivo &&
                (viajeActivo.estado.includes("EN CAMINO") ||
                  viajeActivo.estado.includes("1 MINUTO")) && (
                  <TouchableOpacity
                    style={{
                      backgroundColor: "#0A0F2E",
                      padding: 12,
                      borderRadius: 10,
                      marginTop: 8,
                    }}
                    onPress={terminarViaje}
                  >
                    <Text
                      style={{
                        color: "#fff",
                        fontWeight: "bold",
                        textAlign: "center",
                      }}
                    >
                      🏁 LLEGAMOS - TERMINAR VIAJE
                    </Text>
                  </TouchableOpacity>
                )}
              {viajeActivo && viajeActivo.estado.includes("LLEGASTE") && (
                <View
                  style={{
                    backgroundColor: "#FFF8D6",
                    padding: 10,
                    borderRadius: 12,
                    marginTop: 8,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ fontWeight: "bold" }}>
                    ⭐ CALIFICA AL PASAJERO
                  </Text>
                  <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <TouchableOpacity
                        key={n}
                        onPress={() => calificarPasajero(n)}
                      >
                        <Text style={{ fontSize: 32 }}>
                          {n <= califPasajero ? "⭐" : "☆"}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </View>
            <View style={styles.escritorio}>
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                4. 🖥️ MI ESCRITORIO
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                <TouchableOpacity
                  style={[
                    styles.cajita,
                    cajaActiva === "taxi" && styles.cajitaActiva,
                  ]}
                  onPress={subirAppTaxis}
                >
                  <Text style={{ fontSize: 22 }}>📂</Text>
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    app taxis
                  </Text>
                  <Text style={{ color: "#B0C4FF", fontSize: 10 }}>
                    Toca para Examinar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.cajita,
                    { borderColor: "#FFC800" },
                    cajaActiva === "monedero" && styles.cajitaActiva,
                  ]}
                  onPress={subirMonedero}
                >
                  <Text style={{ fontSize: 22 }}>💰</Text>
                  <Text style={{ color: "#fff", fontWeight: "bold" }}>
                    monedero
                  </Text>
                  <Text style={{ color: "#B0C4FF", fontSize: 10 }}>
                    Toca para Examinar
                  </Text>
                </TouchableOpacity>
              </View>
              <View
                style={{
                  backgroundColor: "#fff",
                  padding: 8,
                  borderRadius: 10,
                  marginTop: 8,
                }}
              >
                <Text style={{ fontSize: 11, fontWeight: "bold" }}>
                  📂 App Taxis:
                </Text>
                <Text style={{ fontSize: 11 }}>{archivoTaxis}</Text>
                <Text
                  style={{ fontSize: 11, fontWeight: "bold", marginTop: 6 }}
                >
                  💰 Monedero:
                </Text>
                <Text style={{ fontSize: 11 }}>{archivoMonedero}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>5. 💰 MI MONEDERO</Text>
              <View
                style={{
                  backgroundColor: "#0A0F2E",
                  padding: 12,
                  borderRadius: 12,
                  marginTop: 8,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#fff", fontSize: 11 }}>
                  Tu saldo ahora
                </Text>
                <Text
                  style={{ color: "#fff", fontWeight: "bold", fontSize: 28 }}
                >
                  S/ {saldo.toFixed(2)}
                </Text>
                <Text style={{ color: "#fff", fontSize: 11 }}>
                  Hoy S/ {gananciaHoy} • {viajesHoy} viajes • Comisión 0%
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                <TouchableOpacity
                  style={[styles.btnRecarga, { backgroundColor: "#7A00FF" }]}
                  onPress={() => recargar(20, "Yape")}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                  >
                    💜 Yape{"\n"}S/ 20
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnRecarga, { backgroundColor: "#00AA00" }]}
                  onPress={() => recargar(50, "Plin")}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                  >
                    💚 Plin{"\n"}S/ 50
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnRecarga, { backgroundColor: "#0A0F2E" }]}
                  onPress={() => recargar(100, "Wise")}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontWeight: "bold",
                      textAlign: "center",
                    }}
                  >
                    🌍 Wise{"\n"}S/ 100
                  </Text>
                </TouchableOpacity>
              </View>
              <Text
                style={{
                  textAlign: "center",
                  color: "#00AA00",
                  fontSize: 12,
                  marginTop: 6,
                  fontWeight: "bold",
                }}
              >
                {msgRecarga}
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>6. 🔄 RENOVAR DATOS</Text>
              <Text style={{ fontSize: 11, color: "#666" }}>
                Te falta: {plazo}
              </Text>
              <Text style={{ marginTop: 8 }}>Categoría: {categoria}</Text>
              <TouchableOpacity
                onPress={() => {
                  const v = !chk1;
                  setChk1(v);
                  revisarCategoria(v, chk2, chk3);
                }}
              >
                <Text style={{ marginTop: 6 }}>
                  🚨 Infracciones {chk1 ? "✅" : "⬜"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const v = !chk2;
                  setChk2(v);
                  revisarCategoria(chk1, v, chk3);
                }}
              >
                <Text style={{ marginTop: 4 }}>
                  🚗 Carro deteriorado {chk2 ? "✅" : "⬜"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const v = !chk3;
                  setChk3(v);
                  revisarCategoria(chk1, chk2, v);
                }}
              >
                <Text style={{ marginTop: 4 }}>
                  📄 Papeles vencidos {chk3 ? "✅" : "⬜"}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {vista === "pasajero" && (
          <>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                🚖 PASAJERO - PIDE TU TAXI
              </Text>
              <Text style={{ fontSize: 12, marginTop: 6 }}>
                ¿A dónde vas? - Toca una dirección con su distrito
              </Text>
              <TextInput
                placeholder="Escribe tu destino... Ej: La Molina"
                value={destino}
                onChangeText={buscarDirecciones}
                style={{
                  backgroundColor: "#EEF2FF",
                  padding: 12,
                  borderRadius: 10,
                  marginTop: 6,
                }}
              />
              {/* 1 - TODAS LAS DIRECCIONES CON DISTRITO */}
              {resultados.map((item: any, i: number) => (
                <TouchableOpacity
                  key={i}
                  style={{
                    backgroundColor: "#fff",
                    padding: 10,
                    borderBottomWidth: 1,
                    borderBottomColor: "#eee",
                  }}
                  onPress={() => {
                    setDestino(item.display_name.split(",")[0]);
                    setDistritoDestino(sacarDistrito(item));
                    setResultados([]);
                  }}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 15 }}>
                    {item.display_name.split(",")[0]}
                  </Text>
                  <Text style={{ fontSize: 12, color: "#666" }}>
                    {item.display_name}
                  </Text>
                  <Text
                    style={{
                      fontSize: 12,
                      color: "#007AFF",
                      fontWeight: "bold",
                    }}
                  >
                    📍 Distrito: {sacarDistrito(item)} - Toca para elegir
                  </Text>
                </TouchableOpacity>
              ))}
              <View
                style={{
                  backgroundColor: "#EEF2FF",
                  padding: 10,
                  borderRadius: 10,
                  marginTop: 6,
                }}
              >
                <Text>📍 Desde: C. La Habana</Text>
                <Text style={{ marginTop: 4 }}>
                  🎯 Hasta: {destino || "Larcomar - Miraflores"} -{" "}
                  {distritoDestino}
                </Text>
              </View>
              {/* 2 - MAPA RUTA CURVA EN PASAJERO */}
              <MapaRuta
                desde="C. La Habana"
                hasta={destino || "Larcomar"}
                distrito={distritoDestino}
              />
              {/* 4 - CASILLA PRECIO USUARIO */}
              <Text style={{ fontWeight: "bold", marginTop: 6 }}>
                💰 ¿Cuánto quieres pagar?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 6,
                }}
              >
                <Text style={{ fontSize: 20, fontWeight: "bold" }}>S/</Text>
                <TextInput
                  value={precioUsuario}
                  onChangeText={setPrecioUsuario}
                  keyboardType="numeric"
                  placeholder="15"
                  style={{
                    backgroundColor: "#FFF8D6",
                    padding: 12,
                    borderRadius: 10,
                    flex: 1,
                    fontSize: 18,
                    fontWeight: "bold",
                  }}
                />
                <Text style={{ fontSize: 12, color: "#666" }}>
                  Tú pones{"\n"}el precio
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
                {["12", "15", "18", "20"].map((p) => (
                  <TouchableOpacity
                    key={p}
                    onPress={() => setPrecioUsuario(p)}
                    style={{
                      flex: 1,
                      backgroundColor:
                        precioUsuario === p ? "#00D4FF" : "#EEF2FF",
                      padding: 8,
                      borderRadius: 20,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ fontWeight: "bold" }}>S/ {p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              {viajeActivo && (
                <View
                  style={{
                    backgroundColor: "#E6FFEA",
                    padding: 10,
                    borderRadius: 10,
                    marginTop: 8,
                  }}
                >
                  <Text style={{ fontWeight: "bold" }}>
                    ✅ {viajeActivo.estado}
                  </Text>
                  <Text>
                    {viajeActivo.desde} → {viajeActivo.hasta} -{" "}
                    {viajeActivo.distrito} • S/ {viajeActivo.precio}
                  </Text>
                </View>
              )}
              <TouchableOpacity
                style={{
                  backgroundColor: "#00AA00",
                  padding: 12,
                  borderRadius: 10,
                  marginTop: 8,
                }}
                onPress={pedirTaxi}
              >
                <Text
                  style={{
                    color: "#fff",
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  🚖 PEDIR TAXI - S/ {precioUsuario || "15"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnGris}
                onPress={() => sonar(audioUnMinuto)}
              >
                <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                  🔊 ESPERA - Tu taxi viene en 1 min
                </Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.card, { backgroundColor: "#7A00FF" }]}>
              <Text style={{ fontWeight: "bold", color: "#fff" }}>
                🎬 MIENTRAS ESPERAS - OLJIER
              </Text>
              <Text style={{ color: "#fff", fontSize: 12, marginTop: 4 }}>
                🚗 ESQUIVA LOS BACHES - Toca ▶️ JUGAR y mueve con ◀️ ▶️
              </Text>
              <JuegoCarrito />
              <View
                style={{
                  width: "100%",
                  height: 220,
                  borderRadius: 12,
                  marginVertical: 8,
                  backgroundColor: "#FFF9C4",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  🪙 OLJIER GAMES - Atrapa la Moneda
                </Text>
                <Text style={{ marginTop: 4 }}>
                  Puntos: {puntosJuego} | Tiempo: {tiempoJuego}s
                </Text>
                {!jugando ? (
                  <TouchableOpacity
                    onPress={empezarJuego}
                    style={{
                      backgroundColor: "#FF6B00",
                      padding: 12,
                      borderRadius: 10,
                      marginTop: 20,
                    }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "bold" }}>
                      {puntosJuego > 0
                        ? `¡OTRA VEZ! Hiciste ${puntosJuego}`
                        : "▶️ ¡JUGAR!"}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={atraparMoneda}
                    style={{
                      position: "absolute",
                      top: posMoneda.top,
                      left: posMoneda.left,
                    }}
                  >
                    <Text style={{ fontSize: 45 }}>🪙</Text>
                  </TouchableOpacity>
                )}
                <Text style={{ fontSize: 11, position: "absolute", bottom: 8 }}>
                  Toca la moneda, pasajero ¡Diviértete en el taxi!
                </Text>
              </View>
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFC800",
                  padding: 12,
                  borderRadius: 10,
                }}
                onPress={() => sonar(audioMientras)}
              >
                <Text style={{ fontWeight: "bold", textAlign: "center" }}>
                  ▶️ VER OLJIER
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                ⭐ CALIFICA A TU CONDUCTOR
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  gap: 6,
                  marginTop: 8,
                  justifyContent: "center",
                }}
              >
                {[1, 2, 3, 4, 5].map((n) => (
                  <TouchableOpacity
                    key={n}
                    onPress={() => {
                      setCalifPasajero(n);
                      sonar(audioFelicidades);
                    }}
                  >
                    <Text style={{ fontSize: 32 }}>
                      {n <= califPasajero ? "⭐" : "☆"}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}

        {vista === "admin" && (
          <>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                🛡️ ADMIN GENERAL - AUTOMÁTICO
              </Text>
              <Text style={{ marginTop: 6 }}>
                📊 Hoy: S/ {gananciaHoy + 4605} • {viajesHoy + 120} Viajes • 42
                Choferes • 96 Pasajeros
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>👤 CONDUCTORES</Text>
              <Text style={{ marginTop: 6, fontSize: 12 }}>
                42 conductores • 38 en línea 🟢 • 4 fuera ⚪
              </Text>
              <Text style={{ fontSize: 12 }}>
                • Carlos - PREMIUM - S/ {saldo.toFixed(0)} - ⭐ 4.9 -{" "}
                {viajesHoy} viajes hoy
              </Text>
              <Text style={{ fontSize: 12 }}>
                • Ana - PREMIUM - S/ 180 - ⭐ 4.8
              </Text>
              <Text style={{ fontSize: 12 }}>
                • Luis - EN REVISIÓN - Papeles vencidos - {categoria}
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>💰 MONEDERO GENERAL</Text>
              <Text style={{ marginTop: 6 }}>
                Total: S/ {12450 + gananciaHoy} • Yape: S/ 5,200 • Plin: S/
                4,100 • Wise: S/ 3,150
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>🚖 VIAJE ACTIVO AHORA</Text>
              <Text style={{ marginTop: 6 }}>
                {viajeActivo
                  ? `${viajeActivo.desde} → ${viajeActivo.hasta} - ${viajeActivo.distrito} • S/ ${viajeActivo.precio} • ${viajeActivo.estado}`
                  : "Sin viaje activo - Esperando pedidos..."}
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  prendido: {
    flex: 1,
    backgroundColor: "#0A0F2E",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    paddingTop: 50,
  },
  tituloPrendido: {
    color: "#fff",
    fontSize: 32,
    fontWeight: "bold",
    marginTop: 10,
  },
  btnPrender: {
    backgroundColor: "#00D4FF",
    padding: 16,
    borderRadius: 30,
    marginTop: 20,
  },
  top: {
    backgroundColor: "#0A0F2E",
    padding: 12,
    paddingTop: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  contometro: {
    backgroundColor: "#FFC800",
    padding: 8,
    borderRadius: 14,
    alignItems: "center",
    minWidth: 110,
  },
  tab: {
    flex: 1,
    padding: 10,
    borderRadius: 20,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
  },
  card: { backgroundColor: "#fff", margin: 8, borderRadius: 16, padding: 12 },
  calleVerde: {
    backgroundColor: "#E6FFEA",
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
    fontSize: 12,
  },
  calleAmarilla: {
    backgroundColor: "#FFF8D6",
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
    fontSize: 12,
  },
  calleRoja: {
    backgroundColor: "#FFF0F0",
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
    fontSize: 12,
  },
  btnLinea: { flex: 1, padding: 10, borderRadius: 10, alignItems: "center" },
  btnGris: {
    backgroundColor: "#EEF2FF",
    padding: 10,
    borderRadius: 10,
    marginTop: 6,
    alignItems: "center",
  },
  btnPrecio: {
    flex: 1,
    backgroundColor: "#EEF2FF",
    padding: 9,
    borderRadius: 20,
    alignItems: "center",
  },
  escritorio: {
    backgroundColor: "#0A0F2E",
    padding: 10,
    borderRadius: 16,
    margin: 8,
  },
  cajita: {
    flex: 1,
    borderWidth: 2,
    borderColor: "#00D4FF",
    borderStyle: "dashed",
    borderRadius: 12,
    padding: 10,
    alignItems: "center",
    backgroundColor: "#1A2145",
  },
  cajitaActiva: {
    borderStyle: "solid",
    borderWidth: 3,
    backgroundColor: "#22306B",
  },
  btnRecarga: { flex: 1, padding: 10, borderRadius: 10 },
});
