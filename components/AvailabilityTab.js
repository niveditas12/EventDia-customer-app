import { Ionicons } from "@expo/vector-icons";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const AvailabilityTab = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={18} color="#2563EB" />
          <Text style={styles.infoText}>
            Block dates when you're unavailable or mark dates as available for
            new bookings.
          </Text>
        </View>
        <Text style={styles.sectionTitle}>What would you like to do?</Text>

        <View style={styles.actionRow}>
          <View style={[styles.actionCard, styles.blockCard]}>
            <Ionicons name="close-circle-outline" size={20} color="#DC2626" />
            <Text style={styles.blockText}>Block Dates</Text>
          </View>

          <View style={styles.actionCard}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#16A34A" />
            <Text style={styles.markText}>Mark Available</Text>
          </View>
        </View>
        <Text style={styles.sectionTitle}>Select Date(s)</Text>

        <View style={styles.input}>
          <Text style={styles.inputLabel}>Start Date</Text>
          <View style={styles.dateInput}>
            <Text style={styles.placeholder}>mm/dd/yyyy</Text>
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
          </View>
        </View>

        <View style={styles.input}>
          <Text style={styles.inputLabel}>End Date (Optional)</Text>
          <View style={styles.dateInput}>
            <Text style={styles.placeholder}>mm/dd/yyyy</Text>
            <Ionicons name="calendar-outline" size={16} color="#6B7280" />
          </View>
        </View>
        <Text style={styles.sectionTitle}>Reason (Optional)</Text>
        <TextInput
          placeholder="e.g. Personal vacation, Equipment maintenance..."
          style={styles.textArea}
          multiline
        />
        <Text style={styles.sectionTitle}>Currently Blocked Dates</Text>

        <View style={styles.blockedItem}>
          <Ionicons name="close-circle" size={18} color="#DC2626" />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.blockedDate}>March 22–24, 2024</Text>
            <Text style={styles.blockedReason}>Personal vacation</Text>
          </View>
          <Ionicons name="trash-outline" size={18} color="#9CA3AF" />
        </View>

        <View style={styles.blockedItem}>
          <Ionicons name="close-circle" size={18} color="#DC2626" />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.blockedDate}>April 5, 2024</Text>
            <Text style={styles.blockedReason}>Equipment maintenance</Text>
          </View>
          <Ionicons name="trash-outline" size={18} color="#9CA3AF" />
        </View>
        <TouchableOpacity style={styles.saveBtn}>
          <Text style={styles.saveText}>Save Changes</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF", paddingHorizontal: 16 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 12,
  },
  headerTitle: { fontSize: 16, fontWeight: "700" },
  headerRight: { flexDirection: "row", gap: 12 },

  topTabs: {
    flexDirection: "row",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  topTab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  topTabActive: {
    backgroundColor: "#FFF",
    borderRadius: 10,
  },
  topTabText: { fontSize: 12, marginTop: 4, color: "#6B7280" },
  activeTopTabText: { color: "#4F46E5", fontWeight: "600" },

  infoCard: {
    flexDirection: "row",
    backgroundColor: "#EFF6FF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 12,
    color: "#1E40AF",
    marginLeft: 8,
    flex: 1,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 8,
  },

  actionRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  actionCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    marginHorizontal: 6,
  },
  blockCard: {
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  blockText: { color: "#DC2626", fontWeight: "600", marginTop: 6 },
  markText: { color: "#16A34A", fontWeight: "600", marginTop: 6 },

  input: { marginBottom: 12 },
  inputLabel: { fontSize: 12, color: "#6B7280", marginBottom: 6 },
  dateInput: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
  },
  placeholder: { fontSize: 12, color: "#9CA3AF" },

  textArea: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    fontSize: 12,
    marginBottom: 16,
  },

  blockedItem: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  blockedDate: { fontSize: 12, fontWeight: "600" },
  blockedReason: { fontSize: 11, color: "#6B7280" },

  saveBtn: {
    backgroundColor: "#111827",
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 20,
  },
  saveText: { color: "#FFF", fontSize: 14, fontWeight: "600" },
});


export default AvailabilityTab;
