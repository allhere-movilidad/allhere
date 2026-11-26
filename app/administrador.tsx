import { useRouter } from "expo-router";
import { Text, TouchableOpacity, View } from "react-native";
import MapView from "react-native-maps";

export default function Administrador() {
  const router = useRouter();

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <Text
        style={{
          padding: 15,
          paddingTop: 50,
          fontSize: 22,
          fontWeight: "bold",
          textAlign: "center",
        }}
      >
        HOLA OLJIER - ADMINISTRADOR
      </Text>
      <Text style={{ textAlign: "center", marginBottom: 10, color: "#666" }}>
        Mapa de Tráfico en Vivo - Lima
      </Text>

      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: -12.0464,
          longitude: -77.0428,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08,
        }}
        showsTraffic={true}
        showsUserLocation={true}
      />

      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          backgroundColor: "#000",
          padding: 15,
          margin: 15,
          borderRadius: 10,
        }}
      >
        <Text
          style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}
        >
          VOLVER
        </Text>
      </TouchableOpacity>
    </View>
  );
}
