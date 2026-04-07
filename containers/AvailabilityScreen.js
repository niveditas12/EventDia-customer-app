import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const DATES = [
  "", "", "", "1", "2", "3",
  "4", "5", "6", "7", "8", "9", "10",
  "11", "12", "13", "14", "15", "16", "17",
  "18", "19", "20", "21", "22", "23", "24",
  "25", "26", "27", "28", "29", "30", "31",
];

const BOOKED = ["6", "12", "13", "19", "26", "27"];

const AvailabilityScreen = ({ navigation, route }) => {
  const [selectedDate, setSelectedDate] = useState("15");
  const { vendorName } = route.params || {};

  return (
    <View style={styles.container}>
      <View style={styles.headerIcons}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#000" />
        </TouchableOpacity>

        <View style={styles.rightIcons}>
          <Ionicons name="share-social-outline" size={20} color="#000" />
          <Ionicons name="heart-outline" size={20} color="#000" />
        </View>
      </View>
      <Text style={styles.pageTitle}>Check Availability</Text>
      <Text style={styles.subTitle}>Select your event date</Text>
      <View style={styles.monthRow}>
        <Ionicons name="chevron-back" size={20} color="#111827" />
        <Text style={styles.monthText}>October 2024</Text>
        <Ionicons name="chevron-forward" size={20} color="#111827" />
      </View>
      <View style={styles.daysRow}>
        {DAYS.map((day) => (
          <Text key={day} style={styles.dayText}>
            {day}
          </Text>
        ))}
      </View>

      <View style={styles.calendar}>
        {DATES.map((date, index) => {
          const isBooked = BOOKED.includes(date);
          const isSelected = date === selectedDate;

          return (
            <TouchableOpacity
              key={index}
              disabled={!date || isBooked}
              onPress={() => setSelectedDate(date)}
              style={[
                styles.dateBox,
                isSelected && styles.selectedDate,
              ]}
            >
              <Text
                style={[
                  styles.dateText,
                  isSelected && styles.selectedText,
                  isBooked && styles.bookedText,
                ]}
              >
                {date}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.legend}>
        <LegendItem color="#6366F1" label="Selected Date" />
        <LegendItem color="#f9bac0" label="Booked / Unavailable" />
        <LegendItem color="#E5E7EB" label="Available" />
      </View>

      <TouchableOpacity style={styles.enquiryBtn}>
        <Ionicons name="send" size={16} color="#fff" />
        <Text style={styles.enquiryText}>Send Enquiry</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AvailabilityScreen;

const LegendItem = ({ color, label }) => (
  <View style={styles.legendItem}>
    <View style={[styles.legendDot, { backgroundColor: color }]} />
    <Text style={styles.legendText}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
  },

  headerIcons: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 44,
  },

  rightIcons: {
    flexDirection: "row",
    gap: 14,
  },

  pageTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 14,
    color: "#000",
  },

  subTitle: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 16,
  },

  monthRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    marginBottom: 12,
  },

  monthText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },

  daysRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  dayText: {
    width: "14.28%",
    textAlign: "center",
    fontSize: 11,
    color: "#6B7280",
  },

  calendar: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
  },

  dateBox: {
    width: "14.28%",
    height: 42,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    marginVertical: 4,
    backgroundColor: "#FFFFFF",
  },

  dateText: {
    fontSize: 13,
    color: "#111827",
  },

  selectedDate: {
        backgroundColor: "#341a50",
  },

  selectedText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  bookedText: {
    color: "#EF4444",
    fontWeight: "600",
  },

  legend: {
    marginTop: 24,
    gap: 10,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  legendDot: {
    width: 20,
    height: 20,
    borderRadius: 5,
  },

  legendText: {
    fontSize: 12,
    color: "#374151",
  },

 enquiryBtn: {
        backgroundColor: "#341a50",
        paddingVertical: 14,
        borderRadius: 14,
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        gap: 8,
        marginTop: 20,
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 5,
    },

    enquiryText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "700",
    },
});
