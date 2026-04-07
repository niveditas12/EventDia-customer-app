import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { Calendar } from "react-native-calendars";
import Toast from "react-native-toast-message";
import { createInquiry } from "../apis/api";
import { getUser } from "../apis/storageService";

const SendEnquiryScreen = ({ navigation, route }) => {
  const [eventType, setEventType] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [guests, setGuests] = useState("");
  const [calendarModalVisible, setCalendarModalVisible] = useState(false);

  // User details states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [userId, setUserId] = useState(null);
  const [email, setEmail] = useState("");
  // Get vendor data from route params
  const {
    vendorName = "Golden Hour Photography",
    vendorRating = "4.9",
    vendorReviews = "284",
    vendorLocation = "San Francisco, CA",
    vendorImage,
    vendorId,
    selectedDate,
    vendorContactNumber = "7985800000"
  } = route.params || {};

  // Format date for display
  const formatDisplayDate = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Format date for API (YYYY-MM-DD)
  const formatDateForAPI = (dateString) => {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return dateString;
    }

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Load user data when component mounts
  useEffect(() => {
    loadUserData();
  }, []);

const loadUserData = async () => {
  try {
    const user = await getUser();
    console.log('Full user object from storage:', user); // Debug log
    if (user) {
      setUserId(user.id);
      setFullName(user.name || "");
      setPhone(user.phone || "");
      setEmail(user.email || "");
      console.log('Email loaded from storage:', user.email); // Debug log
    } else {
      console.log('No user found in storage');
    }
  } catch (error) {
    console.error("Error loading user data:", error);
  }
};

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleOpenCalendar = () => {
    setCalendarModalVisible(true);
  };

  const handleDateSelect = (selectedDate) => {
    setDate(selectedDate.dateString);
    setCalendarModalVisible(false);
  };

  const openWhatsApp = async () => {
    const cleanPhoneNumber = vendorContactNumber.replace(/\D/g, '');
    if (!cleanPhoneNumber || cleanPhoneNumber.length < 10) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Vendor contact number is not available or invalid',
        visibilityTime: 3000,
      });
      return;
    }

    let formattedPhoneNumber = cleanPhoneNumber;

    if (!formattedPhoneNumber.startsWith('+91') && !formattedPhoneNumber.startsWith('91')) {
      if (formattedPhoneNumber.startsWith('0')) {
        formattedPhoneNumber = formattedPhoneNumber.substring(1);
      }
      formattedPhoneNumber = '+91' + formattedPhoneNumber;
    }
    else if (formattedPhoneNumber.startsWith('91') && !formattedPhoneNumber.startsWith('+91')) {
      formattedPhoneNumber = '+' + formattedPhoneNumber;
    }

    let message = `Hello ${vendorName},\n\nI'm interested in your services for my event.\n\n`;
    message += `Event Type: ${eventType || 'Not specified'}\n`;

    if (date) {
      message += `Event Date: ${formatDisplayDate(date)}\n`;
    }

    if (guests) {
      message += `Expected Guests: ${guests}\n`;
    }

    if (notes) {
      message += `Additional Notes: ${notes}\n`;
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
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'Failed to open WhatsApp. Please try again.',
          visibilityTime: 3000,
        });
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
                Toast.show({
                  type: 'error',
                  text1: 'Error',
                  text2: 'Failed to open WhatsApp Web. Please try again.',
                  visibilityTime: 3000,
                });
              }
            }
          }
        ]
      );
    }
  };

  const handleSendEnquiry = async () => {
    if (!eventType.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Event Type Required',
        text2: 'Please enter the event type',
        visibilityTime: 3000,
      });
      return;
    }

    if (!date) {
      Toast.show({
        type: 'error',
        text1: 'Event Date Required',
        text2: 'Please select an event date',
        visibilityTime: 3000,
      });
      return;
    }

    if (!guests) {
      Toast.show({
        type: 'error',
        text1: 'Guests Required',
        text2: 'Please enter expected number of guests',
        visibilityTime: 3000,
      });
      return;
    }

    if (isNaN(parseInt(guests)) || parseInt(guests) <= 0) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Guest Count',
        text2: 'Please enter a valid number for guests',
        visibilityTime: 3000,
      });
      return;
    }

    let currentUserId = userId;
    let currentFullName = fullName;
    let currentPhone = phone;
    let currentEmail = email; // Add this line


    try {
      setLoading(true);
      if (!currentUserId) {
        const user = await getUser();
        if (user) {
          currentUserId = user.id;
          currentFullName = user.name || "";
          currentPhone = user.phone || "";
          currentEmail = user.email || ""; // Add this line

        }
      }

      const inquiryData = {
        listing_id: vendorId,
        user_id: currentUserId,
        full_name: currentFullName.trim(),
        email: currentEmail.trim(), // Change from empty string to currentEmail
        phone: currentPhone.trim(),
        event_type: eventType.trim(),
        event_date: formatDateForAPI(date),
        guest_count: parseInt(guests),
        message: notes.trim(),
      };

      const response = await createInquiry(inquiryData);

      if (response?.success === true) {
        Toast.show({
          type: 'success',
          text1: 'Enquiry Sent Successfully!',
          text2: 'Your enquiry has been sent to the vendor',
          visibilityTime: 3000,
        });
        setTimeout(() => {
          navigation.goBack();
        }, 1500);

        setDate("");
        setGuests("");
        setNotes("");
        setEventType("");
        setFullName("");
        setPhone("");
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed to Send Enquiry',
          text2: response?.message || "Failed to send enquiry. Please try again.",
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error("Error sending enquiry:", error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'An error occurred. Please try again.',
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChatWithVendor = () => {
    openWhatsApp();
  };

  const getMarkedDates = () => {
    if (!date) return {};

    return {
      [date]: {
        selected: true,
        selectedColor: '#6366F1',
        selectedTextColor: '#FFFFFF'
      }
    };
  };

  return (
    <View style={styles.container}>
      {/* FIXED HEADER - Same as Portfolio Gallery */}
      <View style={styles.fixedHeader}>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={handleBackPress}>
            <Ionicons name="arrow-back" size={22} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Send Enquiry</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      <Text style={styles.subTitle}>Get a quote from vendor</Text>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.vendorCard}>
          <View style={styles.vendorRow}>
            <View style={[styles.vendorImg, vendorImage && { backgroundColor: 'transparent' }]}>
              {vendorImage ? (
                <Image source={{ uri: vendorImage }} style={styles.vendorImg} />
              ) : null}
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.vendorTitle}>
                {vendorName}
              </Text>

              <View style={styles.ratingRow}>
                <Ionicons name="star" size={12} color="#FBBF24" />
                <Text style={styles.ratingText}>{vendorRating}</Text>
                <Text style={styles.metaText}>• {vendorReviews} reviews</Text>
              </View>

              <View style={styles.metaRow}>
                <Ionicons name="location-outline" size={12} color="#6B7280" />
                <Text style={styles.metaText}>{vendorLocation}</Text>
                <Text style={styles.metaDot}>•</Text>
                <Text style={styles.metaText}>Photography</Text>
              </View>
            </View>

            <Ionicons
              name="checkmark-circle"
              size={20}
              color="#6366F1"
            />
          </View>
        </View>

        <Section title="Event Type *">
          <Input
            value={eventType}
            onChangeText={setEventType}
            placeholder="Enter event type (e.g., Wedding, Birthday, Corporate Event)"
          />
        </Section>

        <Section title="Event Date *">
          <TouchableOpacity onPress={handleOpenCalendar}>
            <View style={styles.inputBox}>
              <TextInput
                value={formatDisplayDate(selectedDate || date)}
                placeholder="Select date"
                style={styles.input}
                editable={false}
                pointerEvents="none"
              />
              <Ionicons
                name="calendar-outline"
                size={18}
                color="#6366F1"
                onPress={handleOpenCalendar}
              />
            </View>
          </TouchableOpacity>
          <Text style={styles.hintText}>Tap to select a date</Text>
        </Section>

        <Section title="Expected Guests *">
          <Input
            value={guests}
            onChangeText={setGuests}
            placeholder="e.g. 150"
            keyboardType="numeric"
          />
        </Section>

        <Section title="Additional Notes">
          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Tell us more about your event, special requirements, or questions..."
            style={styles.textArea}
            multiline
            numberOfLines={4}
          />
        </Section>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={[styles.enquiryBtn, loading && styles.disabledBtn]}
            onPress={handleSendEnquiry}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="send" size={16} color="#fff" />
                <Text style={styles.enquiryText}>Send Enquiry</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.chatBtn}
            onPress={handleChatWithVendor}
          >
            <Ionicons name="logo-whatsapp" size={16} color="#25D366" />
            <Text style={styles.chatText}>Chat on WhatsApp</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.bottomPadding} />
      </ScrollView>

      {/* CALENDAR MODAL */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={calendarModalVisible}
        onRequestClose={() => setCalendarModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setCalendarModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContent}>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Select Event Date</Text>
                  <TouchableOpacity
                    onPress={() => setCalendarModalVisible(false)}
                    style={styles.closeButton}
                  >
                    <Ionicons name="close" size={24} color="#111827" />
                  </TouchableOpacity>
                </View>

                <Calendar
                  onDayPress={handleDateSelect}
                  markedDates={getMarkedDates()}
                  minDate={new Date().toISOString().split('T')[0]}
                  theme={{
                    backgroundColor: '#ffffff',
                    calendarBackground: '#ffffff',
                    textSectionTitleColor: '#6366F1',
                    selectedDayBackgroundColor: '#6366F1',
                    selectedDayTextColor: '#ffffff',
                    todayTextColor: '#6366F1',
                    dayTextColor: '#111827',
                    textDisabledColor: '#d9d9d9',
                    dotColor: '#6366F1',
                    selectedDotColor: '#ffffff',
                    arrowColor: '#6366F1',
                    monthTextColor: '#111827',
                    indicatorColor: '#6366F1',
                    textDayFontFamily: 'System',
                    textMonthFontFamily: 'System',
                    textDayHeaderFontFamily: 'System',
                    textDayFontWeight: '400',
                    textMonthFontWeight: '600',
                    textDayHeaderFontWeight: '600',
                    textDayFontSize: 14,
                    textMonthFontSize: 16,
                    textDayHeaderFontSize: 12
                  }}
                  style={styles.calendar}
                />

                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={styles.todayButton}
                    onPress={() => {
                      const today = new Date().toISOString().split('T')[0];
                      setDate(today);
                      setCalendarModalVisible(false);
                    }}
                  >
                    <Text style={styles.todayButtonText}>Select Today</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Toast Component */}
      <Toast />
    </View>
  );
};

const Section = ({ title, children }) => (
  <View style={{ marginTop: 16 }}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const Input = ({ placeholder, value, onChangeText, keyboardType, style, editable = true }) => (
  <View style={[styles.inputBox, style]}>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      style={styles.input}
      keyboardType={keyboardType}
      editable={editable}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* FIXED HEADER - Same as Portfolio Gallery */
  fixedHeader: {
    backgroundColor: '#fff',
    paddingTop: 80,
    paddingHorizontal: 16,
    paddingBottom: 10,
  },

  headerIcons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    left: 0,
    right: 0,
    textAlign: "center",
    pointerEvents: "none",
  },

  placeholder: {
    width: 22,
  },

  subTitle: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 10,
    paddingHorizontal: 16,
    top: 10
  },

  /* Scrollable Content */
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 30,
    top: 10

  },

  /* Vendor Card */
  vendorCard: {
    backgroundColor: "#F5F4FF",
    borderRadius: 14,
    padding: 12,
  },

  vendorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  vendorImg: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#E5E7EB",
  },

  vendorTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },

  ratingText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#111827",
  },

  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },

  metaText: {
    fontSize: 11,
    color: "#6B7280",
  },

  metaDot: {
    marginHorizontal: 4,
    color: "#9CA3AF",
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    color: "#111827",
  },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
  },

  input: {
    flex: 1,
    fontSize: 12,
    color: "#111827",
  },

  hintText: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 4,
    fontStyle: 'italic',
  },

  textArea: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
    height: 90,
    fontSize: 12,
    textAlignVertical: "top",
    color: "#111827",
  },

  /* BUTTONS Container */
  buttonsContainer: {
    marginTop: 24,
    gap: 10,
  },

  enquiryBtn: {
    backgroundColor: "#341a50",
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },

  disabledBtn: {
    backgroundColor: '#9CA3AF',
    opacity: 0.7,
  },

  enquiryText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },

  chatBtn: {
    borderWidth: 1,
    borderColor: "#25D366",
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: 'rgba(37, 211, 102, 0.1)',
  },

  chatText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#25D366",
  },

  /* Bottom padding for better scrolling */
  bottomPadding: {
    height: 30,
  },

  /* Calendar Modal Styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },

  closeButton: {
    padding: 4,
  },

  calendar: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },

  modalFooter: {
    alignItems: 'center',
  },

  todayButton: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },

  todayButtonText: {
    color: '#6366F1',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default SendEnquiryScreen;