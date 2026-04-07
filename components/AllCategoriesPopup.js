import { Ionicons } from "@expo/vector-icons";
import {
  FlatList,
  Modal,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";

const categories = [
  { id: "1", title: "Photo", icon: "camera-outline" },
  { id: "2", title: "Catering", icon: "restaurant-outline" },
  { id: "3", title: "Music", icon: "musical-notes-outline" },
  { id: "4", title: "Beauty", icon: "sparkles-outline" },
  { id: "5", title: "Venue", icon: "location-outline" },
  { id: "6", title: "Attire", icon: "shirt-outline" },
  { id: "7", title: "Florist", icon: "leaf-outline" },
  { id: "8", title: "Transport", icon: "car-outline" },
  { id: "9", title: "More", icon: "ellipsis-horizontal" },
];

const AllCategoriesPopup = ({ visible, onClose }) => {
  const renderItem = ({ item }) => (
    <View style={styles.itemBox}>
      <View style={styles.iconWrapper}>
        <Ionicons name={item.icon} size={20} color="#666" />
      </View>
      <Text style={styles.itemText}>{item.title}</Text>
    </View>
  );

  return (
    <Modal visible={visible} transparent animationType="slide">
      <StatusBar backgroundColor="rgba(0,0,0,0.15)" />
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.sheet}>
              
              {/* Header */}
              <View style={styles.header}>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="arrow-back" size={22} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>All Categories</Text>
                <View style={{ width: 22 }} />
              </View>

              {/* Grid */}
              <FlatList
                data={categories}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                numColumns={3}
                contentContainerStyle={styles.grid}
              />

            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.15)",
    justifyContent: "flex-start",
  },

  sheet: {
    backgroundColor: "#fff",
    paddingTop: 10,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },

  grid: {
    paddingHorizontal: 12,
    paddingBottom: 16,
  },

  itemBox: {
    width: "33.33%",
    alignItems: "center",
    marginVertical: 14,
  },

  iconWrapper: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#F6F7F9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 6,
  },

  itemText: {
    fontSize: 12,
    color: "#555",
  },
});


export default AllCategoriesPopup;
