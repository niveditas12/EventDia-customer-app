import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const BookingsTab = ({ navigation }) => {
  const [activeStatusTab, setActiveStatusTab] = useState('Upcoming');

  const statsData = {
    Upcoming: 2,
    Completed: 4,
    Cancelled: 1
  };

  const statusTabs = ['Upcoming', 'Past', 'Cancelled'];

 const handleViewDetails = (bookingData) => {
  navigation.navigate('BookingDetailsScreen', { 
    bookingData: bookingData 
  });
};


  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {statusTabs.map((tab) => (
          <TouchableOpacity 
            key={tab}
            style={[styles.tab, activeStatusTab === tab && styles.activeTab]}
            onPress={() => setActiveStatusTab(tab)}
          >
            <Text style={[styles.tabText, activeStatusTab === tab && styles.activeTabText]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false} 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statsData.Upcoming}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statsData.Completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{statsData.Cancelled}</Text>
            <Text style={styles.statLabel}>Cancelled</Text>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Sarah & Michael</Text>
            <View style={styles.confirmedChip}>
              <Text style={styles.confirmedText}>CONFIRMED</Text>
            </View>
          </View>

          <Text style={styles.cardSub}>Wedding Photography</Text>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} />
            <Text style={styles.infoText}>March 25, 2024</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={14} />
            <Text style={styles.infoText}>2:00 PM - 10:00 PM</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} />
            <Text style={styles.infoText}>Grand Plaza Hotel, NYC</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.viewBtn}
              onPress={() => handleViewDetails({
                title: 'Sarah & Michael',
                service: 'Wedding Photography',
                date: 'March 25, 2024',
                time: '2:00 PM - 10:00 PM',
                location: 'Grand Plaza Hotel, NYC',
                status: 'CONFIRMED',
                customer: 'Sarah Mitchell',
                phone: '(555) 123-4567',
                email: 'sarah@email.com',
                totalAmount: '₹2,800',
                paid: '₹1,400',
                balance: '₹1,400'
              })}
            >
              <Text style={styles.viewText}>👁 View Details</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.msgBtn}>
              <Ionicons name="chatbubble-ellipses-outline" size={18} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>John & Emily</Text>
            <View style={styles.pendingChip}>
              <Text style={styles.pendingText}>PENDING</Text>
            </View>
          </View>

          <Text style={styles.cardSub}>Portrait Session</Text>

          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} />
            <Text style={styles.infoText}>March 28, 2024</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={14} />
            <Text style={styles.infoText}>11:00 AM - 1:00 PM</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={14} />
            <Text style={styles.infoText}>Central Park, NYC</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity 
              style={styles.viewBtn}
              onPress={() => handleViewDetails({
                title: 'John & Emily',
                service: 'Portrait Session',
                date: 'March 28, 2024',
                time: '11:00 AM - 1:00 PM',
                location: 'Central Park, NYC',
                status: 'PENDING',
                customer: 'John Smith',
                phone: '(555) 987-6543',
                email: 'john@email.com',
                totalAmount: '₹500',
                paid: '₹250',
                balance: '₹250'
              })}
            >
              <Text style={styles.viewText}>👁 View Details</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.msgBtn}>
              <Ionicons name="chatbubble-ellipses-outline" size={18} />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  tabs: {
    flexDirection: "row",
    marginBottom: 16,
    marginTop: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    marginHorizontal: 2,
  },
  activeTab: { 
    backgroundColor: "#111827" 
  },
  tabText: { 
    fontSize: 13, 
    color: "#6B7280",
    fontWeight: "500" 
  },
  activeTabText: { 
    color: "#FFF", 
    fontWeight: "600" 
  },

  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 3.84,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#6B7280",
    fontWeight: "500",
  },

  card: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  cardTitle: { 
    fontSize: 16, 
    fontWeight: "600",
    color: "#111827"
  },
  cardSub: { 
    fontSize: 13, 
    color: "#6B7280", 
    marginBottom: 12 
  },

  confirmedChip: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  confirmedText: { 
    fontSize: 10, 
    color: "#16A34A", 
    fontWeight: "700" 
  },

  pendingChip: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingText: { 
    fontSize: 10, 
    color: "#D97706", 
    fontWeight: "700" 
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  infoText: { 
    marginLeft: 8, 
    fontSize: 13, 
    color: "#374151" 
  },

  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  viewBtn: {
    flex: 1,
    backgroundColor: "#111827",
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  viewText: { 
    color: "#FFF", 
    fontSize: 13, 
    fontWeight: "600" 
  },

  msgBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    backgroundColor: "#FFFFFF",
  },
});

export default BookingsTab;