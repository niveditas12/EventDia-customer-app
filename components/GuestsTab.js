import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as Sharing from 'expo-sharing';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Toast from 'react-native-toast-message';
import * as XLSX from 'xlsx';
import { deleteUserExcel, listUserExcel, uploadUserExcel } from '../apis/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const GuestsTab = () => {
  const [excelFiles, setExcelFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    totalEntries: 0,
  });
  const [viewCurrentPage, setViewCurrentPage] = useState(1);
  const [viewSearchTerm, setViewSearchTerm] = useState('');
  
  // Delete confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Toast helper functions
  const showSuccess = (message) => {
    Toast.show({
      type: 'success',
      text1: 'Success',
      text2: message,
      position: 'bottom',
      visibilityTime: 3000,
      autoHide: true,
      bottomOffset: 20,
    });
  };

  const showError = (message) => {
    Toast.show({
      type: 'error',
      text1: 'Error',
      text2: message,
      position: 'bottom',
      visibilityTime: 3000,
      autoHide: true,
      bottomOffset: 20,
    });
  };

  const showInfo = (message) => {
    Toast.show({
      type: 'info',
      text1: 'Info',
      text2: message,
      position: 'bottom',
      visibilityTime: 3000,
      autoHide: true,
      bottomOffset: 20,
    });
  };

  // Fetch Excel files from API
  const fetchExcelFiles = async (page = 1) => {
    try {
      setLoading(true);
      setError('');

      const params = { page };
      const response = await listUserExcel(params);

      if (response.success) {
        setExcelFiles(response.entries || []);
        setPagination({
          page: response.page || 1,
          totalPages: response.total_pages || 1,
          totalEntries: response.total_entries || 0,
        });
      } else {
        const errorMsg = response.message || 'Failed to fetch Excel files';
        setError(errorMsg);
        showError(errorMsg);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'An error occurred while fetching Excel files';
      setError(errorMessage);
      showError(errorMessage);
      console.error('Error fetching Excel files:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExcelFiles();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchExcelFiles(pagination.page);
    setRefreshing(false);
  }, [pagination.page]);

  const handlePageChange = (page) => {
    fetchExcelFiles(page);
  };

  const handleViewClick = (excelFile) => {
    setSelectedFile(excelFile);
    setShowViewModal(true);
    setViewCurrentPage(1);
    setViewSearchTerm('');
  };

  const handleCloseModal = () => {
    setShowViewModal(false);
    setSelectedFile(null);
    setViewCurrentPage(1);
    setViewSearchTerm('');
  };

  const handleOpenUploadModal = () => {
    setShowUploadModal(true);
    setUploadTitle('');
    setUploadDescription('');
    setUploadFile(null);
    setUploadError('');
  };

  const handleCloseUploadModal = () => {
    setShowUploadModal(false);
    setUploadTitle('');
    setUploadDescription('');
    setUploadFile(null);
    setUploadError('');
    setUploading(false);
  };

  const handleDeleteClick = (excelId, excelTitle) => {
    setDeleteTarget({ id: excelId, title: excelTitle });
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    
    try {
      const response = await deleteUserExcel(deleteTarget.id);
      if (response.success) {
        setExcelFiles(excelFiles.filter((file) => file.id !== deleteTarget.id));
        showSuccess(response.message || 'Guest list deleted successfully!');
      } else {
        showError(response.message || 'Failed to delete guest list');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Failed to delete guest list';
      showError(errorMsg);
    } finally {
      setShowDeleteModal(false);
      setDeleteTarget(null);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDeleteTarget(null);
  };

  const handleFileSelect = async () => {
    try {
      console.log('Opening document picker...');
      
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.ms-excel',
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        ],
        copyToCacheDirectory: true,
      });

      console.log('Document picker result:', result);

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        console.log('File selected:', asset);
        
        const fileExtension = asset.name.split('.').pop().toLowerCase();
        console.log('File extension:', fileExtension);
        
        if (fileExtension === 'xls' || fileExtension === 'xlsx') {
          const fileData = {
            uri: asset.uri,
            name: asset.name,
            mimeType: asset.mimeType || (fileExtension === 'xlsx' 
              ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
              : 'application/vnd.ms-excel'),
            size: asset.size || 0
          };
          
          console.log('Setting upload file:', {
            name: fileData.name,
            type: fileData.mimeType,
            size: fileData.size,
          });
          
          setUploadFile(fileData);
          setUploadError('');
          showSuccess('File selected successfully');

          if (!uploadTitle) {
            const fileName = asset.name.replace(/\.[^/.]+$/, '');
            console.log('Auto-filling title:', fileName);
            setUploadTitle(fileName);
          }
        } else {
          console.log('Invalid file extension:', fileExtension);
          const errorMsg = 'Please select a valid Excel file (.xls or .xlsx)';
          setUploadError(errorMsg);
          showError(errorMsg);
        }
      } else if (result.canceled) {
        console.log('User cancelled file selection');
      }
    } catch (err) {
      console.error('Error in handleFileSelect:', err);
      if (err.code !== 'DOCUMENT_PICKER_CANCELED') {
        const errorMsg = `Failed to select file: ${err.message || 'Unknown error'}`;
        setUploadError(errorMsg);
        showError(errorMsg);
      }
    }
  };

  const handleUploadSubmit = async () => {
    if (!uploadTitle.trim()) {
      const errorMsg = 'Please enter a title for your guest list';
      setUploadError(errorMsg);
      showError(errorMsg);
      return;
    }

    if (!uploadFile) {
      const errorMsg = 'Please select an Excel file to upload';
      setUploadError(errorMsg);
      showError(errorMsg);
      return;
    }

    try {
      setUploading(true);
      setUploadError('');

      const formData = new FormData();
      formData.append('title', uploadTitle);
      formData.append('description', uploadDescription);
      formData.append('file', {
        uri: uploadFile.uri,
        name: uploadFile.name,
        type: uploadFile.mimeType,
      });
      
      console.log("Uploading file:", {
        name: uploadFile.name,
        type: uploadFile.mimeType,
        size: uploadFile.size,
      });

      const response = await uploadUserExcel(formData);

      if (response.success) {
        showSuccess('Excel file uploaded successfully!');
        handleCloseUploadModal();
        fetchExcelFiles(pagination.page);
      } else {
        const errorMsg = response.message || 'Failed to upload Excel file';
        setUploadError(errorMsg);
        showError(errorMsg);
      }
    } catch (err) {
      console.error('Upload error:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Failed to upload file';
      setUploadError(errorMsg);
      showError(errorMsg);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadSample = async () => {
    try {
      console.log('Starting sample download...');
      
      const sampleData = [
        ['Serial', 'Guest Name', 'Phone', 'Email', 'Address', 'RSVP Status', 'Guest Count', 'Notes'],
        ['1', 'John Doe', '1234567890', 'john@example.com', '123 Main Street, New York', 'Confirmed', '2', 'Vegetarian, Room 101'],
        ['2', 'Jane Smith', '0987654321', 'jane@example.com', '456 Oak Avenue, Los Angeles', 'Pending', '3', 'VIP Guest, Arriving at 5 PM'],
        ['3', 'Robert Johnson', '5551234567', 'robert@example.com', '789 Pine Road, Chicago', 'Confirmed', '1', 'Allergic to nuts'],
        ['4', 'Emily Williams', '4449876543', 'emily@example.com', '321 Elm Street, Houston', 'Declined', '0', 'Out of town'],
        ['5', 'Michael Brown', '3334567890', 'michael@example.com', '654 Maple Drive, Phoenix', 'Pending', '4', 'Family with 2 kids'],
      ];

      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(sampleData);
      
      worksheet['!cols'] = [
        { wch: 8 }, { wch: 20 }, { wch: 15 }, { wch: 25 },
        { wch: 30 }, { wch: 15 }, { wch: 12 }, { wch: 25 },
      ];
      
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Guest List');

      const arrayBuffer = XLSX.write(workbook, { 
        bookType: 'xlsx', 
        type: 'array'
      });
      
      const fileName = `Sample_Guest_List_${Date.now()}.xlsx`;
      
      if (Platform.OS === 'web') {
        const blob = new Blob([arrayBuffer], 
          { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showSuccess('Sample file downloaded successfully!');
      } else {
        const { File, Paths } = require('expo-file-system');
        const file = new File(Paths.cache, fileName);
        await file.write(new Uint8Array(arrayBuffer));
        
        console.log('File saved at:', file.uri);
        
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(file.uri);
          showSuccess('Sample file shared successfully!');
        } else {
          showSuccess('Sample file created successfully!');
        }
      }
      
    } catch (error) {
      console.error('Error downloading sample:', error);
      showError(error.message || 'Failed to create sample file');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getColumnHeaders = () => {
    if (!selectedFile?.data_json || selectedFile.data_json.length === 0) {
      return [];
    }

    const firstRow = selectedFile.data_json[0];
    const keys = Object.keys(firstRow);
    const columnMapping = {
      'colA': 'Serial',
      'colB': 'Guest Name',
      'colC': 'Phone',
      'colD': 'Email',
      'colE': 'Address',
      'colF': 'RSVP Status',
      'colG': 'Guest Count',
      'colH': 'Notes',
    };
    
    return keys.map(key => columnMapping[key] || key);
  };

  const getFilteredData = () => {
    if (!selectedFile?.data_json) return [];
    if (!viewSearchTerm) return selectedFile.data_json;
    
    return selectedFile.data_json.filter((row) =>
      Object.values(row).some((value) =>
        String(value).toLowerCase().includes(viewSearchTerm.toLowerCase())
      )
    );
  };

  const renderExcelFileItem = ({ item }) => (
    <View style={styles.guestCard}>
      <View style={styles.left}>
        <View style={styles.fileAvatar}>
          <Ionicons name="document-text-outline" size={24} color="#4F46E5" />
        </View>
        <View style={styles.guestInfo}>
          <Text style={styles.name}>{item.title}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {item.description || 'No description'}
          </Text>
          <Text style={styles.date}>Created: {formatDate(item.createdAt)}</Text>
        </View>
      </View>
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.viewButton} onPress={() => handleViewClick(item)}>
          <Ionicons name="eye-outline" size={20} color="#4F46E5" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteClick(item.id, item.title)}
        >
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderGuestListItem = ({ item }) => {
    const headers = getColumnHeaders();
    const values = Object.values(item);
    
    return (
      <View style={styles.guestDetailCard}>
        {headers.map((header, idx) => (
          <View key={idx} style={styles.guestDetailRow}>
            <Text style={styles.guestDetailLabel}>{header}:</Text>
            <Text style={styles.guestDetailValue}>{values[idx] || '-'}</Text>
          </View>
        ))}
      </View>
    );
  };

  const filteredData = getFilteredData();
  const rowsPerPage = 10;
  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const startIndex = (viewCurrentPage - 1) * rowsPerPage;
  const paginatedData = filteredData.slice(startIndex, startIndex + rowsPerPage);

  if (loading && excelFiles.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading Guest Lists...</Text>
      </View>
    );
  }

  return (
    <>
      <SafeAreaView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4e2e68']} />
          }
        >
          <View style={styles.header}>
            <Text style={styles.title}>Guest Lists</Text>
            <TouchableOpacity style={styles.addButton} onPress={handleOpenUploadModal}>
              <Ionicons name="add" size={24} color="#FFFFFF" />
              <Text style={styles.addButtonText}>Upload</Text>
            </TouchableOpacity>
          </View>

          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={20} color="#991B1B" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {excelFiles.length === 0 && !loading ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>No guest lists found</Text>
              <Text style={styles.emptySubText}>Start by uploading your first Excel file!</Text>
              <TouchableOpacity style={styles.uploadEmptyButton} onPress={handleOpenUploadModal}>
                <Ionicons name="cloud-upload-outline" size={20} color="#FFFFFF" />
                <Text style={styles.uploadEmptyButtonText}>Upload Excel File</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <FlatList
                data={excelFiles}
                renderItem={renderExcelFileItem}
                keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                scrollEnabled={false}
                contentContainerStyle={styles.listContainer}
              />
              {pagination.totalPages > 1 && (
                <View style={styles.pagination}>
                  <Text style={styles.pageInfo}>
                    Showing {excelFiles.length} of {pagination.totalEntries} files
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.pageButtons}>
                      {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => (
                        <TouchableOpacity
                          key={pageNum}
                          style={[
                            styles.pageButton,
                            pageNum === pagination.page && styles.pageButtonActive,
                          ]}
                          onPress={() => handlePageChange(pageNum)}
                        >
                          <Text
                            style={[
                              styles.pageButtonText,
                              pageNum === pagination.page && styles.pageButtonTextActive,
                            ]}
                          >
                            {pageNum}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      {/* Upload Modal */}
      <Modal
        visible={showUploadModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseUploadModal}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <Ionicons name="document-text-outline" size={24} color="#6366F1" />
                <Text style={styles.modalTitle}>Upload Guest List</Text>
              </View>
              <TouchableOpacity onPress={handleCloseUploadModal} disabled={uploading}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.sampleSection}>
                <View style={styles.sampleInfo}>
                  <Text style={styles.sampleTitle}>Download Sample Excel</Text>
                  <Text style={styles.sampleDescription}>Get a template to see the correct format</Text>
                </View>
                <TouchableOpacity
                  style={styles.downloadButton}
                  onPress={handleDownloadSample}
                  disabled={uploading}
                >
                  <Ionicons name="download-outline" size={20} color="#6366F1" />
                  <Text style={styles.downloadButtonText}>Download Sample</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.formSection}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    Guest List Title <Text style={styles.required}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={uploadTitle}
                    onChangeText={setUploadTitle}
                    placeholder="Enter guest list title"
                    editable={!uploading}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Description</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={uploadDescription}
                    onChangeText={setUploadDescription}
                    placeholder="Enter description (optional)"
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                    editable={!uploading}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>
                    Excel File <Text style={styles.required}>*</Text>
                  </Text>
                  <TouchableOpacity style={styles.filePicker} onPress={handleFileSelect} disabled={uploading}>
                    {uploadFile ? (
                      <View style={styles.fileSelected}>
                        <Ionicons name="document-text-outline" size={24} color="#10B981" />
                        <View style={styles.fileInfo}>
                          <Text style={styles.fileName}>{uploadFile.name}</Text>
                          <Text style={styles.fileSize}>{(uploadFile.size / 1024).toFixed(2)} KB</Text>
                        </View>
                        {!uploading && (
                          <TouchableOpacity onPress={() => setUploadFile(null)}>
                            <Ionicons name="close-circle" size={20} color="#EF4444" />
                          </TouchableOpacity>
                        )}
                      </View>
                    ) : (
                      <>
                        <Ionicons name="cloud-upload-outline" size={40} color="#9CA3AF" />
                        <Text style={styles.filePickerText}>Tap to browse Excel file</Text>
                        <Text style={styles.fileTypes}>Supports .xls, .xlsx (Max 10MB)</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>

                {uploadError ? (
                  <View style={styles.uploadErrorContainer}>
                    <Ionicons name="alert-circle-outline" size={16} color="#991B1B" />
                    <Text style={styles.uploadErrorText}>{uploadError}</Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleCloseUploadModal}
                  disabled={uploading}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    (!uploadTitle.trim() || !uploadFile || uploading) && styles.submitButtonDisabled,
                  ]}
                  onPress={handleUploadSubmit}
                  disabled={!uploadTitle.trim() || !uploadFile || uploading}
                >
                  {uploading ? (
                    <>
                      <ActivityIndicator size="small" color="#FFFFFF" />
                      <Text style={styles.submitButtonText}>Uploading...</Text>
                    </>
                  ) : (
                    <>
                      <Ionicons name="cloud-upload-outline" size={20} color="#FFFFFF" />
                      <Text style={styles.submitButtonText}>Upload Guest List</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* View Modal */}
      <Modal
        visible={showViewModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, styles.viewModalContent]}>
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderLeft}>
                <Text style={styles.modalTitle}>{selectedFile?.title || 'Guest List'}</Text>
              </View>
              <TouchableOpacity onPress={handleCloseModal}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <View style={styles.viewModalBody}>
              <View style={styles.searchContainer}>
                <Ionicons name="search-outline" size={20} color="#9CA3AF" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search guests..."
                  value={viewSearchTerm}
                  onChangeText={(text) => {
                    setViewSearchTerm(text);
                    setViewCurrentPage(1);
                  }}
                />
                <Text style={styles.searchCount}>{filteredData.length} guests found</Text>
              </View>

              <FlatList
                data={paginatedData}
                renderItem={renderGuestListItem}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.viewListContainer}
                ListEmptyComponent={() => (
                  <View style={styles.emptyState}>
                    <Ionicons name="people-outline" size={48} color="#D1D5DB" />
                    <Text style={styles.emptyText}>No guests found</Text>
                  </View>
                )}
              />

              {totalPages > 1 && (
                <View style={styles.pagination}>
                  <Text style={styles.pageInfo}>
                    Showing {startIndex + 1} to {Math.min(startIndex + rowsPerPage, filteredData.length)} of{' '}
                    {filteredData.length} guests
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.pageButtons}>
                      <TouchableOpacity
                        style={styles.pageButton}
                        onPress={() => setViewCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={viewCurrentPage === 1}
                      >
                        <Text style={styles.pageButtonText}>Previous</Text>
                      </TouchableOpacity>

                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (viewCurrentPage <= 3) {
                          pageNum = i + 1;
                        } else if (viewCurrentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = viewCurrentPage - 2 + i;
                        }

                        return (
                          <TouchableOpacity
                            key={pageNum}
                            style={[
                              styles.pageButton,
                              pageNum === viewCurrentPage && styles.pageButtonActive,
                            ]}
                            onPress={() => setViewCurrentPage(pageNum)}
                          >
                            <Text
                              style={[
                                styles.pageButtonText,
                                pageNum === viewCurrentPage && styles.pageButtonTextActive,
                              ]}
                            >
                              {pageNum}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}

                      <TouchableOpacity
                        style={styles.pageButton}
                        onPress={() => setViewCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={viewCurrentPage === totalPages}
                      >
                        <Text style={styles.pageButtonText}>Next</Text>
                      </TouchableOpacity>
                    </View>
                  </ScrollView>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Delete Confirmation Modal */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="fade"
        statusBarTranslucent
      >
        <View style={styles.deleteOverlay}>
          <View style={styles.deleteModal}>
            <View style={styles.deleteIconCircle}>
              <Ionicons name="trash-outline" size={24} color="#EF4444" />
            </View>
            
            <Text style={styles.deleteTitle}>Delete Guest List</Text>
            
            <Text style={styles.deleteDesc}>
              Are you sure you want to delete "{deleteTarget?.title}"? This action cannot be undone.
            </Text>
            
            <View style={styles.deleteActionRow}>
              <TouchableOpacity style={styles.deleteCancelBtn} onPress={handleCancelDelete}>
                <Text style={styles.deleteCancelText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.deleteConfirmBtn} onPress={handleConfirmDelete}>
                <Text style={styles.deleteConfirmText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#341a50',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 4,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 8,
    gap: 8,
  },
  errorText: {
    flex: 1,
    color: '#991B1B',
    fontSize: 14,
  },
  listContainer: {
    padding: 16,
  },
  guestCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    marginBottom: 10,
  },
  left: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    flex: 1,
  },
  fileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guestInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  date: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  viewButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    marginHorizontal: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
    marginTop: 12,
  },
  emptySubText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
  uploadEmptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4e2e68',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
    gap: 8,
  },
  uploadEmptyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  pagination: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  pageInfo: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 8,
  },
  pageButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  pageButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    minWidth: 36,
    alignItems: 'center',
  },
  pageButtonActive: {
    backgroundColor: '#6366F1',
  },
  pageButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  pageButtonTextActive: {
    color: '#FFFFFF',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    padding: 20,
  },
  viewModalContent: {
    height: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
  },
  sampleSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  sampleInfo: {
    flex: 1,
  },
  sampleTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  sampleDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  downloadButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6366F1',
  },
  formSection: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  required: {
    color: '#EF4444',
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  filePicker: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  fileSelected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  fileInfo: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  fileSize: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  filePickerText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
  },
  fileTypes: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
  uploadErrorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  uploadErrorText: {
    flex: 1,
    color: '#991B1B',
    fontSize: 12,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    marginBottom: Platform.OS === 'ios' ? 20 : 10,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  submitButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4e2e68',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  viewModalBody: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
  },
  searchCount: {
    fontSize: 12,
    color: '#6B7280',
  },
  viewListContainer: {
    paddingBottom: 20,
  },
  guestDetailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  guestDetailRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  guestDetailLabel: {
    width: 100,
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  guestDetailValue: {
    flex: 1,
    fontSize: 12,
    color: '#1F2937',
  },
  // Delete Modal Styles
  deleteOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  deleteModal: {
    width: "80%",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  deleteIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteTitle: {
    fontSize: 16,
    fontWeight: "800",
    marginTop: 12,
    color: "#111827",
  },
  deleteDesc: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 16,
  },
  deleteActionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 18,
    width: "100%",
  },
  deleteCancelBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  deleteCancelText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#374151",
  },
  deleteConfirmBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    alignItems: "center",
  },
  deleteConfirmText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});

export default GuestsTab;