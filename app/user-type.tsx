import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function UserType() {
  const router = useRouter();
  const elegir = async (rol: string) => {
    await AsyncStorage.setItem("mi_rol", rol);
    router.push(rol === "usuario" ? "/usuario" : "/conductor");
  };
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>
        <Text style={{ color: "#00E5FF" }}>A</Text>
        <Text style={{ color: "#FFC700" }}>H</Text>
      </Text>
      <Text style={styles.marca}>ALLHERE</Text>
      <Text style={styles.title}>¿QUÉ ERES?</Text>
      <TouchableOpacity
        style={styles.btnUsuario}
        onPress={() => elegir("usuario")}
      >
        <Text style={styles.btnText}>SOY USUARIO</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.btnConductor}
        onPress={() => elegir("conductor")}
      >
        <Text style={styles.btnText}>SOY CONDUCTOR</Text>
      </TouchableOpacity>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#050D2B",
  },
  logo: { fontSize: 100, fontWeight: "900" },
  marca: {
    fontSize: 18,
    fontWeight: "bold",
    letterSpacing: 10,
    color: "#00E5FF",
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: "bold", color: "#fff", marginBottom: 20 },
  btnUsuario: {
    backgroundColor: "#00E5FF",
    padding: 18,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
    marginTop: 10,
  },
  btnConductor: {
    backgroundColor: "#FFC700",
    padding: 18,
    borderRadius: 12,
    width: "80%",
    alignItems: "center",
    marginTop: 10,
  },
  btnText: { color: "#050D2B", fontWeight: "900", fontSize: 16 },
});
