import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const BookingConfirmedModal = ({ visible, onClose, vendorName }) => {
    const navigation = useNavigation();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.modal}>
                    {/* SUCCESS ICON */}
                    <View style={styles.successWrap}>
                        <View style={styles.successCircle}>
                            <Ionicons name="checkmark" size={26} color="#22C55E" />
                        </View>
                    </View>

                    {/* TITLE */}
                    <Text style={styles.title}>
                        Booking Confirmed! 🎉
                    </Text>

                    <Text style={styles.subText}>
                        Your event is secured. The vendor will contact you with next steps.
                    </Text>

                    {/* BOOKING ID */}
                    <View style={styles.bookingRow}>
                        <Text style={styles.bookingLabel}>BOOKING ID</Text>
                        <Text style={styles.bookingId}>#BK-2024-1015</Text>
                    </View>

                    {/* INFO CARD */}
                    <View style={styles.infoCard}>
                        <InfoRow
                            icon="camera"
                            title={vendorName || "Golden Hour Photography"}
                            sub="Standard Package"
                            color="#6366F1"
                        />

                        <InfoRow
                            icon="calendar"
                            title="October 15, 2024"
                            sub="10:00 AM - 6:00 PM"
                            color="#EF4444"
                        />

                        <InfoRow
                            icon="location"
                            title="Grand Ballroom"
                            sub="San Francisco, CA"
                            color="#F59E0B"
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.primaryBtn}
                        onPress={() => {
                            onClose(); 
                            navigation.navigate("BookingDetailsScreen");
                        }}
                    >
                        <Text style={styles.primaryText}>View Booking Details</Text>
                    </TouchableOpacity>


                    <TouchableOpacity onPress={onClose}>
                        <Text style={styles.secondaryText}>Back to Home</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const InfoRow = ({ icon, title, sub, color }) => (
    <View style={styles.infoRow}>
        <View style={[styles.iconBox, { backgroundColor: `${color}20` }]}>
            <Ionicons name={icon} size={16} color={color} />
        </View>

        <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>{title}</Text>
            <Text style={styles.infoSub}>{sub}</Text>
        </View>
    </View>
);

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.35)",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 16,
    },

    modal: {
        width: "100%",
        maxWidth: 340,
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 20,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 10,
        },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },

    successWrap: {
        marginBottom: 12,
    },

    successCircle: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: "#DCFCE7",
        justifyContent: "center",
        alignItems: "center",
    },

    title: {
        fontSize: 16,
        fontWeight: "700",
        marginBottom: 6,
        color: "#111827",
        textAlign: "center",
    },

    subText: {
        fontSize: 12,
        color: "#6B7280",
        textAlign: "center",
        marginBottom: 16,
        lineHeight: 18,
    },

    bookingRow: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12,
    },

    bookingLabel: {
        fontSize: 10,
        color: "#9CA3AF",
        fontWeight: "600",
    },

    bookingId: {
        fontSize: 11,
        fontWeight: "700",
        color: "#111827",
    },

    infoCard: {
        width: "100%",
        backgroundColor: "#F9FAFB",
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        gap: 10,
    },

    infoRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },

    iconBox: {
        width: 34,
        height: 34,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },

    infoTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: "#111827",
    },

    infoSub: {
        fontSize: 11,
        color: "#6B7280",
        marginTop: 2,
    },

    primaryBtn: {
        width: "100%",
        backgroundColor: "#6366F1",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        marginBottom: 12,
    },

    primaryText: {
        color: "#FFFFFF",
        fontSize: 13,
        fontWeight: "700",
    },

    secondaryText: {
        fontSize: 12,
        fontWeight: "600",
        color: "#111827",
    },
});

export default BookingConfirmedModal;