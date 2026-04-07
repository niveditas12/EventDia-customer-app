import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import Toast from 'react-native-toast-message';
import { getUserBudgets } from "../apis/api";

const BudgetTab = () => {
  const navigation = useNavigation();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [budgets, setBudgets] = useState([]);

  // Colors for different budget categories
  const CATEGORY_COLORS = {
    "Stage Decoration": "#6366F1",
    "Venue": "#3B82F6",
    "Catering": "#F59E0B",
    "Photography": "#8B5CF6",
    "Entertainment": "#10B981",
    "Transportation": "#EF4444",
    "Miscellaneous": "#6B7280"
  };

  // Icons for different budget categories
  const CATEGORY_ICONS = {
    "Stage Decoration": "color-palette-outline",
    "Venue": "business-outline",
    "Catering": "restaurant-outline",
    "Photography": "camera-outline",
    "Entertainment": "musical-notes-outline",
    "Transportation": "car-outline",
    "Miscellaneous": "ellipsis-horizontal"
  };

  // Fetch budgets from API
  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const response = await getUserBudgets();

      if (response.success) {
        setBudgets(response.budgets || response.data || []);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load budgets',
        });
      }
    } catch (error) {
      console.error("Error details:", error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || "Failed to fetch budgets",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // ✅ FIXED: Use useFocusEffect with useCallback
  useFocusEffect(
    useCallback(() => {
      fetchBudgets();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchBudgets();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading budgets...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={['#6366F1']}
          tintColor="#6366F1"
        />
      }
    >
      {budgets.length === 0 ? (
        <>
          <View style={styles.emptyContainer}>
            <Ionicons name="wallet-outline" size={48} color="#D1D5DB" />
            <Text style={styles.emptyText}>No budgets found</Text>
            <Text style={styles.emptySubText}>Create your first budget to get started</Text>
          </View>

          <TouchableOpacity
            style={[styles.addBtn, { marginTop: 30 }]}
            onPress={() => navigation.navigate('BudgetCalculatorScreen')}
          >
            <Ionicons name="add" size={16} color="#6366F1" />
            <Text style={styles.addText}>Add New Budget</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          {budgets.map((budget, budgetIndex) => (
            <View key={budget.id || budgetIndex} style={styles.budgetCard}>
              <View style={styles.budgetHeader}>
                <View style={styles.budgetTitleRow}>
                  <Ionicons name="document-text-outline" size={18} color="#6366F1" />
                  <Text style={styles.budgetTitle}>{budget.title}</Text>
                  <TouchableOpacity
                    style={[styles.editBtn, { marginRight: 8 }]} onPress={() => navigation.navigate('BudgetCalculatorScreen', { budgetId: budget.id })}
                  >
                    <Ionicons name="pencil" size={14} color="#6366F1" />
                  </TouchableOpacity>
                </View>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: budget.status === 'approved' ? '#D1FAE5' : '#FEF3C7' }
                ]}>
                  <Text style={[
                    styles.statusText,
                    { color: budget.status === 'approved' ? '#065F46' : '#92400E' }
                  ]}>
                    {budget.status || 'draft'}
                  </Text>
                </View>
              </View>

              {budget.description && (
                <Text style={styles.budgetDescription}>{budget.description}</Text>
              )}

              {budget.items && budget.items.length > 0 && (
                <View style={styles.itemsContainer}>
                  {budget.items.map((item, itemIndex) => {
                    const itemColor = CATEGORY_COLORS[item.item_name] || "#6366F1";
                    const itemIcon = CATEGORY_ICONS[item.item_name] || "cube-outline";

                    return (
                      <View key={item.id || itemIndex} style={styles.categoryCard}>
                        <View style={styles.categoryHeader}>
                          <View style={styles.categoryLeft}>
                            {/* <View
                              style={[
                                styles.iconBox,
                                { backgroundColor: itemColor + "20" },
                              ]}
                            >
                              <Ionicons
                                name={itemIcon}
                                size={16}
                                color={itemColor}
                              />
                            </View> */}

                            <View>
                              <Text style={styles.categoryTitle}>{item.item_name}</Text>
                              <Text style={styles.categoryDescription}>
                                {item.item_description || "No description"}
                              </Text>
                              <Text style={styles.categoryAmount}>
                                ₹{parseFloat(item.total_price).toLocaleString()}
                              </Text>
                            </View>
                          </View>
                        </View>

                        <View style={styles.itemDetails}>
                          <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Quantity:</Text>
                            <Text style={styles.detailValue}>{item.quantity}</Text>
                          </View>
                          <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Unit Price:</Text>
                            <Text style={styles.detailValue}>₹{parseFloat(item.unit_price).toLocaleString()}</Text>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          ))}

          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('BudgetCalculatorScreen')}
          >
            <Ionicons name="add" size={16} color="#6366F1" />
            <Text style={styles.addText}>Add New Budget</Text>
          </TouchableOpacity>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 100,
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
    marginHorizontal: 16,
  },

  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 12,
  },

  emptySubText: {
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 4,
    textAlign: "center",
  },

  /* BUDGET CARD */
  budgetCard: {
    backgroundColor: "#FFFFFF",
    borderColor: "#F3F4F6",
    marginBottom: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },

  budgetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  budgetTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },

  budgetTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    flex: 1,
  },

  editBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
  },

  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    minWidth: 70,
    alignItems: "center",
    justifyContent: "center",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: 'capitalize',
  },

  budgetDescription: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 12,
    lineHeight: 16,
  },

  itemsContainer: {
    gap: 10,
  },

  /* CATEGORY CARD */
  categoryCard: {
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },

  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },

  categoryLeft: {
    flexDirection: "row",
    gap: 10,
    flex: 1,
  },

  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  categoryTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 2,
  },

  categoryDescription: {
    fontSize: 11,
    color: "#6B7280",
    marginBottom: 4,
  },

  categoryAmount: {
    fontSize: 13,
    fontWeight: "700",
    color: "#065F46",
  },

  itemDetails: {
    backgroundColor: "#FFFFFF",
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },

  detailLabel: {
    fontSize: 11,
    color: "#6B7280",
  },

  detailValue: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1F2937",
  },

  /* ADD BUTTON */
  addBtn: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginVertical: 16,
    marginBottom: 40,
    marginHorizontal: 16,
  },

  addText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6366F1",
  },
});

export default BudgetTab;