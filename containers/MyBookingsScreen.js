import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getUserBookings } from "../apis/api";

const MyBookingsScreen = ({ navigation }) => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);

  useFocusEffect(
    useCallback(() => {
      fetchBookings();
    }, [])
  );

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const response = await getUserBookings();

      if (response.success) {
        setBookings(response.data_booking || []);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (booking) => {
    navigation.navigate("BookingDetailsScreen", { booking });
  };

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  if (loading) {
    return (
      <View style={styles.mainContainer}>
        {/* Fixed Header for Loading */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>My Bookings</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Loading bookings...</Text>
        </View>
      </View>
    );
  }

  if (bookings.length === 0) {
    return (
      <View style={styles.mainContainer}>
        {/* Fixed Header for Empty */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>My Bookings</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={60} color="#9CA3AF" />
          <Text style={styles.emptyText}>No bookings found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* Fixed Header */}
      <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitleCentered}>My Bookings</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {bookings.map((item, index) => (
          <View key={item.id} style={styles.card}>
            {/* Image */}
            {item.listing_details?.feature_image ? (
              <Image
                source={{ uri: item.listing_details.feature_image }}
                style={styles.image}
              />
            ) : (
              <View style={styles.vendorPlaceholder}>
                <Text style={styles.vendorPlaceholderText}>No Image</Text>
              </View>
            )}

            <View style={styles.content}>
              <View style={styles.rowBetween}>
                <View>
                  <Text style={styles.vendor}>
                    {item.listing_details?.title || "Booking"}
                  </Text>
                  <Text style={styles.category}>
                    {item.event_type || "Event"}
                  </Text>
                </View>

                <StatusBadge status={item.current_status} />
              </View>

              <View style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={13} color="#6B7280" />
                <Text style={styles.dateText}>
                  {formatDate(item.createdAt)} • {item.location}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.button}
                onPress={() => handleViewDetails(item)}
              >
                <Text style={styles.buttonText}>
                  View Booking Details
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
};

const StatusBadge = ({ status }) => {
  let backgroundColor, textColor, displayStatus;

  switch (status?.toLowerCase()) {
    case 'confirmed':
      backgroundColor = "#DCFCE7";
      textColor = "#166534";
      displayStatus = "Confirmed";
      break;
    case 'pending':
      backgroundColor = "#FEF3C7";
      textColor = "#92400E";
      displayStatus = "Pending";
      break;
    case 'cancelled':
      backgroundColor = "#FEE2E2";
      textColor = "#991B1B";
      displayStatus = "Cancelled";
      break;
    default:
      backgroundColor = "#F3F4F6";
      textColor = "#374151";
      displayStatus = status || "Unknown";
  }

  return (
    <View style={[styles.statusBadge, { backgroundColor }]}>
      <Text style={[styles.statusText, { color: textColor }]}>{displayStatus}</Text>
    </View>
  );
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* Fixed Header Styles */
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    zIndex: 100,
    paddingTop: 80,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 0,
    borderBottomColor: 'transparent',
  },
  
  fixedHeaderShadow: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 5,
  },

  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  backButton: {
    width: 40,
  },

  placeholder: {
    width: 40,
  },

  headerTitleCentered: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  /* Scroll Content */
  scrollContent: {
    paddingTop: 140,
    paddingBottom: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    color: "#6B7280",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    marginTop: 10,
    color: "#6B7280",
    fontSize: 14,
  },
  /* CARD */
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: 150,
  },
  vendorPlaceholder: {
    height: 150,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  vendorPlaceholderText: {
    fontSize: 12,
    color: "#9CA3AF",
  },
  content: {
    padding: 14,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  vendor: {
    fontSize: 14,
    fontWeight: "700",
  },
  category: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
    textTransform: "capitalize",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 6,
  },
  dateText: {
    fontSize: 11,
    color: "#6B7280",
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },
  button: {
    marginTop: 12,
    backgroundColor: "#6366F1",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});

export default MyBookingsScreen;