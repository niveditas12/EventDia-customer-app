import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Toast from "react-native-toast-message";
import { createTodo, getUserTodos, updateTodoStatus } from "../apis/api"; // Import createTodo
import BudgetTab from "../components/BudgetTab";
import GuestsTab from "../components/GuestsTab";
// import NotificationTab from "../components/NotificationTab";

// const TABS = ["Checklist", "Budget", "Guests", "Notifications"];
const TABS = ["Checklist", "Budget", "Guests"];

const FILTERS = ["All", "Pending", "Done"];

const EventPlanningScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState("Checklist");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todos, setTodos] = useState([]);
  const [scrollY, setScrollY] = useState(0);
  const [updatingId, setUpdatingId] = useState(null);
  
  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [newTodo, setNewTodo] = useState({
    title: "",
    description: ""
  });
  const [creating, setCreating] = useState(false);

  // Fetch todos from API
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const response = await getUserTodos();

      if (response.success) {
        setTodos(response.todos || []);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load todos',
        });
      }
    } catch (error) {
      console.error("Error details:", error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || "Failed to fetch todos",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTodos();
  };

  const handleToggleTodo = async (todoId, currentStatus) => {
    try {
      if (updatingId) return;
            if (currentStatus === "completed") {
        return;
      }
      
      setUpdatingId(todoId);
      
      const newStatus = "completed";
            const todoToUpdate = todos.find(todo => todo.id === todoId);
      if (!todoToUpdate) return;

      const updateData = {
        title: todoToUpdate.title,
        description: todoToUpdate.description,
        status: newStatus,
        priority_status: todoToUpdate.priority_status || "medium"
      };
      setTodos(prevTodos => 
        prevTodos.map(todo => 
          todo.id === todoId 
            ? { 
                ...todo, 
                status: newStatus, 
                updatedAt: new Date().toISOString()
              }
            : todo
        )
      );

      const response = await updateTodoStatus(todoId, updateData);
      
      if (response.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Todo marked as done!',
          visibilityTime: 2000,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to update todo',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error("Toggle todo error:", error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Something went wrong',
        visibilityTime: 3000,
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateTodo = async () => {
    if (!newTodo.title.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Title is required',
        visibilityTime: 3000,
      });
      return;
    }

    try {
      setCreating(true);

      const todoData = {
        title: newTodo.title.trim(),
        description: newTodo.description.trim() || "",
        status: "pending", 
        priority_status: "medium" 
      };
      const response = await createTodo(todoData);
      
      if (response.success) {
        const newTodoItem = {
          id: response.todo?.id || Date.now().toString(),
          ...todoData,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        setTodos(prevTodos => [newTodoItem, ...prevTodos]);
        
        setNewTodo({
          title: "",
          description: ""
        });
        setModalVisible(false);
        
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Todo created successfully!',
          visibilityTime: 2000,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to create todo',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      console.error("Create todo error:", error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Something went wrong',
        visibilityTime: 3000,
      });
    } finally {
      setCreating(false);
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

  const filteredTodos = todos.filter((todo) => {
    if (activeFilter === "Pending") return todo.status === "pending";
    if (activeFilter === "Done") return todo.status === "completed";
    return true;
  });

  const completedCount = todos.filter(todo => todo.status === "completed").length;
  const totalCount = todos.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  
  const getPriorityDisplay = (priority) => {
    if (!priority) return "Medium";
    switch (priority.toLowerCase()) {
      case 'high': return 'High';
      case 'medium': return 'Medium';
      case 'low': return 'Low';
      default: return 'Medium';
    }
  };

  if (loading) {
    return (
      <View style={styles.mainContainer}>
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={handleBackPress} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>Event Planning</Text>
            <TouchableOpacity onPress={handleHomePress} style={styles.homeButton}>
              <View style={styles.placeholder} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.tabsRow}>
            {TABS.map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tab,
                  activeTab === tab && styles.activeTab,
                ]}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === tab && styles.activeTabText,
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#341a50" />
          <Text style={styles.loadingText}>Loading todos...</Text>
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
          <Text style={styles.headerTitleCentered}>Event Planning</Text>
          <TouchableOpacity onPress={handleHomePress} style={styles.homeButton}>
            <View style={styles.placeholder} />
          </TouchableOpacity>
        </View>
        
        <View style={styles.tabsRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                styles.tab,
                activeTab === tab && styles.activeTab,
              ]}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === tab && styles.activeTabText,
                ]}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* SCROLLABLE CONTENT */}
      {activeTab === "Checklist" && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#341a50']}
              tintColor="#341a50"
            />
          }
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.progressCard}>
            <View>
              <Text style={styles.progressTitle}>Overall Progress</Text>
              <Text style={styles.progressPercent}>{progressPercent}%</Text>
              <Text style={styles.progressSub}>
                {completedCount} of {totalCount} tasks completed
              </Text>
            </View>

            <View style={styles.circle}>
              <Text style={styles.circleText}>{completedCount}/{totalCount}</Text>
            </View>
          </View>

          <View style={styles.filterRow}>
            {FILTERS.map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setActiveFilter(f)}
                style={[
                  styles.filterBtn,
                  activeFilter === f && styles.activeFilter,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    activeFilter === f && styles.activeFilterText,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {filteredTodos.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="checkmark-circle-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>No todos found</Text>
              <Text style={styles.emptySubText}>
                {activeFilter === "All"
                  ? "Add your first todo to get started"
                  : `No ${activeFilter.toLowerCase()} todos`}
              </Text>
            </View>
          ) : (
            filteredTodos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                getPriorityDisplay={getPriorityDisplay}
                onToggle={() => handleToggleTodo(todo.id, todo.status)}
                updating={updatingId === todo.id}
              />
            ))
          )}

          {/* Add Todo Button */}
          <TouchableOpacity 
            style={styles.addTodoBtn}
            onPress={() => setModalVisible(true)}
          >
            <Ionicons name="add-circle" size={18} color="#FFF" />
            <Text style={styles.addTodoText}>Add New To-Do</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {activeTab === "Budget" && (
        <ScrollView 
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
        >
          <BudgetTab />
        </ScrollView>
      )}

      {activeTab === "Guests" && (
        <ScrollView 
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          contentContainerStyle={styles.scrollContent}
        >
          <GuestsTab />
        </ScrollView>
      )}

      {/* Add Todo Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false);
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New To-Do</Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <View style={styles.modalBody}>
              {/* Title Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Title *</Text>
                <TextInput
                  style={styles.textInput}
                  placeholder="Enter To-do title"
                  placeholderTextColor="#9CA3AF"
                  value={newTodo.title}
                  onChangeText={(text) => setNewTodo(prev => ({ ...prev, title: text }))}
                  maxLength={100}
                />
              </View>

              {/* Description Input */}
              <View style={styles.inputContainer}>
                <Text style={styles.inputLabel}>Description (Optional)</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  placeholder="Enter description"
                  placeholderTextColor="#9CA3AF"
                  value={newTodo.description}
                  onChangeText={(text) => setNewTodo(prev => ({ ...prev, description: text }))}
                  multiline={true}
                  numberOfLines={4}
                  textAlignVertical="top"
                  maxLength={500}
                />
              </View>
            </View>

            {/* Modal Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => {
                  setNewTodo({ title: "", description: "" });
                  setModalVisible(false);
                }}
                disabled={creating}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.saveButton,
                  (!newTodo.title.trim() || creating) && styles.saveButtonDisabled
                ]}
                onPress={handleCreateTodo}
                disabled={!newTodo.title.trim() || creating}
              >
                {creating ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark" size={18} color="#FFF" />
                    <Text style={styles.saveButtonText}>Save</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const TodoCard = ({ todo, getPriorityDisplay, onToggle, updating }) => {
  const isCompleted = todo.status === "completed";
  const priority = getPriorityDisplay(todo.priority_status);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      return "";
    }
  };

  return (
    <View style={styles.taskCard}>
      <View style={styles.taskLeft}>
        <TouchableOpacity 
          onPress={onToggle}
          disabled={updating || isCompleted} // Disable if already completed
          style={styles.toggleButton}
          activeOpacity={0.7}
        >
          {updating ? (
            <ActivityIndicator size="small" color="#341a50" />
          ) : (
            <Ionicons
              name={isCompleted ? "checkmark-circle" : "ellipse-outline"}
              size={20}
              color={isCompleted ? "#22C55E" : "#D1D5DB"}
            />
          )}
        </TouchableOpacity>
        
        <View style={styles.taskContent}>
          <Text style={styles.taskTitle}>
            {todo.title}
          </Text>
          {todo.description && (
            <Text style={styles.taskSub}>{todo.description}</Text>
          )}
          <View style={styles.taskMeta}>
            <Text style={styles.taskDate}>
              Created: {formatDate(todo.createdAt)}
            </Text>
            {todo.updatedAt !== todo.createdAt && (
              <Text style={styles.taskUpdated}>
                • Updated: {formatDate(todo.updatedAt)}
              </Text>
            )}
          </View>
        </View>
      </View>

      <PriorityBadge level={priority} />
    </View>
  );
};

const PriorityBadge = ({ level }) => {
  const colors = {
    High: "#FEE2E2",
    Medium: "#FEF3C7",
    Low: "#ECFDF5",
  };

  const textColors = {
    High: "#DC2626",
    Medium: "#D97706",
    Low: "#059669",
  };

  return (
    <View
      style={[
        styles.priorityBadge,
        { backgroundColor: colors[level] },
      ]}
    >
      <Text
        style={[
          styles.priorityText,
          { color: textColors[level] },
        ]}
      >
        {level}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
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
    justifyContent: "space-between",
    marginBottom: 8,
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

  subHeader: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 12,
  },

  tabsRow: {
    flexDirection: "row",
    padding: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 50,
    marginTop: 8,
  },

  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 10,
  },

  activeTab: {
    backgroundColor: "#341a50",
  },

  tabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  // Scrollable Content
  scrollContent: {
    paddingTop: 200,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
  },

  progressCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F9FAFB",
    marginTop: 16,
    padding: 14,
    borderRadius: 14,
  },

  progressTitle: {
    fontSize: 12,
    color: "#6B7280",
  },

  progressPercent: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111827",
  },

  progressSub: {
    fontSize: 11,
    color: "#9CA3AF",
  },

  circle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },

  circleText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#341a50",
  },

  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 20,
    marginBottom: 16,
  },

  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },

  activeFilter: {
    backgroundColor: "#341a50",
  },

  filterText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#6B7280",
  },

  activeFilterText: {
    color: "#FFFFFF",
  },

  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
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

  taskCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    marginBottom: 10,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },

  taskLeft: {
    flexDirection: "row",
    gap: 10,
    flex: 1,
  },

  toggleButton: {
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 24,
    minHeight: 24,
  },

  taskContent: {
    flex: 1,
  },

  taskTitle: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 2,
    color: "#1F2937",
  },

  taskSub: {
    fontSize: 11,
    color: "#6B7280",
    marginBottom: 4,
  },

  taskMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  taskDate: {
    fontSize: 10,
    color: "#9CA3AF",
  },

  taskUpdated: {
    fontSize: 10,
    color: "#9CA3AF",
    fontStyle: "italic",
  },

  priorityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: 8,
  },

  priorityText: {
    fontSize: 10,
    fontWeight: "700",
  },

  // Add Todo Button Styles
  addTodoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#341a50',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginTop: 20,
    marginBottom: 10,
    shadowColor: "#341a50",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },

  addTodoText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 20,
  },

  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: '100%',
    maxWidth: 400,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    overflow: 'hidden',
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },

  closeButton: {
    padding: 4,
  },

  modalBody: {
    padding: 20,
  },

  inputContainer: {
    marginBottom: 16,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },

  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },

  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },

  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 12,
  },

  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
  },

  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },

  saveButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#341a50',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },

  saveButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },

  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFF',
  },
});

export default EventPlanningScreen;