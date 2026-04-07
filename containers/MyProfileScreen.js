import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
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
import { SafeAreaView } from "react-native-safe-area-context";
import { getProfile } from "../apis/api";
import { logout } from "../apis/storageService";
import LogoutModal from "../components/LogoutModal";

const MyProfileScreen = () => {
    const navigation = useNavigation();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    useFocusEffect(
        useCallback(() => {
            fetchProfileData();
            return () => {};
        }, [])
    );

    const formatPhoneNumber = () => {
        if (!profileData?.user?.phone) return "+1 234 567 8901";
        const countryCode = profileData?.user?.country_code || "+91";
        const phoneNumber = profileData?.user?.phone || "";
        if (phoneNumber.length === 10) {
            return `${countryCode} ${phoneNumber.substring(0, 5)} ${phoneNumber.substring(5)}`;
        }
        return `${countryCode} ${phoneNumber}`;
    };

    const fetchProfileData = async () => {
        try {
            setLoading(true);
            const response = await getProfile();
            setProfileData(response);
        } catch (error) {
            console.error("Error fetching profile:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            const logoutSuccess = await logout();
            if (logoutSuccess) {
                setShowLogoutModal(false);
                setTimeout(() => {
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'LoginScreen' }],
                    });
                }, 300);
            } else {
                alert("Logout failed. Please try again.");
            }
        } catch (error) {
            console.error("Logout error:", error);
            alert("An error occurred during logout.");
        }
    };

    const handleCancelLogout = () => {
        setShowLogoutModal(false);
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.fixedHeader}>
                    <LinearGradient
                        colors={["#6D4AFF", "#7C3AED"]}
                        style={[StyleSheet.absoluteFillObject]}
                    />
                    <View style={styles.headerContent}>
                        <Text style={styles.headerTitle}>My Profile</Text>
                        <TouchableOpacity
                            style={styles.settingsBtn}
                            onPress={() => navigation.navigate("SettingsScreen")}
                        >
                            <Ionicons name="settings-outline" size={18} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#6D4AFF" />
                    <Text style={styles.loadingText}>Loading profile...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            {/* FIXED HEADER - Always on top */}
            <View style={styles.fixedHeader}>
                <LinearGradient
                    colors={['#6D4AFF', '#6D4AFF']}
                    style={StyleSheet.absoluteFillObject}
                />
                <View style={styles.headerContent}>
                    <Text style={styles.headerTitle}>My Profile</Text>
                    <TouchableOpacity
                        style={styles.settingsBtn}
                        onPress={() => navigation.navigate("SettingsScreen")}
                    >
                        <Ionicons name="settings-outline" size={18} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* FIXED PROFILE CARD - Below header, above scroll view */}
            <View style={styles.fixedProfileContainer}>
                <LinearGradient
                    colors={["#6D4AFF", "#7C3AED"]}
                    style={styles.profileBackground}
                />
                <View style={styles.profileCard}>
                    <View style={styles.profileRow}>
                        <Image
                            source={{
                                uri: profileData?.user?.profile?.profile_picture ||
                                    profileData?.user?.image 
                            }}
                            style={styles.avatar}
                        />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.name}>
                                {profileData?.user?.name || "N/A"}
                            </Text>
                            <Text style={styles.email}>
                                {profileData?.user?.email || "N/A"}
                            </Text>
                            <View style={styles.phoneRow}>
                                <Ionicons
                                    name="checkmark-circle"
                                    size={14}
                                    color="#22C55E"
                                />
                                <Text style={styles.phone}>{formatPhoneNumber()}</Text>
                            </View>
                        </View>
                    </View>
                    <TouchableOpacity
                        style={styles.editBtn}
                        onPress={() => navigation.navigate('EditProfileScreen')}
                    >
                        <Text style={styles.editText}>Edit Profile</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* SCROLLABLE CONTENT - Everything below profile card scrolls */}
            <ScrollView 
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Stats Cards */}
                <View style={styles.statsRow}>
                    <StatCard
                        value={profileData?.totals?.total_bookings?.toString() || "0"}
                        label="Active Bookings"
                    />
                    <StatCard
                        value={profileData?.totals?.total_inquiries?.toString() || "0"}
                        label="Enquiries"
                    />
                </View>

                <View style={[styles.statsRow, { marginTop: 8 }]}>
                    <StatCard
                        value={profileData?.totals?.total_favourites?.toString() || "0"}
                        label="Saved Vendors"
                        danger
                    />
                    <StatCard
                        value={profileData?.totals?.total_reviews?.toString() || "0"}
                        label="Reviews"
                        warning
                    />
                </View>

                {/* Menu Items */}
                <View style={styles.menuCard}>
                    <MenuItem
                        icon="mail-outline"
                        label="My Enquiries"
                        bgColor="#EEF2FF"
                        iconColor="#4F46E5"
                        onPress={() => navigation.navigate("MyEnquiriesScreen")}
                    />
                    <View style={styles.divider} />
                    <MenuItem
                        icon="calendar-outline"
                        label="My Bookings"
                        bgColor="#ECFDF5"
                        iconColor="#059669"
                        onPress={() => navigation.navigate("MyBookingsScreen")}
                    />
                    <View style={styles.divider} />
                    <MenuItem
                        icon="heart-outline"
                        label="Saved Vendors"
                        bgColor="#FEF2F2"
                        iconColor="#DC2626"
                        onPress={() => navigation.navigate("SavedVendorsScreen")}
                    />
                    <View style={styles.divider} />
                    <MenuItem
                        icon="star-outline"
                        label="My Reviews"
                        bgColor="#FFFBEB"
                        iconColor="#D97706"
                        onPress={() => navigation.navigate("MyReviewsScreen")}
                    />
                    <View style={styles.divider} />
                    <MenuItem
                        icon="trash-outline"
                        label="Delete Account"
                        bgColor="#FFFBEB"
                        iconColor="#EF4444" 
                        onPress={() => navigation.navigate("AccountDeletionScreen")}
                    />
                </View>

                {/* Logout Button */}
                <TouchableOpacity
                    style={styles.logoutBtn}
                    onPress={() => setShowLogoutModal(true)}
                >
                    <Ionicons name="log-out-outline" size={16} color="#DC2626" />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>
                
                <View style={{ height: 20 }} />
            </ScrollView>

            <LogoutModal
                visible={showLogoutModal}
                onCancel={handleCancelLogout}
                onLogout={handleLogout}
            />
        </SafeAreaView>
    );
};

const StatCard = ({ value, label, danger, warning }) => (
    <View
        style={[
            styles.statCard,
            danger && styles.statDanger,
            warning && styles.statWarning,
        ]}
    >
        <Text
            style={[
                styles.statValue,
                danger && { color: "#DC2626" },
                warning && { color: "#D97706" },
            ]}
        >
            {value}
        </Text>
        <Text style={styles.statLabel}>{label}</Text>
    </View>
);

const MenuItem = ({ icon, label, bgColor, iconColor, onPress }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
        <View style={styles.menuLeft}>
            <View style={[styles.menuIconWrap, { backgroundColor: bgColor }]}>
                <Ionicons name={icon} size={16} color={iconColor} />
            </View>
            <Text style={styles.menuText}>{label}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color="#C7CAD1" />
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F6FA",
    },
    fixedHeader: {
        height: 80, // Increased to accommodate status bar area
        backgroundColor: '#6D4AFF',
        zIndex: 100,
    },
    headerContent: {
        paddingHorizontal: 16,
        paddingTop: 45, // Adjusted for safe area
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#fff",
    },
    settingsBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "rgba(255,255,255,0.25)",
        alignItems: "center",
        justifyContent: "center",
    },
    fixedProfileContainer: {
        position: 'relative',
        height: 160, // Fixed height for profile section
        zIndex: 90,
    },
    profileBackground: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 180, // Extended to cover profile card area
    },
    profileCard: {
        position: 'absolute',
        top: 10, // Slight overlap with header
        left: 16,
        right: 16,
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        zIndex: 95,
    },
    profileRow: {
        flexDirection: "row",
        gap: 12,
        alignItems: "center",
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#E5E7EB',
    },
    name: {
        fontSize: 15,
        fontWeight: "700",
        color: "#111827",
    },
    email: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 2,
    },
    phoneRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginTop: 4,
    },
    phone: {
        fontSize: 12,
        color: "#374151",
    },
    editBtn: {
        marginTop: 14,
        backgroundColor: "#6D4AFF",
        paddingVertical: 10,
        borderRadius: 12,
        alignItems: "center",
    },
    editText: {
        fontSize: 13,
        fontWeight: "700",
        color: "#fff",
    },
    scrollView: {
        flex: 1,
        marginTop: 10, // Creates gap from profile card
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 30, // Pushes content below fixed profile card
        paddingBottom: 20,
    },
    statsRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 8,
    },
    statCard: {
        flex: 1,
        backgroundColor: "#ebf0ff",
        paddingVertical: 18,
        paddingHorizontal: 15,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#d1d5ff",
    },
    statDanger: {
        backgroundColor: "#faf0f5",
        borderColor: "#f5d1e0",
    },
    statWarning: {
        backgroundColor: "#fff5eb",
        borderColor: "#ffe0c2",
    },
    statValue: {
        fontSize: 20,
        fontWeight: "800",
        color: "#4F46E5",
    },
    statLabel: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 6,
    },
    menuCard: {
        backgroundColor: "#fff",
        borderRadius: 18,
        marginTop: 16,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    menuItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    menuLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    menuIconWrap: {
        width: 34,
        height: 34,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
    },
    menuText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#111827",
    },
    divider: {
        height: 1,
        backgroundColor: "#F1F5F9",
        marginLeft: 64,
    },
    logoutBtn: {
        marginTop: 30,
        marginBottom: 20,
        padding: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: "#f4e6eb",
        backgroundColor: "#faf0f0",
        flexDirection: "row",
        gap: 6,
        justifyContent: "center",
        alignItems: "center",
    },
    logoutText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#bb5a5a",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F5F6FA",
    },
    loadingText: {
        marginTop: 10,
        color: "#6B7280",
    },
});

export default MyProfileScreen;