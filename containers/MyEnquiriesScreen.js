import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getInquiryList } from "../apis/api";

const MyEnquiriesScreen = ({ navigation }) => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const response = await getInquiryList();

      if (response.success) {
        setEnquiries(response.data || []);
      } else {
        setError("Failed to load enquiries");
        setEnquiries([]);
      }
    } catch (err) {
      console.error("Error fetching enquiries:", err);
      setError("Network error. Please try again.");
      setEnquiries([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not set';

    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleViewDetails = (enquiry) => {
    navigation.navigate('EnquiryDetailsScreen', { enquiry });
  };

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  if (loading) {
    return (
      <View style={[styles.mainContainer, styles.centerContent]}>
        {/* Fixed Header for Loading */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>My Enquiries</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading enquiries...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.mainContainer, styles.centerContent]}>
        {/* Fixed Header for Error */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>My Enquiries</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={fetchEnquiries}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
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
          <Text style={styles.headerTitleCentered}>My Enquiries</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {enquiries.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={50} color="#9CA3AF" />
            <Text style={styles.emptyTitle}>No Enquiries Yet</Text>
            <Text style={styles.emptySub}>
              You haven't made any enquiries yet.
            </Text>
            <TouchableOpacity
              style={styles.exploreBtn}
              onPress={() => navigation.navigate('SearchResultsScreen')}
            >
              <Text style={styles.exploreText}>Explore Vendors</Text>
            </TouchableOpacity>
          </View>
        ) : (
          enquiries.map((item) => (
            <View key={item.id} style={styles.card}>
              <TouchableOpacity
                style={styles.row}
                onPress={() => handleViewDetails(item)}
                activeOpacity={0.8}
              >
                <Image
                  source={{
                    uri:
                      item.Listing?.feature_image ||
                      "https://images.unsplash.com/photo-1528605248644-14dd04022da1",
                  }}
                  style={styles.image}
                />

                <View style={{ flex: 1 }}>
                  <Text style={styles.vendor}>
                    {item.Listing?.title || "Concerts & Live Shows"}
                  </Text>

                  <Text style={styles.category}>
                    {item.event_type || "Wedding"}
                  </Text>

                  <View style={styles.dateRow}>
                    <Ionicons name="calendar-outline" size={12} color="#9CA3AF" />
                    <Text style={styles.dateText}>
                      {formatDate(item.event_date)}
                    </Text>
                  </View>

                  <View style={styles.metaRow}>
                    <View style={styles.guestCount}>
                      <Ionicons name="people-outline" size={10} color="#9CA3AF" />
                      <Text style={styles.guestText}>
                        {item.guest_count || 0} Guests
                      </Text>
                    </View>
                  </View>

                  <StatusBadge status={item.status} />
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btn}
                onPress={() => handleViewDetails(item)}
              >
                <Text style={styles.btnText}>View Details</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
};

const StatusBadge = ({ status }) => {
  const statusText = status || 'pending';

  const bg = {
    pending: "#FEF3C7",
    completed: "#DCFCE7",
    canceled: "#FEE2E2",
    replied: "#E0F2FE",
    closed: "#F3F4F6",
  };

  const color = {
    pending: "#92400E",
    completed: "#166534",
    canceled: "#991B1B",
    replied: "#075985",
    closed: "#6B7280",
  };

  const getDisplayStatus = (status) => {
    const statusMap = {
      'pending': 'Pending',
      'completed': 'Completed',
      'canceled': 'Cancelled',
      'replied': 'Replied',
      'closed': 'Closed'
    };
    return statusMap[status] || status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <View style={[styles.statusBadge, { backgroundColor: bg[statusText] || '#F3F4F6' }]}>
      <Text style={[styles.statusText, { color: color[statusText] || '#6B7280' }]}>
        {getDisplayStatus(statusText)}
      </Text>
    </View>
  );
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

  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 40,
    fontSize: 14,
    color: "#6B7280",
  },

  errorText: {
    fontSize: 14,
    color: "#EF4444",
    textAlign: "center",
    marginBottom: 20,
  },

  retryBtn: {
    backgroundColor: "#4F46E5",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },

  retryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EEF2F7",
  },

  row: {
    flexDirection: "row",
    gap: 12,
  },

  image: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
  },

  vendor: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },

  category: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },

  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },

  dateText: {
    fontSize: 11,
    color: "#6B7280",
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
    flexWrap: "wrap",
  },

  guestCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  guestText: {
    fontSize: 11,
    color: "#6B7280",
  },

  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 6,
  },

  statusText: {
    fontSize: 11,
    fontWeight: "700",
  },

  btn: {
    marginTop: 12,
    backgroundColor: "#EEF2FF",
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
  },

  btnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4F46E5",
  },

  emptyContainer: {
    alignItems: "center",
    marginTop: 60,
    paddingHorizontal: 40,
  },

  emptyTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 12,
    marginBottom: 4,
  },

  emptySub: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 20,
  },

  exploreBtn: {
    backgroundColor: "#111827",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
  },

  exploreText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});

export default MyEnquiriesScreen;