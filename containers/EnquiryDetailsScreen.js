import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getUser } from "../apis/storageService";

const EnquiryDetailsScreen = ({ navigation, route }) => {
  const { enquiry } = route.params;
  const [userEmail, setUserEmail] = useState("");


  useEffect(() => {
    loadUserEmail();
  }, []);

  const loadUserEmail = async () => {
    try {
      const user = await getUser();
      if (user && user.email) {
        setUserEmail(user.email);
      }
    } catch (error) {
      console.error("Error loading user email:", error);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
      case 'replied':
        return "#22C55E";
      case 'pending':
        return "#F59E0B";
      case 'canceled':
      case 'cancelled':
      case 'closed':
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending':
        return "Pending";
      case 'replied':
        return "Replied";
      case 'canceled':
      case 'cancelled':
        return "Cancelled";
      case 'closed':
        return "Closed";
      default:
        return "Pending";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'replied':
        return "checkmark-circle";
      case 'pending':
        return "time";
      case 'canceled':
      case 'cancelled':
      case 'closed':
        return "close-circle";
      default:
        return "time";
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openWhatsApp = async () => {
    // Use user's own phone number for WhatsApp (since enquiry has user's phone)
    const userPhone = enquiry?.phone;

    if (!userPhone) {
      Alert.alert("Error", "Phone number is not available");
      return;
    }

    const cleanPhoneNumber = userPhone.replace(/\D/g, '');
    if (!cleanPhoneNumber || cleanPhoneNumber.length < 10) {
      Alert.alert("Error", "Phone number is not available or invalid");
      return;
    }

    let formattedPhoneNumber = cleanPhoneNumber;

    // Format phone number
    if (!formattedPhoneNumber.startsWith('+91') && !formattedPhoneNumber.startsWith('91')) {
      if (formattedPhoneNumber.startsWith('0')) {
        formattedPhoneNumber = formattedPhoneNumber.substring(1);
      }
      formattedPhoneNumber = '+91' + formattedPhoneNumber;
    } else if (formattedPhoneNumber.startsWith('91') && !formattedPhoneNumber.startsWith('+91')) {
      formattedPhoneNumber = '+' + formattedPhoneNumber;
    }

    const vendorName = enquiry?.Listing?.title || "Vendor";

    // Create WhatsApp message
    let message = `Hello ${vendorName},\n\n`;
    message += `Regarding my enquiry #${enquiry?.id || ''}\n\n`;

    if (enquiry?.event_type) {
      message += `Event Type: ${enquiry.event_type}\n`;
    }

    if (enquiry?.event_date) {
      message += `Event Date: ${formatDate(enquiry.event_date)}\n`;
    }

    if (enquiry?.guest_count) {
      message += `Expected Guests: ${enquiry.guest_count} people\n`;
    }

    if (enquiry?.message && enquiry.message !== "No additional notes provided") {
      message += `Additional Notes: ${enquiry.message}\n`;
    }

    message += `\nLooking forward to your response!`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedPhoneNumber}?text=${encodedMessage}`;

    const canOpen = await Linking.canOpenURL(whatsappUrl);

    if (canOpen) {
      try {
        await Linking.openURL(whatsappUrl);
      } catch (error) {
        console.error("Error opening WhatsApp:", error);
        Alert.alert("Error", "Failed to open WhatsApp. Please try again.");
      }
    } else {
      const webWhatsappUrl = `https://web.whatsapp.com/send?phone=${formattedPhoneNumber}&text=${encodedMessage}`;
      Alert.alert(
        "WhatsApp Not Installed",
        "Would you like to open WhatsApp Web?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open Web",
            onPress: async () => {
              try {
                await Linking.openURL(webWhatsappUrl);
              } catch (error) {
                console.error("Error opening WhatsApp Web:", error);
                Alert.alert("Error", "Failed to open WhatsApp Web. Please try again.");
              }
            }
          }
        ]
      );
    }
  };

  const openPhoneCall = () => {
    // Use user's phone number for calling
    const userPhone = enquiry?.phone;

    if (!userPhone) {
      Alert.alert("Error", "Phone number is not available");
      return;
    }

    const cleanPhoneNumber = userPhone.replace(/\D/g, '');
    if (!cleanPhoneNumber || cleanPhoneNumber.length < 10) {
      Alert.alert("Error", "Phone number is not available or invalid");
      return;
    }

    let formattedPhoneNumber = cleanPhoneNumber;

    // Format for phone call
    if (!formattedPhoneNumber.startsWith('+91') && !formattedPhoneNumber.startsWith('91')) {
      if (formattedPhoneNumber.startsWith('0')) {
        formattedPhoneNumber = formattedPhoneNumber.substring(1);
      }
      formattedPhoneNumber = '+91' + formattedPhoneNumber;
    } else if (formattedPhoneNumber.startsWith('91') && !formattedPhoneNumber.startsWith('+91')) {
      formattedPhoneNumber = '+' + formattedPhoneNumber;
    }

    const phoneUrl = `tel:${formattedPhoneNumber}`;

    Linking.openURL(phoneUrl).catch((err) => {
      console.error("Error opening phone dialer:", err);
      Alert.alert("Error", "Could not open phone dialer");
    });
  };

  const handleViewVendor = () => {
    if (enquiry?.Listing?.slug) {
      navigation.navigate('CategoryDetailScreen', {
        slug: enquiry.Listing.slug,
        listingId: enquiry.Listing.id,
        vendorName: enquiry.Listing.title,
        vendorImage: enquiry.Listing.feature_image,
      });
    } else {
      Alert.alert("Info", "Vendor details not available");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Enquiry Details</Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* STATUS */}
        <View style={styles.statusCard}>
          <View style={styles.statusLeft}>
            <View style={[styles.statusIcon, { backgroundColor: getStatusColor(enquiry.status) + '20' }]}>
              <Ionicons
                name={getStatusIcon(enquiry.status)}
                size={16}
                color={getStatusColor(enquiry.status)}
              />
            </View>
            <View>
              <Text style={styles.statusTitle}>
                {getStatusText(enquiry.status)}
              </Text>
              <Text style={styles.statusSub}>
                Enquiry ID: #{enquiry.id}
              </Text>
            </View>
          </View>
        </View>

        {/* VENDOR INFO */}
        <Card title="Vendor Information" icon="storefront">
          <TouchableOpacity
            style={styles.vendorRow}
            onPress={handleViewVendor}
            activeOpacity={0.7}
          >
            {enquiry?.Listing?.feature_image ? (
              <Image
                source={{ uri: enquiry.Listing.feature_image }}
                style={styles.vendorImg}
              />
            ) : (
              <View style={styles.vendorImgPlaceholder}>
                <Ionicons name="storefront" size={20} color="#9CA3AF" />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.vendorName}>
                {enquiry?.Listing?.title}
              </Text>
              {/* <Text style={styles.vendorCategory}>
                Photography Services
              </Text> */}
              {/* <View style={styles.ratingRow}>
                <Ionicons name="star" size={12} color="#FBBF24" />
                <Text style={styles.ratingText}>4.5</Text>
                <Text style={styles.metaText}>• 120 Reviews</Text>
              </View> */}
            </View>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.vendorBtns}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={openPhoneCall}
            >
              <Ionicons name="call" size={16} color="#6366F1" />
              <Text style={styles.actionText}>Call</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={openWhatsApp}
            >
              <Ionicons name="chatbubble-ellipses" size={16} color="#6366F1" />
              <Text style={styles.actionText}>Chat</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* ENQUIRY DETAILS */}
        <Card title="Enquiry Details" icon="document-text">
          <InfoRow
            icon="calendar"
            title="Event Date"
            value={formatDate(enquiry.event_date)}
          />
          <InfoRow
            icon="people"
            title="Expected Guests"
            value={`${enquiry.guest_count} people`}
          />
          <InfoRow
            icon="flag"
            title="Event Type"
            value={enquiry.event_type}
          />
          <InfoRow
            icon="time"
            title="Submitted On"
            value={formatDateTime(enquiry.createdAt)}
          />
          <InfoRow
            icon="refresh"
            title="Last Updated"
            value={formatDateTime(enquiry.updatedAt)}
          />
        </Card>

        {/* PERSONAL INFORMATION */}
        <Card title="Personal Information" icon="person">
          <InfoRow
            icon="person"
            title="Full Name"
            value={enquiry.full_name}
          />
          <InfoRow
            icon="mail"
            title="Email Address"
            value={enquiry.userEmail || enquiry.email || userEmail}
          />
          <InfoRow
            icon="call"
            title="Phone Number"
            value={enquiry.phone}
          />
        </Card>

        {/* MESSAGE */}
        {enquiry.message && enquiry.message !== "No additional notes provided" && (
          <Card title="Message / Notes" icon="chatbox">
            <Text style={styles.messageText}>
              {enquiry.message}
            </Text>
          </Card>
        )}

        {/* BOTTOM BUTTONS */}
        <View style={styles.bottomBtns}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={openWhatsApp}
          >
            <Ionicons
              name="chatbubble-ellipses"
              size={18}
              color="#FFFFFF"
            />
            <Text style={styles.primaryBtnText}>Chat with Vendor</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const Card = ({ title, icon, children }) => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Ionicons name={icon} size={16} color="#6366F1" />
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
    {children}
  </View>
);

const InfoRow = ({ icon, title, value }) => (
  <View style={styles.infoRow}>
    <Ionicons name={icon} size={16} color="#9CA3AF" />
    <View style={{ flex: 1 }}>
      <Text style={styles.infoTitle}>{title}</Text>
      <Text style={styles.infoValue}>{value || "Not provided"}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
  },

  /* HEADER */
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
    paddingTop: 40
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },

  /* STATUS */
  statusCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    margin: 16,
    padding: 14,
    borderRadius: 14,
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statusIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  statusTitle: {
    fontSize: 13,
    fontWeight: "700",
  },
  statusSub: {
    fontSize: 11,
    color: "#6B7280",
  },

  /* CARD */
  card: {
    backgroundColor: "#F9FAFB",
    marginHorizontal: 16,
    marginBottom: 14,
    padding: 14,
    borderRadius: 14,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "700",
  },

  /* VENDOR */
  vendorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  vendorImg: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  vendorImgPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  vendorName: {
    fontSize: 13,
    fontWeight: "700",
  },
  vendorCategory: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: "600",
  },
  metaText: {
    fontSize: 11,
    color: "#6B7280",
  },
  vendorBtns: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EEF2FF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    flex: 1,
    justifyContent: "center",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4F46E5",
  },

  /* INFO */
  infoRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  infoTitle: {
    fontSize: 11,
    color: "#6B7280",
  },
  infoValue: {
    fontSize: 12,
    fontWeight: "600",
  },

  /* MESSAGE */
  messageText: {
    fontSize: 12,
    color: "#374151",
    lineHeight: 18,
  },

  /* BOTTOM BUTTONS */
  bottomBtns: {
    marginHorizontal: 16,
    marginTop: 30,
    marginBottom: 20,
    gap: 10,
  },
  primaryBtn: {
    backgroundColor: "#6366F1",
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default EnquiryDetailsScreen;