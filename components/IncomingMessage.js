import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

const IncomingMessage = ({ text, time, attachment }) => {
  return (
    <View style={styles.incomingRow}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>SM</Text>
      </View>

      <View>
        <View style={styles.bubble}>
          <Text style={styles.text}>{text}</Text>

          {attachment && (
            <View style={styles.attachment}>
              <Ionicons name="location-outline" size={14} />
              <Text style={styles.attachmentText}>Venue</Text>
            </View>
          )}
        </View>

        <Text style={styles.time}>{time}</Text>
      </View>
    </View>
  );
};

export default IncomingMessage;

const styles = StyleSheet.create({
  incomingRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#8B5CF6",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 6,
  },
  avatarText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "600",
  },
  bubble: {
    backgroundColor: "#F3F4F6",
    padding: 10,
    borderRadius: 12,
    maxWidth: "80%",
  },
  text: {
    fontSize: 12,
    color: "#111827",
  },
  attachment: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E5E7EB",
    padding: 6,
    borderRadius: 8,
    marginTop: 6,
  },
  attachmentText: {
    fontSize: 11,
    marginLeft: 4,
  },
  time: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
  },
});
