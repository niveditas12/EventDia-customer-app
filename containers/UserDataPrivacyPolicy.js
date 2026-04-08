import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { getSettings } from '../apis/api';

const UserDataPrivacyPolicy = ({ navigation }) => {
  const [privacyPolicies, setPrivacyPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    fetchPrivacyPolicies();
  }, []);

  const fetchPrivacyPolicies = async () => {
    try {
      setLoading(true);
      const response = await getSettings();
      
      if (response.success && response.settings?.userPolicy) {
        setPrivacyPolicies(response.settings.userPolicy);
        const initialExpandedState = {};
        response.settings.userPolicy.forEach((_, index) => {
          initialExpandedState[index] = false;
        });
        setExpandedSections(initialExpandedState);
      } else {
        setError('No privacy policy data available');
      }
    } catch (err) {
      setError('Failed to load privacy policies');
      console.error('Error fetching privacy policies:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSection = (index) => {
    setExpandedSections(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const handleScroll = (event) => {
    setScrollY(event.nativeEvent.contentOffset.y);
  };

  const renderPolicyItem = (item, index) => {
    const isExpanded = expandedSections[index] || false;
    
    return (
      <View key={index} style={styles.policyCard}>
        <TouchableOpacity
          onPress={() => toggleSection(index)}
          activeOpacity={0.7}
          style={styles.cardHeader}
        >
          <View style={styles.headerContent}>
            <View style={styles.sectionNumber}>
              <Text style={styles.sectionNumberText}>{index + 1}</Text>
            </View>
            <View style={styles.titleContainer}>
              <Text style={styles.policyTitle}>
                {item.title}
              </Text>
            </View>
          </View>
          
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color="#666"
          />
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.cardContent}>
            <Text style={styles.policyDescription}>
              {item.content}
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>User Data Privacy Policy</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4F46E5" />
          {/* <Text style={styles.loadingText}>Loading Privacy Policy...</Text> */}
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
        <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>
            <Text style={styles.headerTitleCentered}>Privacy Policy</Text>
            <View style={styles.placeholder} />
          </View>
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={50} color="#EF4444" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={fetchPrivacyPolicies}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitleCentered}>User Data Privacy Policy</Text>
          <View style={styles.placeholder} />
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.infoCard}>
          <Ionicons name="shield-checkmark" size={28} color="#4F46E5" style={styles.infoIcon} />
          <Text style={styles.infoTitle}>User Data Privacy Policy</Text>
        </View>

        {privacyPolicies.map((item, index) => renderPolicyItem(item, index))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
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
  
  // fixedHeaderShadow: {
  //   borderBottomWidth: 1,
  //   borderBottomColor: '#F3F4F6',
  //   shadowColor: "#000",
  //   shadowOffset: {
  //     width: 0,
  //     height: 2,
  //   },
  //   shadowOpacity: 0.05,
  //   shadowRadius: 3.84,
  //   elevation: 5,
  // },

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

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 20,
  },
  
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#F9FAFB',
  },
  
  errorText: {
    marginTop: 16,
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 24,
  },
  
  retryButton: {
    backgroundColor: '#341a50',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  
  retryButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  
  scrollContent: {
    paddingTop: 120,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  
  infoCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  
  infoIcon: {
    marginBottom: 8,
  },
  
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0369A1',
    textAlign: 'center',
  },
  
  policyCard: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  sectionNumber: {
    backgroundColor: '#4F46E5',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  
  sectionNumberText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
  
  titleContainer: {
    flex: 1,
  },
  
  policyTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1F2937',
  },
  
  cardContent: {
    padding: 16,
    paddingTop: 0,
  },
  
  policyDescription: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 22,
  },
});

export default UserDataPrivacyPolicy;