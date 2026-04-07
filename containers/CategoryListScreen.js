import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const CATEGORIES = [
  {
    id: "1",
    name: "Royal Feast Catering",
    rating: 4.9,
    reviews: 120,
    price: "₹800 - ₹1200 per plate",
    tags: ["North Indian", "Pure Veg"],
    image:
      "https://images.unsplash.com/photo-1601050690597-df0568f70950",
  },
  {
    id: "2",
    name: "Spice & Sugar",
    rating: 4.7,
    reviews: 85,
    price: "₹600 - ₹900 per plate",
    tags: ["Rajasthani", "Sweets"],
    image:
      "https://images.unsplash.com/photo-1604908177522-429c4f4e51b3",
  },
  {
    id: "3",
    name: "Maharaja Kitchens",
    rating: 4.8,
    reviews: 200,
    price: "₹1000 - ₹2000 per plate",
    tags: ["Multi-cuisine"],
    image:
      "https://images.unsplash.com/photo-1551218808-94e220e084d2",
  },
];

const CategoryListScreen = ({ navigation }) => {
  const [selectedCaterers, setSelectedCaterers] = useState([]);

  const handleNextStep = () => {
    // Navigate to the next screen (e.g., CreateEventStepThree or another screen)
    navigation.navigate("ReviewCategoryScreen");
    // If Step 3 doesn't exist yet, you can use:
    // navigation.goBack();
    // or
    // alert(`Selected ${selectedCaterers.length} caterers`);
  };

  const toggleCaterer = (id) => {
    setSelectedCaterers((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const renderItem = ({ item }) => {
    const isSelected = selectedCaterers.includes(item.id);
    
    return (
      <TouchableOpacity 
        style={[styles.card, isSelected && styles.cardSelected]} 
        activeOpacity={0.9}
        onPress={() => toggleCaterer(item.id)}
      >
        <Image source={{ uri: item.image }} style={styles.image} />

        <View style={styles.cardContent}>
          <Text style={styles.name}>{item.name}</Text>

          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color="#FBBF24" />
            <Text style={styles.rating}>
              {item.rating} ({item.reviews} reviews)
            </Text>
          </View>

          <Text style={styles.price}>{item.price}</Text>

          <View style={styles.tagsRow}>
            {item.tags.map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>
        
        {isSelected && (
          <View style={styles.selectedBadge}>
            <Ionicons name="checkmark-circle" size={20} color="#341a50" />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { paddingHorizontal: 20 }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Categories</Text>

        <TouchableOpacity>
          <Ionicons name="options-outline" size={22} color="#000" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color="#9CA3AF" />
        <TextInput
          placeholder="Search caterers in Udaipur..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
      </View>

      {/* List */}
      <FlatList
        data={CATEGORIES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 90 }}
        showsVerticalScrollIndicator={false}
      />
      
      {/* Bottom Button - Always Visible */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          style={[
            styles.nextBtn,
            selectedCaterers.length === 0 && styles.nextBtnDisabled
          ]}
          onPress={handleNextStep}
          disabled={selectedCaterers.length === 0}
        >
          <Ionicons 
            name="send" 
            size={16} 
            color={selectedCaterers.length === 0 ? "#888" : "#fff"} 
          />
          <Text style={[
            styles.nextText,
            selectedCaterers.length === 0 && styles.nextTextDisabled
          ]}>
            {selectedCaterers.length === 0 
              ? "Select Caterers to Continue" 
              : `Continue (${selectedCaterers.length} Selected)`
            }
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 40,
    marginBottom: 16,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F6F7F9",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
  },

  searchInput: {
    marginLeft: 8,
    fontSize: 14,
    flex: 1,
    color: "#000",
  },

  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
    overflow: "hidden",
    position: "relative",
  },

  cardSelected: {
    borderColor: "#341a50",
    backgroundColor: "#F9F5FF",
  },

  image: {
    width: 90,
    height: 90,
  },

  cardContent: {
    flex: 1,
    padding: 12,
  },

  name: {
    fontSize: 14,
    fontWeight: "600",
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },

  rating: {
    fontSize: 12,
    color: "#555",
    marginLeft: 4,
  },

  price: {
    fontSize: 12,
    color: "#374151",
    marginTop: 6,
  },

  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },

  tag: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  tagText: {
    fontSize: 10,
    color: "#374151",
  },

  selectedBadge: {
    position: "absolute",
    top: 8,
    right: 8,
  },

  bottomContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
  },

  nextBtn: {
    backgroundColor: "#341a50",
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },


  nextText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },


});

export default CategoryListScreen;