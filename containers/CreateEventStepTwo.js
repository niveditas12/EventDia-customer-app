import { Ionicons } from "@expo/vector-icons";
// Remove DateTimePicker import since we're not using it anymore
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Toast from 'react-native-toast-message';
import { getCategories, getLocations, getMarketplaceListings, submitEventPlanning } from "../apis/api";

const CreateEventStepOne = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    userType: '',
    eventName: '',
    eventType: '',
    eventDate: new Date(),
    guestCount: '',
    budget: '',
    location: '',
    specialRequirements: '',
    vendorCategories: [],
    otherServicesDetails: '',
    preferredVendors: [],
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    contactCompany: ''
  });
  
  // Add a string representation of date for the input
  const [dateInput, setDateInput] = useState('');
  
  const [locations, setLocations] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(false);
  // Remove showDatePicker state since we're not using the picker
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [showOtherServices, setShowOtherServices] = useState(false);
  const [vendorsLoading, setVendorsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal states for dropdowns
  const [showEventTypeModal, setShowEventTypeModal] = useState(false);
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);

  // State for dynamic data
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [allVendors, setAllVendors] = useState([]);

  // Initialize date input when component mounts
  useEffect(() => {
    // Format current date as YYYY-MM-DD for the input
    const today = new Date();
    const formattedDate = formatDateForInput(today);
    setDateInput(formattedDate);
    setFormData(prev => ({ ...prev, eventDate: today }));
  }, []);

  // Format date to YYYY-MM-DD for input field
  const formatDateForInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Parse date string to Date object
  const parseDateInput = (dateString) => {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  // Handle date input change
  const handleDateInputChange = (text) => {
    setDateInput(text);
    
    // Only update formData if date is valid
    if (isValidDate(text)) {
      const parsedDate = parseDateInput(text);
      setFormData(prev => ({ ...prev, eventDate: parsedDate }));
    }
  };

  // Validate date format (YYYY-MM-DD)
  const isValidDate = (dateString) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(dateString)) return false;
    
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    
    return date.getFullYear() === year && 
           date.getMonth() === month - 1 && 
           date.getDate() === day;
  };

  const budgetRanges = [
    { value: "500000", label: "Under ₹5 Lacs" },
    { value: "500000-1000000", label: "₹5 Lacs - ₹10 Lacs" },
    { value: "1000000-2500000", label: "₹10 Lacs - ₹25 Lacs" },
    { value: "2500000-5000000", label: "₹25 Lacs - ₹50 Lacs" },
    { value: "5000000-10000000", label: "₹50 Lacs - ₹1 Cr" },
    { value: "10000000-50000000", label: "₹1 Cr - ₹5 Crs" },
    { value: "50000000+", label: "₹5 Crs+" },
  ];

  const eventTypes = [
    { value: "wedding", label: "Wedding" },
    { value: "corporate-event", label: "Corporate Event" },
    { value: "birthday-party", label: "Birthday Party" },
    { value: "anniversary", label: "Anniversary" },
    { value: "conference", label: "Conference" },
    { value: "exhibition", label: "Exhibition" },
    { value: "social-gathering", label: "Social Gathering" },
    { value: "engagement", label: "Engagement" },
    { value: "baby-shower", label: "Baby Shower" },
    { value: "reunion", label: "Reunion" },
    { value: "product-launch", label: "Product Launch" },
    { value: "seminar", label: "Seminar" },
    { value: "workshop", label: "Workshop" },
    { value: "fashion-show", label: "Fashion Show" },
    { value: "charity-event", label: "Charity Event" },
    { value: "award-ceremony", label: "Award Ceremony" },
    { value: "sangeet", label: "Sangeet" },
    { value: "mehndi", label: "Mehndi" },
    { value: "haldi", label: "Haldi" },
    { value: "reception", label: "Reception" },
  ].sort((a, b) => b.label.localeCompare(a.label));

  useEffect(() => {
    if (currentStep === 2) {
      fetchAllCategories();
    }
    if (currentStep === 3) {
      fetchAllVendors();
    }
  }, [currentStep]);

  const fetchLocations = async () => {
    try {
      setLoadingLocations(true);
      const response = await getLocations();

      if (response.success && response.data && response.data.items) {
        const transformedLocations = response.data.items.map(location => ({
          id: location.id.toString(),
          title: location.title,
          value: location.id.toString(),
          label: location.title
        }));

        setLocations(transformedLocations);
      } else {
        setLocations([]);
        Alert.alert("Error", "Failed to load locations");
      }
    } catch (error) {
      console.error("Error fetching locations:", error);
      Alert.alert("Error", "Failed to load locations. Please try again.");
      setLocations([]);
    } finally {
      setLoadingLocations(false);
    }
  };

  useEffect(() => {
    fetchLocations();
    if (currentStep === 2) {
      fetchAllCategories();
    }
    if (currentStep === 3) {
      fetchAllVendors();
    }
  }, [currentStep]);

  const fetchAllCategories = async () => {
    try {
      setLoadingCategories(true);
      const response = await getCategories();

      if (response.success && response.data && response.data.items) {
        const transformedCategories = response.data.items.map(category => ({
          id: category.id.toString(),
          title: category.title,
          icon: getCategoryIcon(category.title),
          slug: category.slug,
          image: category.image,
          subcategories: category.subcategories || [],
          is_popular: category.is_popular
        }));

        setCategories(transformedCategories);
        setAllCategories(transformedCategories);
      } else {
        setCategories([]);
        setAllCategories([]);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      Alert.alert("Error", "Failed to load categories. Please try again.");
      setCategories([]);
      setAllCategories([]);
    } finally {
      setLoadingCategories(false);
    }
  };

  const fetchAllVendors = async () => {
    try {
      setVendorsLoading(true);
      const response = await getMarketplaceListings();

      if (response.status && response.items) {
        const transformedVendors = response.items.map(vendor => ({
          id: vendor.id,
          user: {
            id: vendor.user.id,
            name: vendor.user?.bussness_name || vendor.user?.name || "Unknown Vendor"
          },
          category: vendor.category_ids ? vendor.category_ids.toString() : "",
          rating: vendor.avgRating || 4.0,
          title: vendor.title || "",
          short_description: vendor.short_description || "",
          feature_image_url: vendor.feature_image_url || getDefaultVendorImage(vendor.category_ids),
          starting_price: vendor.starting_price || 0,
          location: vendor.location?.title || "Unknown Location",
          tags: vendor.tags || [],
          capacity: vendor.capacity || 0,
          originalData: vendor
        }));

        setVendors(transformedVendors);
        setAllVendors(transformedVendors);
      } else {
        setVendors([]);
        setAllVendors([]);
      }
    } catch (error) {
      console.error("Error fetching vendors:", error);
      Alert.alert("Error", "Failed to load vendors. Please try again.");
      setVendors([]);
      setAllVendors([]);
    } finally {
      setVendorsLoading(false);
    }
  };

  const getDefaultVendorImage = (categoryId) => {
    const imageMap = {
      "1": "https://images.unsplash.com/photo-1511379938547-c1f69419868d",
      "2": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3",
      "3": "https://images.unsplash.com/photo-1554048612-b6a482bc67e5",
      "4": "https://images.unsplash.com/photo-1555244162-803834f70033",
      "5": "https://images.unsplash.com/photo-1519167758481-83f550bb49b3",
      "6": "https://images.unsplash.com/photo-1505236858219-8359eb29e329",
      "7": "https://images.unsplash.com/photo-1566073771259-6a8506099945",
      "8": "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
      "9": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622",
      "10": "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3"
    };
    return imageMap[categoryId] || "https://images.unsplash.com/photo-1551218808-94e220e084d2";
  };

  const getCategoryIcon = (categoryName) => {
    const iconMap = {
      "Entertainment & Performers": "game-controller-outline",
      "Decor & Design": "color-palette-outline",
      "Photography & Videography": "camera-outline",
      "Food & Beverages": "restaurant-outline",
      "Venues & Spaces": "business-outline",
      "Production & Technical": "construct-outline",
      "Hospitality & Guest Services": "people-outline",
      "Fashion & Beauty": "cut-outline",
      "Event Planning & Management": "calendar-check-outline",
      "Fun & Activities": "happy-outline",
    };

    return iconMap[categoryName] || "ellipsis-horizontal-outline";
  };

  const getAllSubcategories = () => {
    let allSubs = [];
    categories.forEach(category => {
      if (category.subcategories && category.subcategories.length > 0) {
        category.subcategories.forEach(sub => {
          allSubs.push({
            id: sub.id.toString(),
            title: sub.title,
            parentId: category.id,
            parentTitle: category.title,
            icon: category.icon
          });
        });
      }
    });
    return allSubs;
  };

  useEffect(() => {
    setShowOtherServices(selectedCategories.includes('other'));
  }, [selectedCategories]);

  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const validateStep = (step) => {
    let isValid = true;

    switch (step) {
      case 0:
        if (!formData.userType) {
          Alert.alert("Validation", "Please select a user type");
          isValid = false;
        }
        break;
      case 1:
        if (!formData.eventType || !formData.guestCount || !formData.budget || !formData.location) {
          Alert.alert("Validation", "Please fill all required fields");
          isValid = false;
        }
        // Validate date
        if (!isValidDate(dateInput)) {
          Alert.alert("Validation", "Please enter a valid date in YYYY-MM-DD format");
          isValid = false;
        }
        break;
      case 2:
        if (selectedCategories.length === 0) {
          Alert.alert("Validation", "Please select at least one vendor category");
          isValid = false;
        }
        break;
      case 3:
        if (selectedVendors.length === 0) {
          Alert.alert("Validation", "Please select at least one vendor");
          isValid = false;
        }
        break;
      case 4:
        if (!formData.contactName || !formData.contactEmail || !formData.contactPhone) {
          Alert.alert("Validation", "Please fill all contact information");
          isValid = false;
        }
        break;
      default:
        break;
    }
    return isValid;
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Remove handleDateChange function since we're not using DateTimePicker

  const handleCategoryToggle = (categoryId) => {
    setSelectedCategories(prev => {
      let newCategories;
      if (prev.includes(categoryId)) {
        newCategories = prev.filter(c => c !== categoryId);
      } else {
        newCategories = [...prev, categoryId];
      }
      setFormData(prevData => ({ ...prevData, vendorCategories: newCategories }));
      return newCategories;
    });
  };

  const handleVendorToggle = (vendor) => {
    setSelectedVendors((prev) => {
      const isSelected = prev.some(v => v.id === vendor.id);

      let newVendors;
      if (isSelected) {
        newVendors = prev.filter(v => v.id !== vendor.id);
      } else {
        newVendors = [...prev, vendor];
      }

      setFormData(prevData => ({
        ...prevData,
        preferredVendors: newVendors
          .map(v => Number(v.user?.id))
          .filter(Boolean)
      }));

      return newVendors;
    });
  };

  const filteredVendors = () => {
    if (selectedTab === 'all') {
      return vendors;
    } else if (selectedTab === 'main') {
      return vendors.filter(vendor =>
        selectedCategories.includes(vendor.category) ||
        selectedCategories.some(catId => {
          const category = categories.find(c => c.id === catId);
          return category?.subcategories?.some(sub => sub.id.toString() === vendor.category);
        })
      );
    } else {
      const isMainCategory = categories.some(cat => cat.id === selectedTab);
      if (isMainCategory) {
        const category = categories.find(cat => cat.id === selectedTab);
        const subcategoryIds = category?.subcategories?.map(sub => sub.id.toString()) || [];
        return vendors.filter(vendor =>
          vendor.category === selectedTab ||
          subcategoryIds.includes(vendor.category)
        );
      } else {
        return vendors.filter(vendor => vendor.category === selectedTab);
      }
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(4)) {
      return;
    }

    setIsSubmitting(true);

    try {
      const submissionData = {
        user_type: formData.userType,
        event_name: formData.eventName || '',
        event_type: formData.eventType,
        event_date: formData.eventDate.toISOString().split('T')[0],
        guest_count: parseInt(formData.guestCount) || 0,
        budget: formData.budget,
        location: formData.location,
        special_requirements: formData.specialRequirements || '',
        vendor_categories: selectedCategories.map(cat =>
          cat === 'other' ? 'other' : parseInt(cat)
        ),
        other_services_details: formData.otherServicesDetails || '',
        preferred_vendors: selectedVendors
          .map(v => {
            const userId = parseInt(v.user?.id);
            return Number.isInteger(userId) && userId > 0 ? userId : null;
          })
          .filter(id => id !== null),
        contact_name: formData.contactName,
        contact_email: formData.contactEmail,
        contact_phone: formData.contactPhone,
        contact_company: formData.contactCompany || ''
      };

      const response = await submitEventPlanning(submissionData);

      if (response.success === true || response.status === true || response.status === 200 || response.status === 201) {

        Toast.show({
          type: 'success',
          text1: 'Success!',
          text2: response.message || 'Thank you for your event planning request! We will contact you soon.'
        });

        setCurrentStep(0);
        setFormData({
          userType: '',
          eventName: '',
          eventType: '',
          eventDate: new Date(),
          guestCount: '',
          budget: '',
          location: '',
          specialRequirements: '',
          vendorCategories: [],
          otherServicesDetails: '',
          preferredVendors: [],
          contactName: '',
          contactEmail: '',
          contactPhone: '',
          contactCompany: ''
        });
        setSelectedCategories([]);
        setSelectedVendors([]);
        // Reset date input
        const today = new Date();
        setDateInput(formatDateForInput(today));

        setTimeout(() => {
          navigation.goBack();
        }, 3000);
      } else {
        const errorMessage = response.message || response.error || 'Failed to submit event. Please try again.';
        Toast.show({
          type: 'error',
          text1: 'Submission Failed',
          text2: errorMessage
        });
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error submitting event:', {
        error: error.message,
        response: error.response?.data,
        status: error.response?.status
      });

      let errorMessage = 'Sorry, there was an error submitting your event request. Please try again.';

      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }

      Toast.show({
        type: 'error',
        text1: 'Submission Failed',
        text2: errorMessage
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Render Dropdown Modal
  const renderDropdownModal = (title, data, selectedValue, onSelect, visible, setVisible) => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={() => setVisible(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>
            <TouchableOpacity onPress={() => setVisible(false)}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={data}
            keyExtractor={(item) => item.value || item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.modalItem,
                  (selectedValue === (item.value || item.id)) && styles.modalItemSelected,
                  item.id === 'empty' && styles.modalItemDisabled
                ]}
                onPress={() => {
                  if (item.id !== 'empty') {
                    onSelect(item.value || item.id);
                    setVisible(false);
                  }
                }}
                disabled={item.id === 'empty'}
              >
                <Text style={[
                  styles.modalItemText,
                  (selectedValue === (item.value || item.id)) && styles.modalItemTextSelected,
                  item.id === 'empty' && styles.modalItemTextDisabled
                ]}>
                  {item.label || item.title}
                </Text>
                {selectedValue === (item.value || item.id) && (
                  <Ionicons name="checkmark" size={20} color="#341a50" />
                )}
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.modalSeparator} />}
          />
        </View>
      </View>
    </Modal>
  );

  const renderUserTypeStep = () => (
    <ScrollView style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Welcome to Eventdia Event Planning</Text>
      <Text style={styles.stepSubtitle}>
        Our event planning services are designed to make your special occasions unforgettable.
        Please select your user type to get started with personalized event planning.
      </Text>

      <View style={styles.userTypeContainer}>
        <TouchableOpacity
          style={[styles.userTypeOption, formData.userType === 'individual' && styles.userTypeSelected]}
          onPress={() => handleInputChange('userType', 'individual')}
        >
          <Ionicons name="person-outline" size={32} color={formData.userType === 'individual' ? "#341a50" : "#666"} />
          <Text style={styles.userTypeTitle}>Individual</Text>
          <Text style={styles.userTypeDescription}>
            Planning your special moments like weddings, birthdays, and anniversaries
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.userTypeOption, formData.userType === 'corporate' && styles.userTypeSelected]}
          onPress={() => handleInputChange('userType', 'corporate')}
        >
          <Ionicons name="business-outline" size={32} color={formData.userType === 'corporate' ? "#341a50" : "#666"} />
          <Text style={styles.userTypeTitle}>Corporate</Text>
          <Text style={styles.userTypeDescription}>
            Organising business events, conferences, or product launches.
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.userTypeOption, formData.userType === 'event-planner' && styles.userTypeSelected]}
          onPress={() => handleInputChange('userType', 'event-planner')}
        >
          <Ionicons name="calendar-sharp" size={32} color={formData.userType === 'event-planner' ? "#341a50" : "#666"} />
          <Text style={styles.userTypeTitle}>Event Planner</Text>
          <Text style={styles.userTypeDescription}>
            Professional event organisers seeking vendor partnerships.
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderEventDetailsStep = () => (
    <ScrollView style={styles.stepContainer}>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Event Type *</Text>
        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => setShowEventTypeModal(true)}
        >
          <Text style={formData.eventType ? styles.dropdownText : styles.placeholderText}>
            {eventTypes.find(et => et.value === formData.eventType)?.label || "Select Event Type"}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.row}>
        <View style={[styles.formGroup, { flex: 1 }]}>
          <Text style={styles.label}>Event Dates *</Text>
          <View style={styles.inputWithIcon}>
            <Ionicons name="calendar-outline" size={20} color="#666" />
            <TextInput
              style={[styles.input, styles.dateInput]}
              placeholder="YYYY-MM-DD"
              value={dateInput}
              onChangeText={handleDateInputChange}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
          </View>
          {dateInput && !isValidDate(dateInput) && (
            <Text style={styles.errorText}>Please use YYYY-MM-DD format</Text>
          )}
        </View>

        <View style={[styles.formGroup, { flex: 1, marginLeft: 12 }]}>
          <Text style={styles.label}>Number of Guests *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., 350"
            keyboardType="numeric"
            value={formData.guestCount}
            onChangeText={(text) => handleInputChange('guestCount', text)}
          />
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Budget Range *</Text>
        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => setShowBudgetModal(true)}
        >
          <Text style={formData.budget ? styles.dropdownText : styles.placeholderText}>
            {budgetRanges.find(b => b.value === formData.budget)?.label || "Select Budget Range"}
          </Text>
          <Ionicons name="chevron-down" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Event Location *</Text>
        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => !loadingLocations && setShowLocationModal(true)}
          disabled={loadingLocations}
        >
          {loadingLocations ? (
            <Text style={styles.placeholderText}>Loading locations...</Text>
          ) : (
            <Text style={formData.location ? styles.dropdownText : styles.placeholderText}>
              {locations.find(l => l.id === formData.location)?.title || "Select Location"}
            </Text>
          )}
          {loadingLocations ? (
            <ActivityIndicator size="small" color="#666" />
          ) : (
            <Ionicons name="chevron-down" size={20} color="#666" />
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Special Requirements</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Any special requirements or preferences for your event"
          multiline
          numberOfLines={3}
          value={formData.specialRequirements}
          onChangeText={(text) => handleInputChange('specialRequirements', text)}
        />
      </View>

      {/* Dropdown Modals */}
      {renderDropdownModal(
        "Select Event Type",
        eventTypes,
        formData.eventType,
        (value) => handleInputChange('eventType', value),
        showEventTypeModal,
        setShowEventTypeModal
      )}

      {renderDropdownModal(
        "Select Budget Range",
        budgetRanges,
        formData.budget,
        (value) => handleInputChange('budget', value),
        showBudgetModal,
        setShowBudgetModal
      )}

      {renderDropdownModal(
        "Select Location",
        locations.length > 0 ? locations : [{ id: 'empty', title: 'No locations available', value: '' }],
        formData.location,
        (value) => value && handleInputChange('location', value),
        showLocationModal,
        setShowLocationModal
      )}
    </ScrollView>
  );

  // Update the formatDate function call in review step to handle invalid dates
  const renderReviewStep = () => {
    // Helper function to safely format date
    const safeFormatDate = (date) => {
      try {
        if (date instanceof Date && !isNaN(date)) {
          return formatDate(date);
        }
        return dateInput || '-';
      } catch (error) {
        return dateInput || '-';
      }
    };

    return (
      <ScrollView style={styles.stepContainer}>
        <Text style={styles.stepSubtitle}>Please review your event details before submitting.</Text>

        {/* Event Information */}
        <View style={styles.reviewSection}>
          <Text style={styles.sectionTitle}>Event Information</Text>

          <View style={styles.reviewGrid}>
            <View style={styles.reviewCard}>
              <Text style={styles.reviewLabel}>Event Type</Text>
              <Text style={styles.reviewValue}>
                {eventTypes.find(et => et.value === formData.eventType)?.label || '-'}
              </Text>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.reviewLabel}>Event Date</Text>
              <Text style={styles.reviewValue}>{safeFormatDate(formData.eventDate)}</Text>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.reviewLabel}>Number of Guests</Text>
              <Text style={styles.reviewValue}>{formData.guestCount || '-'}</Text>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.reviewLabel}>Budget Range</Text>
              <Text style={styles.reviewValue}>
                {budgetRanges.find(b => b.value === formData.budget)?.label || '-'}
              </Text>
            </View>

            <View style={styles.reviewCard}>
              <Text style={styles.reviewLabel}>Location</Text>
              <Text style={styles.reviewValue}>
                {locations.find(l => l.id === formData.location)?.title || '-'}
              </Text>
            </View>
          </View>

          {/* Special Requirements */}
          {formData.specialRequirements && (
            <View style={styles.reviewCardFull}>
              <Text style={styles.reviewLabel}>Special Requirements</Text>
              <Text style={styles.reviewValue}>{formData.specialRequirements}</Text>
            </View>
          )}

          {/* Vendor Categories */}
          <Text style={styles.sectionTitle}>Vendor Categories</Text>
          <View style={styles.chipsContainer}>
            {selectedCategories.length > 0 ? (
              selectedCategories.map(categoryId => {
                if (categoryId === 'other') {
                  return (
                    <View key="other" style={styles.chip}>
                      <Text style={styles.chipText}>Other Services</Text>
                    </View>
                  );
                }

                const category = categories.find(c => c.id === categoryId);
                return (
                  <View key={categoryId} style={styles.chip}>
                    <Text style={styles.chipText}>{category?.title || 'Unknown'}</Text>
                  </View>
                );
              })
            ) : (
              <Text style={styles.emptyText}>No categories selected</Text>
            )}
          </View>

          {/* Preferred Vendors */}
          <Text style={styles.sectionTitle}>Preferred Vendors</Text>
          <View style={styles.chipsContainer}>
            {selectedVendors.length > 0 ? (
              selectedVendors.map(vendor => (
                <View key={vendor.user?.id || vendor.id} style={styles.chip}>
                  <Text style={styles.chipText}>{vendor.user?.name}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No vendors selected</Text>
            )}
          </View>
        </View>

        {/* Contact Information */}
        <View style={styles.reviewSection}>
          <Text style={styles.sectionTitle}>Contact Information</Text>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full name"
              value={formData.contactName}
              onChangeText={(text) => handleInputChange('contactName', text)}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Email Address *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              keyboardType="email-address"
              value={formData.contactEmail}
              onChangeText={(text) => handleInputChange('contactEmail', text)}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>Phone Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your phone number"
                keyboardType="phone-pad"
                value={formData.contactPhone}
                onChangeText={(text) => handleInputChange('contactPhone', text)}
              />
            </View>

            <View style={[styles.formGroup, { flex: 1, marginLeft: 12 }]}>
              <Text style={styles.label}>Company (Optional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Your company name"
                value={formData.contactCompany}
                onChangeText={(text) => handleInputChange('contactCompany', text)}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    );
  };

  // Keep other step functions (renderVendorCategoriesStep, renderPreferredVendorsStep) unchanged
  // ... [Previous code for other steps remains the same]

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return renderUserTypeStep();
      case 1:
        return renderEventDetailsStep();
      case 2:
        return renderVendorCategoriesStep();
      case 3:
        return renderPreferredVendorsStep();
      case 4:
        return renderReviewStep();
      default:
        return renderUserTypeStep();
    }
  };

  const stepTitles = [
    "User Type",
    "Event Details",
    "Vendor Categories",
    "Preferred Vendors",
    "Review & Submit"
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Event</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <Text style={styles.stepText}>Step {currentStep + 1} of 5</Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentStep + 1) / 5) * 100}%` }
            ]}
          />
        </View>
        <Text style={styles.stepTitle}>{stepTitles[currentStep]}</Text>
      </View>

      {/* Step Content */}
      <View style={styles.contentContainer}>
        {renderStep()}
      </View>

      {/* Navigation Buttons */}
      <View style={styles.bottomContainer}>
        <View style={styles.buttonRow}>
          {currentStep > 0 && (
            <TouchableOpacity
              style={styles.prevButton}
              onPress={handlePrevStep}
              disabled={isSubmitting}
            >
              <Ionicons name="arrow-back" size={18} color="#341a50" />
              <Text style={styles.prevButtonText}>Previous</Text>
            </TouchableOpacity>
          )}

          {currentStep < 4 ? (
            <TouchableOpacity
              style={styles.nextButton}
              onPress={handleNextStep}
              disabled={isSubmitting}
            >
              <Text style={styles.nextButtonText}>Next</Text>
              <Ionicons name="arrow-forward" size={18} color="#fff" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.nextButton, isSubmitting && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.nextButtonText}>Submit Request</Text>
                  <Ionicons name="send" size={18} color="#fff" />
                </>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>
      <Toast />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  stepText: {
    fontSize: 12,
    color: "#666",
    marginBottom: 4,
  },
  progressBar: {
    height: 4,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#341a50",
    borderRadius: 4,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  contentContainer: {
    flex: 1,
  },
  stepContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  stepSubtitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F6F7F9",
    borderRadius: 10,
    padding: 14,
    fontSize: 14,
    color: "#000",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dropdown: {
    backgroundColor: "#F6F7F9",
    borderRadius: 10,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dropdownText: {
    fontSize: 14,
    color: "#000",
  },
  placeholderText: {
    fontSize: 14,
    color: "#9CA3AF",
  },
  row: {
    flexDirection: "row",
  },
  inputWithIcon: {
    backgroundColor: "#F6F7F9",
    borderRadius: 10,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  inputText: {
    fontSize: 14,
    color: "#000",
    marginLeft: 8,
  },
  // User Type Styles
  userTypeContainer: {
    gap: 12,
  },
  userTypeOption: {
    backgroundColor: "#F6F7F9",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  userTypeSelected: {
    backgroundColor: "#F9F5FF",
    borderColor: "#341a50",
  },
  userTypeTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginTop: 12,
    marginBottom: 4,
  },
  userTypeDescription: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  // Categories Styles
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  categoryCard: {
    width: "30%",
    backgroundColor: "#F6F7F9",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    minHeight: 100,
  },
  categoryCardSelected: {
    backgroundColor: "#F9F5FF",
    borderColor: "#341a50",
  },
  categoryImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 8,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  categoryIconSelected: {
    backgroundColor: "#ECFEF9",
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#374151",
    textAlign: "center",
  },
  categoryTextSelected: {
    color: "#341a50",
    fontWeight: "600",
  },
  // Loading Container
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
  },
  // Empty State
  emptyStateContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: "#374151",
    textAlign: 'center',
  },
  emptyStateSubtext: {
    marginTop: 8,
    fontSize: 14,
    color: "#6B7280",
    textAlign: 'center',
  },
  // Selection Summary
  selectionSummary: {
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 12,
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: "#E5E7EB",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipText: {
    fontSize: 12,
    color: "#374151",
  },
  emptyText: {
    fontSize: 12,
    color: "#9CA3AF",
    fontStyle: "italic",
  },
  // Vendor Tabs
  tabsContainer: {
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F6F7F9",
    marginRight: 8,
  },
  tabActive: {
    backgroundColor: "#341a50",
  },
  tabText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#666",
  },
  tabTextActive: {
    color: "#fff",
  },
  // Vendor Cards
  vendorsList: {
    gap: 12,
  },
  vendorCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 12,
    flexDirection: "row",
    position: "relative",
  },
  vendorCardSelected: {
    backgroundColor: "#F9F5FF",
    borderColor: "#341a50",
  },
  vendorImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
  },
  vendorInfo: {
    flex: 1,
  },
  vendorName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 2,
  },
  vendorCategory: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  ratingText: {
    fontSize: 12,
    color: "#374151",
    marginLeft: 4,
    marginRight: 8,
  },
  tagContainer: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  tagText: {
    fontSize: 10,
    color: "#92400E",
    fontWeight: "500",
  },
  vendorDescription: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  vendorPrice: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },
  vendorLocation: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
  },
  selectedCheck: {
    position: "absolute",
    top: 8,
    right: 8,
  },
  // Review Section
  reviewSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    marginBottom: 12,
  },
  reviewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  reviewCard: {
    width: "48%",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  reviewCardFull: {
    width: "100%",
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  reviewLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 4,
  },
  reviewValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#000",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  modalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  modalItemSelected: {
    backgroundColor: '#F9F5FF',
  },
  modalItemText: {
    fontSize: 16,
    color: '#374151',
  },
  modalItemTextSelected: {
    color: '#341a50',
    fontWeight: '600',
  },
  modalSeparator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 20,
  },
  // Bottom Buttons
  bottomContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  prevButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#341a50",
    backgroundColor: "#fff",
  },
  prevButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#341a50",
    marginLeft: 8,
  },
  nextButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: "#341a50",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  nextButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#fff",
    marginRight: 8,
  },
});

export default CreateEventStepOne;