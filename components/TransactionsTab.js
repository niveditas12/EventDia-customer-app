import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DATA = [
  {
    id: "1",
    name: "Sarah & Michael",
    type: "Wedding Photography",
    amount: "+₹2,800",
    status: "COMPLETED",
    date: "24 March 2024 · 11:30 AM",
    payment: "Card",
  },
  {
    id: "2",
    name: "TechCorp Inc.",
    type: "Corporate Event",
    amount: "+₹1,500",
    status: "COMPLETED",
    date: "21 March 2024 · 09:00 AM",
    payment: "Bank Transfer",
  },
  {
    id: "3",
    name: "Emma Johnson",
    type: "Birthday Party",
    amount: "+₹450",
    status: "COMPLETED",
    date: "18 March 2024 · 07:15 PM",
    payment: "UPI",
  },
  {
    id: "4",
    name: "David Martinez",
    type: "Corporate Shoot",
    amount: "-₹800",
    status: "FAILED",
    date: "16 March 2024 · 02:00 PM",
    payment: "Card",
  },
  {
    id: "5",
    name: "James Wilson",
    type: "Wedding Photography",
    amount: "+₹3,200",
    status: "COMPLETED",
    date: "14 March 2024 · 10:00 AM",
    payment: "Bank Transfer",
  },
  {
    id: "6",
    name: "Sophia Chen",
    type: "Baby Shower",
    amount: "+₹350",
    status: "COMPLETED",
    date: "12 March 2024 · 03:30 PM",
    payment: "UPI",
  },
];

const TransactionTab = ({ navigation }) => {
  const [expandedId, setExpandedId] = useState(null);
  const [activeFilter, setActiveFilter] = useState("All");
  const [searchText, setSearchText] = useState("");

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredData = DATA.filter((item) => {
    const matchesFilter = activeFilter === "All" || 
      (activeFilter === "Completed" && item.status === "COMPLETED") ||
      (activeFilter === "Pending" && item.status === "PENDING") ||
      (activeFilter === "Failed" && item.status === "FAILED");
    
    const matchesSearch = searchText === "" || 
      item.name.toLowerCase().includes(searchText.toLowerCase()) ||
      item.type.toLowerCase().includes(searchText.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const renderItem = ({ item }) => {
    const expanded = expandedId === item.id;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => toggleExpand(item.id)}
        activeOpacity={0.9}
      >
        <View style={styles.cardTop}>
          <View>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.type}>{item.type}</Text>
          </View>

          <View style={{ alignItems: "flex-end" }}>
            <Text
              style={[
                styles.amount,
                item.amount.startsWith("-") && { color: "#DC2626" },
              ]}
            >
              {item.amount}
            </Text>
            <Text
              style={[
                styles.status,
                item.status === "FAILED" && styles.failed,
              ]}
            >
              {item.status}
            </Text>
          </View>
        </View>
        {expanded && (
          <View style={styles.expandBox}>
            <View style={styles.row}>
              <Text style={styles.label}>Date</Text>
              <Text style={styles.value}>{item.date}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Payment Method</Text>
              <Text style={styles.value}>{item.payment}</Text>
            </View>

            <TouchableOpacity style={styles.viewBtn}>
              <Text style={styles.viewText}>View Details</Text>
              <Ionicons name="chevron-forward" size={14} />
            </TouchableOpacity>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={20} color="#111827" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.headerTitle}>Transactions</Text>
          <Text style={styles.headerSubtitle}>Payment History</Text>
        </View>
        <TouchableOpacity>
          <Ionicons name="filter-outline" size={20} color="#111827" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color="#9CA3AF" />
          <TextInput
            placeholder="Search by booking or customer..."
            style={styles.searchInput}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.filters}>
          {["All", "Completed", "Pending", "Failed"].map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[
                styles.filterBtn,
                activeFilter === f && styles.filterActive,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  activeFilter === f && styles.filterTextActive,
                ]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* TRANSACTION COUNT */}
        <View style={styles.countRow}>
          <Text style={styles.countText}>
            {filteredData.length} transactions found
          </Text>
          <TouchableOpacity>
            <Text style={styles.sortText}>Sort by: Recent</Text>
          </TouchableOpacity>
        </View>

        {/* TRANSACTIONS LIST */}
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
        />

        {/* LOAD MORE */}
        <TouchableOpacity style={styles.loadMore}>
          <Text style={styles.loadMoreText}>Load More Transactions</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
    paddingHorizontal: 16,
  },

  /* HEADER */
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#6B7280",
  },

  /* SEARCH */
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
    fontSize: 12,
  },

  /* FILTERS */
  filters: {
    flexDirection: "row",
    marginBottom: 12,
  },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    marginRight: 8,
  },
  filterActive: {
    backgroundColor: "#111827",
  },
  filterText: {
    fontSize: 11,
    color: "#6B7280",
  },
  filterTextActive: {
    color: "#FFF",
    fontWeight: "600",
  },

  /* COUNT ROW */
  countRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  countText: {
    fontSize: 11,
    color: "#6B7280",
  },
  sortText: {
    fontSize: 11,
    color: "#4F46E5",
    fontWeight: "600",
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  name: {
    fontSize: 13,
    fontWeight: "600",
  },
  type: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
  },
  amount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#16A34A",
  },
  status: {
    fontSize: 10,
    color: "#16A34A",
    marginTop: 2,
  },
  failed: {
    color: "#DC2626",
  },

  expandBox: {
    marginTop: 12,
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
    paddingTop: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  label: {
    fontSize: 11,
    color: "#6B7280",
  },
  value: {
    fontSize: 11,
    fontWeight: "500",
  },

  viewBtn: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 6,
  },
  viewText: {
    fontSize: 11,
    fontWeight: "600",
    marginRight: 4,
  },

  loadMore: {
    alignItems: "center",
    paddingVertical: 14,
    marginBottom: 30,
  },
  loadMoreText: {
    fontSize: 12,
    color: "#4F46E5",
    fontWeight: "600",
  },
});

export default TransactionTab;