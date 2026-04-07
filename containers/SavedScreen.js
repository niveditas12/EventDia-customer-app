import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from '@react-navigation/native';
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
import { getSavedVendorList } from "../apis/api";

const SavedScreen = ({ navigation }) => {
  const [savedVendors, setSavedVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);

  // This will run EVERY TIME the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchSavedVendors();
    }, [])
  );

  const fetchSavedVendors = async () => {
    try {
      setLoading(true);
      const response = await getSavedVendorList();
      if (response.success) {
        setSavedVendors(response.data || []);
      } else {
        setSavedVendors([]);
      }
    } catch (err) {
      console.error("Error fetching saved vendors:", err);
      setSavedVendors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVendorPress = (vendor) => {
    if (vendor.Listing?.slug) {
      navigation.navigate('CategoryDetailScreen', {
        slug: vendor.Listing.slug,
        listingId: vendor.Listing.id,
        vendorName: vendor.Listing.title,
        vendorImage: vendor.Listing.feature_image,
      });
    }
  };

  const handleBookPress = (vendor) => {
    if (vendor.Listing?.slug) {
      navigation.navigate('CategoryDetailScreen', {
        slug: vendor.Listing.slug,
        tab: 'inquiry'
      });
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleHomePress = () => {
    navigation.navigate('HomeScreen');
  };

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  if (loading) {
    return (
      <View style={styles.mainContainer}>
        {/* Fixed Header for Loading */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>Saved Vendors</Text>
            <TouchableOpacity onPress={handleHomePress} style={styles.homeButton}>
              <View style={styles.placeholder} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#341a50" />
          <Text style={styles.loadingText}>Loading saved vendors...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* FIXED HEADER */}
      <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitleCentered}>Saved Vendors</Text>
          <TouchableOpacity onPress={handleHomePress} style={styles.homeButton}>
            <View style={styles.placeholder} />
          </TouchableOpacity>
        </View>
      </View>

      {/* SCROLLABLE CONTENT */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* API SE SAVED VENDORS */}
        {savedVendors.length > 0 ? (
          savedVendors.map((vendor) => (
            <TouchableOpacity 
              key={vendor.id} 
              style={styles.card}
              onPress={() => handleVendorPress(vendor)}
              activeOpacity={0.8}
            >
              <Image
                source={{
                  uri: vendor.Listing?.feature_image || "https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e",
                }}
                style={styles.image}
              />

              <View style={styles.cardContent}>
                <View style={styles.row}>
                  <Text style={styles.title} numberOfLines={1}>
                    {vendor.Listing?.title || "Unknown Vendor"}
                  </Text>
                  <Ionicons name="heart" size={16} color="#EF4444" />
                </View>

                <TouchableOpacity 
                  style={styles.bookBtn}
                  onPress={() => handleBookPress(vendor)}
                >
                  <Text style={styles.bookText}>Book Now</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <View style={styles.noVendorsTextContainer}>
            <Text style={styles.noVendorsText}>No saved vendors yet</Text>
          </View>
        )}

        {/* HARCODED EMPTY SECTION - ONLY SHOW WHEN NO DATA FOUND */}
        {savedVendors.length === 0 && (
          <View style={styles.emptyBox}>
            <View style={styles.searchCircle}>
              <Ionicons name="search" size={20} color="#6B7280" />
            </View>

            <Text style={styles.emptyTitle}>Explore More</Text>
            <Text style={styles.emptySub}>
              Find more vendors to save to your list.
            </Text>

            <TouchableOpacity 
              style={styles.discoverBtn}
              onPress={() => navigation.navigate('SearchResultsScreen')}
            >
              <Text style={styles.discoverText}>Discover Vendors</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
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

  homeButton: {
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

  // Scrollable Content
  scrollContent: {
    paddingTop: 140, // Height of fixed header (80 + paddingBottom 12 + content spacing)
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: "#6B7280",
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },

  image: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },

  cardContent: {
    flex: 1,
    marginLeft: 12,
    justifyContent: "space-between",
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
    flex: 1,
    marginRight: 8,
  },

  bookBtn: {
    backgroundColor: "#EEF2FF",
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 2,
  },

  bookText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4F46E5",
  },

  noVendorsTextContainer: {
    alignItems: "center",
    paddingVertical: 20,
  },

  noVendorsText: {
    fontSize: 14,
    color: "#6B7280",
    fontStyle: "italic",
  },

  emptyBox: {
    alignItems: "center",
    marginTop: 20,
    paddingBottom: 40,
  },

  searchCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 4,
    color: "#111827",
  },

  emptySub: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 14,
  },

  discoverBtn: {
    backgroundColor: "#341a50",
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 20,
  },

  discoverText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
});

export default SavedScreen;