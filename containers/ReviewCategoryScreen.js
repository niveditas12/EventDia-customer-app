import { Ionicons } from "@expo/vector-icons";
import {
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const ReviewCategoryScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Review Request</Text>
          <View style={{ width: 22 }} />
        </View>

        {/* Content with ScrollView */}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Event Summary */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Ionicons name="calendar-outline" size={18} color="#0EA5A4" />
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.eventName}>Anjali's Sangeet</Text>
                <Text style={styles.eventDate}>24 Nov, Udaipur</Text>
              </View>
            </View>

            <View style={styles.summaryDivider} />

            <View style={styles.summaryInfoRow}>
              <View>
                <Text style={styles.label}>Guest Count</Text>
                <Text style={styles.value}>350 Guests</Text>
              </View>

              <View>
                <Text style={styles.label}>Budget Range</Text>
                <Text style={styles.value}>₹5L - ₹8L</Text>
              </View>
            </View>
          </View>

          {/* Selected Vendors */}
          <Text style={styles.sectionTitle}>Selected Vendors (1)</Text>

          <View style={styles.vendorCard}>
            <Image
              source={{
                uri: "https://images.unsplash.com/photo-1601050690597-df0568f70950",
              }}
              style={styles.vendorImage}
            />

            <View style={styles.vendorContent}>
              <Text style={styles.vendorName}>Royal Feast Catering</Text>
              <Text style={styles.vendorSub}>
                Availability Confirmed
              </Text>

              <View style={styles.menuRow}>
                <Ionicons name="document-text-outline" size={14} color="#6B7280" />
                <Text style={styles.menuText}>Inquiry sent for Gold Menu</Text>
              </View>
            </View>

            <TouchableOpacity>
              <Ionicons name="trash-outline" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Info Box */}
          <View style={styles.infoBox}>
            <Ionicons name="alert-circle-outline" size={18} color="#F97316" />
            <Text style={styles.infoText}>
              Vendors usually respond within 24 hours. You will receive a
              notification once they accept your request.
            </Text>
          </View>
        </ScrollView>

        {/* Submit Button - Fixed at bottom */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity style={styles.submitButton}>
            <Text style={styles.submitText}>Submit Request</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 40,
    marginBottom: 16,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 100, // Add padding for the button
  },

  summaryCard: {
    backgroundColor: "#fef3e0",
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },

  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  eventName: {
    fontSize: 14,
    fontWeight: "600",
  },

  eventDate: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },

  summaryDivider: {
    height: 1,
    backgroundColor: "#fef3e0",
    marginVertical: 12,
  },

  summaryInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  label: {
    fontSize: 12,
    color: "#6B7280",
  },

  value: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },

  vendorCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 16,
  },

  vendorImage: {
    width: 56,
    height: 56,
    borderRadius: 8,
    marginRight: 12,
  },

  vendorContent: {
    flex: 1,
  },

  vendorName: {
    fontSize: 14,
    fontWeight: "600",
  },

  vendorSub: {
    fontSize: 12,
    color: "#10B981",
    marginTop: 2,
  },

  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  menuText: {
    fontSize: 12,
    color: "#6B7280",
    marginLeft: 6,
  },

  infoBox: {
    flexDirection: "row",
    backgroundColor: "#fef3e0",
    borderRadius: 10,
    padding: 12,
    marginTop: 8,
    marginBottom: 20,
  },

  infoText: {
    fontSize: 12,
    color: "#9A3412",
    marginLeft: 8,
    flex: 1,
  },

  bottomContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },

  submitButton: {
    backgroundColor: "#341a50",
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },

  submitText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default ReviewCategoryScreen;