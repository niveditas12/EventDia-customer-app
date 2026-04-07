import { Ionicons } from "@expo/vector-icons";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const packages = [
  {
    id: 1,
    type: "BASIC",
    title: "Essential Package",
    price: "₹1,200",
    features: [
      "4 Hours Coverage",
      "1 Photographer",
      "100 Edited Photos",
    ],
  },
  {
    id: 2,
    type: "STANDARD",
    title: "Premium Wedding",
    price: "₹2,500",
    popular: true,
    features: [
      "8 Hours Coverage",
      "2 Photographers",
      "300 Edited Photos",
      "Photo Album",
    ],
  },
];

const PricingTab = () => {
  return (
    <View style={styles.container}>
      {/* ---------- HEADER ---------- */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Packages</Text>
        <TouchableOpacity>
          <Text style={styles.addNew}>+ Add New</Text>
        </TouchableOpacity>
      </View>

      {/* ---------- PACKAGE CARDS ---------- */}
      {packages.map(pkg => (
        <View key={pkg.id} style={styles.card}>
          {/* Top Row */}
          <View style={styles.cardTop}>
            <View>
              <View style={styles.badgeRow}>
                <Text style={styles.badge}>{pkg.type}</Text>
                {pkg.popular && (
                  <Text style={styles.popularBadge}>POPULAR</Text>
                )}
              </View>
              <Text style={styles.packageTitle}>{pkg.title}</Text>
            </View>

            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.price}>{pkg.price}</Text>
              <Text style={styles.starting}>Starting price</Text>
            </View>
          </View>

          {/* Features */}
          {pkg.features.map((item, index) => (
            <View key={index} style={styles.featureRow}>
              <Ionicons name="checkmark-circle" size={16} color="#22C55E" />
              <Text style={styles.featureText}>{item}</Text>
            </View>
          ))}

          {/* Actions */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.editBtn}>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* ---------- BUTTON ---------- */}
      <TouchableOpacity style={styles.saveBtn}>
        <Text style={styles.saveText}>Save Changes →</Text>
      </TouchableOpacity>
    </View>
  );
};

export default PricingTab;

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
  addNew: {
    fontSize: 13,
    color: "#4F46E5",
    fontWeight: "500",
  },

  /* ---------- CARD ---------- */
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 14,
    marginBottom: 25,
    backgroundColor: "#FFF",
  },

  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  badge: {
    fontSize: 10,
    fontWeight: "700",
    color: "#4F46E5",
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 6,
    marginBottom: 10,

  },
  popularBadge: {
    fontSize: 10,
    fontWeight: "700",
    color: "#7C2D12",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 10,

  },

  packageTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },

  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#4F46E5",
    marginBottom: 15,

  },
  starting: {
    fontSize: 11,
    color: "#6B7280",

  },

  /* ---------- FEATURES ---------- */
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  featureText: {
    marginLeft: 6,
    fontSize: 13,
    color: "#374151",
  },

  /* ---------- ACTIONS ---------- */
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  editBtn: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },
  editText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#111827",
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 10,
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
