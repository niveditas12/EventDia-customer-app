import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const ServicesTab = () => {
  const [activeServices, setActiveServices] = useState([
    "Wedding Planning",
    "Corporate Events",
    "Wedding Planning1",
    "Corporate Events1",
    "Wedding Planning2",
    "Corporate Events2",
    "Wedding Planning3",
    "Corporate Events4",
  ]);

  const servicesData = [
    {
      category: "Photography",
      options: ["Candid", "Traditional", "Drone", "Pre-wedding"],
    },
    {
      category: "Decoration",
      options: ["Floral", "Lighting", "Themed"],
    },
  ];

  const toggleService = service => {
    setActiveServices(prev =>
      prev.includes(service)
        ? prev.filter(s => s !== service)
        : [...prev, service]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons name="search" size={16} color="#9CA3AF" />
        <TextInput
          placeholder="Search services..."
          placeholderTextColor="#9CA3AF"
          style={styles.searchInput}
        />
      </View>

      <Text style={styles.sectionTitle}>Active Services</Text>
      <View style={styles.chipRow}>
        {activeServices.map(service => (
          <View key={service} style={styles.activeChip}>
            <Text style={styles.activeChipText}>{service}</Text>
            <TouchableOpacity onPress={() => toggleService(service)}>
              <Ionicons name="close" size={14} color="#4F46E5" />
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Available Categories</Text>

      {servicesData.map(item => (
        <View key={item.category} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>{item.category}</Text>
            <View style={styles.checkbox} />
          </View>

          <View style={styles.optionsRow}>
            {item.options.map(option => {
              const isActive = activeServices.includes(option);
              return (
                <TouchableOpacity
                  key={option}
                  style={[
                    styles.optionChip,
                    isActive && styles.optionChipActive,
                  ]}
                  onPress={() => toggleService(option)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      isActive && styles.optionTextActive,
                    ]}
                  >
                    {option}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.saveBtn}>
        <Text style={styles.saveText}>Save Changes →</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ServicesTab;

const styles = StyleSheet.create({
  container: {
    paddingBottom: 24,
  },

  searchBox: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: "#111827",
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
  },
  activeChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EEF2FF",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  activeChipText: {
    fontSize: 12,
    color: "#4F46E5",
    marginRight: 6,
    fontWeight: "500",
  },
  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    backgroundColor: "#FFF",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#D1D5DB",
  },

  optionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  optionChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    marginRight: 8,
    marginBottom: 8,
  },
  optionChipActive: {
    backgroundColor: "#EEF2FF",
  },
  optionText: {
    fontSize: 12,
    color: "#374151",
  },
  optionTextActive: {
    color: "#4F46E5",
    fontWeight: "500",
  },

  saveBtn: {
    backgroundColor: "#341a50",
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: "center",
    marginTop: 20,
  },
  saveText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
});
