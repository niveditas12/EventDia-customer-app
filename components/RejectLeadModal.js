import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const reasonsList = [
  "Not available on that date",
  "Budget doesn't match",
  "Location too far",
  "Other reason",
];

const RejectLeadModal = ({ visible, onConfirm, onCancel }) => {
  const [selectedReason, setSelectedReason] = useState(null);

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.iconCircle}>
            <Ionicons name="close" size={26} color="#EF4444" />
          </View>

          <Text style={styles.title}>Reject This Lead?</Text>
          <Text style={styles.subtitle}>
            Please select a reason (optional)
          </Text>

          {reasonsList.map((reason, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.reasonBox,
                selectedReason === reason && styles.reasonSelected,
              ]}
              onPress={() => setSelectedReason(reason)}
            >
              <Text
                style={[
                  styles.reasonText,
                  selectedReason === reason && styles.reasonTextSelected,
                ]}
              >
                {reason}
              </Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.confirmBtn}
            onPress={() => onConfirm(selectedReason)}
          >
            <Text style={styles.confirmText}>Confirm Rejection</Text>
          </TouchableOpacity>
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
    backgroundColor: "#FEE2E2",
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
    marginBottom: 14,
  },

  reasonBox: {
    width: "100%",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 10,
    backgroundColor: "#F9FAFB",
  },

  reasonSelected: {
    borderColor: "#EF4444",
    backgroundColor: "#FEF2F2",
  },

  reasonText: {
    fontSize: 13,
    color: "#374151",
  },

  reasonTextSelected: {
    color: "#B91C1C",
    fontWeight: "600",
  },

  confirmBtn: {
    width: "100%",
    backgroundColor: "#DC2626",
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

export default RejectLeadModal;
