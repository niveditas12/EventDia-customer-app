import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    Alert,
    Linking,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import DeleteAccountModal from "../components/DeleteAccountModal";

const SettingsScreen = ({ navigation }) => {
    const [showDelete, setShowDelete] = useState(false);
    const [bookingUpdates, setBookingUpdates] = useState(true);
    const [newMessages, setNewMessages] = useState(true);
    const [promotions, setPromotions] = useState(false);
    const [reminders, setReminders] = useState(true);
    const [scrollY, setScrollY] = useState(0);

    const openDialer = async () => {
        const phoneNumber = "918595077577";
        const url = `tel:${phoneNumber}`;

        try {
            const supported = await Linking.canOpenURL(url);

            if (supported) {
                await Linking.openURL(url);
            } else {
                Alert.alert("Error", "Unable to open dialer on this device");
            }
        } catch (error) {
            console.error("Error opening dialer:", error);
            Alert.alert("Error", "Failed to open dialer");
        }
    };

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    return (
        <View style={styles.mainContainer}>
            {/* Fixed Header */}
            <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#111827" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitleCentered}>Settings</Text>
                    <View style={styles.placeholder} />
                </View>
            </View>

            {/* Scrollable Content */}
            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
            >
                <Text style={styles.sectionTitle}>Notifications</Text>

                <View style={styles.card}>
                    <ToggleItem
                        title="Booking Updates"
                        subtitle="Get notified about booking status"
                        value={bookingUpdates}
                        onChange={setBookingUpdates}
                    />

                    <Divider />

                    {/* <ToggleItem
                        title="New Messages"
                        subtitle="Get notified about new messages"
                        value={newMessages}
                        onChange={setNewMessages}
                    /> */}

                    {/* <Divider />

                    <ToggleItem
                        title="Promotions"
                        subtitle="Receive promotional offers"
                        value={promotions}
                        onChange={setPromotions}
                    /> */}

                    <Divider />

                    <ToggleItem
                        title="Reminders"
                        subtitle="Event and payment reminders"
                        value={reminders}
                        onChange={setReminders}
                    />
                </View>

                {/* GENERAL */}
                <Text style={styles.sectionTitle}>General</Text>

                <View style={styles.card}>
                    <NavItem
                        icon="shield-checkmark-outline"
                        label="How It Works"
                        onPress={async () => {
                            const url = 'https://staging.eventdia.in/how-it-work';
                            const supported = await Linking.canOpenURL(url);

                            if (supported) {
                                await Linking.openURL(url);
                            } else {
                                console.warn("Can't open URL:", url);
                            }
                        }}
                    />

                    <Divider />
                    <NavItem
                        icon="shield-checkmark-outline"
                        label="Privacy Policy"
                        onPress={() => navigation.navigate('PrivacyPolicy')}
                    />
                    <Divider />
                    <NavItem
                        icon="document-text-outline"
                        label="Terms & Conditions"
                        onPress={() => navigation.navigate('TermsConditions')}
                    />
                    <Divider />
                    <NavItem
                        icon="document-text-outline"
                        label="User Data Privacy Policy"
                        onPress={() => navigation.navigate('UserDataPrivacyPolicy')}
                    />
                    <Divider />
 
                    <NavItem
                        icon="call-outline"
                        label="Support"
                        onPress={openDialer}
                    />
                </View>
                
                <Text style={[styles.sectionTitle, { color: "#DC2626" }]}>
                    Danger Zone
                </Text>

                <TouchableOpacity 
                    style={styles.deleteBtn} 
                    onPress={() => setShowDelete(true)}
                >
                    <Ionicons name="trash-outline" size={16} color="#DC2626" />
                    <Text style={styles.deleteText}>Delete Account</Text>
                </TouchableOpacity>
                
                <View style={{ height: 30 }} /> {/* Extra bottom padding */}
            </ScrollView>

            <DeleteAccountModal
                visible={showDelete}
                onCancel={() => setShowDelete(false)}
                onDelete={() => {
                    setShowDelete(false);
                }}
            />
        </View>
    );
};

const ToggleItem = ({ title, subtitle, value, onChange }) => (
    <View style={styles.toggleRow}>
        <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>{title}</Text>
            <Text style={styles.toggleSub}>{subtitle}</Text>
        </View>

        <Switch
            value={value}
            onValueChange={onChange}
            trackColor={{ false: "#E5E7EB", true: "#C7D2FE" }}
            thumbColor={value ? "#341a50" : "#F9FAFB"}
        />
    </View>
);

const NavItem = ({ icon, label, onPress }) => (
    <TouchableOpacity style={styles.navRow} onPress={onPress}>
        <View style={styles.navLeft}>
            <Ionicons name={icon} size={18} color="#341a50" />
            <Text style={styles.navText}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
    </TouchableOpacity>
);

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    
    /* Fixed Header */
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

    /* Scroll View */
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: 140, // Height of fixed header (80 + paddingBottom 12 + spacing)
        paddingBottom: 40,
        paddingHorizontal: 16,
    },

    /* SECTION */
    sectionTitle: {
        fontSize: 12,
        fontWeight: "700",
        color: "#6B7280",
        marginTop: 20,
        marginBottom: 8,
    },

    /* CARD */
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#F3F4F6",
        marginBottom: 8,
    },

    /* TOGGLE */
    toggleRow: {
        flexDirection: "row",
        alignItems: "center",
        padding: 14,
    },
    toggleTitle: {
        fontSize: 13,
        fontWeight: "600",
        color: "#1F2937",
    },
    toggleSub: {
        fontSize: 11,
        color: "#6B7280",
        marginTop: 2,
    },

    /* NAV */
    navRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 14,
    },
    navLeft: {
        flexDirection: "row",
        gap: 10,
        alignItems: "center",
    },
    navText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#1F2937",
    },

    divider: {
        height: 1,
        backgroundColor: "#F3F4F6",
        marginLeft: 14,
    },

    /* DELETE */
    deleteBtn: {
        marginTop: 10,
        backgroundColor: "#FEF2F2",
        borderRadius: 14,
        paddingVertical: 14,
        flexDirection: "row",
        gap: 6,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 1,
        borderColor: "#FECACA",
    },
    deleteText: {
        fontSize: 13,
        fontWeight: "700",
        color: "#DC2626",
    },
});

export default SettingsScreen;