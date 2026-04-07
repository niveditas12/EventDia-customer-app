import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { getProfile, updateProfileSetup } from "../apis/api";

const EditProfileScreen = () => {
  const navigation = useNavigation();
  
  // Interest options
  const INTEREST_OPTIONS = [
    "Music Concerts",
    "Tech Conferences",
    "Food & Drink Festivals",
    "Art & Culture",
    "Workshops & Classes",
    "Networking",
    "Sports",
    "Comedy Shows"
  ];

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    profile_picture: null,
    date_of_birth: "",
    promo_emails: false,
    sms_notifications: false,
    interests: []
  });
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [initialLoad, setInitialLoad] = useState(true);
  
  // Date picker states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());
  
  // Dropdown states
  const [showInterestsDropdown, setShowInterestsDropdown] = useState(false);
  const [interestsSearchTerm, setInterestsSearchTerm] = useState('');
  const [filteredInterests, setFilteredInterests] = useState(INTEREST_OPTIONS);

  useEffect(() => {
    fetchCurrentProfile();
  }, []);

  // Filter interests based on search term
  useEffect(() => {
    if (interestsSearchTerm.trim() === '') {
      setFilteredInterests(INTEREST_OPTIONS);
    } else {
      const filtered = INTEREST_OPTIONS.filter(interest =>
        interest.toLowerCase().includes(interestsSearchTerm.toLowerCase())
      );
      setFilteredInterests(filtered);
    }
  }, [interestsSearchTerm]);

  const fetchCurrentProfile = async () => {
    try {
      setInitialLoad(true);
      const response = await getProfile();
      
      if (response.success && response.user) {
        const userData = response.user;
        const profileData = userData.profile || {};
        
        // Parse interests properly
        let interestsArray = [];
        if (profileData.interests) {
          if (Array.isArray(profileData.interests)) {
            if (profileData.interests.length > 0 && typeof profileData.interests[0] === 'string') {
              try {
                const parsed = JSON.parse(profileData.interests[0]);
                if (Array.isArray(parsed)) {
                  interestsArray = parsed;
                } else {
                  interestsArray = profileData.interests;
                }
              } catch (e) {
                interestsArray = profileData.interests;
              }
            } else {
              interestsArray = profileData.interests;
            }
          } else if (typeof profileData.interests === 'string') {
            try {
              interestsArray = JSON.parse(profileData.interests);
            } catch (e) {
              interestsArray = profileData.interests ? [profileData.interests] : [];
            }
          }
        }
        
        setProfileData({
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
          city: profileData.city || userData.city || "",
          profile_picture: userData.image || null,
          date_of_birth: profileData.date_of_birth ? profileData.date_of_birth.split('T')[0] : "",
          promo_emails: profileData.promo_emails === true || profileData.promo_emails === "true",
          sms_notifications: profileData.sms_notifications === true || profileData.sms_notifications === "true",
          interests: interestsArray
        });
        
        // Set temp date if date_of_birth exists
        if (profileData.date_of_birth) {
          const date = new Date(profileData.date_of_birth);
          if (!isNaN(date.getTime())) {
            setTempDate(date);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load profile',
      });
    } finally {
      setInitialLoad(false);
    }
  };

const handleSave = async () => {
  if (!profileData.name.trim()) {
    Toast.show({
      type: 'error',
      text1: 'Name Required',
      text2: 'Please enter your full name',
    });
    return;
  }

  if (!profileData.city.trim()) {
    Toast.show({
      type: 'error',
      text1: 'City Required',
      text2: 'Please enter your city',
    });
    return;
  }

  if (!profileData.date_of_birth) {
    Toast.show({
      type: 'error',
      text1: 'Date of Birth Required',
      text2: 'Please enter your date of birth',
    });
    return;
  }

  try {
    setSaving(true);
    
    const formData = new FormData();
    
    formData.append('name', profileData.name.trim());
    formData.append('city', profileData.city.trim());
    formData.append('date_of_birth', profileData.date_of_birth);
    formData.append('promo_emails', profileData.promo_emails ? 'true' : 'false');
    formData.append('sms_notifications', profileData.sms_notifications ? 'true' : 'false');
    
    if (profileData.interests.length > 0) {
      formData.append('interests', JSON.stringify(profileData.interests));
    } else {
      formData.append('interests', JSON.stringify([]));
    }
    
    if (imageFile) {
      const uriParts = imageFile.split('.');
      const fileType = uriParts[uriParts.length - 1].toLowerCase();
      const mimeType = fileType === 'jpg' ? 'jpeg' : fileType;
      
      formData.append('profile_picture', {
        uri: imageFile,
        name: `profile_${Date.now()}.${fileType}`,
        type: `image/${mimeType}`,
      });
    }
    
    const response = await updateProfileSetup(formData);

    if (response.success) {
      Toast.show({
        type: 'success',
        text1: 'Profile Updated Successfully!',
        text2: 'Your profile has been updated',
        visibilityTime: 1500, // Show for 1.5 seconds
      });
      
      // Wait for 500ms to allow Toast to show before navigating back
      setTimeout(() => {
        navigation.goBack();
      }, 800);
    } else {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: response.message || "Failed to update profile",
      });
      setSaving(false);
    }
  } catch (error) {
    console.error('Profile update error:', error);
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: error?.message || "Failed to update profile. Please try again.",
    });
    setSaving(false);
  }
};
  const handleChangeText = (field, value) => {
    if (field === 'email' || field === 'phone') {
      return;
    }
    
    setProfileData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleImagePick = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Toast.show({
          type: "error",
          text1: "Permission required",
          text2: "Please allow access to your gallery",
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
      });

      if (!result.canceled && result.assets[0]) {
        const selectedImage = result.assets[0];
        setImageFile(selectedImage.uri);
        setProfileData((prev) => ({
          ...prev,
          profile_picture: selectedImage.uri,
        }));
        
        Toast.show({
          type: 'success',
          text1: 'Image selected',
          text2: 'Click Save to upload',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to select image',
      });
    }
  };

  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    
    if (selectedDate) {
      const currentDate = selectedDate;
      setTempDate(currentDate);
      
      // Format date as YYYY-MM-DD
      const year = currentDate.getFullYear();
      const month = String(currentDate.getMonth() + 1).padStart(2, '0');
      const day = String(currentDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      
      setProfileData(prev => ({
        ...prev,
        date_of_birth: formattedDate
      }));
    }
  };

  const handleInterestSelect = (interest) => {
    setProfileData(prev => {
      const isSelected = prev.interests.includes(interest);
      if (isSelected) {
        return {
          ...prev,
          interests: prev.interests.filter(i => i !== interest)
        };
      } else {
        return {
          ...prev,
          interests: [...prev.interests, interest]
        };
      }
    });
  };

  const removeInterest = (interest) => {
    setProfileData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const getImageSource = () => {
    if (imageFile) {
      return { uri: imageFile };
    }
    if (profileData.profile_picture && 
        (profileData.profile_picture.startsWith('http') || 
         profileData.profile_picture.startsWith('https'))) {
      return { uri: profileData.profile_picture };
    }
    return null; // No image, will show first letter
  };

  const getFirstLetter = () => {
    if (profileData.name && profileData.name.trim()) {
      return profileData.name.charAt(0).toUpperCase();
    }
    return "?";
  };

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return '';
    const parts = dateString.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateString;
  };

  if (initialLoad) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <View style={{ width: 22 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366F1" />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profile</Text>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView 
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Photo Section */}
        <View style={styles.photoSection}>
          <View style={styles.photoWrapper}>
            {getImageSource() ? (
              <Image
                source={getImageSource()}
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={styles.avatarText}>{getFirstLetter()}</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.cameraBtn}
              onPress={handleImagePick}
            >
              <Ionicons name="camera" size={14} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={handleImagePick}>
            <Text style={styles.changeText}>Change Photo</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.form}>
          {/* Personal Information */}
          <Text style={styles.sectionTitle}>Personal Information</Text>
          
          <Input
            label="Full Name"
            value={profileData.name}
            onChangeText={(text) => handleChangeText("name", text)}
            placeholder="Enter your full name"
          />
          
          <Input
            label="Email Address"
            value={profileData.email}
            placeholder="Enter your email"
            editable={false}
            style={styles.disabledInput}
          />
          
          <Input
            label="Phone Number"
            value={profileData.phone}
            placeholder="Enter your phone number"
            editable={false}
            style={styles.disabledInput}
          />
          
          {/* Date of Birth with Calendar */}
          <View style={styles.inputBox}>
            <Text style={styles.label}>Date of Birth</Text>
            <TouchableOpacity 
              style={styles.datePickerButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[
                styles.datePickerText,
                !profileData.date_of_birth && styles.placeholderText
              ]}>
                {profileData.date_of_birth 
                  ? formatDateForDisplay(profileData.date_of_birth)
                  : 'Select your date of birth'
                }
              </Text>
              <Ionicons name="calendar-outline" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>
          
          {/* Date Picker Modal */}
          {showDatePicker && (
            <DateTimePicker
              value={tempDate}
              mode="date"
              display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              onChange={handleDateChange}
              maximumDate={new Date()}
            />
          )}
          
          {/* Location Section */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Location</Text>
          
          <View style={styles.inputBox}>
            <Text style={styles.label}>City</Text>
            <TextInput
              style={styles.input}
              value={profileData.city}
              onChangeText={(text) => handleChangeText("city", text)}
              placeholder="Enter your city"
              placeholderTextColor="#9CA3AF"
            />
          </View>
          
          <View style={styles.inputBox}>
            <Text style={styles.label}>Country</Text>
            <TextInput
              style={[styles.input, styles.disabledInput]}
              value="India"
              editable={false}
              placeholderTextColor="#9CA3AF"
            />
          </View>
          
          {/* Preferences Section */}
      
          
          {/* Interests Section */}
          <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Interests</Text>
          
          {/* Selected Interests Tags */}
          {profileData.interests.length > 0 && (
            <View style={styles.selectedTagsContainer}>
              <Text style={styles.interestsLabel}>Your Interests:</Text>
              <View style={styles.tagsContainer}>
                {profileData.interests.map((interest, index) => (
                  <View key={index} style={styles.selectedTag}>
                    <Text style={styles.tagText}>{interest}</Text>
                    <TouchableOpacity
                      style={styles.removeTagBtn}
                      onPress={() => removeInterest(interest)}
                    >
                      <Ionicons name="close" size={12} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            </View>
          )}
          
          {/* Interests Dropdown */}
          <View style={styles.inputBox}>
            <Text style={styles.label}>Select Your Interests</Text>
            <TouchableOpacity 
              style={styles.dropdownSelector}
              onPress={() => setShowInterestsDropdown(!showInterestsDropdown)}
            >
              <Text style={[
                styles.dropdownText,
                profileData.interests.length === 0 && styles.placeholderText
              ]}>
                {profileData.interests.length > 0
                  ? `${profileData.interests.length} interest(s) selected`
                  : 'Select Interests'}
              </Text>
              <Ionicons name={showInterestsDropdown ? "chevron-up" : "chevron-down"} size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>
              <Text style={[styles.sectionTitle, { marginTop: 24 }]}>Preferences</Text>
          
          <View style={styles.checkboxGroup}>
            <TouchableOpacity 
              style={styles.checkboxRow}
              onPress={() => setProfileData(prev => ({ ...prev, promo_emails: !prev.promo_emails }))}
            >
              <View style={[styles.checkbox, profileData.promo_emails && styles.checkboxChecked]}>
                {profileData.promo_emails && <Ionicons name="checkmark" size={12} color="#fff" />}
              </View>
              <Text style={styles.checkboxLabel}>Receive promotional emails</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.checkboxGroup}>
            <TouchableOpacity 
              style={styles.checkboxRow}
              onPress={() => setProfileData(prev => ({ ...prev, sms_notifications: !prev.sms_notifications }))}
            >
              <View style={[styles.checkbox, profileData.sms_notifications && styles.checkboxChecked]}>
                {profileData.sms_notifications && <Ionicons name="checkmark" size={12} color="#fff" />}
              </View>
              <Text style={styles.checkboxLabel}>Receive SMS notifications</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Text style={styles.saveText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
      
      {/* Interests Dropdown Modal */}
      <Modal
        visible={showInterestsDropdown}
        transparent
        animationType="slide"
        onRequestClose={() => setShowInterestsDropdown(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.dropdownContainer}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.dropdownTitle}>Select Interests</Text>
              <TouchableOpacity 
                onPress={() => setShowInterestsDropdown(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color="#111827" />
              </TouchableOpacity>
            </View>
            
            {/* Search Input */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={18} color="#9CA3AF" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search interests..."
                placeholderTextColor="#9CA3AF"
                value={interestsSearchTerm}
                onChangeText={setInterestsSearchTerm}
              />
            </View>
            
            <FlatList
              data={filteredInterests}
              keyExtractor={(item, index) => index.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.interestItem,
                    profileData.interests.includes(item) && styles.selectedInterestItem
                  ]}
                  onPress={() => handleInterestSelect(item)}
                >
                  <View style={[styles.checkboxSmall, profileData.interests.includes(item) && styles.checkboxCheckedSmall]}>
                    {profileData.interests.includes(item) && <Ionicons name="checkmark" size={10} color="#fff" />}
                  </View>
                  <Text style={[
                    styles.interestText,
                    profileData.interests.includes(item) && styles.selectedInterestText
                  ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No interests found</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
      
      <Toast />
    </SafeAreaView>
  );
};

const Input = ({ label, value, onChangeText, editable = true, style, ...props }) => (
  <View style={styles.inputBox}>
    <Text style={styles.label}>{label}</Text>
    <TextInput 
      style={[styles.input, !editable && styles.disabledInput, style]} 
      value={value} 
      onChangeText={onChangeText} 
      placeholderTextColor="#9CA3AF"
      editable={editable}
      {...props}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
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
  photoSection: {
    alignItems: "center",
    marginTop: 32,
    paddingHorizontal: 16,
  },
  photoWrapper: {
    position: "relative",
    marginBottom: 8,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F3F4F6',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  avatarPlaceholder: {
    backgroundColor: '#6366F1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 40,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cameraBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#6366F1",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  changeText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6366F1",
  },
  form: {
    paddingHorizontal: 16,
    marginTop: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 16,
  },
  inputBox: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
  },
  input: {
    height: 50,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    color: "#111827",
  },
  disabledInput: {
    backgroundColor: "#F3F4F6",
    color: "#6B7280",
    borderColor: "#D1D5DB",
  },
  datePickerButton: {
    height: 50,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  datePickerText: {
    fontSize: 16,
    color: "#111827",
    flex: 1,
  },
  placeholderText: {
    color: "#9CA3AF",
  },
  dropdownSelector: {
    height: 50,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dropdownText: {
    fontSize: 16,
    color: "#111827",
    flex: 1,
  },
  checkboxGroup: {
    marginBottom: 12,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#D1D5DB",
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: "#341a50",
    borderColor: "#341a50",
  },
  checkboxLabel: {
    fontSize: 14,
    color: "#374151",
  },
  selectedTagsContainer: {
    marginBottom: 16,
  },
  interestsLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  selectedTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#341a50",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 12,
    color: "#fff",
    marginRight: 6,
  },
  removeTagBtn: {
    padding: 2,
  },
  saveBtn: {
    marginHorizontal: 16,
    marginTop: 32,
    backgroundColor: "#341a50",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: 'center',
    minHeight: 50,
  },
  saveBtnDisabled: {
    backgroundColor: "#9CA3AF",
  },
  saveText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  dropdownContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    paddingBottom: 20,
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  dropdownTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  searchIcon: {
    position: 'absolute',
    left: 28,
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    height: 40,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingLeft: 38,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  interestItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  selectedInterestItem: {
    backgroundColor: '#F5F4FF',
  },
  checkboxSmall: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxCheckedSmall: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  interestText: {
    fontSize: 14,
    color: '#111827',
    flex: 1,
  },
  selectedInterestText: {
    color: '#6366F1',
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
});

export default EditProfileScreen;