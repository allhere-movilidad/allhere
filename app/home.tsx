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
  TouchableOpacity,
  View,
} from "react-native";

export default function Index() {
  const audioInicio = useAudioPlayer(require("../assets/allhereinicio.mp3"));
  const audioFelicidades = useAudioPlayer(require("../assets/felicidades.mp3"));
  const audioCarga = useAudioPlayer(require("../assets/cargaya.mp3"));
  const audioMientras = useAudioPlayer(require("../assets/mientras.mp3"));
  const audioUnMinuto = useAudioPlayer(require("../assets/unminuto.mp3"));
  const [prendido, setPrendido] = useState(false);
  const [vista, setVista] = useState("conductor");
  const [ciudad, setCiudad] = useState("LIMA - SURCO");
  const [enLinea, setEnLinea] = useState(true);
  const [precio, setPrecio] = useState(18);
  const [saldo, setSaldo] = useState(245);
  const [puntos, setPuntos] = useState(850);
  const [msgViaje, setMsgViaje] = useState("");
  const [msgRecarga, setMsgRecarga] = useState("");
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
  const [viajeAceptado, setViajeAceptado] = useState("");
  const [califPasajero, setCalifPasajero] = useState(0);
  const [viajeTerminado, setViajeTerminado] = useState(false);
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
  const subirAppTaxis = () => {
    setCajaActiva("taxi");
    sonar(audioFelicidades);
    Alert.alert("📂 App Taxis - Examinar", "¿Qué quieres subir?", [
      {
        text: "📱 Subir APK de Taxi",
        onPress: () => {
          setArchivoTaxis("✅ app-taxis.apk - 12 MB - Subido");
          Alert.alert("¡Listo!", "Se subió app-taxis.apk");
        },
      },
      {
        text: "📄 Subir PDF / Foto",
        onPress: () => {
          setArchivoTaxis("✅ documento-taxis.pdf - 2 MB - Subido");
          Alert.alert("¡Listo!", "Se subió documento-taxis.pdf");
        },
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };
  const subirMonedero = () => {
    setCajaActiva("monedero");
    sonar(audioCarga);
    Alert.alert("💰 Monedero - Examinar", "¿Qué quieres subir?", [
      {
        text: "💰 Subir Monedero",
        onPress: () => {
          setArchivoMonedero("✅ monedero-allhere.pdf - 1 MB - Subido");
          Alert.alert("¡Listo!", "Se subió monedero-allhere.pdf");
        },
      },
      {
        text: "📸 Subir Captura Yape/Plin",
        onPress: () => {
          setArchivoMonedero("✅ captura-yape.jpg - Subido");
          Alert.alert("¡Listo!", "Se subió captura-yape.jpg");
        },
      },
      { text: "Cancelar", style: "cancel" },
    ]);
  };
  const abrirMapaReal = () => {
    Linking.openURL(
      "https://www.google.com/maps/dir/Av.+Benavides,+Surco/Larcomar,+Miraflores",
    );
  };
  const recargar = (monto: number, medio: string) => {
    setSaldo(saldo + monto);
    setPuntos(puntos + 10);
    setMsgRecarga(
      `🎉 ¡FELICIDADES RECARGASTE! S/ ${monto} por ${medio} - Ya tienes S/ ${saldo + monto}`,
    );
    sonar(audioFelicidades);
    setTimeout(() => sonar(audioCarga), 800);
  };
  const aceptar = (nombre: string, monto: number) => {
    setViajeAceptado(
      `✅ Aceptaste a ${nombre} por S/ ${monto} - Comisión 0% - En camino...`,
    );
    setViajeTerminado(false);
    setCalifPasajero(0);
    sonar(audioFelicidades);
  };
  const terminarViaje = () => {
    setViajeTerminado(true);
    sonar(audioFelicidades);
    Alert.alert(
      "Viaje Terminado",
      "¿Cómo se portó el pasajero? Califícalo con estrellas abajo.",
    );
  };
  const calificarPasajero = (estrellas: number) => {
    setCalifPasajero(estrellas);
    sonar(audioFelicidades);
    Alert.alert(
      "¡Gracias!",
      `Calificaste al pasajero con ${estrellas} estrellas ⭐`,
    );
  };
  const revisarCategoria = (c1: boolean, c2: boolean, c3: boolean) => {
    const tot = (c1 ? 1 : 0) + (c2 ? 1 : 0) + (c3 ? 1 : 0);
    if (tot === 0) setCategoria("👑 PREMIUM");
    else if (tot === 1) setCategoria("🚗 AUTO SIMPLE");
    else setCategoria("🟡 EN REVISIÓN");
  };
  const solicitudes = [
    {
      nombre: "María G. ⭐ 4.9",
      detalle: "128 viajes • Comité Surco ✅",
      desde: "Benavides",
      hasta: "Larcomar",
      km: "4.2 km • 12 min",
      precio: 15,
    },
    {
      nombre: "Juan P. ⭐ 4.8",
      detalle: "86 viajes • Comité Surco ✅",
      desde: "Caminos del Inca",
      hasta: "Jockey Plaza",
      km: "3.8 km • 10 min",
      precio: 18,
    },
    {
      nombre: "Lucía R. ⭐ 5.0",
      detalle: "210 viajes • Comité Surco ✅",
      desde: "Av. Primavera",
      hasta: "Parque Kennedy",
      km: "5.1 km • 15 min",
      precio: 20,
    },
  ];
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
        <Text style={{ color: "#FFC800", marginTop: 10, fontSize: 12 }}>
          🔊 Suena: assets/allhereinicio.mp3
        </Text>
        <View style={styles.lista}>
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            💾 ORDEN DE ALLHERE:
          </Text>
          <Text style={styles.txtLista}>
            1. Conductor - Mapa + Usuarios pidiendo taxi
          </Text>
          <Text style={styles.txtLista}>
            2. Pasajero - Pide taxi + Diviértete con Oljier
          </Text>
          <Text style={styles.txtLista}>3. Admin General - Controla todo</Text>
        </View>
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#0A0F2E" }}>
      <ScrollView style={{ backgroundColor: "#EAF2FF" }}>
        <View style={styles.top}>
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
        <View style={styles.bienvenida}>
          <Image
            source={require("../assets/images/allhere.png")}
            style={{ width: 280, height: 150, borderRadius: 16 }}
            resizeMode="contain"
          />
          <Text style={{ fontSize: 22, marginTop: 4 }}>🎉</Text>
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 15 }}>
            ¡FELICIDADES!
          </Text>
          <Text style={{ color: "#fff", fontSize: 12 }}>
            Ya eres parte de la Familia ALLHERE
          </Text>
          <TouchableOpacity
            style={styles.btnBlanco}
            onPress={() => sonar(audioFelicidades)}
          >
            <Text style={{ fontWeight: "bold", fontSize: 12 }}>
              🔊 ESCUCHAR - felicidades.mp3
            </Text>
          </TouchableOpacity>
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
              <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
                {["LIMA - SURCO", "AREQUIPA", "CUSCO"].map((c) => (
                  <TouchableOpacity
                    key={c}
                    style={{
                      backgroundColor: "#EEF2FF",
                      padding: 6,
                      borderRadius: 12,
                    }}
                    onPress={() => setCiudad(c)}
                  >
                    <Text style={{ fontSize: 11 }}>{c}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                2. 🗺️ MAPA DE TRÁFICO - CONDUCTOR
              </Text>
              <Text style={{ fontSize: 11, color: "#666" }}>
                Tu mapa siempre visible mientras manejas
              </Text>
              <View
                style={{
                  height: 200,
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
                <View
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 280,
                    width: 16,
                    backgroundColor: "#fff",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    top: 95,
                    left: 60,
                    width: 240,
                    height: 8,
                    backgroundColor: "#007AFF",
                    borderRadius: 10,
                    transform: [{ rotate: "-18deg" }],
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    top: 80,
                    left: 50,
                    backgroundColor: "#007AFF",
                    padding: 6,
                    borderRadius: 20,
                    borderWidth: 2,
                    borderColor: "#fff",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontSize: 11, fontWeight: "bold" }}
                  >
                    📍 TÚ
                  </Text>
                </View>
                <View
                  style={{
                    position: "absolute",
                    top: 20,
                    right: 20,
                    backgroundColor: "#FF4444",
                    padding: 6,
                    borderRadius: 20,
                    borderWidth: 2,
                    borderColor: "#fff",
                  }}
                >
                  <Text
                    style={{ color: "#fff", fontSize: 11, fontWeight: "bold" }}
                  >
                    🎯 LARCOMAR
                  </Text>
                </View>
                <Text
                  style={{
                    position: "absolute",
                    top: 42,
                    left: 90,
                    fontSize: 10,
                    fontWeight: "bold",
                  }}
                >
                  Av. Benavides
                </Text>
                <Text
                  style={{
                    position: "absolute",
                    top: 112,
                    left: 90,
                    fontSize: 10,
                    fontWeight: "bold",
                  }}
                >
                  Av. Javier Prado - 🔴 Tráfico
                </Text>
                <Text
                  style={{
                    position: "absolute",
                    bottom: 6,
                    left: 8,
                    fontSize: 10,
                    backgroundColor: "#fff",
                    padding: 3,
                    borderRadius: 6,
                  }}
                >
                  🗺️ SURCO - LIMA - EN VIVO
                </Text>
              </View>
              <Text style={{ textAlign: "center", fontSize: 11 }}>
                📍 Tú: Benavides - Surco • 🎯 Larcomar
              </Text>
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
              <Text
                style={{
                  textAlign: "center",
                  fontSize: 11,
                  color: "#666",
                  marginTop: 6,
                }}
              >
                🚗 Conductor manejando - Sin videos, solo mapa y viajes
              </Text>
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
              <Text style={{ fontSize: 11, color: "#666", marginTop: 4 }}>
                Hay 3 personas esperando taxi en Surco.
              </Text>
              {solicitudes.map((s, i) => (
                <View
                  key={i}
                  style={{
                    backgroundColor: "#EEF2FF",
                    padding: 10,
                    borderRadius: 12,
                    marginTop: 8,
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
                    📍 {s.desde} → 🎯 {s.hasta}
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
                      onPress={() => aceptar(s.nombre, s.precio)}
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
                      onPress={() => setMsgViaje("⏭️ Omitido.")}
                    >
                      <Text style={{ fontWeight: "bold", textAlign: "center" }}>
                        OMITIR
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              <Text
                style={{
                  textAlign: "center",
                  color: "#00AA00",
                  fontSize: 12,
                  marginTop: 8,
                  fontWeight: "bold",
                }}
              >
                {viajeAceptado || msgViaje}
              </Text>
              {viajeAceptado !== "" && (
                <TouchableOpacity
                  style={{
                    backgroundColor: "#0A0F2E",
                    padding: 12,
                    borderRadius: 10,
                    marginTop: 6,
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
                    🏁 TERMINAR VIAJE - LLEGAMOS
                  </Text>
                </TouchableOpacity>
              )}
              {viajeTerminado && (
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
                  <Text style={{ fontSize: 11 }}>
                    ¿Cómo se portó el pasajero? Tú lo calificas:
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
                  <Text style={{ fontSize: 11, marginTop: 4 }}>
                    {califPasajero > 0
                      ? `Calificaste con ${califPasajero} estrellas`
                      : "Toca las estrellas"}
                  </Text>
                </View>
              )}
              <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                {[15, 18, 20].map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.btnPrecio,
                      precio === p && { backgroundColor: "#FFC800" },
                    ]}
                    onPress={() => setPrecio(p)}
                  >
                    <Text style={{ fontWeight: "bold" }}>S/ {p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={{ textAlign: "center", fontSize: 11, marginTop: 4 }}>
                Tu precio para negociar: S/ {precio}
              </Text>
            </View>
            <View style={styles.escritorio}>
              <Text style={{ color: "#fff", fontWeight: "bold" }}>
                4. 🖥️ MI ESCRITORIO - CONDUCTOR
              </Text>
              <Text style={{ color: "#B0C4FF", fontSize: 10 }}>
                Toca un recuadro - Se abre el Examinar
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
                <TouchableOpacity
                  style={[
                    styles.cajita,
                    cajaActiva === "taxi" && styles.cajitaActiva,
                    cajaActiva === "monedero" && { opacity: 0.35 },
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
                  <Text style={{ color: "#FFC800", fontSize: 9, marginTop: 4 }}>
                    📤 SUBIR APP
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.cajita,
                    { borderColor: "#FFC800" },
                    cajaActiva === "monedero" && styles.cajitaActiva,
                    cajaActiva === "taxi" && { opacity: 0.35 },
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
                  <Text style={{ color: "#FFC800", fontSize: 9, marginTop: 4 }}>
                    📤 SUBIR MONEDERO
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
                  📂 App Taxis subido:
                </Text>
                <Text style={{ fontSize: 11 }}>{archivoTaxis}</Text>
                <Text
                  style={{ fontSize: 11, fontWeight: "bold", marginTop: 6 }}
                >
                  💰 Monedero subido:
                </Text>
                <Text style={{ fontSize: 11 }}>{archivoMonedero}</Text>
              </View>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                5. 💰 MI MONEDERO - CONDUCTOR
              </Text>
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
                  Hoy S/ 245 • 8 viajes • Comisión 0%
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
              <Text style={{ textAlign: "center", fontSize: 11 }}>
                Al recargar suena: ¡FELICIDADES RECARGASTE!
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>6. 🔄 RENOVAR DATOS</Text>
              <Text style={{ fontSize: 11, color: "#666" }}>
                Cada 1 mes o 3 meses • Te falta: {plazo}
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 6 }}>
                <TouchableOpacity
                  style={styles.btnNegro}
                  onPress={() => setPlazo("12 días")}
                >
                  <Text
                    style={{ color: "#fff", fontWeight: "bold", fontSize: 11 }}
                  >
                    1 MES
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnGris}
                  onPress={() => setPlazo("72 días")}
                >
                  <Text style={{ fontWeight: "bold", fontSize: 11 }}>
                    3 MESES
                  </Text>
                </TouchableOpacity>
              </View>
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
              <TouchableOpacity
                style={{
                  backgroundColor: "#FFC800",
                  padding: 12,
                  borderRadius: 10,
                  marginTop: 8,
                }}
                onPress={() => sonar(audioFelicidades)}
              >
                <Text style={{ fontWeight: "bold", textAlign: "center" }}>
                  🔄 RENOVAR AHORA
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
              <Text style={{ fontSize: 12, marginTop: 6 }}>¿A dónde vas?</Text>
              <View
                style={{
                  backgroundColor: "#EEF2FF",
                  padding: 10,
                  borderRadius: 10,
                  marginTop: 6,
                }}
              >
                <Text>📍 Desde: Benavides - Surco</Text>
                <Text style={{ marginTop: 4 }}>
                  🎯 Hasta: Larcomar - Miraflores
                </Text>
              </View>
              <TouchableOpacity
                style={{
                  backgroundColor: "#00AA00",
                  padding: 12,
                  borderRadius: 10,
                  marginTop: 8,
                }}
                onPress={() => {
                  sonar(audioFelicidades);
                  Alert.alert(
                    "¡Taxi Pedido!",
                    "Un conductor ALLHERE viene por ti en 4 min",
                  );
                }}
              >
                <Text
                  style={{
                    color: "#fff",
                    fontWeight: "bold",
                    textAlign: "center",
                  }}
                >
                  🚖 PEDIR TAXI - S/ 15
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnGris}
                onPress={() => sonar(audioUnMinuto)}
              >
                <Text style={{ fontWeight: "bold", fontSize: 12 }}>
                  🔊 ESPERA - unminuto.mp3 - Tu taxi viene en 1 min
                </Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.card, { backgroundColor: "#7A00FF" }]}>
              <Text style={{ fontWeight: "bold", color: "#fff" }}>
                🎬 MIENTRAS ESPERAS - DIVIÉRTETE CON OLJIER
              </Text>
              <Text style={{ color: "#fff", fontSize: 11, marginTop: 4 }}>
                Solo para el pasajero. El conductor está manejando, no ve
                videos.
              </Text>
              <View
                style={{
                  width: "100%",
                  height: 160,
                  borderRadius: 12,
                  marginVertical: 8,
                  backgroundColor: "#000",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{ color: "#FF00FF", fontSize: 52, fontWeight: "bold" }}
                >
                  OLJIER
                </Text>
                <Text style={{ color: "#00D4FF", fontSize: 16, marginTop: 4 }}>
                  🎬 DIVERSIÓN • MÚSICA • JUEGOS
                </Text>
                <Text style={{ color: "#fff", fontSize: 12, marginTop: 6 }}>
                  Mientras esperas tu taxi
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
                  ▶️ VER OLJIER - mientras.mp3
                </Text>
              </TouchableOpacity>
              <Text
                style={{
                  color: "#fff",
                  fontSize: 11,
                  textAlign: "center",
                  marginTop: 6,
                }}
              >
                Videos, juegos y diversión mientras viene tu taxi
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                ⭐ CALIFICA A TU CONDUCTOR
              </Text>
              <Text style={{ fontSize: 11 }}>
                Cuando llegues, califica a tu conductor:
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
              <Text style={{ textAlign: "center", fontSize: 11, marginTop: 4 }}>
                {califPasajero > 0
                  ? `Calificaste al conductor con ${califPasajero} estrellas`
                  : "Toca las estrellas"}
              </Text>
            </View>
          </>
        )}
        {vista === "admin" && (
          <>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                🛡️ ADMIN GENERAL - CONTROLA TODO
              </Text>
              <Text style={{ marginTop: 6 }}>Hola, Dueño de ALLHERE</Text>
              <Text style={{ marginTop: 8 }}>
                📊 Hoy: S/ 4,850 • 128 Viajes • 42 Choferes • 96 Pasajeros
              </Text>
              <Text style={{ marginTop: 6, fontSize: 12 }}>
                ⏰ 5 choferes deben renovar • 3 recargas hoy
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                👤 CONTROL DE CONDUCTORES
              </Text>
              <Text style={{ marginTop: 6, fontSize: 12 }}>
                42 conductores • 38 en línea 🟢 • 4 fuera ⚪
              </Text>
              <Text style={{ fontSize: 12 }}>
                • Carlos - PREMIUM - S/ 245 - ⭐ 4.9
              </Text>
              <Text style={{ fontSize: 12 }}>
                • Ana - PREMIUM - S/ 180 - ⭐ 4.8
              </Text>
              <Text style={{ fontSize: 12 }}>
                • Luis - EN REVISIÓN - Papeles vencidos
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                🚖 CONTROL DE USUARIOS / PASAJEROS
              </Text>
              <Text style={{ marginTop: 6, fontSize: 12 }}>
                96 pasajeros hoy • 128 viajes pedidos
              </Text>
              <Text style={{ fontSize: 12 }}>
                • María G. - 128 viajes - ⭐ 4.9
              </Text>
              <Text style={{ fontSize: 12 }}>
                • Juan P. - 86 viajes - ⭐ 4.8
              </Text>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                🗺️ MAPA GENERAL - ADMIN
              </Text>
              <View
                style={{
                  height: 180,
                  borderRadius: 12,
                  marginVertical: 8,
                  backgroundColor: "#D6EAF8",
                  overflow: "hidden",
                  borderWidth: 1,
                  borderColor: "#B0C4FF",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  🗺️ MAPA GENERAL - SURCO
                </Text>
                <Text style={{ fontSize: 12, marginTop: 6 }}>
                  🟢 38 conductores en línea • 🔴 2 con tráfico
                </Text>
                <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
                  <Text
                    style={{
                      backgroundColor: "#007AFF",
                      color: "#fff",
                      padding: 6,
                      borderRadius: 12,
                    }}
                  >
                    📍 Carlos - Benavides
                  </Text>
                  <Text
                    style={{
                      backgroundColor: "#FF4444",
                      color: "#fff",
                      padding: 6,
                      borderRadius: 12,
                    }}
                  >
                    📍 Ana - Primavera
                  </Text>
                </View>
                <View style={{ flexDirection: "row", gap: 10, marginTop: 6 }}>
                  <Text
                    style={{
                      backgroundColor: "#00AA00",
                      color: "#fff",
                      padding: 6,
                      borderRadius: 12,
                    }}
                  >
                    📍 Luis - Caminos del Inca
                  </Text>
                  <Text
                    style={{
                      backgroundColor: "#FFC800",
                      padding: 6,
                      borderRadius: 12,
                    }}
                  >
                    📍 Juan - Jockey
                  </Text>
                </View>
              </View>
              <Text style={{ fontSize: 11 }}>
                Ves a todos los conductores en el mapa en vivo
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
                  🗺️ ABRIR MAPA GENERAL
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.card}>
              <Text style={{ fontWeight: "bold" }}>
                💰 MONEDERO GENERAL - ADMIN
              </Text>
              <Text style={{ marginTop: 6 }}>
                Total en monederos: S/ 12,450
              </Text>
              <Text style={{ fontSize: 12 }}>
                Yape: S/ 5,200 • Plin: S/ 4,100 • Wise: S/ 3,150
              </Text>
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
          </>
        )}
        <View style={styles.card}>
          <Text style={{ fontWeight: "bold" }}>⚔️ Otras Apps vs ALLHERE</Text>
          <View style={{ flexDirection: "row", gap: 6, marginTop: 8 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: "#FFF0F0",
                padding: 8,
                borderRadius: 12,
              }}
            >
              <Text style={{ fontWeight: "bold" }}>📱 OTRAS APPS</Text>
              <Text style={{ fontSize: 11, marginTop: 6 }}>
                ✅ Negociar{"\n"}✅ Mapa{"\n"}❌ 8H Gratis{"\n"}❌ Audios en
                assets
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: "#E6FBFF",
                padding: 8,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: "#00D4FF",
              }}
            >
              <Text style={{ fontWeight: "bold" }}>🔵 ALLHERE</Text>
              <Text style={{ fontSize: 11, marginTop: 6 }}>
                ✅ Todo lo de ellos{"\n"}🔥 8H Gratis{"\n"}🔥 Audios en assets
                {"\n"}🔥 Mapa Tráfico
              </Text>
            </View>
          </View>
          <View
            style={{
              backgroundColor: "#0A0F2E",
              padding: 8,
              borderRadius: 10,
              marginTop: 8,
            }}
          >
            <Text
              style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}
            >
              🏆 GANADOR: ALLHERE
            </Text>
          </View>
        </View>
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
  lista: {
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 12,
    borderRadius: 14,
    marginTop: 14,
    width: "100%",
  },
  txtLista: { color: "#fff", fontSize: 12, marginTop: 3 },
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
  bienvenida: {
    backgroundColor: "#0A0F2E",
    padding: 12,
    borderRadius: 16,
    margin: 8,
    alignItems: "center",
  },
  btnBlanco: {
    backgroundColor: "#fff",
    padding: 8,
    borderRadius: 20,
    marginTop: 6,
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
  btnNegro: { backgroundColor: "#0A0F2E", padding: 6, borderRadius: 20 },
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
