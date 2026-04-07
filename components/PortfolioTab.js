import { Ionicons } from "@expo/vector-icons";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const images = [
  "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
  "https://images.unsplash.com/photo-1519741497674-611481863552",
];

const PortfolioTab = () => {
  return (
    <View style={styles.container}>
      {/* ---------- HEADER ---------- */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Gallery (8/20)</Text>
        <TouchableOpacity>
          <Text style={styles.reorder}>Reorder</Text>
        </TouchableOpacity>
      </View>

      {/* ---------- GRID ---------- */}
      <View style={styles.grid}>
        {/* ADD PHOTO */}
        <TouchableOpacity style={styles.addBox}>
          <Ionicons name="add" size={26} color="#6366F1" />
          <Text style={styles.addText}>Add Photo</Text>
        </TouchableOpacity>

        {/* IMAGES */}
        {images.map((img, index) => (
          <Image key={index} source={{ uri: img }} style={styles.image} />
        ))}
      </View>

      {/* ---------- TIPS ---------- */}
      <View style={styles.tipsBox}>
        <Ionicons name="information-circle-outline" size={18} color="#2563EB" />
        <View style={{ marginLeft: 8 }}>
          <Text style={styles.tipsTitle}>Tips for better visibility</Text>
          <Text style={styles.tip}>• Upload high-resolution images</Text>
          <Text style={styles.tip}>• Showcase your best work first</Text>
          <Text style={styles.tip}>• Include variety of setups</Text>
        </View>
      </View>

      {/* ---------- BUTTON ---------- */}
      <TouchableOpacity style={styles.saveBtn}>
        <Text style={styles.saveText}>Save Changes →</Text>
      </TouchableOpacity>
    </View>
  );
};

export default PortfolioTab;

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },

  /* ---------- HEADER ---------- */
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  reorder: {
    fontSize: 12,
    color: "#4F46E5",
    fontWeight: "500",
  },

  /* ---------- GRID ---------- */
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  addBox: {
    width: "48%",
    height: 180,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    backgroundColor: "#FAFAFF",
  },
  addText: {
    marginTop: 6,
    fontSize: 13,
    color: "#4F46E5",
    fontWeight: "500",
  },

  image: {
    width: "48%",
    height: 180,
    borderRadius: 12,
    marginBottom: 12,
  },

  /* ---------- TIPS ---------- */
  tipsBox: {
    flexDirection: "row",
    backgroundColor: "#EFF6FF",
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  tipsTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1E40AF",
    marginBottom: 4,
  },
  tip: {
    fontSize: 12,
    color: "#1E40AF",
    lineHeight: 18,
  },

  /* ---------- BUTTON ---------- */
  saveBtn: {
    backgroundColor: "#341a50",
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: "center",
    marginTop: 20,
  },
  saveText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
