import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import Toast from 'react-native-toast-message';
import { getNotificationsList } from "../apis/api";

const NotificationTab = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await getNotificationsList();
      
      if (response.success) {
        setNotifications(response.data || []);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'Failed to load notifications',
        });
      }
    } catch (error) {
      console.error("Error details:", error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || "Failed to fetch notifications",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const hour = date.getHours();
    const minute = date.getMinutes().toString().padStart(2, '0');
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    
    return `${month} ${day} at ${hour12}:${minute} ${ampm}`;
  };

  const getTagInfo = (type, status) => {
    const tagMap = {
      'booking': { label: 'Vendor', type: 'vendor' },
      'payment': { label: 'Payment', type: 'payment' },
      'urgent': { label: 'Urgent', type: 'urgent' }
    };
    
    return tagMap[type] || { label: 'General', type: 'vendor' };
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading notifications...</Text>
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
      {notifications.map((item, index) => {
        const tagInfo = getTagInfo(item.type, item.status);
        
        return (
          <View key={item.id || index} style={styles.card}>
            <View style={styles.headerRow}>
              <Text style={styles.title}>{item.title}</Text>
            </View>

            <Text style={styles.description}>{item.description}</Text>

            <View style={styles.footerRow}>
              <View style={styles.left}>
                <Tag type={tagInfo.type} label={tagInfo.label} />
                <View style={styles.timeRow}>
                  <Ionicons
                    name="calendar-outline"
                    size={12}
                    color="#9CA3AF"
                  />
                  <Text style={styles.time}>{formatDate(item.createdAt)}</Text>
                </View>
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
};

const Tag = ({ type, label }) => {
  const bg = {
    vendor: "#EEF2FF",
    payment: "#FEF3C7",
    urgent: "#FEE2E2",
  };

  const color = {
    vendor: "#4F46E5",
    payment: "#92400E",
    urgent: "#991B1B",
  };

  return (
    <View style={[styles.tag, { backgroundColor: bg[type] }]}>
      <Text style={[styles.tagText, { color: color[type] }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 10,
    paddingTop: 8,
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

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    marginBottom: 12,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  title: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },

  description: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 6,
    lineHeight: 16,
  },

  footerRow: {
    marginTop: 10,
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },

  tag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },

  tagText: {
    fontSize: 10,
    fontWeight: "700",
  },

  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  time: {
    fontSize: 10,
    color: "#6B7280",
  },
});

export default NotificationTab;                                                                                                      