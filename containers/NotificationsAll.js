import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { getNotificationsList, markNotificationAsRead } from "../apis/api";

const NotificationsAll = ({ navigation }) => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [unreadCount, setUnreadCount] = useState(0);
    const [scrollY, setScrollY] = useState(0);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            setLoading(true);
            const response = await getNotificationsList();

            if (response.success && response.data) {
                setNotifications(response.data);
                const unread = response.data.filter(item => item.status === "unread").length;
                setUnreadCount(unread);
            }
        } catch (error) {
            console.error("Error fetching notifications:", error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const notificationDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        if (notificationDate.getTime() === today.getTime()) {
            return "TODAY";
        } else if (notificationDate.getTime() === yesterday.getTime()) {
            return "YESTERDAY";
        } else {
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            }).toUpperCase();
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const formatFullDate = (dateString) => {
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.toLocaleString('default', { month: 'short' });
        const year = date.getFullYear();
        const time = formatTime(dateString);
        return `${day} ${month} ${year} • ${time}`;
    };

    const handleMarkAllAsRead = async (date, sectionNotifications) => {
        try {
            const unreadIds = sectionNotifications
                .filter(item => item.status === "unread")
                .map(item => item.id);

            if (unreadIds.length === 0) {
                Alert.alert("Info", "All notifications in this section are already read");
                return;
            }

            const response = await markNotificationAsRead("all_read");

            if (response.success) {
                const updatedNotifications = notifications.map(item =>
                    ({ ...item, status: "read" })
                );

                setNotifications(updatedNotifications);
                setUnreadCount(0);

                Alert.alert("Success", "All notifications marked as read");
            } else {
                Alert.alert("Info", "Marking notifications individually...");

                const promises = unreadIds.map(id => markNotificationAsRead(id));
                const results = await Promise.all(promises);

                const allSuccess = results.every(result => result.success);

                if (allSuccess) {
                    const updatedNotifications = notifications.map(item =>
                        unreadIds.includes(item.id) ? { ...item, status: "read" } : item
                    );

                    setNotifications(updatedNotifications);

                    const newUnreadCount = updatedNotifications.filter(item => item.status === "unread").length;
                    setUnreadCount(newUnreadCount);

                    Alert.alert("Success", "All notifications marked as read");
                } else {
                    Alert.alert("Error", "Failed to mark some notifications as read");
                }
            }
        } catch (error) {
            console.error("Error marking all as read:", error);
            Alert.alert("Error", "Failed to mark notifications as read");
        }
    };

    const groupedNotifications = notifications.reduce((groups, notification) => {
        const dateKey = formatDate(notification.createdAt);
        if (!groups[dateKey]) {
            groups[dateKey] = [];
        }
        groups[dateKey].push(notification);
        return groups;
    }, {});

    const notificationGroups = Object.keys(groupedNotifications).map(date => ({
        date,
        notifications: groupedNotifications[date]
    }));

    const NotificationItem = ({ item }) => (
        <TouchableOpacity
            style={styles.notificationCard}
            onPress={async () => {
                if (item.status === "unread") {
                    const response = await markNotificationAsRead(item.id);
                    if (response.success) {
                        const updatedNotifications = notifications.map(notification =>
                            notification.id === item.id ? { ...notification, status: "read" } : notification
                        );
                        setNotifications(updatedNotifications);
                        const newUnreadCount = updatedNotifications.filter(n => n.status === "unread").length;
                        setUnreadCount(newUnreadCount);
                    }
                }
            }}
        >
            <View style={styles.iconWrap}>
                <Ionicons name="notifications-outline" size={18} color="#6D28D9" />
            </View>

            <View style={styles.textWrap}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.desc}>{item.description}</Text>
                <Text style={styles.time}>{formatFullDate(item.createdAt)}</Text>
            </View>

            {item.status === "unread" && (
                <View style={styles.unreadDot} />
            )}
        </TouchableOpacity>
    );

    const SectionHeader = ({ title, notifications: sectionNotifications }) => {
        const hasUnread = sectionNotifications.some(item => item.status === "unread");

        return (
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{title}</Text>
                {hasUnread && (
                    <TouchableOpacity onPress={() => handleMarkAllAsRead(title, sectionNotifications)}>
                        <Text style={styles.markRead}>Mark all as read</Text>
                    </TouchableOpacity>
                )}
            </View>
        );
    };

    const renderNotificationGroup = ({ item }) => (
        <View>
            <SectionHeader
                title={item.date}
                notifications={item.notifications}
            />
            {item.notifications.map(notification => (
                <NotificationItem key={notification.id} item={notification} />
            ))}
        </View>
    );

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.mainContainer}>
                {/* Fixed Header for Loading State */}
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()}>
                            <Ionicons name="chevron-back" size={22} color="#111827" />
                        </TouchableOpacity>

                        <Text style={styles.headerTitleCentered}>Notification</Text>

                        {/* <View style={styles.newBadge}>
                            <Text style={styles.newBadgeText}>1 NEW</Text>
                        </View> */}
                    </View>
                </View>
                
                <View style={[styles.loadingContainer, { paddingTop: 120 }]}>
                    <ActivityIndicator size="large" color="#341a50" />
                    <Text style={styles.loadingText}>Loading notifications...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <View style={styles.mainContainer}>
            {/* Fixed Header */}
            <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="chevron-back" size={22} color="#111827" />
                    </TouchableOpacity>

                    <Text style={styles.headerTitleCentered}>Notification</Text>

                    {unreadCount > 0 ? (
                        <View style={styles.newBadge}>
                            <Text style={styles.newBadgeText}>{unreadCount} NEW</Text>
                        </View>
                    ) : (
                        <View style={styles.placeholderBadge} />
                    )}
                </View>
            </View>

            {/* Scrollable Content */}
            {notifications.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No notifications found</Text>
                </View>
            ) : (
                <FlatList
                    data={notificationGroups}
                    renderItem={renderNotificationGroup}
                    keyExtractor={(item) => item.date}
                    showsVerticalScrollIndicator={false}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                    contentContainerStyle={styles.scrollContent}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: "#FFFFFF",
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
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    
    backButton: {
        width: 40,
    },
    
    headerTitleCentered: {
        flex: 1,
        textAlign: "center",
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },
    
    newBadge: {
        backgroundColor: "#341a50",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 5,
        minWidth: 60,
        alignItems: 'center',
    },
    
    placeholderBadge: {
        width: 60,
        height: 30,
    },
    
    newBadgeText: {
        color: "#FFFFFF",
        fontSize: 11,
        fontWeight: "600",
    },
    
    // Scrollable Content Styles
    scrollContent: {
        paddingTop: 140, // Height of fixed header (80 + 12 + 48 ≈ 140px)
        paddingBottom: 20,
    },
    
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    
    loadingText: {
        marginTop: 10,
        color: '#6B7280',
        fontSize: 14,
    },
    
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 140, // Account for fixed header
    },
    
    emptyText: {
        color: '#6B7280',
        fontSize: 14,
    },
    
    sectionHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: "#F9FAFB",
    },
    
    sectionTitle: {
        fontSize: 12,
        fontWeight: "600",
        color: "#6B7280",
        letterSpacing: 1,
    },
    
    markRead: {
        fontSize: 12,
        fontWeight: "500",
        color: "#341a50",
    },
    
    notificationCard: {
        flexDirection: "row",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#F3F4F6",
        position: 'relative',
    },
    
    iconWrap: {
        height: 40,
        width: 40,
        borderRadius: 20,
        backgroundColor: "#EDE9FE",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },
    
    textWrap: {
        flex: 1,
        marginRight: 20,
    },
    
    title: {
        fontSize: 14,
        fontWeight: "600",
        color: "#111827",
        marginBottom: 4,
    },
    
    desc: {
        fontSize: 13,
        color: "#6B7280",
        marginBottom: 6,
    },
    
    time: {
        fontSize: 11,
        color: "#9CA3AF",
    },
    
    unreadDot: {
        position: 'absolute',
        top: 20,
        right: 16,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: "#EF4444",
    },
});

export default NotificationsAll;