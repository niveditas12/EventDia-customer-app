import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { getVendorBySlug, toggleFavourite } from "../apis/api";
import { getToken } from "../apis/storageService"; // Add this import
import GuestAuthPopup from "../components/GuestAuthPopup";

const { width } = Dimensions.get('window');

const CategoryDetailScreen = ({ route, navigation }) => {
    // Get slug from navigation params
    const { slug } = route.params || {};

    // State for vendor data and loading
    const [vendor, setVendor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [scrollY, setScrollY] = useState(0);
    const [favoriteLoading, setFavoriteLoading] = useState(false);
    const [toastMessage, setToastMessage] = useState(null);
    const [toastType, setToastType] = useState('success');
    const [guestPopupVisible, setGuestPopupVisible] = useState(false);

    // Fetch vendor details when component mounts or slug changes
    useEffect(() => {
        if (slug) {
            fetchVendorDetails();
        } else {
            setError("No vendor slug provided");
            setLoading(false);
        }
    }, [slug]);

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    const checkLoginBeforeAction = async (callback) => {
        const token = await getToken();

        if (!token) {
            setGuestPopupVisible(true);
            return false;
        }

        if (callback) {
            callback();
        }
        return true;
    };

    const showToast = (message, type = 'success') => {
        setToastMessage(message);
        setToastType(type);

        // Auto hide after 2 seconds
        setTimeout(() => {
            setToastMessage(null);
        }, 2000);
    };

    const fetchVendorDetails = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await getVendorBySlug(slug);

            if (response?.status === true && response?.item) {
                setVendor(response.item);
            } else {
                setError(response?.message || "Failed to fetch vendor details");
            }
        } catch (err) {
            console.error("Error fetching vendor:", err);
            setError("An error occurred while fetching vendor details");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleFavorite = async () => {
        if (!vendor || favoriteLoading) return;

        try {
            setFavoriteLoading(true);

            const wasFavorited = vendor.favourite_status === 1;
            const newFavoritedState = !wasFavorited;

            setVendor(prev => ({
                ...prev,
                favourite_status: newFavoritedState ? 1 : 0
            }));

            showToast(newFavoritedState ? 'Added to favorites' : 'Removed from favorites', 'success');
            const response = await toggleFavourite(vendor.id);
            if (response.data?.favourite_status !== undefined) {
                const apiFavorited = response.data.favourite_status === 1 ||
                    response.data.favourite_status === true ||
                    response.data.favourite_status === "1";

                setVendor(prev => ({
                    ...prev,
                    favourite_status: apiFavorited ? 1 : 0
                }));

                if (apiFavorited !== newFavoritedState) {
                    showToast(apiFavorited ? 'Added to favorites' : 'Removed from favorites', 'success');
                }
            } else if (response.favourite_status !== undefined) {
                const apiFavorited = response.favourite_status === 1 ||
                    response.favourite_status === true ||
                    response.favourite_status === "1";

                setVendor(prev => ({
                    ...prev,
                    favourite_status: apiFavorited ? 1 : 0
                }));

                if (apiFavorited !== newFavoritedState) {
                    showToast(apiFavorited ? 'Added to favorites' : 'Removed from favorites', 'success');
                }
            }
        } catch (error) {
            const wasFavorited = vendor.favourite_status === 1;
            setVendor(prev => ({
                ...prev,
                favourite_status: wasFavorited ? 1 : 0
            }));
            showToast('Failed to update favorites', 'error');

            console.error("Error toggling favorite:", error);
        } finally {
            setFavoriteLoading(false);
        }
    };

    const handleBackPress = () => {
        navigation.goBack();
    };

    const handleSendEnquiry = () => {
        if (!vendor) return;

        navigation.navigate('SendEnquiryScreen', {
            vendorName: vendor.title,
            vendorRating: vendor.reviews?.length > 0
                ? (vendor.reviews.reduce((sum, review) => sum + review.rating, 0) / vendor.reviews.length).toFixed(1)
                : "4.9",
            vendorReviews: vendor.reviews?.length || 0,
            vendorLocation: vendor.location?.title || "Location not specified",
            vendorImage: vendor.feature_image_url || "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e",
            vendorPrice: vendor.starting_price || "0",
            vendorSlug: vendor.slug,
            vendorId: vendor.id,
        });
    };

    // Loading state
    if (loading) {
        return (
            <View style={[styles.container, styles.centerContainer]}>
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.iconsContainer}>
                        <TouchableOpacity onPress={handleBackPress}>
                            <Ionicons name="arrow-back" size={22} color="#000" />
                        </TouchableOpacity>

                        <View style={styles.rightIcons}>
                            <TouchableOpacity style={styles.iconBtn}>
                                <Ionicons name="heart-outline" size={20} color="#000" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#341a50" />
                    <Text style={styles.loadingText}>Loading vendor details...</Text>
                </View>
            </View>
        );
    }

    // Error state
    if (error) {
        return (
            <View style={[styles.container, styles.centerContainer]}>
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.iconsContainer}>
                        <TouchableOpacity onPress={handleBackPress}>
                            <Ionicons name="arrow-back" size={22} color="#000" />
                        </TouchableOpacity>

                        <View style={styles.rightIcons}>
                            <TouchableOpacity style={styles.iconBtn}>
                                <Ionicons name="heart-outline" size={20} color="#000" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={[styles.centerContainer, { marginTop: 100 }]}>
                    <Ionicons name="alert-circle-outline" size={50} color="#EF4444" />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={fetchVendorDetails}>
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // Vendor not found state
    if (!vendor) {
        return (
            <View style={[styles.container, styles.centerContainer]}>
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.iconsContainer}>
                        <TouchableOpacity onPress={handleBackPress}>
                            <Ionicons name="arrow-back" size={22} color="#000" />
                        </TouchableOpacity>

                        <View style={styles.rightIcons}>
                            <TouchableOpacity style={styles.iconBtn}>
                                <Ionicons name="heart-outline" size={20} color="#000" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
                <View style={[styles.centerContainer, { marginTop: 100 }]}>
                    <Ionicons name="search-outline" size={50} color="#6B7280" />
                    <Text style={styles.errorText}>Vendor not found</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={handleBackPress}>
                        <Text style={styles.retryButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    // Calculate average rating from reviews
    const calculateAverageRating = () => {
        if (!vendor.reviews || vendor.reviews.length === 0) return "4.9";
        const totalRating = vendor.reviews.reduce((sum, review) => sum + review.rating, 0);
        return (totalRating / vendor.reviews.length).toFixed(1);
    };

    // Remove HTML tags from description
    const cleanDescription = (html) => {
        if (!html) return "No description available";
        return html.replace(/<[^>]*>/g, '').trim();
    };

    // Get first 4 images from gallery_images_url
    const galleryImages = vendor.gallery_images_url?.slice(0, 4) || [];

    // Extract data from vendor object
    const vendorName = vendor.title || "Unknown Vendor";
    const vendorDescription = cleanDescription(vendor.description) || vendor.short_description || "No description available";
    const vendorLocation = vendor.location?.title || "Location not specified";
    const vendorPrice = vendor.starting_price ? `$${vendor.starting_price.toLocaleString()}` : "Price not available";
    const vendorImage = vendor.feature_image_url || "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e";
    const vendorCategories = vendor.categories?.map(cat => cat.title).join(", ") || "Uncategorized";
    const vendorRating = calculateAverageRating();
    const vendorReviewsCount = vendor.reviews?.length || 0;

    // Check if vendor is favourite
    const isFavourite = vendor.favourite_status === 1;

    return (
        <View style={styles.container}>
            {/* FIXED HEADER - Stays at top */}
            <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                <View style={styles.iconsContainer}>
                    <TouchableOpacity onPress={handleBackPress}>
                        <Ionicons name="arrow-back" size={22} color="#000" />
                    </TouchableOpacity>

                    <View style={styles.rightIcons}>
                        <TouchableOpacity
                            style={styles.iconBtn}
                            onPress={() => checkLoginBeforeAction(handleToggleFavorite)}
                            disabled={favoriteLoading}
                        >
                            {favoriteLoading ? (
                                <Ionicons name="heart" size={20} color="#ddd" />
                            ) : isFavourite ? (
                                <Ionicons name="heart" size={20} color="#EF4444" />
                            ) : (
                                <Ionicons name="heart-outline" size={20} color="#000" />
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Toast Notification */}
            {toastMessage && (
                <View style={[styles.toastContainer, toastType === 'error' && styles.toastError]}>
                    <Ionicons
                        name={toastType === 'success' ? 'checkmark-circle' : 'close-circle'}
                        size={20}
                        color="#fff"
                    />
                    <Text style={styles.toastText}>{toastMessage}</Text>
                </View>
            )}

            <ScrollView
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.headerImageWrap}>
                    <Image source={{ uri: vendorImage }} style={styles.headerImage} />
                    <View style={styles.badgeRow}>
                        <View style={styles.badge}>
                            <Ionicons name="checkmark-circle" size={12} color="#6D28D9" />
                            <Text style={styles.badgeText}>Verified</Text>
                        </View>

                        <View style={[styles.badge, styles.topRatedBadge]}>
                            <Ionicons name="star" size={12} color="#D97706" />
                            <Text style={[styles.badgeText, { color: "#92400E" }]}>
                                Top Rated
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.content}>
                    <Text style={styles.title}>{vendorName}</Text>

                    <View style={styles.ratingRow}>
                        <Ionicons name="star" size={14} color="#FBBF24" />
                        <Text style={styles.ratingText}>{vendorRating}</Text>
                        <Text style={styles.metaText}>({vendorReviewsCount} reviews)</Text>

                        <View style={styles.dot} />

                        <Ionicons
                            name="location-outline"
                            size={14}
                            color="#6B7280"
                        />
                        <Text style={styles.metaText}>{vendorLocation}</Text>
                    </View>

                    {/* CATEGORY */}
                    <View style={styles.categoryRow}>
                        <Ionicons name="grid-outline" size={14} color="#6B7280" />
                        <Text style={styles.metaText}>{vendorCategories}</Text>
                    </View>

                    <Section title="About">
                        <Text style={styles.paragraph}>
                            {vendorDescription}
                        </Text>
                    </Section>

                    {/* GALLERY SECTION - Replacing What We Offer */}
                    {galleryImages.length > 0 && (
                        <Section title="Gallery">
                            <View style={styles.galleryGrid}>
                                {galleryImages.map((image, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={styles.galleryItem}
                                        onPress={() => {
                                            // Navigate to full gallery view with all images
                                            navigation.navigate("PortfolioGalleryScreen", {
                                                vendorName,
                                                vendorImage,
                                                galleryImages: vendor.gallery_images_url || []
                                            });
                                        }}
                                    >
                                        <Image
                                            source={{ uri: image }}
                                            style={styles.galleryImage}
                                        />
                                        {index === 3 && galleryImages.length >= 4 && (
                                            <View style={styles.galleryOverlay}>
                                                <Text style={styles.galleryOverlayText}>
                                                    +{vendor.gallery_images_url?.length - 4}
                                                </Text>
                                            </View>
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                            {galleryImages.length >= 4 && (
                                <TouchableOpacity
                                    style={styles.viewAllGalleryBtn}
                                    onPress={() => {
                                        navigation.navigate("PortfolioGalleryScreen", {
                                            vendorName,
                                            vendorImage,
                                            galleryImages: vendor.gallery_images_url || []
                                        });
                                    }}
                                >
                                    <Text style={styles.viewAllGalleryText}>View All Photos</Text>
                                    <Ionicons name="arrow-forward" size={14} color="#4F46E5" />
                                </TouchableOpacity>
                            )}
                        </Section>
                    )}

                    {/* QUICK ACTIONS */}
                    <View style={styles.quickRow}>
                        <QuickCard
                            icon="images"
                            label="Portfolio"
                            bgColor="#EEF2FF"
                            iconColor="#4F46E5"
                            onPress={() => checkLoginBeforeAction(() =>
                                navigation.navigate("PortfolioGalleryScreen", {
                                    vendorName,
                                    vendorImage,
                                    galleryImages: vendor.gallery_images_url || []
                                })
                            )}
                        /><QuickCard
                            icon="pricetags"
                            label="Packages"
                            bgColor="#FCE7F3"
                            iconColor="#DB2777"
                            onPress={() => checkLoginBeforeAction(() =>
                                navigation.navigate("PricingPackagesScreen", {
                                    vendorName: vendorName,
                                    packages: vendor.packages || []
                                })
                            )}
                        />
                        <QuickCard
                            icon="calendar"
                            label="Contact"
                            bgColor="#DCFCE7"
                            iconColor="#16A34A"
                            onPress={() => checkLoginBeforeAction(handleSendEnquiry)}
                        />
                    </View>

                    {/* REVIEWS HEADER WITH ICON AND COUNT */}
                    <View style={{ marginTop: 24 }}>
                        <View style={styles.reviewHeaderTop}>
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                                <Ionicons name="star" size={16} color="#FBBF24" />
                                <Text style={styles.sectionTitle}>
                                    Reviews ({vendorReviewsCount})
                                </Text>
                            </View>
                        </View>

                        {/* Reviews List */}
                        {vendor.reviews && vendor.reviews.length > 0 ? (
                            <View style={styles.reviewsContainer}>
                                {vendor.reviews.map((review, index) => (
                                    <View key={index} style={styles.reviewItem}>
                                        <View style={styles.reviewTopRow}>
                                            <View style={styles.reviewLeft}>
                                                <View style={[styles.reviewAvatar, { backgroundColor: getStableColor(review.User?.name) }]}>
                                                    <Text style={styles.reviewAvatarText}>
                                                        {review.User?.name?.charAt(0) || "U"}
                                                    </Text>
                                                </View>
                                                <View>
                                                    <Text style={styles.reviewName}>{review.User?.name || "Anonymous"}</Text>
                                                    <Text style={styles.reviewTime}>
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </Text>
                                                </View>
                                            </View>
                                            <View style={styles.reviewRating}>
                                                <Ionicons name="star" size={12} color="#FBBF24" />
                                                <Text style={styles.reviewRatingText}>{review.rating}.0</Text>
                                            </View>
                                        </View>
                                        <Text style={styles.reviewDesc}>{review.comment}</Text>
                                    </View>
                                ))}
                            </View>
                        ) : (
                            <Text style={styles.metaText}>No reviews yet</Text>
                        )}
                    </View>

                    {/* SEND ENQUIRY BUTTON */}
                    <TouchableOpacity
                        style={styles.enquiryBtn}
                        onPress={() => checkLoginBeforeAction(handleSendEnquiry)}
                    >
                        <Ionicons name="send" size={16} color="#fff" />
                        <Text style={styles.enquiryText}>Send Enquiry</Text>
                    </TouchableOpacity>

                    {/* EXTRA SPACE FOR BOTTOM PADDING */}
                    <View style={{ height: 20 }} />
                </View>
            </ScrollView>
            <GuestAuthPopup
                visible={guestPopupVisible}
                onClose={() => {
                    setGuestPopupVisible(false);
                }}
                onLogin={() => {
                    setGuestPopupVisible(false);
                    navigation.navigate("LoginScreen");
                }}
                onSignup={() => {
                    setGuestPopupVisible(false);
                    navigation.navigate("SignupScreen");
                }}
            />
        </View>
    );
};

const getStableColor = (name) => {
    const colors = ["#6366F1", "#F97316", "#10B981", "#8B5CF6", "#EC4899", "#0EA5E9"];

    if (!name) return colors[0];

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
};

// Helper Components
const Section = ({ title, children, rightText }) => (
    <View style={{ marginTop: 20 }}>
        <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {rightText && <Text style={styles.viewAll}>{rightText}</Text>}
        </View>
        {children}
    </View>
);

const QuickCard = ({ icon, label, onPress, bgColor, iconBg, iconColor }) => (
    <TouchableOpacity onPress={onPress} style={[styles.quickCard, { backgroundColor: bgColor }]}>
        <View style={[styles.quickIconWrap, { backgroundColor: iconBg || bgColor }]}>
            <Ionicons name={icon} size={18} color={iconColor} />
        </View>
        <Text style={styles.quickText}>{label}</Text>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    centerContainer: {
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    // Fixed Header Styles
    fixedHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        zIndex: 100,
        paddingTop: 80,
        paddingHorizontal: 16,
        paddingBottom: 10,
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
    iconsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    rightIcons: {
        flexDirection: "row",
        gap: 14,
    },
    iconBtn: {
        padding: 4,
    },
    // Scrollable Content
    scrollContent: {
        paddingTop: 90,
        paddingBottom: 20,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 100,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: "#6B7280",
    },
    errorText: {
        marginTop: 10,
        fontSize: 16,
        color: "#EF4444",
        textAlign: "center",
    },
    retryButton: {
        marginTop: 15,
        backgroundColor: "#341a50",
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    retryButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
    headerImageWrap: {
        height: 240,
    },
    headerImage: {
        width: "100%",
        height: "100%",
    },
    badgeRow: {
        position: "absolute",
        bottom: 12,
        left: 12,
        flexDirection: "row",
        gap: 8,
    },
    badge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#FFFFFF",
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 16,
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 4,
    },
    topRatedBadge: {
        backgroundColor: "#FEF3C7",
    },
    badgeText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#6D28D9",
    },
    content: {
        padding: 16,
        paddingBottom: 0,
    },
    title: {
        fontSize: 18,
        fontWeight: "700",
        marginBottom: 6,
    },
    categoryRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        marginTop: 4,
    },
    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    ratingText: {
        fontSize: 12,
        fontWeight: "600",
    },
    metaText: {
        fontSize: 12,
        color: "#6B7280",
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: "#9CA3AF",
        marginHorizontal: 6,
    },
    statsContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F9FAFB",
        borderRadius: 12,
        marginTop: 16,
        paddingVertical: 14,
    },
    statBoxItem: {
        flex: 1,
        alignItems: "center",
    },
    statValueText: {
        fontSize: 16,
        fontWeight: "800",
        color: "#111827",
    },
    statLabelText: {
        fontSize: 11,
        color: "#6B7280",
        marginTop: 4,
    },
    verticalDivider: {
        width: 1,
        height: 36,
        backgroundColor: "#E5E7EB",
    },
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: "700",
    },
    viewAll: {
        fontSize: 12,
        color: "#4F46E5",
    },
    paragraph: {
        fontSize: 12,
        color: "#4B5563",
        lineHeight: 18,
    },
    // Gallery Styles
    galleryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginTop: 6,
    },
    galleryItem: {
        width: (width - 48) / 2, // (screen width - 32 padding - 16 gap) / 2
        aspectRatio: 1.5,
        marginBottom: 12,
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    galleryImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    galleryOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    galleryOverlayText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    viewAllGalleryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginTop: 8,
        paddingVertical: 12,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
    },
    viewAllGalleryText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#4F46E5',
    },
    quickRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 20,
    },
    quickCard: {
        width: "30%",
        paddingVertical: 14,
        borderRadius: 14,
        alignItems: "center",
    },
    quickIconWrap: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 6,
    },
    quickText: {
        fontSize: 11,
        fontWeight: "700",
        color: "#111827",
    },
    // Reviews Styles
    reviewHeaderTop: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    reviewsContainer: {
        marginTop: 6,
    },
    reviewItem: {
        backgroundColor: "#FFFFFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    reviewTopRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
    },
    reviewLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    reviewAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
    },
    reviewAvatarText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "700",
    },
    reviewName: {
        fontSize: 13,
        fontWeight: "700",
        color: "#111827",
    },
    reviewTime: {
        fontSize: 11,
        color: "#6B7280",
        marginTop: 2,
    },
    reviewRating: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    reviewRatingText: {
        fontSize: 12,
        fontWeight: "700",
    },
    reviewDesc: {
        fontSize: 12,
        color: "#4B5563",
        lineHeight: 18,
    },
    /* ENQUIRY BUTTON */
    enquiryBtn: {
        backgroundColor: "#341a50",
        paddingVertical: 14,
        borderRadius: 14,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        marginTop: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 5,
    },
    enquiryText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "700",
    },
    // Toast styles
    toastContainer: {
        position: 'absolute',
        top: 100,
        left: 20,
        right: 20,
        backgroundColor: '#10b981',
        borderRadius: 12,
        padding: 15,
        flexDirection: 'row',
        alignItems: 'center',
        zIndex: 9999,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    toastError: {
        backgroundColor: '#ef4444',
    },
    toastText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 10,
        flex: 1,
    },
});

export default CategoryDetailScreen;