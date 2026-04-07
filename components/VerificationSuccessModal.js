import { Ionicons } from "@expo/vector-icons";
import { Modal, StyleSheet, Text, View } from "react-native";

const VerificationSuccessModal = ({ visible }) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
          <View style={styles.iconWrapper}>
            <Ionicons name="checkmark" size={32} color="#fff" />
          </View>
          <Text style={styles.text}>Verification Success</Text>
        </View>
      </View>
    </Modal>
  );
};


const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  popup: {
    width: 220,
    backgroundColor: "#fff",
    borderRadius: 24,
    paddingVertical: 28,
    alignItems: "center",
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: "#2d145f",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  text: {
    fontSize: 14,
    fontWeight: "600",
    color: "#2d145f",
  },
});
export default VerificationSuccessModal;
