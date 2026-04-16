import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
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
import { getBookingDetails } from "../apis/api";

const BookingDetailsScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const [loading, setLoading] = useState(true);
    const [bookingData, setBookingData] = useState(null);
    const bookingId = route.params?.booking?.id || 17;

    useEffect(() => {
        fetchBookingDetails();
    }, []);

    const fetchBookingDetails = async () => {
        try {
            setLoading(true);
            const response = await getBookingDetails(bookingId);
            if (response.success) {
                setBookingData(response.data);
            }
        } catch (error) {
            console.error("Error fetching booking details:", error);
        } finally {
            setLoading(false);
        }
    };

    const openWhatsApp = async () => {
        const vendorContactNumber = bookingData?.preferredVendorDetails?.[0]?.phone || 
                                   bookingData?.listing_details?.contact_number;
        
        if (!vendorContactNumber) {
            Alert.alert("Error", "Vendor contact number is not available");
            return;
        }

        const cleanPhoneNumber = vendorContactNumber.replace(/\D/g, '');
        if (!cleanPhoneNumber || cleanPhoneNumber.length < 10) {
            Alert.alert("Error", "Vendor contact number is not available or invalid");
            return;
        }

        let formattedPhoneNumber = cleanPhoneNumber;
        
        if (!formattedPhoneNumber.startsWith('+91') && !formattedPhoneNumber.startsWith('91')) {
            if (formattedPhoneNumber.startsWith('0')) {
                formattedPhoneNumber = formattedPhoneNumber.substring(1);
            }
            formattedPhoneNumber = '+91' + formattedPhoneNumber;
        } else if (formattedPhoneNumber.startsWith('91') && !formattedPhoneNumber.startsWith('+91')) {
            formattedPhoneNumber = '+' + formattedPhoneNumber;
        }

        const vendorName = bookingData?.preferredVendorDetails?.[0]?.name || 
                          bookingData?.listing_details?.title || 
                          "Vendor";

        let message = `Hello ${vendorName},\n\n`;
        message += `Regarding my booking #${bookingData?.id || ''}\n\n`;
        
        if (bookingData?.event_type) {
            message += `Event Type: ${bookingData.event_type}\n`;
        }
        
        if (bookingData?.event_date) {
            message += `Event Date: ${formatDate(bookingData.event_date)}\n`;
        }
        
        if (bookingData?.location) {
            message += `Location: ${bookingData.location}\n`;
        }
        
        if (bookingData?.guest_count) {
            message += `Expected Guests: ${bookingData.guest_count} people\n`;
        }
        
        if (bookingData?.special_requirements) {
            message += `Special Requirements: ${bookingData.special_requirements}\n`;
        }
        
        message += `\nCould you please provide an update on my booking?`;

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
        const vendorContactNumber = bookingData?.preferredVendorDetails?.[0]?.phone || 
                                   bookingData?.listing_details?.contact_number;
        
        if (!vendorContactNumber) {
            Alert.alert("Error", "Vendor contact number is not available");
            return;
        }

        const cleanPhoneNumber = vendorContactNumber.replace(/\D/g, '');
        if (!cleanPhoneNumber || cleanPhoneNumber.length < 10) {
            Alert.alert("Error", "Vendor contact number is not available or invalid");
            return;
        }

        let formattedPhoneNumber = cleanPhoneNumber;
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

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={22} color="#111827" />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Booking Details</Text>
                    </View>
                    <View style={{ width: 22 }} />
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#6366F1" />
                    <Text style={styles.loadingText}>Loading booking details...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!bookingData) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={22} color="#111827" />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Booking Details</Text>
                    </View>
                    <View style={{ width: 22 }} />
                </View>
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No booking data found</Text>
                </View>
            </SafeAreaView>
        );
    }

    const getStatusColor = (status) => {
        switch(status?.toLowerCase()) {
            case 'accepted':
            case 'approved':
            case 'confirmed':
                return "#22C55E";
            case 'pending':
            case 'submitted':
                return "#F59E0B";
            case 'cancelled':
            case 'rejected':
                return "#EF4444";
            default:
                return "#6B7280";
        }
    };

    const getStatusText = (status) => {
        switch(status?.toLowerCase()) {
            case 'accepted':
                return "Accepted";
            case 'approved':
                return "Approved";
            case 'confirmed':
                return "Confirmed";
            case 'pending':
                return "Pending";
            case 'submitted':
                return "Submitted";
            case 'cancelled':
                return "Cancelled";
            case 'rejected':
                return "Rejected";
            default:
                return status || "Unknown";
        }
    };

    const getStatusIcon = (status) => {
        switch(status?.toLowerCase()) {
            case 'accepted':
            case 'approved':
            case 'confirmed':
                return "checkmark-circle";
            case 'pending':
            case 'submitted':
                return "time";
            case 'cancelled':
            case 'rejected':
                return "close-circle";
            default:
                return "information-circle";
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

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={22} color="#111827" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Booking Details</Text>
                </View>
                <View style={{ width: 22 }} />
            </View>

            <ScrollView 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.statusCard}>
                    <View style={styles.statusLeft}>
                        <View style={[styles.statusIcon, { backgroundColor: getStatusColor(bookingData.current_status) + '20' }]}>
                            <Ionicons 
                                name={getStatusIcon(bookingData.current_status)} 
                                size={16} 
                                color={getStatusColor(bookingData.current_status)} 
                            />
                        </View>
                        <View>
                            <Text style={styles.statusTitle}>
                                {getStatusText(bookingData.current_status)}
                            </Text>
                            <Text style={styles.statusSub}>
                                {bookingData.current_remarks || `Updated: ${formatDateTime(bookingData.current_status_updated_at)}`}
                            </Text>
                        </View>
                    </View>

                    {bookingData.booking_logs && bookingData.booking_logs.length > 0 && (
                        <TouchableOpacity
                            onPress={() =>
                                navigation.navigate("BookingProgressScreen", { 
                                    bookingLogs: bookingData.booking_logs 
                                })
                            }
                        >
                            <Text style={styles.trackText}>Track Status →</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <Card title="Vendor Information" icon="person">
                    <View style={styles.vendorRow}>
                        {bookingData.listing_details?.feature_image ? (
                            <Image 
                                source={{ uri: bookingData.listing_details.feature_image }} 
                                style={styles.vendorImg} 
                            />
                        ) : (
                            <View style={styles.vendorImgPlaceholder}>
                                <Ionicons name="storefront" size={20} color="#9CA3AF" />
                            </View>
                        )}
                        <View style={{ flex: 1 }}>
                            <Text style={styles.vendorName}>
                                {bookingData.listing_details?.title || "Vendor"}
                            </Text>
                            {bookingData.preferredVendorDetails?.[0]?.name && (
                                <Text style={styles.vendorContact}>
                                    Contact: {bookingData.preferredVendorDetails[0].name}
                                </Text>
                            )}
                            <View style={styles.ratingRow}>
                                {/* <Ionicons name="star" size={12} color="#FBBF24" /> */}
                                {/* <Text style={styles.ratingText}>
                                    {bookingData.review_summary?.average_rating || "0.0"}
                                </Text> */}
                                {/* <Text style={styles.metaText}>
                                    • {bookingData.review_summary?.total_reviews || 0} Reviews
                                </Text> */}
                            </View>
                        </View>
                    </View>
                    <View style={styles.vendorBtns}>
                        {bookingData.preferredVendorDetails?.[0]?.phone && (
                            <TouchableOpacity 
                                style={styles.actionBtn}
                                onPress={openPhoneCall}
                            >
                                <Ionicons name="call" size={16} color="#6366F1" />
                                <Text style={styles.actionText}>Call</Text>
                            </TouchableOpacity>
                        )}
                        <TouchableOpacity 
                            style={styles.actionBtn}
                            onPress={openWhatsApp}
                        >
                            <Ionicons name="chatbubble-ellipses" size={16} color="#6366F1" />
                            <Text style={styles.actionText}>Chat</Text>
                        </TouchableOpacity>
                    </View>
                </Card>

                <Card title="Event Details" icon="calendar">
                    <InfoRow
                        icon="calendar"
                        title="Event Date"
                        value={formatDate(bookingData.event_date)}
                    />
                    <InfoRow
                        icon="location"
                        title="Location"
                        value={bookingData.location}
                    />
                    <InfoRow
                        icon="people"
                        title="Expected Guests"
                        value={`${bookingData.guest_count} people`}
                    />
                    <InfoRow
                        icon="cash"
                        title="Budget"
                        value={bookingData.budget}
                    />
                    <InfoRow
                        icon="heart"
                        title="Event Type"
                        value={bookingData.event_type}
                    />
                </Card>

                {bookingData.vendor_category_details && bookingData.vendor_category_details.length > 0 && (
                    <Card title="Required Services" icon="checkmark-circle">
                        {bookingData.vendor_category_details.map((category, idx) => (
                            <View key={idx} style={styles.serviceRow}>
                                <Ionicons
                                    name="checkmark-circle"
                                    size={16}
                                    color="#22C55E"
                                />
                                <Text style={styles.serviceText}>{category.title}</Text>
                            </View>
                        ))}
                    </Card>
                )}

                {bookingData.special_requirements && (
                    <Card title="Special Requirements" icon="document-text">
                        <Text style={styles.requirementsText}>
                            {bookingData.special_requirements}
                        </Text>
                    </Card>
                )}

                <Card title="Contact Information" icon="person-circle">
                    <InfoRow
                        icon="person"
                        title="Contact Name"
                        value={bookingData.contact_name}
                    />
                    <InfoRow
                        icon="mail"
                        title="Email"
                        value={bookingData.contact_email}
                    />
                    <InfoRow
                        icon="call"
                        title="Phone"
                        value={bookingData.contact_phone}
                    />
                    {bookingData.contact_company && (
                        <InfoRow
                            icon="business"
                            title="Company"
                            value={bookingData.contact_company}
                        />
                    )}
                </Card>
                <Card title="Payment Information" icon="card">
                    <InfoRow
                        icon="cash"
                        title="Payment Status"
                        value={bookingData.current_payment_status?.toUpperCase()}
                    />
                    <InfoRow
                        icon="wallet"
                        title="Amount"
                        value={`₹${bookingData.current_payment_amount || 0}`}
                    />
                    {bookingData.payment_updated_at && (
                        <InfoRow
                            icon="time"
                            title="Last Updated"
                            value={formatDateTime(bookingData.payment_updated_at)}
                        />
                    )}
                </Card>
                <Card title="Booking Timeline" icon="time">
                    <InfoRow
                        icon="calendar-outline"
                        title="Created On"
                        value={formatDateTime(bookingData.createdAt)}
                    />
                    <InfoRow
                        icon="refresh"
                        title="Last Updated"
                        value={formatDateTime(bookingData.updatedAt)}
                    />
                    {bookingData.current_status_updated_at && (
                        <InfoRow
                            icon="checkmark-done"
                            title="Status Updated"
                            value={formatDateTime(bookingData.current_status_updated_at)}
                        />
                    )}
                </Card>
                <View style={styles.bottomBtns}>
                    <TouchableOpacity 
                        style={styles.chatBtn}
                        onPress={openWhatsApp}
                    >
                        <Ionicons
                            name="chatbubble-ellipses"
                            size={18}
                            color="#FFFFFF"
                        />
                        <Text style={styles.chatText}>Chat with Vendor</Text>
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
            <Text style={styles.infoValue}>{value}</Text>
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

    headerSub: {
        fontSize: 11,
        color: "#6B7280",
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

    trackText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#10B981",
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

    vendorContact: {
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

    /* VENDOR BUTTONS - Matching EnquiryDetailsScreen */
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

    /* SERVICES */
    serviceRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 6,
    },

    serviceText: {
        fontSize: 12,
        color: "#374151",
    },

    requirementsText: {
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

    chatBtn: {
        backgroundColor: "#6366F1",
        paddingVertical: 14,
        borderRadius: 12,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
    },

    chatText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },

    cancelBtn: {
        borderWidth: 1,
        borderColor: "#FCA5A5",
        paddingVertical: 12,
        borderRadius: 12,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
    },

    cancelText: {
        fontSize: 13,
        fontWeight: "700",
        color: "#EF4444",
    },

    /* LOADING */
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
        fontSize: 14,
        color: "#6B7280",
    },
});

export default BookingDetailsScreen;