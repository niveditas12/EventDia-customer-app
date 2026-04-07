import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

// Feature Component
const Feature = ({ color, text }) => (
    <View style={styles.featureRow}>
        <Ionicons name="checkmark-circle" size={14} color={color} />
        <Text style={styles.featureText}>{text}</Text>
    </View>
);

const PricingPackagesScreen = ({ navigation, route }) => {
    const { vendorName, packages = [] } = route.params || {};
    const [scrollY, setScrollY] = useState(0);

    const handleBackPress = () => {
        navigation.goBack();
    };

    const handleSendEnquiry = () => {
        navigation.goBack();
    };

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    // Function to get card style based on package type
    const getCardStyle = (packageType, index) => {
        if (packageType === "Premium") {
            return styles.premiumCard;
        }
        // Alternate between basic and standard for non-premium packages
        if (index % 2 === 0) {
            return styles.basicCard;
        }
        return styles.standardCard;
    };

    // Function to get price color based on package type
    const getPriceColor = (packageType) => {
        if (packageType === "Premium") return "#F97316";
        if (packageType === "Standard") return "#4F46E5";
        return "#111827";
    };

    // Format amount to Indian currency
    const formatAmount = (amount) => {
        if (!amount) return "Price not available";
        return `₹${amount.toLocaleString('en-IN')}`;
    };

    return (
        <View style={styles.mainContainer}>
            {/* Fixed Header */}
            <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#111827" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitleCentered}>Packages Pricing </Text>
                    <View style={styles.placeholder} />
                </View>
            </View>

            <ScrollView 
                showsVerticalScrollIndicator={false} 
                onScroll={handleScroll}
                scrollEventThrottle={16}
                contentContainerStyle={styles.scrollContent}
            >
                {/* <Text style={styles.subTitle}>
                    Choose the perfect package for your event
                </Text> */}

                {packages && packages.length > 0 ? (
                    packages.map((pkg, index) => (
                        <View 
                            key={pkg.id || index} 
                            style={[styles.card, getCardStyle(pkg.package_type, index)]}
                        >
                            {/* Card Header with Title and Price */}
                            <View style={styles.cardHeader}>
                                <View style={styles.titleContainer}>
                                    <Text style={styles.cardTitle}>{pkg.title}</Text>
                                    {pkg.package_type === "Premium" && (
                                        <View style={styles.popularBadge}>
                                            <Text style={styles.popularText}>PREMIUM</Text>
                                        </View>
                                    )}
                                </View>
                                <View style={styles.priceContainer}>
                                    <Text style={[styles.price, { color: getPriceColor(pkg.package_type) }]}>
                                        {formatAmount(pkg.amount)}
                                    </Text>
                                    {pkg.price_label && (
                                        <Text style={styles.priceLabel}>{pkg.price_label}</Text>
                                    )}
                                </View>
                            </View>

                            {/* Subtitle */}
                            <View style={styles.subtitleRow}>
                                <Text style={styles.cardSubtitle}>
                                    {pkg.package_type === "Premium" ? "Complete coverage" : 
                                     pkg.package_type === "Standard" ? "Most popular choice" : 
                                     "Perfect for small events"}
                                </Text>
                            </View>

                            {/* Features List */}
                            <View style={styles.featuresContainer}>
                                {pkg.features && pkg.features.map((feature, idx) => (
                                    <Feature 
                                        key={idx} 
                                        color={getPriceColor(pkg.package_type)} 
                                        text={feature} 
                                    />
                                ))}
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="pricetags-outline" size={60} color="#9CA3AF" />
                        <Text style={styles.emptyText}>No packages available</Text>
                        <Text style={styles.emptySubtext}>
                            This vendor hasn't added any packages pricing yet.
                        </Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: "#fff",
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
        paddingHorizontal: 16,
        paddingBottom: 20,
    },

    /* TITLE */
    pageTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#000",
        marginTop: 10,
    },

    subTitle: {
        fontSize: 12,
        color: "#6B7280",
        marginBottom: 16,
        marginTop: 0,
    },

    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        width: '100%',
    },

    basicCard: {
        backgroundColor: "#F9FAFB",
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },

    standardCard: {
        backgroundColor: "#EEF2FF",
        borderWidth: 2,
        borderColor: "#6366F1",
    },

    premiumCard: {
        backgroundColor: "#FFF7ED",
        borderWidth: 1,
        borderColor: "#FDBA74",
    },

    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: 8,
        width: '100%',
    },

    titleContainer: {
        flex: 1,
        marginRight: 12,
    },

    subtitleRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },

    priceContainer: {
        alignItems: "flex-end",
        flexShrink: 0,
    },

    cardTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111827",
        marginBottom: 4,
    },

    price: {
        fontSize: 18,
        fontWeight: "800",
        color: "#111827",
    },

    priceLabel: {
        fontSize: 10,
        color: "#6B7280",
        marginTop: 2,
    },

    cardSubtitle: {
        fontSize: 12,
        color: "#6B7280",
    },

    featuresContainer: {
        marginBottom: 4,
    },

    featureRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: 8,
    },

    featureText: {
        fontSize: 12,
        color: "#374151",
        flex: 1,
    },

    popularBadge: {
        backgroundColor: "#F97316",
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        marginTop: 4,
        alignSelf: "flex-start",
    },

    popularText: {
        fontSize: 9,
        fontWeight: "700",
        color: "#fff",
    },

    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 80,
        paddingHorizontal: 20,
    },

    emptyText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#374151",
        marginTop: 12,
    },

    emptySubtext: {
        fontSize: 14,
        color: "#6B7280",
        textAlign: "center",
        marginTop: 8,
        lineHeight: 20,
    },
});

export default PricingPackagesScreen;