import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View
} from "react-native";

const { width, height } = Dimensions.get('window');
const imageSize = (width - 48) / 2; // Calculate image size (2 columns with margins)

const PortfolioGalleryScreen = ({ navigation, route }) => {
  const { vendorName, galleryImages = [] } = route.params || {};
  const [scrollY, setScrollY] = useState(0);
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  // Format gallery images for display
  const formattedImages = galleryImages.map((uri, index) => ({
    id: index.toString(),
    uri: uri,
  }));

  // Open image modal
  const openImageModal = (index) => {
    setCurrentIndex(index);
    setSelectedImage(formattedImages[index]);
    setModalVisible(true);
  };

  // Close modal
  const closeModal = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

  // Navigate to next image
  const nextImage = () => {
    if (currentIndex < formattedImages.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      setSelectedImage(formattedImages[newIndex]);
    }
  };

  // Navigate to previous image
  const prevImage = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      setSelectedImage(formattedImages[newIndex]);
    }
  };

  return (
    <View style={styles.container}>
      {/* FIXED HEADER - Stays at top */}
      <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Ionicons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Portfolio Gallery</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      {/* IMAGE MODAL - Full Screen */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalContainer}>
          {/* Close Button */}
          <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          {/* Image Counter */}
          <View style={styles.counterContainer}>
            <Text style={styles.counterText}>
              {currentIndex + 1} / {formattedImages.length}
            </Text>
          </View>

          {/* Main Image */}
          <TouchableWithoutFeedback>
            <View style={styles.modalImageContainer}>
              {selectedImage && (
                <Image
                  source={{ uri: selectedImage.uri }}
                  style={styles.modalImage}
                  resizeMode="contain"
                />
              )}
            </View>
          </TouchableWithoutFeedback>

          {/* Navigation Buttons */}
          {formattedImages.length > 1 && (
            <>
              {currentIndex > 0 && (
                <TouchableOpacity 
                  style={[styles.navButton, styles.prevButton]} 
                  onPress={prevImage}
                >
                  <Ionicons name="chevron-back" size={32} color="#fff" />
                </TouchableOpacity>
              )}
              
              {currentIndex < formattedImages.length - 1 && (
                <TouchableOpacity 
                  style={[styles.navButton, styles.nextButton]} 
                  onPress={nextImage}
                >
                  <Ionicons name="chevron-forward" size={32} color="#fff" />
                </TouchableOpacity>
              )}
            </>
          )}

          {/* Vendor Name Footer */}
          {vendorName && (
            <View style={styles.modalFooter}>
              <Text style={styles.modalVendorName}>{vendorName}</Text>
            </View>
          )}
        </View>
      </Modal>

      {/* SCROLLABLE CONTENT */}
      <FlatList
        data={formattedImages}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        ListHeaderComponent={
          <View style={styles.contentHeader}>
            {formattedImages.length > 0 && (
              <Text style={styles.galleryCount}>
                {formattedImages.length} {formattedImages.length === 1 ? 'photo' : 'photos'} available
              </Text>
            )}
          </View>
        }
        contentContainerStyle={[
          styles.gridContent,
          formattedImages.length === 0 && styles.emptyContent
        ]}
        renderItem={({ item, index }) => (
          <TouchableOpacity 
            onPress={() => openImageModal(index)}
            activeOpacity={0.9}
            style={styles.imageWrapper}
          >
            <View style={styles.imageContainer}>
              <Image 
                source={{ uri: item.uri }} 
                style={styles.image} 
                resizeMode="cover"
              />
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="images-outline" size={60} color="#9CA3AF" />
            <Text style={styles.emptyText}>No portfolio images available</Text>
            <Text style={styles.emptySubtext}>
              This vendor hasn't uploaded any gallery images yet.
            </Text>
          </View>
        }
        ListFooterComponent={<View style={{ height: 20 }} />}
      />
    </View>
  );
};

export default PortfolioGalleryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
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

  /* HEADER ICONS */
  headerIcons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    position: 'relative',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: "center",
    pointerEvents: "none",
  },

  placeholder: {
    width: 24,
    opacity: 0,
  },

  /* CONTENT HEADER (inside FlatList) */
  contentHeader: {
    paddingTop: 130,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },

  /* GALLERY COUNT */
  galleryCount: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },

  /* GRID CONTENT */
  gridContent: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },

  emptyContent: {
    flex: 1,
  },

  /* IMAGE STYLES - ORIGINAL CSS KEPT INTACT */
  imageWrapper: {
    flex: 1,
    margin: 6,
  },
  
  imageContainer: {
    width: '100%',
    aspectRatio: 2, // Original aspect ratio preserved
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },

  image: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },

  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 100,
    paddingHorizontal: 20,
  },

  emptyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#374151",
    marginTop: 12,
  },

  emptySubtext: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },

  /* MODAL STYLES - NEW */
  modalContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },

  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },

  counterContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },

  counterText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },

  modalImageContainer: {
    width: width,
    height: height,
    justifyContent: 'center',
    alignItems: 'center',
  },

  modalImage: {
    width: width,
    height: height,
  },

  navButton: {
    position: 'absolute',
    top: '50%',
    transform: [{ translateY: -25 }],
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 40,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },

  prevButton: {
    left: 10,
  },

  nextButton: {
    right: 10,
  },

  modalFooter: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    borderRadius: 30,
  },

  modalVendorName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});