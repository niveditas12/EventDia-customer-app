// components/FilterModal.js
import { Ionicons } from '@expo/vector-icons';
import {
    Dimensions,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from 'react-native';

const { height } = Dimensions.get('window');

const FilterModal = ({
    visible,
    onClose,
    onApplyFilters,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    ratingFilter,
    setRatingFilter,
    sortBy,
    setSortBy,
    onReset
}) => {
    const ratingOptions = [
        { id: "5", label: "5 Stars" },
        { id: "4", label: "4 Stars & above" },
        { id: "3", label: "3 Stars & above" },
        { id: "2", label: "2 Stars & above" },
        { id: "1", label: "1 Star & above" },
        { id: "", label: "Any Rating" },
    ];

    const sortOptions = [
        { id: "atoz", label: "A to Z" },
        { id: "ztoa", label: "Z to A" },
        { id: "newest", label: "newest" },
        { id: "oldest", label: "oldest" },
        { id: "price_low_high", label: "Price low high" },
        { id: "price_high_low", label: "Price high low" },
        { id: "popular", label: "Popular" },
        { id: "highest_rated", label: "Highest rated" },
    ];

    const handleApply = () => {
        onApplyFilters();
        onClose();
    };

    const handleReset = () => {
        onReset();
    };

    if (!visible) return null;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
            statusBarTranslucent={true}
        >
            <View style={styles.overlay}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={styles.backdrop} />
                </TouchableWithoutFeedback>

                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.headerTitle}>Filters & Sort</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color="#111827" />
                        </TouchableOpacity>
                    </View>

                    <ScrollView
                        style={styles.filterScroll}
                        showsVerticalScrollIndicator={true}
                        contentContainerStyle={styles.filterScrollContent}
                    >                        <Text style={styles.sectionTitle}>Sort By</Text>
                        <View style={styles.sortGrid}>
                            {sortOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.id}
                                    style={[
                                        styles.sortOption,
                                        sortBy === option.id && styles.sortOptionActive
                                    ]}
                                    onPress={() => setSortBy(option.id)}
                                >
                                    <Text style={[
                                        styles.sortOptionText,
                                        sortBy === option.id && styles.sortOptionTextActive
                                    ]}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text style={styles.sectionTitle}>Price Range</Text>
                        <View style={styles.priceInputRow}>
                            <View style={styles.priceInputContainer}>
                                <Text style={styles.priceLabel}>Min Price ($)</Text>
                                <TextInput
                                    style={styles.priceInput}
                                    placeholder="0"
                                    value={minPrice}
                                    onChangeText={setMinPrice}
                                    keyboardType="numeric"
                                    placeholderTextColor="#9CA3AF"
                                />
                            </View>
                            <View style={styles.priceInputContainer}>
                                <Text style={styles.priceLabel}>Max Price ($)</Text>
                                <TextInput
                                    style={styles.priceInput}
                                    placeholder="10000"
                                    value={maxPrice}
                                    onChangeText={setMaxPrice}
                                    keyboardType="numeric"
                                    placeholderTextColor="#9CA3AF"
                                />
                            </View>
                        </View>

                        <Text style={styles.sectionTitle}>Rating</Text>
                        <View style={styles.ratingGrid}>
                            {ratingOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.id}
                                    style={[
                                        styles.ratingOption,
                                        ratingFilter === option.id && styles.ratingOptionActive
                                    ]}
                                    onPress={() => setRatingFilter(option.id)}
                                >
                                    <Ionicons
                                        name="star"
                                        size={16}
                                        color={ratingFilter === option.id ? "#fff" : "#FBBF24"}
                                    />
                                    <Text style={[
                                        styles.ratingOptionText,
                                        ratingFilter === option.id && styles.ratingOptionTextActive
                                    ]}>
                                        {option.label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </ScrollView>

                    <View style={styles.footer}>
                        <TouchableOpacity style={styles.clearBtn} onPress={handleReset}>
                            <Text style={styles.clearBtnText}>Reset All</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
                            <Text style={styles.applyBtnText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    backdrop: {
        flex: 1,
    },
    container: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: height * 0.85,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#000',
    },
    filterScroll: {
        flex: 1,
    },
    filterScrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#111827',
        marginTop: 15,
        marginBottom: 10,
    },
    sortGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 15,
    },
    sortOption: {
        backgroundColor: '#f0f0f5',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        minWidth: '30%',
        alignItems: 'center',
    },
    sortOptionActive: {
        backgroundColor: "#6D5EF5",
    },
    sortOptionText: {
        fontSize: 12,
        color: "#6D5EF5",
        fontWeight: '500',
    },
    sortOptionTextActive: {
        color: "#fff",
    },
    priceInputRow: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 15,
    },
    priceInputContainer: {
        flex: 1,
    },
    priceLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 5,
    },
    priceInput: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 14,
    },
    ratingGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 15,
    },
    ratingOption: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0f5',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        minWidth: '30%',
        alignItems: 'center',
        gap: 4,
    },
    ratingOptionActive: {
        backgroundColor: "#FBBF24",
    },
    ratingOptionText: {
        fontSize: 12,
        color: "#111827",
        fontWeight: '500',
    },
    ratingOptionTextActive: {
        color: "#fff",
    },
    footer: {
        flexDirection: 'row',
        gap: 10,
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        backgroundColor: '#fff',
    },
    clearBtn: {
        flex: 1,
        backgroundColor: '#F3F4F6',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    clearBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    applyBtn: {
        flex: 1,
        backgroundColor: '#111827',
        paddingVertical: 12,
        borderRadius: 10,
        alignItems: 'center',
    },
    applyBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#fff',
    },
});

export default FilterModal;