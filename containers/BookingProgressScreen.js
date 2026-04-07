import { Ionicons } from "@expo/vector-icons";
import { useNavigation, useRoute } from "@react-navigation/native";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";

const BookingProgressScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const bookingLogs = route.params?.bookingLogs || [];

  const formatDateTime = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

    const getStatusIcon = (status) => {
    switch(status?.toLowerCase()) {
      case 'accepted':
      case 'approved':
      case 'confirmed':
        return "checkmark-circle";
      case 'pending':
      case 'submitted':
        return "time";
      case 'cancelled':
      case 'rejected':
        return "close-circle";
      default:
        return "information-circle";
    }
  };
  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'accepted':
      case 'approved':
      case 'confirmed':
        return "#22C55E";
      case 'pending':
      case 'submitted':
        return "#F59E0B";
      case 'cancelled':
      case 'rejected':
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };


  const getStatusText = (status) => {
    switch(status?.toLowerCase()) {
      case 'accepted':
        return "Accepted";
      case 'approved':
        return "Approved";
      case 'confirmed':
        return "Confirmed";
      case 'pending':
        return "Pending";
      case 'submitted':
        return "Submitted";
      case 'cancelled':
        return "Cancelled";
      case 'rejected':
        return "Rejected";
      default:
        return status || "Updated";
    }
  };

  // Sort logs by date (newest first)
  const sortedLogs = [...bookingLogs].sort((a, b) => 
    new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Booking Progress</Text>
        </View>
        <View style={{ width: 22 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* CURRENT STATUS */}
        {sortedLogs.length > 0 && (
          <View style={styles.currentStatus}>
            <View style={[styles.statusIcon, { backgroundColor: getStatusColor(sortedLogs[0].status, sortedLogs[0].type) + '20' }]}>
              <Ionicons 
                name={getStatusIcon(sortedLogs[0].status, sortedLogs[0].type)} 
                size={16} 
                color={getStatusColor(sortedLogs[0].status, sortedLogs[0].type)} 
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.currentTitle}>Current Status</Text>
              <Text style={styles.currentStatusText}>
                {getStatusText(sortedLogs[0].status, sortedLogs[0].type)}
              </Text>
              <Text style={styles.currentSub}>
                {sortedLogs[0].remarks || "Booking status updated"}
              </Text>
              {/* {sortedLogs[0].User?.name && (
                <Text style={styles.updaterText}>
                  By: {sortedLogs[0].User.name}
                </Text>
              )} */}
            </View>
          </View>
        )}

        {/* LOG INFO */}
        {bookingLogs.length > 0 ? (
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>
              {bookingLogs.length} Status Update{bookingLogs.length !== 1 ? 's' : ''}
            </Text>
            <Text style={styles.infoText}>
              Track the progress of your booking through each status update.
            </Text>
          </View>
        ) : (
          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>No Status Updates</Text>
            <Text style={styles.infoText}>
              Booking status updates will appear here.
            </Text>
          </View>
        )}

        {/* TIMELINE */}
        <View style={styles.timeline}>
          {sortedLogs.map((log, index) => (
            <TimelineItem
              key={log.id}
              icon={getStatusIcon(log.status, log.type)}
              title={getStatusText(log.status, log.type)}
              desc={log.remarks || "Status updated"}
              time={formatDateTime(log.createdAt)}
              updater={log.User?.name}
              status={log.status}
              type={log.type}
              active={true}
              isLast={index === sortedLogs.length - 1}
            />
          ))}

          {/* DEFAULT LOGS IF NO API DATA */}
          {bookingLogs.length === 0 && (
            <>
              <TimelineItem
                icon="send"
                title="Enquiry Sent"
                desc="Your enquiry was successfully submitted to the vendor"
                time="Oct 10, 2024 at 10:30 AM"
                active
              />

              <TimelineItem
                icon="chatbubble-ellipses"
                title="Vendor Responded"
                desc="The vendor confirmed availability and shared package details"
                time="Oct 10, 2024 at 11:15 AM"
                active
              />

              <TimelineItem
                icon="checkmark-circle"
                title="Booking Confirmed"
                desc="Deposit paid and booking secured for your event date"
                time="Oct 10, 2024 at 2:45 PM"
                active
              />

              <TimelineItem
                icon="lock-closed"
                title="Service Delivered"
                desc="Event photography will be completed on your event date"
                time="Scheduled for Oct 15, 2024"
                pending
                isLast
              />
            </>
          )}
        </View>

        {/* WHAT'S NEXT - Hardcoded Section */}
        <View style={styles.nextBox}>
          <Text style={styles.nextTitle}>What's Next?</Text>

          <NextItem text="Vendor will contact you 1 week before the event to confirm details" />
          <NextItem text="Balance payment due 7 days before event date" />
          <NextItem text="Photos will be delivered within 2 weeks after the event" />
        </View>


        <View style={{ height: 100 }} />
      </ScrollView>

      {/* CTA */}
      <TouchableOpacity style={styles.contactBtn}>
        <Ionicons name="call" size={18} color="#FFFFFF" />
        <Text style={styles.contactText}>Contact Vendor</Text>
      </TouchableOpacity>
    </View>
  );
};

const TimelineItem = ({
  icon,
  title,
  desc,
  time,
  updater,
  status,
  type,
  active,
  pending,
  isLast,
}) => {
  const statusColor = (s, t) => {
    switch(s?.toLowerCase()) {
      case 'accepted':
      case 'approved':
      case 'confirmed':
        return "#22C55E";
      case 'pending':
      case 'submitted':
        return "#F59E0B";
      case 'cancelled':
      case 'rejected':
        return "#EF4444";
      default:
        return t === 'approved' ? "#22C55E" : "#6B7280";
    }
  };

  const color = statusColor(status, type);

  return (
    <View style={styles.timelineRow}>
      <View style={styles.leftColumn}>
        <View
          style={[
            styles.circle,
            { backgroundColor: pending ? "#E5E7EB" : color }
          ]}
        >
          <Ionicons
            name={icon}
            size={14}
            color={pending ? "#9CA3AF" : "#FFFFFF"}
          />
        </View>

        {!isLast && <View style={[styles.line, { backgroundColor: color + '40' }]} />}
      </View>

      <View style={styles.timelineContent}>
        <Text style={styles.timelineTitle}>{title}</Text>
        <Text style={styles.timelineDesc}>{desc}</Text>
        {updater && (
          <Text style={styles.updaterText}>
            Updated by: {updater}
          </Text>
        )}
        <Text style={styles.timelineTime}>{time}</Text>
      </View>
    </View>
  );
};

const NextItem = ({ icon, text }) => (
  <View style={styles.nextItem}>
    <Ionicons name={icon || "information-circle"} size={14} color="#6366F1" />
    <Text style={styles.nextText}>{text}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* HEADER */
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
  },

  headerCenter: {
    flex: 1,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },

  headerSub: {
    fontSize: 11,
    color: "#6B7280",
  },

  /* CURRENT STATUS */
  currentStatus: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#ECFDF5",
    margin: 16,
    padding: 14,
    borderRadius: 14,
  },

  statusIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  currentTitle: {
    fontSize: 12,
    color: "#6B7280",
  },

  currentStatusText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#065F46",
  },

  currentSub: {
    fontSize: 12,
    color: "#047857",
    marginTop: 4,
  },

  updaterText: {
    fontSize: 11,
    color: "#6B7280",
    marginTop: 2,
    fontStyle: "italic",
  },

  /* INFO BOX */
  infoBox: {
    backgroundColor: "#F0F9FF",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E0F2FE",
  },

  infoBox2: {
    backgroundColor: "#F9FAFB",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0369A1",
    marginBottom: 4,
  },

  infoText: {
    fontSize: 12,
    color: "#0C4A6E",
  },

  /* TIMELINE */
  timeline: {
    marginHorizontal: 16,
  },

  timelineRow: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 16,
  },

  leftColumn: {
    alignItems: "center",
  },

  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  line: {
    width: 2,
    height: 60,
    backgroundColor: "#E5E7EB",
    marginTop: 4,
  },

  timelineContent: {
    flex: 1,
  },

  timelineTitle: {
    fontSize: 13,
    fontWeight: "700",
  },

  timelineDesc: {
    fontSize: 12,
    color: "#6B7280",
    marginVertical: 2,
  },

  timelineTime: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 2,
  },

  /* WHAT'S NEXT */
  nextBox: {
    backgroundColor: "#F9FAFB",
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    borderRadius: 14,
  },

  nextTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
  },

  nextItem: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },

  nextText: {
    fontSize: 12,
    color: "#374151",
    flex: 1,
  },

  /* CTA */
  contactBtn: {
    position: "absolute",
    bottom: 16,
    left: 16,
    right: 16,
    backgroundColor: "#6366F1",
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  contactText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default BookingProgressScreen;