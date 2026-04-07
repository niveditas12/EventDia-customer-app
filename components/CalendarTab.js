import { Ionicons } from "@expo/vector-icons";
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const CalendarTab = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.container}>
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.monthRow}>
          <TouchableOpacity style={styles.monthBtn}>
            <Ionicons name="chevron-back" size={20} />
          </TouchableOpacity>

          <Text style={styles.monthText}>March 2024</Text>

          <TouchableOpacity style={styles.monthBtn}>
            <Ionicons name="chevron-forward" size={20} />
          </TouchableOpacity>
        </View>

        {/* LEGEND */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#22C55E" }]} />
            <Text style={styles.legendText}>Booked</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#9CA3AF" }]} />
            <Text style={styles.legendText}>Available</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: "#EF4444" }]} />
            <Text style={styles.legendText}>Blocked</Text>
          </View>
        </View>

        {/* CALENDAR */}
        <View style={styles.calendar}>
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <Text key={d} style={styles.dayName}>{d}</Text>
          ))}

          {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
            <View key={day} style={styles.dayCell}>
              <View
                style={[
                  styles.dateCircle,
                  day === 25 && styles.selectedDate,
                ]}
              >
                <Text
                  style={[
                    styles.dateText,
                    day === 25 && styles.selectedText,
                  ]}
                >
                  {day}
                </Text>
              </View>

              {day === 10 && <View style={styles.bookedDot} />}
              {day === 22 && <View style={styles.blockedDot} />}
            </View>
          ))}
        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>5</Text>
            <Text style={styles.statLabel}>Bookings This Month</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>3</Text>
            <Text style={styles.statLabel}>Blocked Days</Text>
          </View>
        </View>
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
  headerTitle: { fontSize: 18, fontWeight: "700" },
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

  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  monthText: { fontSize: 16, fontWeight: "600" },
  monthBtn: {
    backgroundColor: "#F3F4F6",
    padding: 6,
    borderRadius: 8,
  },

  legendRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  legendItem: { flexDirection: "row", alignItems: "center" },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  legendText: { fontSize: 11, color: "#6B7280" },

  calendar: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  dayName: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
  },
  dayCell: {
    width: "14.28%",
    alignItems: "center",
    marginBottom: 12,
  },
  dateCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  selectedDate: {
    backgroundColor: "#E0E7FF",
    borderWidth: 1,
    borderColor: "#4F46E5",
  },
  dateText: { fontSize: 12 },
  selectedText: { color: "#4F46E5", fontWeight: "700" },

  bookedDot: {
    width: 4,
    height: 4,
    backgroundColor: "#22C55E",
    borderRadius: 2,
    marginTop: 4,
  },
  blockedDot: {
    width: 4,
    height: 4,
    backgroundColor: "#EF4444",
    borderRadius: 2,
    marginTop: 4,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginHorizontal: 6,
  },
  statValue: { fontSize: 20, fontWeight: "700" },
  statLabel: { fontSize: 11, color: "#6B7280", marginTop: 4 },
});


export default CalendarTab;
