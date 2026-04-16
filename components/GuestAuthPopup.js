import { Ionicons } from "@expo/vector-icons";
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const GuestAuthPopup = ({
  visible,
  onClose,
  onLogin,
  onSignup,
}) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.popup}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#341a50" />
          </View>

          <Text style={styles.title}>
            Login Required
          </Text>

          <Text style={styles.subtitle}>
            Please login or create an account to continue.
          </Text>

          <TouchableOpacity
            style={styles.loginBtn}
            onPress={onLogin}
          >
            <Text style={styles.loginText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.signupBtn}
            onPress={onSignup}
          >
            <Text style={styles.signupText}>Sign Up</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={onClose}
          >
            <Text style={styles.cancel}>
              Maybe Later
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default GuestAuthPopup;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  popup: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },

  iconContainer: {
    alignItems: "center",
    marginBottom: 5,
  },

  title: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
    textAlign: "center",
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 13,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 18,
  },

  loginBtn: {
    backgroundColor: "#341a50",
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
  },

  loginText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },

  signupBtn: {
    borderWidth: 1,
    borderColor: "#341a50",
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 12,
  },

  signupText: {
    color: "#341a50",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
  },

  cancelBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignSelf: "center",
  },

  cancel: {
    textAlign: "center",
    color: "#341a50",
    fontSize: 13,
    fontWeight: "500",
  },
});