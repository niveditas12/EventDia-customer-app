import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
    Modal,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const FollowUpModal = ({ visible, onConfirm, onCancel }) => {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [note, setNote] = useState("");

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Icon */}
          <View style={styles.iconCircle}>
            <Ionicons name="time-outline" size={26} color="#F59E0B" />
          </View>

          {/* Title */}
          <Text style={styles.title}>Set Follow-up Reminder</Text>
          <Text style={styles.subtitle}>
            We’ll remind you to check back with this lead
          </Text>

          {/* Date */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date</Text>
            <View style={styles.inputBox}>
              <TextInput
                placeholder="mm/dd/yyyy"
                value={date}
                onChangeText={setDate}
                style={styles.input}
              />
              <Ionicons name="calendar-outline" size={18} color="#9CA3AF" />
            </View>
          </View>

          {/* Time */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Time</Text>
            <View style={styles.inputBox}>
              <TextInput
                placeholder="--:--"
                value={time}
                onChangeText={setTime}
                style={styles.input}
              />
              <Ionicons name="time-outline" size={18} color="#9CA3AF" />
            </View>
          </View>

          {/* Note */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Reminder Note</Text>
            <TextInput
              placeholder="e.g., Check if they've decided on the package"
              value={note}
              onChangeText={setNote}
              multiline
              style={styles.textArea}
            />
          </View>

          {/* Confirm */}
          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={() => onConfirm({ date, time, note })}
          >
            <Text style={styles.confirmText}>Set Reminder</Text>
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity onPress={onCancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modal: {
    width: "85%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
  },

  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 16,
  },

  inputGroup: {
    width: "100%",
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: "#F9FAFB",
  },

  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111827",
  },

  textArea: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
    height: 80,
    backgroundColor: "#F9FAFB",
    fontSize: 13,
    textAlignVertical: "top",
  },

  confirmBtn: {
    width: "100%",
    backgroundColor: "#F59E0B",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 6,
    marginBottom: 10,
  },

  confirmText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

  cancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
  },
});

export default FollowUpModal;
