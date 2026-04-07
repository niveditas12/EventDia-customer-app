import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getSavedVendorList } from "../apis/api";

const SavedVendorsScreen = () => {
  const navigation = useNavigation();
  const [savedVendors, setSavedVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    fetchSavedVendors();
  }, []);

  const fetchSavedVendors = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getSavedVendorList();

      if (response.success) {
        const formattedVendors = response.data.map((item) => ({
          id: item.id,
          listing_id: item.listing_id,
          favourite_status: item.favourite_status,
          name: item.Listing?.title,
          category: item.Listing?.category,
          rating: item.Listing?.rating,
          reviews: item.Listing?.review_count,
          image: item.Listing?.feature_image,
          slug: item.Listing?.slug,
          originalData: item
        }));
        setSavedVendors(formattedVendors);
      } else {
        setSavedVendors([]);
        setError("Failed to load saved vendors");
      }
    } catch (err) {
      console.error("Error fetching saved vendors:", err);
      setError("Network error. Please try again.");
      setSavedVendors([]);
    } finally {
      setLoading(false);
    }
  };

  const handleHeartPress = async (vendorId) => {
    try {
      const updatedVendors = savedVendors.map(vendor => {
        if (vendor.id === vendorId) {
          return {
            ...vendor,
            favourite_status: !vendor.favourite_status
          };
        }
        return vendor;
      });
      setSavedVendors(updatedVendors);
      if (updatedVendors.find(v => v.id === vendorId)?.favourite_status === false) {
        setSavedVendors(prev => prev.filter(vendor => vendor.id !== vendorId));
      }
    } catch (err) {
      console.error("Error updating favorite status:", err);
    }
  };

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => {
        // Add navigation logic here
      }}
      activeOpacity={0.9}
    >
      <Image
        source={{ uri: item.image }}
        style={styles.image}
        resizeMode="cover"
      />
      <TouchableOpacity
        style={styles.heart}
        onPress={() => handleHeartPress(item.id)}
      >
        <Ionicons
          name={item.favourite_status ? "heart" : "heart-outline"}
          size={14}
          color={item.favourite_status ? "#EF4444" : "#9CA3AF"}
        />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.category}>{item.category}</Text>

        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color="#FACC15" />
          <Text style={styles.rating}>
            {item.rating?.toFixed(1) || "4.5"} ({item.reviews || 0})
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.mainContainer}>
        {/* Fixed Header for Loading State */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>Saved Vendors</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#341a50" />
          <Text style={styles.loadingText}>Loading saved vendors...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.mainContainer}>
        {/* Fixed Header for Error State */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>Saved Vendors</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={60} color="#9CA3AF" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchSavedVendors}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (savedVendors.length === 0) {
    return (
      <View style={styles.mainContainer}>
        {/* Fixed Header for Empty State */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>Saved Vendors</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.centerContainer}>
          <Ionicons name="heart-outline" size={60} color="#9CA3AF" />
          <Text style={styles.emptyText}>No saved vendors yet</Text>
          <Text style={styles.emptySubText}>
            Vendors you save will appear here
          </Text>
          <TouchableOpacity
            style={styles.browseButton}
            onPress={() => navigation.navigate('Vendors')}
          >
            <Text style={styles.browseButtonText}>Browse Vendors</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* Fixed Header */}
      <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitleCentered}>Saved Vendors</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      {/* Scrollable Content */}
      <FlatList
        data={savedVendors}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshing={loading}
        onRefresh={fetchSavedVendors}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        ListEmptyComponent={
          <View style={styles.emptyComponent}>
            <Text style={styles.emptyComponentText}>No saved vendors found</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* FIXED HEADER */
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

  /* LIST */
  list: {
    padding: 16,
    paddingTop: 140,
    flexGrow: 1,
  },

  emptyList: {
    flexGrow: 1,
    justifyContent: "center",
  },

  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 14,
  },

  /* CARD */
  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    overflow: "hidden",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },

  image: {
    width: "100%",
    height: 110,
    backgroundColor: "#F3F4F6",
  },

  heart: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "#FFFFFF",
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },

  content: {
    padding: 10,
  },

  name: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1F2937",
  },

  category: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 2,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 6,
  },

  rating: {
    fontSize: 10,
    color: "#374151",
    fontWeight: "600",
  },

  /* Loading, Error & Empty States */
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: "#6B7280",
  },

  errorText: {
    marginTop: 16,
    fontSize: 14,
    color: "#EF4444",
    textAlign: "center",
    marginBottom: 20,
  },

  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
  },

  emptySubText: {
    marginTop: 8,
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 20,
  },

  retryButton: {
    backgroundColor: "#341a50",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },

  retryButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },

  browseButton: {
    backgroundColor: "#341a50",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },

  browseButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
  },

  emptyComponent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyComponentText: {
    fontSize: 14,
    color: "#6B7280",
  },
});

export default SavedVendorsScreen;