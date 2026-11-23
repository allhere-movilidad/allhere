import { useAudioPlayer } from "expo-audio";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Index() {
  const router = useRouter();
  const [pantalla, setPantalla] = useState("principal");
  const [puntoVisible, setPuntoVisible] = useState(true);
  const [patron, setPatron] = useState<number[]>([]);
  const [clave, setClave] = useState("");

  // TU PATRON DE VERDAD, FELIX - CAMBIALO AQUI
  const patronCorrecto = [3, 1, 4, 6, 9, 7];

  // TU CONTRASEÑA COMPLEJA DE VERDAD, FELIX - CAMBIALA AQUI
  const claveCorrecta = "Ad-K6cx8kmRBw3b";

  const player = useAudioPlayer(require("../assets/allhereinicio.mp3"));
  useEffect(() => {
    const sonar = setTimeout(() => {
      player.volume = 1;
      player.seekTo(0);
      player.play();
    }, 500);
    return () => clearTimeout(sonar);
  }, [player]);

  const tocarPunto = () => {
    setPuntoVisible(false);
    setPantalla("patron");
  };

  const tocarPuntoPatron = (num: number) => {
    if (!patron.includes(num)) {
      const nuevo = [...patron, num];
      setPatron(nuevo);
      if (nuevo.length === patronCorrecto.length) {
        if (JSON.stringify(nuevo) === JSON.stringify(patronCorrecto)) {
          setPatron([]);
          setPantalla("clave");
        } else {
          setPatron([]);
          setPantalla("principal");
        }
      }
    }
  };

  const verificarClave = () => {
    if (clave === claveCorrecta) {
      router.push("/admin");
    } else {
      setClave("");
      setPantalla("principal");
    }
  };

  // PANTALLA PATRON
  if (pantalla === "patron") {
    return (
      <View style={styles.fondo}>
        <Text style={styles.textoBlanco}>Dibuja tu patrón, Félix</Text>
        <View style={styles.grid}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <TouchableOpacity
              key={num}
              onPress={() => tocarPuntoPatron(num)}
              style={[
                styles.punto,
                patron.includes(num) && { backgroundColor: "#FFD700" },
              ]}
            />
          ))}
        </View>
        <TouchableOpacity onPress={() => setPatron([])}>
          <Text style={styles.textoGris}>Borrar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // PANTALLA CLAVE - EN BLANCO, SIN ASTERISCOS
  if (pantalla === "clave") {
    return (
      <View style={styles.fondo}>
        <TextInput
          value={clave}
          onChangeText={setClave}
          secureTextEntry={false}
          style={styles.input}
          placeholder=""
          autoFocus
        />
        <TouchableOpacity onPress={verificarClave} style={styles.botonAmarillo}>
          <Text style={{ color: "#000", fontWeight: "bold" }}>Ingresar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // PANTALLA PRINCIPAL
  return (
    <View style={styles.fondo}>
      <Image
        source={require("../assets/logo_allhere.jpg")}
        style={styles.logo}
        resizeMode="contain"
      />
      <View style={styles.botonBloqueado}>
        <Text style={styles.botonTitulo}>🔒 SOY USUARIO</Text>
        <Text style={styles.botonSub}>Próximamente</Text>
      </View>
      <View style={styles.botonBloqueado}>
        <Text style={styles.botonTitulo}>🔒 SOY CONDUCTOR</Text>
        <Text style={styles.botonSub}>Próximamente</Text>
      </View>
      <View style={{ flex: 1 }} />
      <TouchableOpacity onPress={tocarPunto} style={styles.zonaPunto}>
        {puntoVisible && <View style={styles.puntitoAzul} />}
      </TouchableOpacity>
      <Text style={styles.version}>v1.2.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: "#0A1A3A",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  logo: { width: 220, height: 120, marginTop: 60, marginBottom: 40 },
  botonBloqueado: {
    width: "100%",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 18,
    borderRadius: 15,
    marginBottom: 16,
  },
  botonTitulo: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  botonSub: { color: "rgba(255,255,255,0.5)" },
  zonaPunto: {
    width: 50,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  puntitoAzul: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#1E3A8A",
  },
  version: {
    color: "rgba(255,255,255,0.3)",
    fontSize: 12,
    marginBottom: 20,
    marginTop: 5,
  },
  textoBlanco: { color: "#fff", fontSize: 18, marginBottom: 30 },
  textoGris: { color: "rgba(255,255,255,0.5)", marginTop: 20 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: 240,
    justifyContent: "center",
  },
  punto: {
    width: 55,
    height: 55,
    borderRadius: 30,
    backgroundColor: "rgba(255,255,255,0.2)",
    margin: 12,
  },
  input: {
    width: "100%",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
  },
  botonAmarillo: {
    backgroundColor: "#FFD700",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
});
