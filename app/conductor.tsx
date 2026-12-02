import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Conductor() {
  return (
    <View style={styles.container}>
      {/* MAPA ARRIBA */}
      <View style={styles.mapa}>
        <Text
          style={{
            color: "white",
            textAlign: "center",
            fontWeight: "bold",
            fontSize: 20,
          }}
        >
          🗺️ MAPA AQUÍ
        </Text>
      </View>

      {/* AFUERA DEL MAPA */}
      <View style={styles.abajo}>
        <View style={styles.rectangulo}>
          <Text style={styles.label}>Estás en línea - Esperando viaje</Text>
        </View>
        <View style={styles.rectangulo}>
          <Text style={styles.label}>Ganancia hoy: S/ 0.00</Text>
        </View>
        <TouchableOpacity style={styles.boton}>
          <Text style={styles.botonTexto}>CONECTARME</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  mapa: {
    height: "35%",
    backgroundColor: "#1E3A8A",
    justifyContent: "center",
    alignItems: "center",
  },
  abajo: { padding: 16, gap: 12 },
  rectangulo: { backgroundColor: "#FDE68A", padding: 16, borderRadius: 12 },
  label: { fontSize: 16, fontWeight: "bold", color: "#111827" },
  boton: {
    backgroundColor: "#111827",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 8,
  },
  botonTexto: { color: "white", fontWeight: "bold", fontSize: 16 },
});
