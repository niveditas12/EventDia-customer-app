import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { loginSignUp } from "../apis/api";

const LoginScreen = ({ navigation }) => {
  const [phone, setPhone] = useState("");
  const inputRef = useRef(null);

  const handleSendOtp = async () => {
    if (phone.length !== 10) {
      Toast.show({
        type: 'error',
        text1: 'Invalid Phone Number',
        text2: 'Please enter a valid 10-digit phone number',
        visibilityTime: 3000,
      });
      return;
    }
    
    Keyboard.dismiss();
    
    try {
      const payload = {
        phone: phone.toString(),
        role: "user",
      };
      const res = await loginSignUp(payload);

      const receivedOtp = res.otp || res.data?.otp;
      
      Toast.show({
        type: 'success',
        text1: 'OTP Sent Successfully!',
        text2: 'Please check your phone for the OTP',
        visibilityTime: 3000,
      });
      
      navigation.navigate("OtpScreen", {
        mobile: phone,
        receivedOtp: receivedOtp,
        phone: phone
      });
    } catch (error) {
      console.error("Error details:", error);
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || "Something went wrong",
        visibilityTime: 4000,
      });
    }
  };
  
  const handlePhoneChange = (text) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length <= 10) {
      setPhone(cleaned);
    }
    
    if (cleaned.length === 10) {
      Keyboard.dismiss();
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <SafeAreaView style={styles.container}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={20} color="#000" />
        </TouchableOpacity>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome To Eventdia!</Text>
          <Text style={styles.subtitle}>Sign in to continue</Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.label}>Phone Number</Text>

          <View style={styles.phoneContainer}>
            <View style={styles.countryCodeBox}>
              <View style={styles.countryCodeContent}>
                <Text style={styles.countryCodeText}>+91</Text>
                <Ionicons name="chevron-down" size={14} color="#666" />
              </View>
            </View>
            <View style={styles.phoneNumberBox}>
              <TextInput
                ref={inputRef}
                style={styles.phoneInput}
                placeholder="Enter phone number"
                placeholderTextColor="#A0A0A0"
                keyboardType="number-pad"
                maxLength={10}
                value={phone}
                onChangeText={handlePhoneChange}
                returnKeyType="done"
                onSubmitEditing={handleSendOtp}
              />
            </View>
          </View>
          
          <TouchableOpacity
            style={styles.otpButton}
            activeOpacity={0.8}
            onPress={handleSendOtp}
          >
            <Text style={styles.otpText}>Send OTP</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 24,
  },

  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f2f4f6",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },

  header: {
    marginTop: 20,
    marginBottom: 30,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0D0D0D",
    marginBottom: 4,
  },

  subtitle: {
    fontSize: 14,
    color: "#6B6B6B",
    marginBottom: 0,
    marginTop: 5
  },

  inputSection: {
    marginTop: 0,
  },

  label: {
    fontSize: 14,
    color: "#6B6B6B",
    marginBottom: 8,
  },

  phoneContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
  },

  countryCodeBox: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    marginRight: 10,
    height: 52,
    justifyContent: "center",
    minWidth: 80,
  },

  countryCodeContent: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    justifyContent: "center",
  },

  countryCodeText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#000",
    marginRight: 4,
  },

  phoneNumberBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    height: 52,
    justifyContent: "center",
  },

  phoneInput: {
    fontSize: 15,
    color: "#000",
    paddingHorizontal: 16,
    height: "100%",
  },

  otpButton: {
    backgroundColor: "#341a50",
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: "center",
    marginTop: 20,
  },

  otpText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});

export default LoginScreen;