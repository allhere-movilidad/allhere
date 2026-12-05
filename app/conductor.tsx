import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Conductor() {
  const router = useRouter();
  const [premios, setPremios] = useState(0);
  const [a1000, setA1000] = useState(0);
  const [contometro, setContometro] = useState(0);

  const completarViaje = () => {
    const nuevo = contometro + 1;
    setContometro(nuevo);
    if (nuevo % 10 === 0) setPremios(premios + 1);
    if (nuevo >= 1000) setA1000(a1000 + 1);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SOY CONDUCTOR</Text>
      <Text style={styles.box}>⭐ PREMIOS: {premios}</Text>
      <Text style={styles.box}>🏆 A 1000: {a1000}</Text>
      <Text style={styles.box}>🚕 CONTOMETRO: {contometro}/1000</Text>

      <TouchableOpacity style={styles.btn} onPress={completarViaje}>
        <Text style={styles.btnText}>COMPLETAR VIAJE +1</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.btnText}>Volver</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  title: { fontSize: 28, fontWeight: "bold", marginBottom: 20 },
  box: { fontSize: 18, marginVertical: 5, fontWeight: "bold" },
  btn: {
    backgroundColor: "#000",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    width: "80%",
    alignItems: "center",
  },
  back: {
    backgroundColor: "#888",
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    width: "80%",
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "bold" },
});
