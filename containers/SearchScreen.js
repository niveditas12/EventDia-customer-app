import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SearchScreen = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* SEARCH BAR */}
      <View style={styles.searchWrapper}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color="#111827" />
        </TouchableOpacity>

        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Wedding Photographer"
            placeholderTextColor="#9CA3AF"
            style={styles.searchInput}
            autoFocus={true} // Optional: automatically focus on the input
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* RECENT SEARCHES */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Searches</Text>
          <TouchableOpacity>
            <Text style={styles.clearText}>Clear</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.chipsRow}>
          <TouchableOpacity style={styles.chip}>
            <Ionicons name="time-outline" size={14} color="#6B7280" />
            <Text style={styles.chipText}>Wedding Photographer</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.chip}>
            <Ionicons name="time-outline" size={14} color="#6B7280" />
            <Text style={styles.chipText}>Cheap Catering</Text>
          </TouchableOpacity>
        </View>

        {/* POPULAR CATEGORIES */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>
          Popular Categories
        </Text>

        <CategoryItem
          icon="camera"
          iconColor="#6366F1"
          bg="#EEF2FF"
          title="Photography"
          subtitle="1,240 vendors"
          onPress={() => {
            // Navigate to search results with category filter
            navigation.navigate('SearchResultsScreen', {
              searchQuery: 'Photography',
              category: 'photography'
            });
          }}
        />

        <CategoryItem
          icon="cake"
          iconColor="#EF4444"
          bg="#FFF1F2"
          title="Cakes & Desserts"
          subtitle="850 vendors"
          onPress={() => {
            navigation.navigate('SearchResultsScreen', {
              searchQuery: 'Cakes & Desserts',
              category: 'cakes'
            });
          }}
        />

        <CategoryItem
          icon="musical-notes"
          iconColor="#F59E0B"
          bg="#FFF7ED"
          title="Live Bands"
          subtitle="420 vendors"
          onPress={() => {
            navigation.navigate('SearchResultsScreen', {
              searchQuery: 'Live Bands',
              category: 'music'
            });
          }}
        />
      </ScrollView>
    </View>
  );
};

/* CATEGORY ITEM */
const CategoryItem = ({ icon, bg, title, subtitle, iconColor, onPress }) => (
  <TouchableOpacity style={styles.categoryItem} onPress={onPress}>
    <View style={[styles.iconBox, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={18} color={iconColor} />
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.categoryTitle}>{title}</Text>
      <Text style={styles.categorySub}>{subtitle}</Text>
    </View>

    <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: 20,
  },

  /* SEARCH */
  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    gap: 10,
  },

  searchBar: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 8,
  },

  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },

  content: {
    padding: 16,
  },

  /* HEADERS */
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },

  clearText: {
    fontSize: 12,
    color: "#6366F1",
    fontWeight: "600",
  },

  /* CHIPS */
  chipsRow: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 20,
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },

  chipText: {
    fontSize: 12,
    color: "#374151",
    fontWeight: "500",
  },

  /* CATEGORY */
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
  },

  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },

  categoryTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },

  categorySub: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
});

export default SearchScreen;