import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  ImageBackground,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";
import { getCategories, getMarketplaceListings, toggleFavourite } from "../apis/api";
import { getToken, isGuestUser } from "../apis/storageService";
import GuestAuthPopup from "../components/GuestAuthPopup";

const CategoryIcon = ({
  imageUrl,
  size = 48,
  outerBoxSize = 60,
  style
}) => {
  return (
    <View
      style={{
        width: outerBoxSize,
        height: outerBoxSize,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: style?.backgroundColor || "#f0f2f7",
      }}
    >
      <Image
        source={{ uri: imageUrl }}
        style={{
          width: size,
          height: size,
          borderRadius: 8,
        }}
        resizeMode="contain"
        onError={(e) => {
        }}
        onLoad={() => {
        }}
      />
    </View>
  );
};

const AllCategoriesPopup = ({ visible, onClose, navigation }) => {
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (visible) {
      fetchAllCategories();
    }
  }, [visible]);

  const fetchAllCategories = async () => {
    try {
      setLoading(true);
      const response = await getCategories();
      if (response.success) {
        setAllCategories(response.data.items || []);
      }
    } catch (error) {
      console.error("Error fetching all categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const getPopupCategoryColor = (index) => {
    const colors = ["#4b46e9", "#ef456b", "#f09628", "#16a97c", "#a559eb"];
    return colors[index % colors.length];
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>All Categories</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color="#000" />
                </TouchableOpacity>
              </View>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <Text>Loading categories...</Text>
                </View>
              ) : (
                <FlatList
                  data={allCategories}
                  keyExtractor={(item) => item.id.toString()}
                  numColumns={3}
                  contentContainerStyle={styles.modalCategoriesGrid}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item, index }) => (
                    <TouchableOpacity
                      style={styles.modalCategoryItem}
                      activeOpacity={0.7}
                      onPress={() => {
                        onClose();
                        navigation.navigate('SearchResultsScreen', {
                          categoryId: item.slug,
                          categoryTitle: item.title,
                          searchQuery: item.title
                        });
                      }}
                    >
                      <CategoryIcon
                        imageUrl={item.image}
                        title={item.title}
                        size={50}
                        outerBoxSize={64}
                        style={{
                          backgroundColor: `${getPopupCategoryColor(index)}15`,
                          marginBottom: 8
                        }}
                      />
                      <Text style={styles.modalCategoryText} numberOfLines={2}>
                        {item.title}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              )}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};



// Custom Toast Component for top position
const TopToast = ({ message, type = 'success' }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <View style={[styles.toastContainer, type === 'error' && styles.toastError]}>
      <Ionicons
        name={type === 'success' ? 'checkmark-circle' : 'close-circle'}
        size={20}
        color="#fff"
      />
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
};

const HomeScreen = () => {
  const navigation = useNavigation();
  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [showCategories, setShowCategories] = useState(false);
  const [userData, setUserData] = useState(null);
  const [userLoading, setUserLoading] = useState(true);
  const [favorites, setFavorites] = useState({});
  const [favoritesLoading, setFavoritesLoading] = useState({});
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState('success');
  const [scrollY, setScrollY] = useState(0);
  const [allCategories, setAllCategories] = useState([]);
  const [guestPopupVisible, setGuestPopupVisible] = useState(false);

  useEffect(() => {
    fetchUserData();
    fetchCategories();
    fetchPromotedListings();
    fetchToken();
  }, []);

  const fetchToken = async () => {
    try {
      const token = await getToken();

      if (!token) {
      }
    } catch (error) {
    }
  };

  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);

    // Auto hide after 2 seconds
    setTimeout(() => {
      setToastMessage(null);
    }, 2000);
  };

  const fetchUserData = async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      if (userJson) {
        const user = JSON.parse(userJson);
        setUserData(user);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setUserLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      if (response.success) {
        const items = response.data.items || [];
        setAllCategories(items);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPromotedListings = async () => {
    try {
      setListingsLoading(true);
      const response = await getMarketplaceListings({ promoted: 1 });
      if (response.status) {
        const listingsWithFavorites = response.items || [];
        const initialFavorites = {};

        listingsWithFavorites.forEach(listing => {

          const isFavorited = listing.favourite_status === 1 ||
            listing.favourite_status === true ||
            listing.favourite_status === "1";
          initialFavorites[listing.id] = isFavorited;
        });

        setFavorites(initialFavorites);
        setListings(listingsWithFavorites);
      }
    } catch (error) {
      console.error("Error fetching promoted listings:", error);
    } finally {
      setListingsLoading(false);
    }
  };

  const handleToggleFavorite = async (listingId) => {
    const isGuest = await isGuestUser();

    if (isGuest) {
      setGuestPopupVisible(true);
      return;
    }
    try {
      if (favoritesLoading[listingId]) return;

      setFavoritesLoading(prev => ({ ...prev, [listingId]: true }));

      const wasFavorited = favorites[listingId] || false;
      const newFavoritedState = !wasFavorited;

      setFavorites(prev => ({ ...prev, [listingId]: newFavoritedState }));

      showToast(newFavoritedState ? 'Added to favorites' : 'Removed from favorites', 'success');

      const response = await toggleFavourite(listingId);

      if (response.data?.favourite_status !== undefined) {
        const apiFavorited = response.data.favourite_status === 1 ||
          response.data.favourite_status === true ||
          response.data.favourite_status === "1";

        setFavorites(prev => ({ ...prev, [listingId]: apiFavorited }));

        if (apiFavorited !== newFavoritedState) {
          showToast(apiFavorited ? 'Added to favorites' : 'Removed from favorites', 'success');
        }
      } else if (response.favourite_status !== undefined) {
        const apiFavorited = response.favourite_status === 1 ||
          response.favourite_status === true ||
          response.favourite_status === "1";

        setFavorites(prev => ({ ...prev, [listingId]: apiFavorited }));

        if (apiFavorited !== newFavoritedState) {
          showToast(apiFavorited ? 'Added to favorites' : 'Removed from favorites', 'success');
        }
      }
    } catch (error) {
      const wasFavorited = favorites[listingId] || false;
      setFavorites(prev => ({ ...prev, [listingId]: wasFavorited }));

      showToast('Failed to update favorites', 'error');

      console.error("Error toggling favorite:", error);
    } finally {
      setFavoritesLoading(prev => ({ ...prev, [listingId]: false }));
    }
  };

  const handleCreateEventPress = async () => {
    const isGuest = await isGuestUser();

    if (isGuest) {
      setGuestPopupVisible(true);
      return;
    }

    navigation.navigate("CreateEventStepOne");
  };

  const handleNotificationPress = async () => {
    const guest = await isGuestUser();

    if (guest) {
      setGuestPopupVisible(true);
      return;
    }

    navigation.navigate("NotificationsAll");
  };

  const getCategoryStyle = (index) => {
    const colors = [
      { bgColor: "#f0f2f7" },
      { bgColor: "#f0f2f7" },
      { bgColor: "#f0f2f7" },
      { bgColor: "#f0f2f7" },
      { bgColor: "#f0f2f7" },
    ];
    return colors[index % colors.length];
  };

  const getListingImage = (listing) => {
    if (listing.feature_image_url) {
      return { uri: listing.feature_image_url };
    }
    return { uri: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e" };
  };

  const getListingCategories = (listing) => {
    if (listing.categories && listing.categories.length > 0) {
      return listing.categories.map(cat => cat.title).join(', ');
    }
    return 'Uncategorized';
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    if (hour < 21) return 'Good Evening';
    return 'Good Night';
  };

  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, '-')
      .trim();
  };

  const handleVendorPress = (item) => {
    const vendorSlug = item.slug || generateSlug(item.title);
    navigation.navigate('CategoryDetailScreen', {
      slug: vendorSlug,
      listingId: item.id,
      vendorName: item.title,
      vendorRating: item.avgRating,
      vendorReviews: item.reviews?.split(',').length || 0,
      vendorLocation: item.location?.title,
      vendorPrice: item.starting_price,
      vendorImage: item.feature_image_url,
    });
  };

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  return (
    <View style={styles.mainContainer}>
      {/* Fixed Header */}
      <View style={[styles.fixedHeader, scrollY > 50 && styles.fixedHeaderShadow]}>
        <View style={styles.headerContent}>
          <View style={styles.greetingContainer}>
            <Text style={styles.greeting}>
              {userLoading ? 'Loading...' : (
                <>
                  {getGreeting()}, {userData?.name || 'Guest'}!
                </>
              )}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.notification}
            onPress={handleNotificationPress}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color="#333"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.searchBox}
          onPress={() => navigation.navigate('SearchResultsScreen')}
          activeOpacity={0.7}
        >
          <Ionicons name="search-outline" size={20} color="#999" />
          <Text style={styles.searchPlaceholder}>Search photographers, venues...</Text>
        </TouchableOpacity>
      </View>

      {/* Top Toast Notification */}
      {toastMessage && (
        <TopToast message={toastMessage} type={toastType} />
      )}

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Add padding to account for fixed header */}
        <View style={styles.headerSpacer} />

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
          {/* <TouchableOpacity onPress={() => setShowCategories(true)}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity> */}


        </View>
        {loading ? (
          <View style={styles.categoriesLoading}>
            <Text>Loading categories...</Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoriesScrollView}
            contentContainerStyle={styles.categoriesScrollContent}
          >
            {allCategories.map((category, index) => {
              const style = getCategoryStyle(index);
              return (
                <TouchableOpacity
                  key={category.id}
                  style={styles.categoryItem}
                  activeOpacity={0.7}
                  onPress={() => {
                    navigation.navigate('SearchResultsScreen', {
                      categoryId: category.id,
                      categoryTitle: category.title,
                    });
                  }}
                >
                  <CategoryIcon
                    imageUrl={category.image}
                    title={category.title}
                    size={48}
                    outerBoxSize={60}
                    style={{ backgroundColor: style.bgColor }}
                  />
                  <Text style={styles.categoryText} numberOfLines={2}>
                    {category.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}


        <ImageBackground
          source={{ uri: "https://images.unsplash.com/photo-1511578314322-379afb476865?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }}
          style={styles.banner}
          imageStyle={styles.bannerImage}
        >
          <View style={styles.bannerOverlay}>
            <Text style={styles.bannerTitle}>How It Works</Text>
            <TouchableOpacity
              style={styles.exploreButton}
              onPress={() => Linking.openURL("https://eventdia.in/how-it-work")}
            >
              <Text style={styles.exploreButtonText}>Explore Now</Text>
            </TouchableOpacity>

          </View>
        </ImageBackground>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Featured Vendors</Text>
          <TouchableOpacity onPress={() => navigation.navigate('SearchResultsScreen')}>
            <Text style={styles.seeAll}>View All</Text>
          </TouchableOpacity>
        </View>

        {listingsLoading ? (
          <View style={styles.loadingListings}>
            <Text>Loading featured vendors...</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {listings.slice(0, 5).map((listing) => (
              <TouchableOpacity
                key={listing.id}
                style={styles.vendorCard}
                activeOpacity={0.8}
                onPress={() => handleVendorPress(listing)}
              >
                <View>
                  <Image
                    source={getListingImage(listing)}
                    style={styles.vendorImage}
                    defaultSource={{ uri: "https://images.unsplash.com/photo-1523438885200-e635ba2c371e" }}
                  />
                </View>
                <View style={{ marginTop: 8 }}>
                  <Text style={styles.vendorTitle} numberOfLines={1}>
                    {listing.title}
                  </Text>

                  <Text style={styles.vendorLocation} numberOfLines={1}>
                    {listing.location?.title || 'Location not specified'} • {getListingCategories(listing)}
                  </Text>

                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={12} color="#FBBF24" />
                    <Text style={styles.ratingText}>
                      {listing.avgRating || '0.0'}
                    </Text>

                    <TouchableOpacity
                      onPress={() => handleToggleFavorite(listing.id)}
                      disabled={favoritesLoading[listing.id]}
                      style={[styles.favoriteButton, { marginLeft: 'auto' }]}
                    >
                      {favoritesLoading[listing.id] ? (
                        <Ionicons name="heart" size={18} color="#ddd" />
                      ) : favorites[listing.id] ? (
                        <Ionicons name="heart" size={18} color="#ef456b" />
                      ) : (
                        <Ionicons name="heart-outline" size={18} color="#999" />
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        <View style={styles.mostVendorHeader}>
          <Text style={styles.sectionTitle}>Plan Your Event</Text>
          <TouchableOpacity
            style={styles.createEventButton}
            onPress={handleCreateEventPress}
          >
            <Ionicons name="add-circle-outline" size={16} color="#fff" />
            <Text style={styles.createEventText}>Create Event</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.sectionTitle, { marginTop: 24 }]}>
          Popular Near You
        </Text>

        {listingsLoading ? (
          <View style={styles.loadingListings}>
            <Text>Loading popular listings...</Text>
          </View>
        ) : (
          listings.map((listing) => (
            <TouchableOpacity
              key={listing.id}
              style={styles.popularNearCard}
              activeOpacity={0.8}
              onPress={() => handleVendorPress(listing)}
            >
              <Image
                source={getListingImage(listing)}
                style={styles.popularNearImage}
                defaultSource={{ uri: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3" }}
              />
              <View style={styles.popularNearContent}>
                <Text style={styles.popularNearTitle} numberOfLines={1}>
                  {listing.title}
                </Text>
                <Text style={styles.popularNearSub} numberOfLines={1}>
                  {listing.location?.title || 'Location not specified'} • {getListingCategories(listing)}
                </Text>

                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={14} color="#FBBF24" />
                  <Text style={styles.ratingValue}>{listing.avgRating || '0.0'}</Text>
                  <Text style={styles.priceText}>
                    From ₹{listing.starting_price || '0'}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => handleToggleFavorite(listing.id)}
                disabled={favoritesLoading[listing.id]}
                style={styles.favoriteButton}
              >
                {favoritesLoading[listing.id] ? (
                  <Ionicons name="heart" size={20} color="#ddd" />
                ) : favorites[listing.id] ? (
                  <Ionicons name="heart" size={20} color="#ef456b" />
                ) : (
                  <Ionicons name="heart-outline" size={20} color="#9CA3AF" />
                )}
              </TouchableOpacity>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <AllCategoriesPopup
        visible={showCategories}
        onClose={() => setShowCategories(false)}
        navigation={navigation}
      />

      <GuestAuthPopup
        visible={guestPopupVisible}
        onClose={() => setGuestPopupVisible(false)}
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

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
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
    borderBottomColor: '#f0f0f5',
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
    justifyContent: "space-between",
    alignItems: "center",
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 22,
    fontWeight: "700",
  },
  notification: {
    padding: 10,
    borderRadius: 20,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f0f5",
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  searchPlaceholder: {
    marginLeft: 8,
    flex: 1,
    color: "#999",
    fontSize: 14,
  },
  // Scrollable Content Styles
  scrollContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingTop: 140, // Adjust this based on your fixed header height
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  headerSpacer: {
    height: 0, // This adds spacing for the fixed header
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 60,
    alignItems: "center",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  seeAll: {
    color: "#6D5EF5",
    fontSize: 13,
  },
  categories: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  categoryItem: {
    alignItems: "center",
    flex: 1,
    marginHorizontal: 4,
  },
  loadingIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingIconInner: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    marginTop: 6,
    fontSize: 10,
    color: '#333',
    textAlign: 'center',
    width: 70,
    lineHeight: 12,
  },
  loadingListings: {
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  closeButton: {
    padding: 5,
  },
  categoriesScrollView: {
    marginTop: 16,
  },
  categoriesScrollContent: {
    paddingRight: 16,
  },
  categoriesLoading: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  modalCategoriesGrid: {
    paddingBottom: 30,
  },
  modalCategoryItem: {
    alignItems: 'center',
    width: '33%',
    marginBottom: 20,
    paddingHorizontal: 5,
  },
  modalCategoryText: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
    width: 80,
    marginTop: 4,
  },
  banner: {
    height: 160,
    borderRadius: 16,
    marginTop: 24,
    overflow: 'hidden',
  },
  bannerImage: {
    borderRadius: 16,
    resizeMode: 'cover',
  },
  bannerOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    padding: 20,
    height: '100%',
    justifyContent: 'flex-start',
    paddingTop: 24,
  },
  bannerBadge: {
    color: "#fff",
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: '#f43f5e',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
    marginBottom: 8,
  },
  bannerTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginTop: 10,
  },
  bannerSub: {
    color: "#fff",
    marginTop: 4,
    fontSize: 14,
    opacity: 0.9,
    marginBottom: 8,

  },
  exploreButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 5,
    alignSelf: 'flex-start',
    minWidth: 100,
    top: 30
  },
  exploreButtonText: {
    color: 'black',
    fontWeight: '600',
    fontSize: 14,
    marginRight: 6,
  },
  vendorCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    marginRight: 12,
    marginTop: 16,
    width: 180,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    borderWidth: 1,           // Add this for border thickness
    borderColor: "#e0e0e0",   // Add this for border color
  },
  vendorImage: {
    height: 110,
    width: "100%",
    borderRadius: 12,
  },
  ratingBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 3,
  },
  vendorTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
  },
  vendorLocation: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  popularNearCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
    marginTop: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  popularNearImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: "#f0f0f5",
  },
  popularNearContent: {
    flex: 1,
  },
  popularNearTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  popularNearSub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },
  ratingValue: {
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  reviewCount: {
    fontSize: 12,
    color: "#6B7280",
    marginLeft: 2,
  },
  priceText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6366F1",
    marginLeft: 10,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },
  vendorPriceText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4F46E5",
  },
  eventText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#6B7280",
  },
  mostVendorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 24,
  },
  createEventButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#341a50",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  createEventText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
  },
  favoriteButton: {
    padding: 4,
  },
  // Toast styles
  toastContainer: {
    position: 'absolute',
    top: 100, // Adjusted to appear below fixed header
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

export default HomeScreen;