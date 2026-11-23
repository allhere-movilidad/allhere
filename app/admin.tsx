import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function Admin() {
  const [pestana, setPestana] = useState("conductores");

  return (
    <View style={styles.fondo}>
      {/* TU LOGO ORIGINAL */}
      <Text style={{ color: "white", fontSize: 28, textAlign: "center" }}>
        AllHere
      </Text>

      {/* LAS 3 PESTAÑAS COMO TU FOTO */}
      <View style={styles.barra}>
        <TouchableOpacity onPress={() => setPestana("conductores")}>
          <Text
            style={pestana === "conductores" ? styles.activa : styles.noActiva}
          >
            Conductores y Usuarios
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setPestana("mapa")}>
          <Text style={pestana === "mapa" ? styles.activa : styles.noActiva}>
            Mapa de Trafico
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setPestana("montos")}>
          <Text style={pestana === "montos" ? styles.activa : styles.noActiva}>
            Montos
          </Text>
        </TouchableOpacity>

        <Text style={styles.puntos}>⋮</Text>
      </View>

      {/* PESTAÑA 1 */}
      {pestana === "conductores" && (
        <View>
          <Text style={styles.titulo}>Conductores</Text>
          <Text style={styles.texto}>
            Juan Pérez - En Línea - Ver Conductor
          </Text>
          <Text style={styles.titulo}>Usuarios</Text>
          <Text style={styles.texto}>
            María López - Centro → Aeropuerto - Ver Usuario
          </Text>
        </View>
      )}

      {/* PESTAÑA 2 */}
      {pestana === "mapa" && (
        <Text style={styles.texto}>Mapa de Trafico - Lima</Text>
      )}

      {/* PESTAÑA 3 */}
      {pestana === "montos" && (
        <View>
          <Text style={styles.titulo}>MONTOS:</Text>
          <Text style={styles.texto}>
            Hoy S/ 1,250 - Semana S/ 8,400 - Mes S/ 32,000
          </Text>
          <Text style={styles.texto}>PERU: Yape, Plin</Text>
          <Text style={styles.texto}>EXTRANJERO: PayPal, USDT, Wise</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: "#122E5A", padding: 15 },
  logo: { width: 180, height: 60, alignSelf: "center", resizeMode: "contain" },
  barra: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 15,
  },
  activa: {
    color: "#2196F3",
    fontWeight: "bold",
    borderBottomWidth: 3,
    borderBottomColor: "#2196F3",
  },
  noActiva: { color: "white" },
  puntos: { color: "white", fontSize: 20 },
  titulo: { color: "white", fontSize: 20, fontWeight: "bold", marginTop: 15 },
  texto: { color: "white", marginTop: 10 },
});
