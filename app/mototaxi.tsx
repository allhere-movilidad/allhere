import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const CATEGORIAS = [
  {
    id: "MOTOTAXI",
    icono: "🛺",
    titulo: "MOTOTAXI",
    sub: "Pasajeros",
    color: "#FDE68A",
    borde: "#111827",
  },
  {
    id: "ALLHERE",
    icono: "🚕",
    titulo: "ALLHERE",
    sub: "Movilidad\nAzul Blanco",
    color: "#FFFFFF",
    borde: "#2563EB",
  },
  {
    id: "MOTO",
    icono: "🏍️",
    titulo: "MOTO",
    sub: "Recados - 2 llantas",
    color: "#FECACA",
    borde: "#DC2626",
  },
  {
    id: "BICI",
    icono: "🚲",
    titulo: "BICI / MANDADOS",
    sub: "Traer mandados",
    color: "#BBF7D0",
    borde: "#16A34A",
  },
];

export default function Mototaxi() {
  const [seleccion, setSeleccion] = useState("MOTOTAXI");
  const cat = CATEGORIAS.find((c) => c.id === seleccion)!;

  return (
    <View style={{ flex: 1, backgroundColor: "#001A3A" }}>
      {/* SOLO UN LOGO ARRIBA - EL OTRO YA SE BORRÓ */}
      <View style={styles.header}>
        <Image
          source={require("../assets/logo_allhere.jpg")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.headerSub}>
          Estás en: {seleccion === "ALLHERE" ? "ALLHERE Movilidad" : seleccion}
        </Text>
      </View>

      <ScrollView style={styles.panel}>
        <Text style={styles.pregunta}>¿QUÉ NECESITAS HOY?</Text>
        <View style={styles.grid}>
          {CATEGORIAS.map((c) => (
            <TouchableOpacity
              key={c.id}
              onPress={() => setSeleccion(c.id)}
              style={[
                styles.card,
                { backgroundColor: c.color, borderColor: c.borde },
                seleccion === c.id && styles.cardActivo,
              ]}
            >
              <Text style={styles.icono}>{c.icono}</Text>
              <Text style={styles.cardTitulo}>{c.titulo}</Text>
              <Text style={styles.cardSub}>{c.sub}</Text>
              {c.id === "ALLHERE" && (
                <Text style={styles.llantas}>🔵 LLANTAS AZULES 🔵</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.aviso, { borderColor: cat.borde }]}>
          <Text style={styles.avisoTitulo}>⚠️ ANTES DE SUBIR</Text>
          <Text style={styles.avisoTexto}>Placa: X4-5821 | Código: 4821</Text>
          <Text style={styles.avisoTexto}>Si no coincide, NO SUBAS.</Text>
        </View>
        <Text style={styles.pie}>Cada vehículo en su área - Sin mezclar</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: "#001A3A",
    padding: 10,
    paddingTop: 38,
    alignItems: "center",
  },
  logo: { width: 220, height: 110 },
  headerSub: {
    color: "#00E5FF",
    fontSize: 12,
    fontWeight: "bold",
    marginTop: -10,
  },
  panel: {
    flex: 1,
    backgroundColor: "white",
    padding: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  pregunta: { fontWeight: "bold", fontSize: 16 },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 10,
  },
  card: {
    width: "48%",
    padding: 10,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    minHeight: 125,
    justifyContent: "center",
    marginBottom: 10,
  },
  cardActivo: { borderWidth: 4, elevation: 4 },
  icono: { fontSize: 32 },
  cardTitulo: {
    fontWeight: "bold",
    fontSize: 15,
    marginTop: 4,
    textAlign: "center",
  },
  cardSub: { fontSize: 11, textAlign: "center" },
  llantas: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#1D4ED8",
    textAlign: "center",
    marginTop: 4,
  },
  aviso: {
    backgroundColor: "#111827",
    padding: 12,
    borderRadius: 12,
    marginTop: 6,
    borderWidth: 2,
  },
  avisoTitulo: { color: "#FDE68A", fontWeight: "bold", textAlign: "center" },
  avisoTexto: {
    color: "white",
    textAlign: "center",
    fontSize: 12,
    marginTop: 4,
  },
  pie: {
    textAlign: "center",
    fontSize: 11,
    color: "#6B7280",
    marginTop: 12,
    marginBottom: 20,
  },
});
