// BudgetCalculatorScreen.js
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { createUserBudget, deleteUserBudget, listUserBudgets, updateUserBudget } from '../apis/api';
import CustomModal from '../components/CustomModal';

const { width } = Dimensions.get('window');

const BudgetCalculatorScreen = ({ navigation }) => {
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [scrollY, setScrollY] = useState(0);

    // SIMPLE MODAL STATE
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
    const [currentBudget, setCurrentBudget] = useState(null);

    // Form states
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [items, setItems] = useState([
        { id: '1', item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' },
    ]);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        totalEntries: 0
    });

    // Fetch budgets on component mount
    useEffect(() => {
        fetchBudgets();
    }, []);

    // Show toasts
    const showSuccessToast = (message, subtitle = '') => {
        Toast.show({
            type: 'success',
            text1: message,
            text2: subtitle,
            visibilityTime: 3000,
        });
    };

    const showErrorToast = (message, subtitle = '') => {
        Toast.show({
            type: 'error',
            text1: message,
            text2: subtitle,
            visibilityTime: 4000,
        });
    };

    const showInfoToast = (message, subtitle = '') => {
        Toast.show({
            type: 'info',
            text1: message,
            text2: subtitle,
            visibilityTime: 3000,
        });
    };

    // API: Fetch budgets
    const fetchBudgets = async (page = 1) => {
        try {
            setLoading(true);
            setError('');
            const params = { page };
            const response = await listUserBudgets(params);

            if (response.success) {
                setBudgets(response.budgets || []);
                setPagination({
                    page: response.page || 1,
                    totalPages: response.total_pages || 1,
                    totalEntries: response.total_entries || 0
                });
            } else {
                setError(response.message || 'Failed to fetch budgets');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred while fetching budgets');
            console.error('Error fetching budgets:', err);
        } finally {
            setLoading(false);
        }
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
        }).format(amount || 0);
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    // Get status color
    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved': return '#10B981';
            case 'pending': return '#F59E0B';
            case 'draft': return '#3B82F6';
            case 'rejected': return '#EF4444';
            default: return '#6B7280';
        }
    };

    // Get status icon
    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'approved': return 'checkmark-circle';
            case 'pending': return 'time-outline';
            case 'draft': return 'document-text-outline';
            case 'rejected': return 'close-circle';
            default: return 'document-text-outline';
        }
    };

    const handleAddBudget = () => {
        setTitle('');
        setDescription('');
        setItems([{ id: Date.now().toString(), item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }]);
        setCurrentBudget(null);
        setModalMode('add');
        setIsModalVisible(true);

        showInfoToast('Create New Budget', 'Fill in the details to create a new budget');
    };

    const handleEditBudget = (budget) => {
        setTitle(budget.title);
        setDescription(budget.description || '');
        setCurrentBudget(budget);
        setModalMode('edit');

        if (budget.items && budget.items.length > 0) {
            const formattedItems = budget.items.map((item, index) => ({
                id: (index + 1).toString(),
                item_name: item.item_name || '',
                description: item.item_description || item.description || '',
                unit_price: item.unit_price ? item.unit_price.toString() : '',
                quantity: item.quantity ? item.quantity.toString() : '1',
                amount: item.total_price ? item.total_price.toString() : '0'
            }));
            setItems(formattedItems);
        } else {
            setItems([{ id: '1', item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }]);
        }
        setIsModalVisible(true);

        showInfoToast('Edit Budget', `Editing "${budget.title}"`);
    };
    const closeModal = () => {
        setIsModalVisible(false);
    };

    const handleCalculatorItemChange = (index, field, value) => {
        const updatedItems = [...items];
        updatedItems[index][field] = value;

        if (field === 'unit_price' || field === 'quantity') {
            const unitPrice = parseFloat(updatedItems[index].unit_price) || 0;
            const quantity = parseFloat(updatedItems[index].quantity) || 0;
            updatedItems[index].amount = (unitPrice * quantity).toFixed(2);
        }

        setItems(updatedItems);
    };

    const addCalculatorItem = () => {
        setItems([
            ...items,
            { id: Date.now().toString(), item_name: '', description: '', unit_price: '', quantity: '1', amount: '0' }
        ]);
        showInfoToast('Item Added', 'New budget item added');
    };

    const removeCalculatorItem = (index) => {
        if (items.length > 1) {
            const updatedItems = [...items];
            updatedItems.splice(index, 1);
            setItems(updatedItems);
            showInfoToast('Item Removed', 'Budget item removed');
        }
    };

    const calculateSubtotal = () => {
        return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    };

    useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            fetchBudgets();
        });

        return unsubscribe;
    }, [navigation]);
    useEffect(() => {
        fetchBudgets();
    }, []);

    const handleSaveBudget = async () => {
        if (!title.trim()) {
            showErrorToast('Validation Error', 'Please enter a title for your budget');
            return;
        }

        const validItems = items.filter(item =>
            item.item_name.trim() &&
            parseFloat(item.unit_price) > 0 &&
            parseInt(item.quantity) > 0
        );

        if (validItems.length === 0) {
            showErrorToast('Validation Error', 'Please add at least one valid budget item');
            return;
        }

        try {
            setSaving(true);

            const budgetData = {
                title: title,
                description: description || '',
                status: 'draft',
                items: validItems.map(item => ({
                    item_name: item.item_name,
                    item_description: item.description || '',
                    quantity: parseInt(item.quantity),
                    unit_price: parseFloat(item.unit_price),
                    total_price: parseFloat(item.amount)
                }))
            };

            let response;
            if (modalMode === 'edit' && currentBudget) {
                response = await updateUserBudget(currentBudget.id, budgetData);
                if (response.success) {
                    showSuccessToast('Budget Updated', `"${title}" has been updated successfully`);
                } else {
                    showErrorToast('Update Failed', response.message);
                    return;
                }
            } else {
                response = await createUserBudget(budgetData);
                if (response.success) {
                    showSuccessToast('Budget Created', `"${title}" has been created successfully`);
                } else {
                    showErrorToast('Create Failed', response.message);
                    return;
                }
            }
            closeModal();
            await fetchBudgets();

        } catch (err) {
            console.error('Error saving budget:', err);
            showErrorToast('Error', err.response?.data?.message || 'An error occurred');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteBudget = async (budgetId) => {
        try {
            setDeletingId(budgetId);
            const response = await deleteUserBudget(budgetId);

            if (response.success) {
                setBudgets(prev => prev.filter(b => b.id !== budgetId));
                showSuccessToast('Budget deleted successfully');
            } else {
                showErrorToast('Delete Failed', response.message);
            }
        } catch (err) {
            showErrorToast('Error', err.response?.data?.message || 'An error occurred');
        } finally {
            setDeletingId(null);
        }
    };

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    const renderBudgetItem = ({ item }) => {
        const calculateItemsTotal = (items) => {
            if (!items || items.length === 0) return 0;
            return items.reduce((sum, item) => sum + parseFloat(item.total_price || 0), 0);
        };

        const calculateItemsCount = (items) => {
            return items?.length || 0;
        };

        const totalAmount = item.total_amount || calculateItemsTotal(item.items);
        const itemsCount = calculateItemsCount(item.items);

        return (
            <View style={styles.budgetCard}>
                <View style={styles.budgetHeader}>
                    <View style={styles.budgetTitleContainer}>
                        <Text style={styles.budgetTitle} numberOfLines={1}>{item.title}</Text>
                        <View style={styles.budgetMeta}>
                            <Ionicons name="calendar-outline" size={12} color="#6B7280" />
                            <Text style={styles.budgetDate}>{formatDate(item.created_at || item.createdAt)}</Text>
                        </View>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                        <Ionicons name={getStatusIcon(item.status)} size={14} color={getStatusColor(item.status)} />
                        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                            {item.status?.charAt(0).toUpperCase() + item.status?.slice(1) || 'Draft'}
                        </Text>
                    </View>
                </View>

                <Text style={styles.budgetDescription} numberOfLines={2}>
                    {item.description || 'No description provided'}
                </Text>

                <View style={styles.budgetFooter}>
                    <View style={styles.budgetAmount}>
                        <Text style={styles.amountLabel}>Total Amount</Text>
                        <Text style={styles.amountValue}>{formatCurrency(totalAmount)}</Text>
                    </View>

                    <View style={styles.itemCount}>
                        <Ionicons name="list-outline" size={14} color="#6B7280" />
                        <Text style={styles.itemCountText}>{itemsCount} items</Text>
                    </View>
                </View>

                <View style={styles.actionButtons}>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.editButton]}
                        onPress={() => handleEditBudget(item)}
                    >
                        <Ionicons name="create-outline" size={18} color="#3B82F6" />
                        <Text style={[styles.actionButtonText, { color: '#3B82F6' }]}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.actionButton, styles.deleteButton]}
                        onPress={() => handleDeleteBudget(item.id)}
                        disabled={deletingId === item.id}
                    >
                        {deletingId === item.id ? (
                            <ActivityIndicator size="small" color="#EF4444" />
                        ) : (
                            <>
                                <Ionicons name="trash-outline" size={18} color="#EF4444" />
                                <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>
                                    Delete
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    // Render calculator item row
    const renderCalculatorItem = (item, index) => (
        <View key={item.id} style={styles.calculatorRow}>
            <View style={styles.calculatorRowHeader}>
                <View style={styles.rowHeaderLeft}>
                    <View style={styles.itemNumber}>
                        <Text style={styles.itemNumberText}>{index + 1}</Text>
                    </View>
                    <Text style={styles.rowIndex}>Item {index + 1}</Text>
                </View>
                {items.length > 1 && (
                    <TouchableOpacity
                        onPress={() => removeCalculatorItem(index)}
                        style={styles.removeItemButton}
                        disabled={saving}
                    >
                        <Ionicons name="close-circle" size={22} color="#EF4444" />
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.calculatorInputGroup}>
                <Text style={styles.inputLabel}>Item Name *</Text>
                <TextInput
                    style={[styles.calculatorInput, saving && styles.disabledInput]}
                    value={item.item_name}
                    onChangeText={(text) => handleCalculatorItemChange(index, 'item_name', text)}
                    placeholder="Enter item name"
                    placeholderTextColor="#9CA3AF"
                    editable={!saving}
                />
            </View>

            <View style={styles.calculatorInputGroup}>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                    style={[styles.calculatorInput, saving && styles.disabledInput]}
                    value={item.description}
                    onChangeText={(text) => handleCalculatorItemChange(index, 'description', text)}
                    placeholder="Enter description (optional)"
                    placeholderTextColor="#9CA3AF"
                    editable={!saving}
                />
            </View>

            <View style={styles.calculatorRowGrid}>
                <View style={[styles.calculatorInputGroup, { flex: 1, marginRight: 8 }]}>
                    <Text style={styles.inputLabel}>Unit Cost (₹)</Text>
                    <TextInput
                        style={[styles.calculatorInput, styles.currencyInput, saving && styles.disabledInput]}
                        value={item.unit_price}
                        onChangeText={(text) => handleCalculatorItemChange(index, 'unit_price', text)}
                        placeholder="0"
                        keyboardType="numeric"
                        placeholderTextColor="#9CA3AF"
                        editable={!saving}
                    />
                </View>

                <View style={[styles.calculatorInputGroup, { flex: 0.7, marginRight: 8 }]}>
                    <Text style={styles.inputLabel}>Quantity</Text>
                    <TextInput
                        style={[styles.calculatorInput, saving && styles.disabledInput]}
                        value={item.quantity}
                        onChangeText={(text) => handleCalculatorItemChange(index, 'quantity', text)}
                        placeholder="1"
                        keyboardType="numeric"
                        placeholderTextColor="#9CA3AF"
                        editable={!saving}
                    />
                </View>

                <View style={[styles.calculatorInputGroup, { flex: 1 }]}>
                    <Text style={styles.inputLabel}>Amount (₹)</Text>
                    <TextInput
                        style={[styles.calculatorInput, styles.amountInput]}
                        value={parseFloat(item.amount || 0).toFixed(2)}
                        placeholder="0"
                        editable={false}
                        placeholderTextColor="#9CA3AF"
                    />
                </View>
            </View>
        </View>
    );

    if (loading && budgets.length === 0) {
        return (
            <View style={[styles.mainContainer, styles.centerContainer]}>
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={22} color="#111827" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitleCentered}>Budget Plans</Text>
                        <TouchableOpacity style={styles.addButtonPlaceholder}>
                            <View style={styles.placeholder} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#341a50" />
                    <Text style={styles.loadingText}>Loading Budgets...</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.mainContainer}>
            {/* FIXED HEADER */}
            <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#111827" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitleCentered}>Budget Plans</Text>
                    <TouchableOpacity
                        style={styles.addButton}
                        onPress={handleAddBudget}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="add" size={20} color="#FFF" />
                        <Text style={styles.addButtonText}>New</Text>
                    </TouchableOpacity>
                </View>
                {/* <View style={styles.headerSubtitleContainer}>
                    <Text style={styles.headerSubtitle}>{budgets.length} budgets created</Text>
                </View> */}
            </View>

            {/* SCROLLABLE CONTENT */}
            <ScrollView
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                contentContainerStyle={styles.scrollContent}
            >
                {error ? (
                    <View style={styles.errorContainer}>
                        <Ionicons name="alert-circle" size={20} color="#EF4444" />
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : null}

                <View style={styles.section}>
                    {budgets.length === 0 ? (
                        <View style={styles.emptyState}>
                            <View style={styles.emptyStateIcon}>
                                <Ionicons name="calculator-outline" size={48} color="#D1D5DB" />
                            </View>
                            <Text style={styles.emptyStateTitle}>No Budgets Found</Text>
                            <Text style={styles.emptyStateText}>
                                Start by creating your first budget plan!
                            </Text>
                            <TouchableOpacity
                                style={styles.emptyStateButton}
                                onPress={handleAddBudget}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="add" size={18} color="#FFF" />
                                <Text style={styles.emptyStateButtonText}>Create Budget</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        budgets.map((item) => renderBudgetItem({ item }))
                    )}
                </View>
            </ScrollView>

            <CustomModal
                visible={isModalVisible}
                onClose={closeModal}
                title={modalMode === 'edit' ? 'Edit Budget' : 'Budget Calculator'}
                isEditing={modalMode === 'edit'}
            >
                {/* Remove the ScrollView wrapper since CustomModal now handles it */}
                <View style={styles.modalContent}>
                    {/* Title and Description */}
                    <View style={styles.modalSection}>
                        <View style={styles.inputGroup}>
                            <Text style={styles.inputLabel}>Budget Title *</Text>
                            <TextInput
                                style={styles.modalInput}
                                value={title}
                                onChangeText={setTitle}
                                placeholder="e.g., Wedding Budget, Corporate Event"
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>

                        <View style={[styles.inputGroup, { marginTop: 16 }]}>
                            <Text style={styles.inputLabel}>Description (Optional)</Text>
                            <TextInput
                                style={[styles.modalInput, styles.textArea]}
                                value={description}
                                onChangeText={setDescription}
                                placeholder="Enter budget description..."
                                multiline
                                numberOfLines={3}
                                placeholderTextColor="#9CA3AF"
                            />
                        </View>
                    </View>

                    {/* Items List */}
                    <View style={styles.modalSection}>
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>Budget Items</Text>
                            <TouchableOpacity
                                style={styles.addItemButton}
                                onPress={addCalculatorItem}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="add-circle" size={20} color="#6C63FF" />
                                <Text style={styles.addItemText}>Add Item</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.sectionSubtitle}>
                            Add individual items with their costs
                        </Text>

                        {items.map((item, index) => renderCalculatorItem(item, index))}
                    </View>

                    {/* Totals */}
                    <View style={styles.modalSection}>
                        <View style={styles.totalContainer}>
                            <View style={styles.totalRow}>
                                <Text style={styles.totalLabel}>Subtotal:</Text>
                                <Text style={styles.totalValue}>
                                    ₹{calculateSubtotal().toFixed(2)}
                                </Text>
                            </View>
                            <View style={[styles.totalRow, styles.grandTotalRow]}>
                                <Text style={styles.grandTotalLabel}>Grand Total:</Text>
                                <Text style={styles.grandTotalValue}>
                                    ₹{calculateSubtotal().toFixed(2)}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Action Buttons - Fixed at bottom */}
                    <View style={styles.modalFooter}>
                        <TouchableOpacity
                            style={[styles.modalButton, styles.cancelButton]}
                            onPress={closeModal}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.cancelButtonText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.modalButton, styles.saveButton, (!title.trim() || saving) && styles.saveButtonDisabled]}
                            onPress={handleSaveBudget}
                            disabled={!title.trim() || saving}
                            activeOpacity={0.7}
                        >
                            {saving ? (
                                <ActivityIndicator size="small" color="#FFF" />
                            ) : (
                                <>
                                    <Ionicons
                                        name={modalMode === 'edit' ? "checkmark-circle" : "save-outline"}
                                        size={18}
                                        color="#FFF"
                                    />
                                    <Text style={styles.saveButtonText}>
                                        {modalMode === 'edit' ? 'Update Budget' : 'Save Budget'}
                                    </Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </CustomModal>
        </View>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    centerContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: '#6B7280',
    },
    
    // Fixed Header Styles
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    backButton: {
        width: 40,
    },

    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#341a50',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        shadowColor: '#341a50',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },

    addButtonPlaceholder: {
        width: 80,
    },

    placeholder: {
        width: 40,
    },

    addButtonText: {
        color: '#FFF',
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 4,
    },

    headerTitleCentered: {
        flex: 1,
        textAlign: "center",
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },

    headerSubtitleContainer: {
        alignItems: 'center',
        marginTop: 8,
    },

    headerSubtitle: {
        fontSize: 12,
        color: '#6B7280',
    },

    // Scrollable Content
    scrollContent: {
        paddingTop: 160, // Height of fixed header (80 + paddingBottom 12 + subtitle spacing)
        paddingHorizontal: 16,
        paddingBottom: 24,
        flexGrow: 1,
    },

    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: 8,
        padding: 12,
        marginTop: 16,
    },
    errorText: {
        color: '#EF4444',
        fontSize: 14,
        marginLeft: 8,
        flex: 1,
    },
    section: {
        marginTop: 0,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1F2937',
    },
    viewAllButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    viewAllText: {
        color: '#341a50',
        fontSize: 14,
        fontWeight: '600',
        marginRight: 4,
    },
    budgetList: {
        paddingTop: 0,
    },
    budgetCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 14,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    budgetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    budgetTitleContainer: {
        flex: 1,
        marginRight: 12,
    },
    budgetTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1F2937',
    },
    budgetMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 4,
    },
    budgetDate: {
        fontSize: 11,
        color: '#6B7280',
        marginLeft: 4,
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    statusText: {
        fontSize: 10,
        fontWeight: '600',
        marginLeft: 4,
    },
    budgetDescription: {
        fontSize: 12,
        color: '#6B7280',
        lineHeight: 20,
        marginBottom: 12,
    },
    budgetFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    budgetAmount: {
        flex: 1,
    },
    amountLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 2,
    },
    amountValue: {
        fontSize: 12,
        fontWeight: '700',
        color: '#1F2937',
    },
    itemCount: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    itemCountText: {
        fontSize: 10,
        color: '#6B7280',
        marginLeft: 4,
        fontWeight: '500',
    },
    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingTop: 12,
        marginTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    actionButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
        borderRadius: 8,
        marginHorizontal: 4,
    },
    editButton: {
        backgroundColor: '#EFF6FF',
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    deleteButton: {
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    actionButtonText: {
        fontSize: 13,
        fontWeight: '600',
        marginLeft: 4,
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20,
        backgroundColor: '#FFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F3F4F6',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        marginTop: 20,
    },
    emptyStateIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F9FAFB',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    emptyStateTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
        marginBottom: 8,
    },
    emptyStateText: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
        lineHeight: 20,
    },
    emptyStateButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#341a50',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
        shadowColor: '#341a50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    emptyStateButtonText: {
        color: '#FFF',
        fontSize: 15,
        fontWeight: '600',
        marginLeft: 8,
    },
    paginationContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    pageInfo: {
        flex: 1,
    },
    pageInfoText: {
        fontSize: 14,
        color: '#6B7280',
    },
    pageButtons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pageButton: {
        padding: 8,
        marginLeft: 8,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    pageButtonDisabled: {
        opacity: 0.5,
    },
    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        flex: 1,
    },

    modalHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    modalTitleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1F2937',
        marginLeft: 8,

    },
    modalCloseButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#F3F4F6',
    },
    modalScroll: {
        flex: 1,
    },
    modalScrollContent: {
        paddingBottom: 40,
    },
    modalSection: {
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
        color: '#1F2937',
        backgroundColor: '#FFF',
    },

    textArea: {
        minHeight: 80,
        textAlignVertical: 'top',
        paddingTop: 12,
    },
    disabledInput: {
        backgroundColor: '#F3F4F6',
        color: '#9CA3AF',
    },
    sectionSubtitle: {
        fontSize: 13,
        color: '#6B7280',
        marginBottom: 16,
    },
    addItemButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
    },
    addItemText: {
        color: '#6C63FF',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 6,
    },

    requiredStar: {
        color: '#EF4444',
    },
    calculatorRow: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    modalFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 20,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
        backgroundColor: '#FFF',
        marginTop: 20,
    },
    calculatorRowHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    rowHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    itemNumber: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#341a50',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    itemNumberText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '600',
    },
    rowIndex: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    removeItemButton: {
        padding: 4,
    },
    inputGroup: {
        marginBottom: 16,
    },
    inputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
    },
    calculatorInputGroup: {
        marginBottom: 12,
    },
    calculatorInput: {
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#1F2937',
        backgroundColor: '#FFF',
    },
    currencyInput: {
        paddingLeft: 40,
    },
    amountInput: {
        backgroundColor: '#F3F4F6',
        color: '#1F2937',
    },
    calculatorRowGrid: {
        flexDirection: 'row',
    },
    totalContainer: {
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
    },
    totalLabel: {
        fontSize: 16,
        color: '#6B7280',
    },
    totalValue: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    grandTotalRow: {
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
        marginTop: 8,
        paddingTop: 12,
    },
    grandTotalLabel: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    grandTotalValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#341a50',
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 24,
        paddingTop: 20,
        paddingHorizontal: 20,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    modalButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    cancelButton: {
        backgroundColor: '#F3F4F6',
        marginRight: 12,
    },
    cancelButtonText: {
        color: '#6B7280',
        fontSize: 14,
        fontWeight: '600',
    },
    saveButton: {
        backgroundColor: '#341a50',
        marginLeft: 12,
        shadowColor: '#341a50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    saveButtonDisabled: {
        backgroundColor: '#D1D5DB',
        shadowColor: '#9CA3AF',
    },
    saveButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '600',
        marginLeft: 8,
    },
});

export default BudgetCalculatorScreen;