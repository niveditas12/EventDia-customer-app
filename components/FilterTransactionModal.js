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

const FilterTransactionModal = ({ visible, onApply, onReset, onClose }) => {
  const [status, setStatus] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  const StatusButton = ({ label }) => (
    <TouchableOpacity
      onPress={() => setStatus(label)}
      style={[
        styles.statusBtn,
        status === label && styles.statusActive,
      ]}
    >
      <Text
        style={[
          styles.statusText,
          status === label && styles.statusActiveText,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          {/* Header */}
          <Text style={styles.title}>Filter Transactions</Text>

          {/* Date Range */}
          <Text style={styles.sectionTitle}>Date Range</Text>
          <View style={styles.row}>
            <View style={styles.inputBox}>
              <TextInput
                placeholder="mm/dd/yyyy"
                value={fromDate}
                onChangeText={setFromDate}
                style={styles.input}
              />
              <Ionicons name="calendar-outline" size={16} color="#9CA3AF" />
            </View>

            <View style={styles.inputBox}>
              <TextInput
                placeholder="mm/dd/yyyy"
                value={toDate}
                onChangeText={setToDate}
                style={styles.input}
              />
              <Ionicons name="calendar-outline" size={16} color="#9CA3AF" />
            </View>
          </View>

          {/* Status */}
          <Text style={styles.sectionTitle}>Status</Text>
          <View style={styles.statusRow}>
            <StatusButton label="All" />
            <StatusButton label="Completed" />
            <StatusButton label="Pending" />
            <StatusButton label="Failed" />
          </View>

          {/* Amount Range */}
          <Text style={styles.sectionTitle}>Amount Range</Text>
          <View style={styles.row}>
            <TextInput
              placeholder="Min"
              value={minAmount}
              onChangeText={setMinAmount}
              keyboardType="numeric"
              style={styles.amountInput}
            />
            <TextInput
              placeholder="Max"
              value={maxAmount}
              onChangeText={setMaxAmount}
              keyboardType="numeric"
              style={styles.amountInput}
            />
          </View>

          {/* Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.resetBtn}
              onPress={() => {
                setStatus("All");
                setFromDate("");
                setToDate("");
                setMinAmount("");
                setMaxAmount("");
                onReset && onReset();
              }}
            >
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.applyBtn}
              onPress={() =>
                onApply({
                  status,
                  fromDate,
                  toDate,
                  minAmount,
                  maxAmount,
                })
              }
            >
              <Text style={styles.applyText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>

          {/* Close */}
          <TouchableOpacity onPress={onClose} style={styles.closeArea} />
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
    width: "88%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 20,
  },

  title: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 14,
    color: "#111827",
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 8,
    marginTop: 6,
  },

  row: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },

  inputBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 10,
    backgroundColor: "#F9FAFB",
  },

  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 13,
  },

  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },

  statusBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },

  statusActive: {
    backgroundColor: "#111827",
  },

  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },

  statusActiveText: {
    color: "#FFFFFF",
  },

  amountInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 12,
    backgroundColor: "#F9FAFB",
    fontSize: 13,
  },

  footer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
  },

  resetBtn: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  resetText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
  },

  applyBtn: {
    flex: 1,
    backgroundColor: "#111827",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },

  applyText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
});

export default FilterTransactionModal;
