import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import { getUserReviews, updateUserReview } from "../apis/api";

const MyReviewsScreen = () => {
  const navigation = useNavigation();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  
  // State for edit modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [editRating, setEditRating] = useState(0);
  const [editComment, setEditComment] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const response = await getUserReviews();
      
      if (response.success) {
        setReviews(response.data || []);
      }
    } catch (error) {
      console.error("Error details:", error);
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || "Failed to load reviews",
      });
    } finally {
      setLoading(false);
    }
  };

  // Format date from API response
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Open edit modal
  const openEditModal = (review) => {
    setSelectedReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment || "");
    setEditModalVisible(true);
  };

  // Close edit modal
  const closeEditModal = () => {
    setEditModalVisible(false);
    setSelectedReview(null);
    setEditRating(0);
    setEditComment("");
    setUpdating(false);
  };

  // Handle update review
  const handleUpdateReview = async () => {
    if (!editComment.trim() || editRating === 0) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Input',
        text2: 'Please enter rating and comment',
      });
      return;
    }

    try {
      setUpdating(true);
      
      // Call update API
      const updateData = {
        rating: editRating,
        comment: editComment
      };

      const response = await updateUserReview(selectedReview.id, updateData);
      
      if (response.success) {
        // Update the review in local state
        setReviews(prevReviews =>
          prevReviews.map(review =>
            review.id === selectedReview.id
              ? {
                  ...review,
                  rating: editRating,
                  comment: editComment,
                  updatedAt: new Date().toISOString()
                }
              : review
          )
        );
        
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: 'Review updated successfully',
        });
        
        closeEditModal();
      }
    } catch (error) {
      console.error("Error details:", error);
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || "Failed to update review",
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.mainContainer}>
        {/* Fixed Header for Loading */}
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>My Reviews</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#341a50" />
          <Text style={styles.loadingText}>Loading reviews...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      {/* FIXED HEADER - Stays at top */}
      <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitleCentered}>My Reviews</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      {/* SCROLLABLE CONTENT */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {reviews.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No reviews yet</Text>
          </View>
        ) : (
          reviews.map((item) => (
            <View key={item.id} style={styles.card}>
              {/* LISTING INFORMATION SECTION */}
              <View style={styles.reviewSection}>
                <View style={styles.topRow}>
                  <View style={styles.imageContainer}>
                    {item.Listing?.feature_image_url ? (
                      <Image 
                        source={{ uri: item.Listing.feature_image_url }} 
                        style={styles.image} 
                      />
                    ) : (
                      <View style={styles.placeholderImage}>
                        <Ionicons name="image-outline" size={24} color="#6B7280" />
                      </View>
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.listingTitle}>
                      {item.Listing?.title || "Unknown Listing"}
                    </Text>

                    <View style={styles.ratingRow}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Ionicons
                          key={i}
                          name={i < item.rating ? "star" : "star-outline"}
                          size={12}
                          color="#FACC15"
                        />
                      ))}
                    </View>

                    <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
                    {item.createdAt !== item.updatedAt && (
                      <Text style={styles.updatedDate}>
                        Edited: {formatDate(item.updatedAt)}
                      </Text>
                    )}
                  </View>
                </View>

                <Text style={styles.reviewText}>{item.comment}</Text>

                {item.images && item.images.some(img => img !== null) && (
                  <ScrollView 
                    horizontal 
                    showsHorizontalScrollIndicator={false}
                    style={styles.imagesContainer}
                  >
                    {item.images.map((image, index) => (
                      image && (
                        <Image
                          key={index}
                          source={{ uri: image }}
                          style={styles.reviewImage}
                        />
                      )
                    ))}
                  </ScrollView>
                )}

                {/* EDIT BUTTON - Full Width */}
                <TouchableOpacity 
                  style={styles.editBtn}
                  onPress={() => openEditModal(item)}
                >
                  <Ionicons name="create-outline" size={16} color="#4F46E5" />
                  <Text style={styles.editText}>Edit</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
        <View style={{ height: 20 }} />
      </ScrollView>

      {/* EDIT MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={closeEditModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Review</Text>
              <TouchableOpacity onPress={closeEditModal}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {/* LISTING INFO IN MODAL */}
            {selectedReview?.Listing && (
              <View style={styles.modalListingInfo}>
                <View style={styles.modalListingHeader}>
                  {selectedReview.Listing.feature_image_url ? (
                    <Image 
                      source={{ uri: selectedReview.Listing.feature_image_url }} 
                      style={styles.modalListingImage} 
                    />
                  ) : (
                    <View style={styles.modalListingPlaceholder}>
                      <Ionicons name="image-outline" size={20} color="#6B7280" />
                    </View>
                  )}
                  <Text style={styles.modalListingTitle}>
                    {selectedReview.Listing.title}
                  </Text>
                </View>
              </View>
            )}

            <View style={styles.ratingContainer}>
              <Text style={styles.label}>Rating</Text>
              <View style={styles.starRatingContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setEditRating(star)}
                  >
                    <Ionicons
                      name={star <= editRating ? "star" : "star-outline"}
                      size={32}
                      color="#FACC15"
                    />
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.ratingText}>{editRating}.0</Text>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Your Review</Text>
              <TextInput
                style={styles.textInput}
                value={editComment}
                onChangeText={setEditComment}
                placeholder="Write your review here..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeEditModal}
                disabled={updating}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.updateButton]}
                onPress={handleUpdateReview}
                disabled={updating}
              >
                {updating ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.updateButtonText}>Update</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* FIXED HEADER */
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
  },

  backButton: {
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

  /* SCROLLABLE CONTENT */
  scrollContent: {
    paddingTop: 140,
    paddingBottom: 20,
  },

  /* LOADING */
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: "#6B7280",
  },

  /* EMPTY STATE */
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 100,
    minHeight: 300,
  },
  
  emptyText: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
  },

  /* CARD */
  card: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },

  /* REVIEW SECTION */
  reviewSection: {
    // Styles for the review section
  },

  topRow: {
    flexDirection: "row",
    gap: 10,
  },

  imageContainer: {
    width: 60,
    height: 60,
  },

  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },

  placeholderImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },

  listingTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
  },

  ratingRow: {
    flexDirection: "row",
    gap: 2,
    marginTop: 4,
  },

  date: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 2,
  },

  updatedDate: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2,
    fontStyle: 'italic',
  },

  descriptionText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 8,
    lineHeight: 16,
  },

  reviewText: {
    fontSize: 12,
    color: "#374151",
    marginTop: 10,
    lineHeight: 16,
  },

  /* IMAGES STYLES */
  imagesContainer: {
    marginTop: 12,
    marginHorizontal: -14,
    paddingHorizontal: 14,
  },

  reviewImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    marginRight: 8,
  },

  /* EDIT BUTTON - Full Width */
  editBtn: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#EEF2FF",
    marginTop: 12,
    width: '100%',
  },

  editText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4F46E5",
  },

  /* MODAL STYLES */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },

  modalListingInfo: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },

  modalListingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  modalListingImage: {
    width: 40,
    height: 40,
    borderRadius: 6,
  },

  modalListingPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalListingTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4B5563',
    flex: 1,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },

  ratingContainer: {
    marginBottom: 20,
  },

  starRatingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 10,
  },

  ratingText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#6B7280',
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },

  inputContainer: {
    marginBottom: 20,
  },

  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#374151',
    minHeight: 100,
    textAlignVertical: 'top',
  },

  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },

  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  cancelButton: {
    backgroundColor: '#F3F4F6',
  },

  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },

  updateButton: {
    backgroundColor: '#4F46E5',
  },

  updateButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default MyReviewsScreen;