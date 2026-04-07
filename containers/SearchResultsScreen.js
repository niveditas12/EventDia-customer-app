// SearchResultsScreen.js
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    FlatList,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { getLocations, getMarketplaceListings, toggleFavourite } from "../apis/api";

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
const FilterChip = ({ label, active, onPress, filled }) => {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[
                styles.filterChipStyle,
                filled && styles.filledChip,
                active && styles.activeChip,
            ]}
        >
            <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                style={[
                    styles.filterChipTextStyle,
                    active && styles.activeChipText,
                ]}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
};
const GridCard = ({
    item,
    onViewPress,
    onFavoritePress,
    isFavorite,
    isLoading,
    getListingImage,
}) => {
    const getCategoriesDisplay = (item) => {
        if (item.categories && item.categories.length > 0) {
            const firstCategory = item.categories[0].title;
            const remainingCount = item.categories.length - 1;

            if (remainingCount > 0) {
                return (
                    <Text style={styles.categoriesText}>
                        {firstCategory}
                        <Text style={styles.moreCategories}> +{remainingCount}</Text>
                    </Text>
                );
            }
            return <Text style={styles.categoriesText}>{firstCategory}</Text>;
        }
        return <Text style={styles.categoriesText}>Uncategorized</Text>;
    };

    return (
        <TouchableOpacity style={styles.gridCard} onPress={onViewPress}>
            <View>
                <Image source={getListingImage(item)} style={styles.gridImage} />
                {item.promoted === 1 && (
                    <View style={styles.promotedBadge}>
                        <Text style={styles.promotedBadgeText}>Promoted</Text>
                    </View>
                )}
                <TouchableOpacity
                    style={styles.heart}
                    onPress={(e) => {
                        e.stopPropagation();
                        onFavoritePress();
                    }}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <Ionicons name="heart" size={16} color="#ddd" />
                    ) : isFavorite ? (
                        <Ionicons name="heart" size={16} color="#ef456b" />
                    ) : (
                        <Ionicons name="heart-outline" size={16} color="#111827" />
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.cardContent}>
                <View style={styles.ratingRow}>
                    <Ionicons name="star" size={12} color="#FBBF24" />
                    <Text style={styles.ratingText}>
                        {item.avgRating?.toFixed(1) || '0.0'} ({item.reviews?.split(',').length || 0})
                    </Text>
                </View>

                <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                </Text>

                <Text style={styles.location}>
                    {item.location?.title || 'Location not specified'}
                </Text>

                <View style={styles.categoriesContainer}>
                    <Ionicons name="pricetag-outline" size={12} color="#6B7280" />
                    {getCategoriesDisplay(item)}
                </View>

                <Text style={styles.cardPrice}>
                    ₹{item.starting_price || '0'}
                    <Text style={styles.priceUnit}>/starting</Text>
                </Text>
            </View>
        </TouchableOpacity>
    );
};

const ListCard = ({
    item,
    onViewPress,
    onFavoritePress,
    isFavorite,
    isLoading,
    getListingImage,
}) => {
    const getCategoriesDisplay = (item) => {
        if (item.categories && item.categories.length > 0) {
            const firstCategory = item.categories[0].title;
            const remainingCount = item.categories.length - 1;

            if (remainingCount > 0) {
                return (
                    <Text style={styles.categoriesText}>
                        {firstCategory}
                        <Text style={styles.moreCategories}> +{remainingCount}</Text>
                    </Text>
                );
            }
            return <Text style={styles.categoriesText}>{firstCategory}</Text>;
        }
        return <Text style={styles.categoriesText}>Uncategorized</Text>;
    };

    return (
        <View style={styles.listCard}>
            <Image source={getListingImage(item)} style={styles.listImage} />
            {item.promoted === 1 && (
                <View style={styles.promotedBadgeList}>
                    <Text style={styles.promotedBadgeText}>Promoted</Text>
                </View>
            )}

            <View style={{ flex: 1 }}>
                <View style={styles.ratingRow}>
                    <Ionicons name="star" size={12} color="#FBBF24" />
                    <Text style={styles.ratingText}>{item.avgRating?.toFixed(1) || '0.0'}</Text>
                </View>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>

                <Text style={styles.location} numberOfLines={1}>
                    {item.location?.title || 'Location not specified'}
                </Text>

                <View style={styles.categoriesContainer}>
                    <Ionicons name="pricetag-outline" size={12} color="#6B7280" />
                    {getCategoriesDisplay(item)}
                </View>

                <Text style={styles.cardPrice}>₹{item.starting_price || '0'}/starting</Text>
            </View>

            <View style={styles.listCardActions}>
                <TouchableOpacity
                    style={styles.heartList}
                    onPress={() => onFavoritePress()}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <Ionicons name="heart" size={20} color="#ddd" />
                    ) : isFavorite ? (
                        <Ionicons name="heart" size={20} color="#ef456b" />
                    ) : (
                        <Ionicons name="heart-outline" size={20} color="#111827" />
                    )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.viewBtn} onPress={onViewPress}>
                    <Text style={styles.viewText}>View</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

// Enhanced Filter Modal Component
const EnhancedFilterModal = ({
    visible,
    onClose,
    onApply,
    onReset,
    searchQuery,
    setSearchQuery,
    selectedLocation,
    setSelectedLocation,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    ratingFilter,
    setRatingFilter,
    locations,
    locationsLoading
}) => {
    const slideAnim = useRef(new Animated.Value(0)).current;
    const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
    const [localSelectedLocation, setLocalSelectedLocation] = useState(selectedLocation);
    const [localMinPrice, setLocalMinPrice] = useState(minPrice);
    const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);
    const [localRatingFilter, setLocalRatingFilter] = useState(ratingFilter);

    useEffect(() => {
        if (visible) {
            setLocalSearchQuery(searchQuery);
            setLocalSelectedLocation(selectedLocation);
            setLocalMinPrice(minPrice);
            setLocalMaxPrice(maxPrice);
            setLocalRatingFilter(ratingFilter);
            Animated.spring(slideAnim, {
                toValue: 1,
                useNativeDriver: true,
                tension: 65,
                friction: 11,
            }).start();
        } else {
            slideAnim.setValue(0);
        }
    }, [visible, searchQuery, selectedLocation, minPrice, maxPrice, ratingFilter]);

    const handleApply = () => {
        setSearchQuery(localSearchQuery);
        setSelectedLocation(localSelectedLocation);
        setMinPrice(localMinPrice);
        setMaxPrice(localMaxPrice);
        setRatingFilter(localRatingFilter);
        onApply();
        onClose();
    };

    const handleReset = () => {
        setLocalSearchQuery("");
        setLocalSelectedLocation("");
        setLocalMinPrice("");
        setLocalMaxPrice("");
        setLocalRatingFilter("");
        onReset();
        onClose();
    };

    const translateY = slideAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [600, 0],
    });

    const ratingOptions = [
        { value: "5", label: "5.0 ★ & above" },
        { value: "4", label: "4.0 ★ & above" },
        { value: "3", label: "3.0 ★ & above" },
    ];

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <Animated.View
                    style={[
                        styles.filterModalContainer,
                        { transform: [{ translateY }] }
                    ]}
                >
                    <View style={styles.filterModalHeader}>
                        <Text style={styles.filterModalTitle}>
                            <Ionicons name="options-outline" size={20} /> Filters
                        </Text>
                        <TouchableOpacity onPress={onClose} style={styles.closeModalBtn}>
                            <Ionicons name="close" size={24} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Search Filter */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>
                                <Ionicons name="search-outline" size={16} /> Search
                            </Text>
                            <View style={styles.filterInputWrapper}>
                                <Ionicons name="search" size={18} color="#9CA3AF" style={styles.filterInputIcon} />
                                <TextInput
                                    style={styles.filterInput}
                                    placeholder="Search vendors..."
                                    placeholderTextColor="#9CA3AF"
                                    value={localSearchQuery}
                                    onChangeText={setLocalSearchQuery}
                                />
                            </View>
                        </View>

                        {/* Location Filter */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>
                                <Ionicons name="location-outline" size={16} /> Location
                            </Text>
                            {locationsLoading ? (
                                <ActivityIndicator size="small" color="#4F46E5" />
                            ) : (
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    <TouchableOpacity
                                        style={[
                                            styles.locationChip,
                                            !localSelectedLocation && styles.locationChipActive
                                        ]}
                                        onPress={() => setLocalSelectedLocation("")}
                                    >
                                        <Text style={[
                                            styles.locationChipText,
                                            !localSelectedLocation && styles.locationChipTextActive
                                        ]}>All Locations</Text>
                                    </TouchableOpacity>
                                    {locations.map((location) => (
                                        <TouchableOpacity
                                            key={location.id}
                                            style={[
                                                styles.locationChip,
                                                localSelectedLocation === location.id && styles.locationChipActive
                                            ]}
                                            onPress={() => setLocalSelectedLocation(location.id)}
                                        >
                                            <Text style={[
                                                styles.locationChipText,
                                                localSelectedLocation === location.id && styles.locationChipTextActive
                                            ]}>{location.title}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            )}
                        </View>

                        {/* Budget Filter */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>
                                <Ionicons name="cash-outline" size={16} /> Budget
                            </Text>
                            <View style={styles.budgetContainer}>
                                <View style={styles.budgetInputWrapper}>
                                    <Text style={styles.budgetPrefix}>₹</Text>
                                    <TextInput
                                        style={styles.budgetInput}
                                        placeholder="Min"
                                        placeholderTextColor="#9CA3AF"
                                        keyboardType="numeric"
                                        value={localMinPrice}
                                        onChangeText={setLocalMinPrice}
                                    />
                                </View>
                                <Text style={styles.budgetSeparator}>-</Text>
                                <View style={styles.budgetInputWrapper}>
                                    <Text style={styles.budgetPrefix}>₹</Text>
                                    <TextInput
                                        style={styles.budgetInput}
                                        placeholder="Max"
                                        placeholderTextColor="#9CA3AF"
                                        keyboardType="numeric"
                                        value={localMaxPrice}
                                        onChangeText={setLocalMaxPrice}
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Rating Filter */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>
                                <Ionicons name="star-outline" size={16} /> Rating
                            </Text>
                            {ratingOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.value}
                                    style={styles.ratingOption}
                                    onPress={() => setLocalRatingFilter(option.value)}
                                >
                                    <View style={styles.radioCircle}>
                                        {localRatingFilter === option.value && (
                                            <View style={styles.radioSelected} />
                                        )}
                                    </View>
                                    <View style={styles.ratingStars}>
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Ionicons
                                                key={star}
                                                name={star <= parseInt(option.value) ? "star" : "star-outline"}
                                                size={16}
                                                color="#FBBF24"
                                            />
                                        ))}
                                        {/* <Text style={styles.ratingLabel}>{option.label}</Text> */}
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>

                    <View style={styles.filterModalFooter}>
                        <TouchableOpacity style={styles.resetFilterBtn} onPress={handleReset}>
                            <Text style={styles.resetFilterBtnText}>Reset All</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.applyFilterBtn} onPress={handleApply}>
                            <Text style={styles.applyFilterBtnText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const SearchResultsScreen = ({ navigation, route }) => {
    const [viewType, setViewType] = useState("grid");
    const [listings, setListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [totalResults, setTotalResults] = useState(0);
    const [showFilter, setShowFilter] = useState(false);

    // Filter states
    const [selectedLocation, setSelectedLocation] = useState("");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [ratingFilter, setRatingFilter] = useState("");
    const [categoryId, setCategoryId] = useState(null);
    const [categoryTitle, setCategoryTitle] = useState("");

    // Locations data
    const [locations, setLocations] = useState([]);
    const [locationsLoading, setLocationsLoading] = useState(false);

    const [isInitialized, setIsInitialized] = useState(false);
    const [favorites, setFavorites] = useState({});
    const [favoritesLoading, setFavoritesLoading] = useState({});
    const [toastMessage, setToastMessage] = useState(null);
    const [toastType, setToastType] = useState('success');
    const [scrollY, setScrollY] = useState(0);

    const getSortLabel = (sortId) => {
        const sortOptions = {
            "atoz": "A to Z",
            "ztoa": "Z to A",
            "newest": "Newest",
            "oldest": "Oldest",
            "price_low_high": "Price: Low to High",
            "price_high_low": "Price: High to Low",
            "popular": "Popular",
            "highest_rated": "Highest Rated"
        };
        return sortOptions[sortId] || sortId;
    };

    useEffect(() => {
        fetchLocations();
    }, []);

    useEffect(() => {
        if (route.params?.searchQuery) {
            setSearchQuery(route.params.searchQuery);
        }
        if (route.params?.categoryId) {
            setCategoryId(route.params.categoryId);
        }
        if (route.params?.categoryTitle) {
            setCategoryTitle(route.params.categoryTitle);
        }
        setIsInitialized(true);
    }, [route.params]);

    useEffect(() => {
        if (!isInitialized) return;
        fetchListings();
    }, [isInitialized, searchQuery, categoryId, selectedLocation, minPrice, maxPrice, ratingFilter]);

    const fetchLocations = async () => {
        try {
            setLocationsLoading(true);
            const response = await getLocations();
            if (response.success && response.data && response.data.items) {
                setLocations(response.data.items);
            } else if (response.items) {
                setLocations(response.items);
            }
        } catch (error) {
            console.error("Error fetching locations:", error);
        } finally {
            setLocationsLoading(false);
        }
    };

    const showToast = (message, type = 'success') => {
        setToastMessage(message);
        setToastType(type);
        setTimeout(() => {
            setToastMessage(null);
        }, 2000);
    };

    const fetchListings = async () => {
        try {
            setLoading(true);
            const params = {};

            if (searchQuery?.trim()) {
                params.search = searchQuery.trim();
            }
            if (categoryId) {
                params.category_id = categoryId;
            }
            if (selectedLocation) {
                params.location_id = selectedLocation;
            }
            if (minPrice && !isNaN(minPrice)) {
                params.min_price = Number(minPrice);
            }
            if (maxPrice && !isNaN(maxPrice)) {
                params.max_price = Number(maxPrice);
            }
            if (ratingFilter) {
                params.rating = parseInt(ratingFilter);
            }

            params.page = 1;
            params.limit = 20;

            const response = await getMarketplaceListings(params);

            if (response?.status === true || response?.success === true) {
                const listingsData = response.items || response.data || [];
                setListings(listingsData);
                setTotalResults(response.total || response.count || 0);
                const initialFavorites = {};
                listingsData.forEach(listing => {
                    const isFavorited = listing.favourite_status === 1 ||
                        listing.favourite_status === true ||
                        listing.favourite_status === "1";
                    initialFavorites[listing.id] = isFavorited;
                });
                setFavorites(initialFavorites);
            } else {
                setListings([]);
                setTotalResults(0);
                setFavorites({});
            }
        } catch (error) {
            console.error("Error fetching listings:", error);
            setListings([]);
            setTotalResults(0);
            setFavorites({});
        } finally {
            setLoading(false);
        }
    };

    const handleToggleFavorite = async (listingId) => {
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

    const handleViewPress = (item) => {
        const generateSlug = (title) => {
            return title
                .toLowerCase()
                .replace(/[^\w\s]/gi, '')
                .replace(/\s+/g, '-')
                .trim();
        };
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

    const handleBackPress = () => {
        navigation.goBack();
    };

    const getListingImage = (listing) => {
        if (listing.feature_image_url) {
            return { uri: listing.feature_image_url };
        }
        return { uri: "" };
    };

    const applyFilters = () => {
        fetchListings();
    };

    const resetFilters = () => {
        setSearchQuery("");
        setSelectedLocation("");
        setMinPrice("");
        setMaxPrice("");
        setRatingFilter("");
        setCategoryId(null);
        setCategoryTitle("");
        fetchListings();
    };

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    // Count active filters
    const getActiveFiltersCount = () => {
        let count = 0;
        if (searchQuery) count++;
        if (selectedLocation) count++;
        if (minPrice || maxPrice) count++;
        if (ratingFilter) count++;
        if (categoryId) count++;
        return count;
    };

    const renderItem = ({ item }) => {
        if (viewType === "grid") {
            return (
                <GridCard
                    item={item}
                    onViewPress={() => handleViewPress(item)}
                    onFavoritePress={() => handleToggleFavorite(item.id)}
                    isFavorite={favorites[item.id] || false}
                    isLoading={favoritesLoading[item.id] || false}
                    getListingImage={getListingImage}
                />
            );
        } else {
            return (
                <ListCard
                    item={item}
                    onViewPress={() => handleViewPress(item)}
                    onFavoritePress={() => handleToggleFavorite(item.id)}
                    isFavorite={favorites[item.id] || false}
                    isLoading={favoritesLoading[item.id] || false}
                    getListingImage={getListingImage}
                />
            );
        }
    };

    return (
        <View style={styles.mainContainer}>
            {toastMessage && (
                <TopToast message={toastMessage} type={toastType} />
            )}
            <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={handleBackPress}>
                        <Ionicons name="arrow-back" size={20} color="#111827" />
                    </TouchableOpacity>

                    <View style={styles.searchBar}>
                        <Ionicons name="search" size={18} color="#9CA3AF" />
                        <TextInput
                            placeholder="Search vendors..."
                            placeholderTextColor="#9CA3AF"
                            style={styles.searchInput}
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            onSubmitEditing={() => fetchListings()}
                            returnKeyType="search"
                        />
                    </View>
                </View>
                <View style={styles.filterBar}>
                    <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilter(true)}>
                        <Ionicons name="options" size={14} color="#fff" />
                        <Text style={styles.filterBtnText}>
                            Filters & Sort
                            {getActiveFiltersCount() > 0 && ` (${getActiveFiltersCount()})`}
                        </Text>
                    </TouchableOpacity>

                    <View style={{ flex: 1 }} />
                    <View style={styles.viewToggleContainer}>
                        <TouchableOpacity
                            style={[
                                styles.viewToggleBtn,
                                viewType === "grid" && styles.viewToggleActive
                            ]}
                            onPress={() => setViewType("grid")}
                        >
                            <Ionicons
                                name="grid-outline"
                                size={18}
                                color={viewType === "grid" ? "#111827" : "#9CA3AF"}
                            />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.viewToggleBtn,
                                viewType === "list" && styles.viewToggleActive
                            ]}
                            onPress={() => setViewType("list")}
                        >
                            <Ionicons
                                name="list-outline"
                                size={20}
                                color={viewType === "list" ? "#111827" : "#9CA3AF"}
                            />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            <View style={styles.scrollContentContainer}>
                <Text style={styles.resultText}>
                    Showing {totalResults} results
                    {searchQuery ? ` for "${searchQuery}"` : ""}
                    {categoryTitle ? ` in ${categoryTitle}` : ""}
                    {selectedLocation ? ` in ${locations.find(l => l.id === selectedLocation)?.title || 'selected location'}` : ""}
                </Text>

                {(searchQuery || categoryTitle || selectedLocation || minPrice || maxPrice || ratingFilter) && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.filterChipsContainer}
                        contentContainerStyle={styles.filterChipsContent}
                    >
                        {searchQuery && (
                            <FilterChip
                                label={`Search: ${searchQuery}`}
                                active={true}
                                onPress={() => setSearchQuery("")}
                                filled={true}
                            />
                        )}

                        {categoryTitle && (
                            <FilterChip
                                label={`Category: ${categoryTitle}`}
                                active={true}
                                onPress={() => {
                                    setCategoryId(null);
                                    setCategoryTitle("");
                                }}
                                filled={true}
                            />
                        )}

                        {selectedLocation && (
                            <FilterChip
                                label={`Location: ${locations.find(l => l.id === selectedLocation)?.title || 'Selected'}`}
                                active={true}
                                onPress={() => setSelectedLocation("")}
                                filled={true}
                            />
                        )}

                        {(minPrice || maxPrice) && (
                            <FilterChip
                                label={`Budget: ${minPrice || '0'} - ${maxPrice || '∞'}`}
                                active={true}
                                onPress={() => {
                                    setMinPrice("");
                                    setMaxPrice("");
                                }}
                                filled={true}
                            />
                        )}

                        {ratingFilter && (
                            <FilterChip
                                label={`Rating: ${ratingFilter}★ & above`}
                                active={true}
                                onPress={() => setRatingFilter("")}
                                filled={true}
                            />
                        )}
                    </ScrollView>
                )}

                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#4F46E5" />
                        <Text style={styles.loadingText}>Loading vendors...</Text>
                    </View>
                ) : listings.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="search" size={50} color="#9CA3AF" />
                        <Text style={styles.emptyText}>No vendors found</Text>
                        <Text style={styles.emptySubText}>Try adjusting your filters or search terms</Text>
                        <TouchableOpacity
                            style={styles.resetBtn}
                            onPress={resetFilters}
                        >
                            <Text style={styles.resetBtnText}>Clear All Filters</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <FlatList
                        data={listings}
                        key={viewType}
                        numColumns={viewType === "grid" ? 2 : 1}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.listContainer}
                        showsVerticalScrollIndicator={false}
                        onScroll={handleScroll}
                        scrollEventThrottle={16}
                    />
                )}
            </View>

            <EnhancedFilterModal
                visible={showFilter}
                onClose={() => setShowFilter(false)}
                onApply={applyFilters}
                onReset={resetFilters}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                selectedLocation={selectedLocation}
                setSelectedLocation={setSelectedLocation}
                minPrice={minPrice}
                setMinPrice={setMinPrice}
                maxPrice={maxPrice}
                setMaxPrice={setMaxPrice}
                ratingFilter={ratingFilter}
                setRatingFilter={setRatingFilter}
                locations={locations}
                locationsLoading={locationsLoading}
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
        gap: 10,
    },
    searchBar: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F3F4F6",
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 12,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: "#111827",
    },
    filterBar: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
        gap: 8,
    },
    filterBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#111827",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 18,
    },
    filterBtnText: {
        fontSize: 12,
        fontWeight: "500",
        color: "#fff",
    },
    viewToggleContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    viewToggleBtn: {
        padding: 6,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        backgroundColor: "#fff",
    },
    viewToggleActive: {
        backgroundColor: "#F3F4F6",
        borderColor: "#111827",
    },
    scrollContentContainer: {
        flex: 1,
        marginTop: 140,
    },
    resultText: {
        marginVertical: 10,
        fontSize: 12,
        color: "#6B7280",
        paddingHorizontal: 16,
    },
    filterChipsContainer: {
        marginTop: 20,
        marginBottom: 12,
        paddingHorizontal: 20, // Changed from 20 to 16
        maxHeight: 70, // Adjust this value as needed
    },
    filterChipsContent: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        paddingVertical: 8, // Add slight vertical padding
    },
    filterChipStyle: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#E5E5E5",
        backgroundColor: "#F9FAFB",
        minHeight: 36,
    },
    filledChip: {
        backgroundColor: "#F4F5FF",
    },
    activeChip: {
        borderColor: "#5A5BE7",
        backgroundColor: "#EEF0FF",
    },
    filterChipTextStyle: {
        fontSize: 12,
        color: "#555",
        fontWeight: "500",
        lineHeight: 16,
    },
    activeChipText: {
        color: "#5A5BE7",
        fontWeight: "600",
    },
    listContainer: {
        padding: 16,
        paddingBottom: 30,
    },
    gridCard: {
        flex: 1,
        margin: 6,
        backgroundColor: "#fff",
        borderRadius: 16,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    gridImage: {
        height: 120,
        width: "100%",
    },
    promotedBadge: {
        position: "absolute",
        top: 8,
        left: 8,
        backgroundColor: "#FBBF24",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    promotedBadgeList: {
        position: "absolute",
        top: 8,
        left: 8,
        backgroundColor: "#FBBF24",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        zIndex: 1,
    },
    promotedBadgeText: {
        fontSize: 10,
        fontWeight: "600",
        color: "#000",
    },
    heart: {
        position: "absolute",
        top: 8,
        right: 8,
        backgroundColor: "#fff",
        borderRadius: 20,
        padding: 6,
    },
    heartList: {
        padding: 4,
        alignSelf: "flex-start",
        marginBottom: 8,
    },
    cardContent: {
        padding: 10,
    },
    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    ratingText: {
        fontSize: 12,
        color: "#111827",
        fontWeight: "600",
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: "700",
        marginTop: 4,
        color: "#111827",
    },
    location: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 2,
    },
    categoriesContainer: {
        flexDirection: "row",
        alignItems: "center",
        gap: 2,
        marginTop: 2,
    },
    categoriesText: {
        fontSize: 12,
        color: "#4F46E5",
        fontWeight: "500",
    },
    moreCategories: {
        fontSize: 12,
        color: "#6B7280",
        fontWeight: "500",
    },
    cardPrice: {
        marginTop: 6,
        fontSize: 14,
        fontWeight: "700",
        color: "#4F46E5",
    },
    priceUnit: {
        fontSize: 12,
        fontWeight: "500",
        color: "#6B7280",
    },
    listCard: {
        flexDirection: "row",
        gap: 10,
        padding: 10,
        borderRadius: 12,
        backgroundColor: "#fff",
        marginBottom: 10,
        elevation: 1,
    },
    listImage: {
        width: 90,
        height: 90,
        borderRadius: 10,
    },
    listCardActions: {
        alignItems: "center",
        justifyContent: "space-between",
    },
    viewBtn: {
        backgroundColor: "#111827",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 8,
    },
    viewText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 50,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 14,
        color: "#6B7280",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 50,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 10,
        color: '#111827',
    },
    emptySubText: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 5,
        textAlign: 'center',
    },
    resetBtn: {
        marginTop: 20,
        backgroundColor: '#111827',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
    },
    resetBtnText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    toastContainer: {
        position: 'absolute',
        top: 140,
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
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    filterModalContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        height: '80%',
        width: '100%',
    },
    filterModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    filterModalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
    },
    closeModalBtn: {
        padding: 4,
    },
    filterSection: {
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    filterSectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 12,
    },
    filterInputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        paddingHorizontal: 12,
        marginTop: 8,
    },
    filterInputIcon: {
        marginRight: 8,
    },
    filterInput: {
        flex: 1,
        fontSize: 14,
        color: '#111827',
        paddingVertical: 12,
    },
    locationChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        marginRight: 8,
    },
    locationChipActive: {
        backgroundColor: '#4F46E5',
    },
    locationChipText: {
        fontSize: 14,
        color: '#6B7280',
    },
    locationChipTextActive: {
        color: '#fff',
    },
    budgetContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    budgetInputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        paddingHorizontal: 12,
    },
    budgetPrefix: {
        fontSize: 14,
        color: '#6B7280',
        marginRight: 4,
    },
    budgetInput: {
        flex: 1,
        fontSize: 14,
        color: '#111827',
        paddingVertical: 12,
    },
    budgetSeparator: {
        fontSize: 16,
        color: '#6B7280',
    },
    ratingOption: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    radioCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    radioSelected: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#4F46E5',
    },
    ratingStars: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    ratingLabel: {
        fontSize: 14,
        color: '#6B7280',
        marginLeft: 8,
    },
    filterModalFooter: {
        flexDirection: 'row',
        padding: 20,
        gap: 12,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    resetFilterBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        alignItems: 'center',
    },
    resetFilterBtnText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6B7280',
    },
    applyFilterBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#4F46E5',
        alignItems: 'center',
    },
    applyFilterBtnText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#fff',
    },
});

export default SearchResultsScreen;