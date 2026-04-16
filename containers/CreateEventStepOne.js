import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import Toast from 'react-native-toast-message';
import { getCategories, getLocations, getMarketplaceListings, submitEventPlanning, } from "../apis/api";
import { getUser } from "../apis/storageService";

const CreateEventStepOne = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [date, setDate] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const onChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };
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
  const [locations, setLocations] = useState([]);
  const [loadingLocations, setLoadingLocations] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [showOtherServices, setShowOtherServices] = useState(false);
  const [vendorsLoading, setVendorsLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const [emailError, setEmailError] = useState('');

  // Modal states for dropdowns
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);

  // State for dynamic data
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [allVendors, setAllVendors] = useState([]); // Store all vendors


  const budgetRanges = [
    { value: "500000", label: "Under ₹5 Lacs" },
    { value: "500000-1000000", label: "₹5 Lacs - ₹10 Lacs" },
    { value: "1000000-2500000", label: "₹10 Lacs - ₹25 Lacs" },
    { value: "2500000-5000000", label: "₹25 Lacs - ₹50 Lacs" },
    { value: "5000000-10000000", label: "₹50 Lacs - ₹1 Cr" },
    { value: "10000000-50000000", label: "₹1 Cr - ₹5 Crs" },
    { value: "50000000+", label: "₹5 Crs+" },
  ];

  useEffect(() => {
    const loadUserData = async () => {
      const userData = await getUser();
      if (userData) {
        setFormData(prev => ({
          ...prev,
          contactName: userData.name || '',
          contactEmail: userData.email || '',
          contactPhone: userData.phone || ''
        }));
      }
    };
    loadUserData();
  }, []);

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
        // Transform API data to match our format
        const transformedLocations = response.data.items.map(location => ({
          id: location.id.toString(),
          title: location.title,
          value: location.id.toString(), // Add value for dropdown
          label: location.title // Add label for dropdown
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
    fetchLocations(); // Fetch locations on component mount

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
        // Transform API data to match our format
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
        // Transform API data - preserve the original structure with user object
        const transformedVendors = response.items.map(vendor => ({
          id: vendor.id, // Keep the listing id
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

  // Helper function to get default vendor image based on category
  const getDefaultVendorImage = (categoryId) => {
    const imageMap = {
      "1": "https://images.unsplash.com/photo-1511379938547-c1f69419868d", // Entertainment
      "2": "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3", // Decor
      "3": "https://images.unsplash.com/photo-1554048612-b6a482bc67e5", // Photography
      "4": "https://images.unsplash.com/photo-1555244162-803834f70033", // Food
      "5": "https://images.unsplash.com/photo-1519167758481-83f550bb49b3", // Venues
      "6": "https://images.unsplash.com/photo-1505236858219-8359eb29e329", // Production
      "7": "https://images.unsplash.com/photo-1566073771259-6a8506099945", // Hospitality
      "8": "https://images.unsplash.com/photo-1534528741775-53994a69daeb", // Fashion
      "9": "https://images.unsplash.com/photo-1511795409834-ef04bbd61622", // Event Planning
      "10": "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3" // Fun & Activities
    };
    return imageMap[categoryId] || "https://images.unsplash.com/photo-1551218808-94e220e084d2";
  };

  // Helper function to map category names to icons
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

  // Get all subcategories as flat array for vendor tabs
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
      // Reset scroll position when step changes
      setScrollY(0);
    }
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 0));
    // Reset scroll position when step changes
    setScrollY(0);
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
        } else if (formData.contactEmail && !validateEmail(formData.contactEmail)) {
          Alert.alert("Validation", "Please enter a valid email address");
          isValid = false;
        }
        break;
      default:
        break;
    }
    return isValid;
  };

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === 'contactEmail') {
      if (value && !validateEmail(value)) {
        setEmailError('Enter valid email');
      } else {
        setEmailError('');
      }
    }
  };


  const handleDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      setFormData(prev => ({
        ...prev,
        eventDate: selectedDate
      }));
    }
  };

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
        // remove by vendor.id (UI logic)
        newVendors = prev.filter(v => v.id !== vendor.id);
      } else {
        newVendors = [...prev, vendor];
      }

      // send ONLY vendor.user.id to API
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
      // Show vendors from selected main categories
      return vendors.filter(vendor =>
        selectedCategories.includes(vendor.category) ||
        selectedCategories.some(catId => {
          const category = categories.find(c => c.id === catId);
          return category?.subcategories?.some(sub => sub.id.toString() === vendor.category);
        })
      );
    } else {
      // Show vendors for specific category or subcategory
      const isMainCategory = categories.some(cat => cat.id === selectedTab);
      if (isMainCategory) {
        // Get all subcategories for this main category
        const category = categories.find(cat => cat.id === selectedTab);
        const subcategoryIds = category?.subcategories?.map(sub => sub.id.toString()) || [];
        return vendors.filter(vendor =>
          vendor.category === selectedTab ||
          subcategoryIds.includes(vendor.category)
        );
      } else {
        // It's a subcategory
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
    // Find the location title from the ID
    const selectedLocation = locations.find(l => l.id === formData.location);
    
    // Prepare data for submission
    const submissionData = {
      user_type: formData.userType,
      event_name: formData.eventName || '',
      event_type: formData.eventType,
      event_date: formData.eventDate.toISOString().split('T')[0],
      guest_count: parseInt(formData.guestCount) || 0,
      budget: formData.budget,
      location: selectedLocation?.title || formData.location, // Send title instead of ID
      special_requirements: formData.specialRequirements || '',
      vendor_categories: selectedCategories.map(cat =>
        cat === 'other' ? 'other' : parseInt(cat)
      ),
      other_services_details: formData.otherServicesDetails || '',
      // Send user IDs from selected vendors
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
    if (!date) return 'Select Date';

    if (typeof date === 'string') {
      const parsedDate = new Date(date);
      if (isNaN(parsedDate.getTime())) return 'Invalid Date';
      date = parsedDate;
    }

    if (!(date instanceof Date) || isNaN(date.getTime())) {
      return 'Invalid Date';
    }

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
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
    <View style={styles.stepContainer}>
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
    </View>
  );
  const renderEventDetailsStep = () => (
    <View style={styles.stepContainer}>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Event Type *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter event type (e.g., Wedding, Birthday)"
          value={formData.eventType}
          onChangeText={(text) => handleInputChange('eventType', text)}
        />
      </View>

      <View style={styles.rowContainer}>
        <View style={styles.halfWidth}>
          <Text style={styles.label}>Event Date *</Text>
          <TouchableOpacity
            style={styles.inputWithIcon}
            onPress={() => setShowPicker(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="calendar-outline" size={20} color="#666" />
            <Text style={styles.dateText}>
              {formatDate(formData.eventDate)}
            </Text>
          </TouchableOpacity>

          {showPicker && (
            <DateTimePicker
              value={formData.eventDate instanceof Date ? formData.eventDate : new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}
        </View>

        <View style={styles.halfWidth}>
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

      {showDatePicker && (
        <DateTimePicker
          value={formData.eventDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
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
        formData.location,  // This stores the location ID
        (value) => handleInputChange('location', value),  // value is the location ID
        showLocationModal,
        setShowLocationModal
      )}
    </View>
  );
  const renderVendorCategoriesStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepSubtitle}>Choose all the services you require for your event</Text>

      {loadingCategories ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#341a50" />
          <Text style={styles.loadingText}>Loading categories...</Text>
        </View>
      ) : (
        <>
          <View style={styles.categoriesGrid}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  selectedCategories.includes(category.id) && styles.categoryCardSelected
                ]}
                onPress={() => handleCategoryToggle(category.id)}
              >
                {category.image ? (
                  <Image source={{ uri: category.image }} style={styles.categoryImage} />
                ) : (
                  <View style={[
                    styles.categoryIcon,
                    selectedCategories.includes(category.id) && styles.categoryIconSelected
                  ]}>
                    <Ionicons
                      name={category.icon}
                      size={24}
                      color={selectedCategories.includes(category.id) ? "#341a50" : "#666"}
                    />
                  </View>
                )}
                <Text style={[
                  styles.categoryText,
                  selectedCategories.includes(category.id) && styles.categoryTextSelected
                ]}>
                  {category.title}
                </Text>
              </TouchableOpacity>
            ))}

            {/* Other Services Option */}
            <TouchableOpacity
              style={[
                styles.categoryCard,
                selectedCategories.includes('other') && styles.categoryCardSelected
              ]}
              onPress={() => handleCategoryToggle('other')}
            >
              <View style={[
                styles.categoryIcon,
                selectedCategories.includes('other') && styles.categoryIconSelected
              ]}>
                <Ionicons
                  name="ellipsis-horizontal-outline"
                  size={24}
                  color={selectedCategories.includes('other') ? "#341a50" : "#666"}
                />
              </View>
              <Text style={[
                styles.categoryText,
                selectedCategories.includes('other') && styles.categoryTextSelected
              ]}>
                Other Services
              </Text>
            </TouchableOpacity>
          </View>

          {showOtherServices && (
            <View style={styles.formGroup}>
              <Text style={styles.label}>Other Services Details</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Please describe the other services you need for your event"
                multiline
                numberOfLines={3}
                value={formData.otherServicesDetails}
                onChangeText={(text) => handleInputChange('otherServicesDetails', text)}
              />
            </View>
          )}

          <View style={styles.selectionSummary}>
            <Text style={styles.summaryTitle}>Selected Categories</Text>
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
          </View>
        </>
      )}
    </View>
  );

  const renderPreferredVendorsStep = () => {
    const subcategories = getAllSubcategories();
    const displayedVendors = filteredVendors();

    return (
      <View style={styles.stepContainer}>
        <Text style={styles.stepSubtitle}>
          Select at least one vendor from the categories you chose.
        </Text>

        {/* Vendor Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'all' && styles.tabActive]}
            onPress={() => setSelectedTab('all')}
          >
            <Text style={[styles.tabText, selectedTab === 'all' && styles.tabTextActive]}>
              All Vendors
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, selectedTab === 'main' && styles.tabActive]}
            onPress={() => setSelectedTab('main')}
          >
            <Text style={[styles.tabText, selectedTab === 'main' && styles.tabTextActive]}>
              Selected Categories
            </Text>
          </TouchableOpacity>

          {selectedCategories.slice(0, 6).map(categoryId => {
            if (categoryId === 'other') return null;
            const category = categories.find(c => c.id === categoryId);
            if (!category) return null;

            return (
              <TouchableOpacity
                key={category.id}
                style={[styles.tab, selectedTab === category.id && styles.tabActive]}
                onPress={() => setSelectedTab(category.id)}
              >
                <Text style={[styles.tabText, selectedTab === category.id && styles.tabTextActive]}>
                  {category.title.length > 10 ? `${category.title.substring(0, 10)}...` : category.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Vendors List */}
        <View style={styles.vendorsList}>
          {vendorsLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#341a50" />
              <Text style={styles.loadingText}>Loading vendors...</Text>
            </View>
          ) : displayedVendors.length === 0 ? (
            <View style={styles.emptyStateContainer}>
              <Ionicons name="business-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyStateText}>No vendors found in this category</Text>
              <Text style={styles.emptyStateSubtext}>
                Try selecting a different category or check back later
              </Text>
            </View>
          ) : (
            displayedVendors.map(vendor => {
              // Find the category for this vendor
              const category = categories.find(cat => cat.id === vendor.category);
              const parentCategory = category || categories.find(cat =>
                cat.subcategories?.some(sub => sub.id.toString() === vendor.category)
              );

              return (
                <TouchableOpacity
                  key={vendor.id}
                  style={[
                    styles.vendorCard,
                    selectedVendors.find(v => v.id === vendor.id) && styles.vendorCardSelected
                  ]}
                  onPress={() => handleVendorToggle(vendor)}
                >
                  <Image
                    source={{ uri: vendor.feature_image_url }}
                    style={styles.vendorImage}
                    defaultSource={{ uri: 'https://portal.eventdia.in/uploads/placeholder.png' }}
                  />
                  <View style={styles.vendorInfo}>
                    <Text style={styles.vendorName}>{vendor.user?.name}</Text>
                    <Text style={styles.vendorCategory}>
                      {parentCategory?.title || 'Other Services'}
                    </Text>
                    <View style={styles.ratingContainer}>
                      <Ionicons name="star" size={14} color="#FBBF24" />
                      <Text style={styles.ratingText}>{vendor.rating.toFixed(1)}</Text>
                      {vendor.tags && vendor.tags.length > 0 && (
                        <View style={styles.tagContainer}>
                          <Text style={styles.tagText}>{vendor.tags[0]}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.vendorDescription} numberOfLines={2}>
                      {vendor.short_description || vendor.title}
                    </Text>
                    <Text style={styles.vendorPrice}>
                      Starting from ₹{vendor.starting_price?.toLocaleString()}
                    </Text>
                    <Text style={styles.vendorLocation}>
                      <Ionicons name="location-outline" size={12} color="#6B7280" />
                      {vendor.location}
                    </Text>
                  </View>
                  {selectedVendors.find(v => v.id === vendor.id) && (
                    <View style={styles.selectedCheck}>
                      <Ionicons name="checkmark-circle" size={24} color="#341a50" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.selectionSummary}>
          <Text style={styles.summaryTitle}>Selected Vendors ({selectedVendors.length})</Text>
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
      </View>
    );
  };

  const renderReviewStep = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepSubtitle}>Please review your event details before submitting.</Text>

      {/* Event Information */}
      <View style={styles.reviewSection}>
        <Text style={styles.sectionTitle}>Event Information</Text>

        <View style={styles.reviewGrid}>
          <View style={styles.reviewCard}>
            <Text style={styles.reviewLabel}>Event Type</Text>
            <Text style={styles.reviewValue}>
              {formData.eventType || '-'}
            </Text>
          </View>

          <View style={styles.reviewCard}>
            <Text style={styles.reviewLabel}>Event Date</Text>
            <Text style={styles.reviewValue}>{formatDate(formData.eventDate)}</Text>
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
            style={[styles.input, emailError ? styles.inputError : null]}
            placeholder="Enter your email"
            keyboardType="email-address"
            value={formData.contactEmail}
            onChangeText={(text) => handleInputChange('contactEmail', text)}
          />
          {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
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
    </View>
  );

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
    <View style={styles.mainContainer}>
      {/* Fixed Header */}
      <View style={[styles.fixedHeader, scrollY > 50 && styles.fixedHeaderShadow]}>
        <View style={styles.headerContent}>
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
          <Text style={styles.stepTitleText}>{stepTitles[currentStep]}</Text>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView
        style={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Add padding to account for fixed header */}
        <View style={styles.headerSpacer} />

        <View style={styles.contentContainer}>
          {renderStep()}
        </View>

        {/* Bottom spacer for buttons */}
        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Navigation Buttons - Fixed at bottom */}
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
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    zIndex: 100,
    paddingTop: 90,
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 0,
    borderBottomColor: 'transparent',
  },
  fixedHeaderShadow: {
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f5',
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
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },
  progressContainer: {
    marginTop: 4,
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
  stepTitleText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    paddingTop: 210, // Adjust based on fixed header height
    paddingBottom: 20,
  },
  headerSpacer: {
    height: 0,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  bottomSpacer: {
    height: 80, // Space for bottom buttons
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#000",
    marginBottom: 8,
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
  dateText: {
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
    // borderRadius: 24,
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
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 12,
  },
  halfWidth: {
    flex: 1,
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
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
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
  modalItemDisabled: {
    opacity: 0.5,
  },
  modalItemTextDisabled: {
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});

export default CreateEventStepOne;