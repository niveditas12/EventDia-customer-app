import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { resendOtp, verifyOtp } from "../apis/api";
import { storeLoginData } from "../apis/storageService";

const OtpScreen = ({ navigation, route }) => {
  const { mobile = "9876543210" } = route.params || {};

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timer, setTimer] = useState(45);
  const [canResend, setCanResend] = useState(false);
  const inputs = useRef([]);

  useEffect(() => {
    let interval;
    if (timer > 0 && !canResend) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
    } else if (timer === 0) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [timer, canResend]);

  const resetTimer = () => {
    setTimer(45);
    setCanResend(false);
  };

  const handleChange = (value, index) => {
    if (/^[0-9]$/.test(value) || value === "") {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < 3) {
        inputs.current[index + 1].focus();
      }
    }
  };

  const handleBackspace = (e, index) => {
    if (e.nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) return;

    try {
      setResendLoading(true);

      const res = await resendOtp({
        phone: String(mobile),
      });

      if (res?.success) {
        Toast.show({
          type: 'success',
          text1: 'Success',
          text2: res?.message || 'OTP resent successfully',
          visibilityTime: 3000,
        });

        resetTimer();
        setOtp(["", "", "", ""]);
        if (inputs.current[0]) {
          inputs.current[0].focus();
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Failed',
          text2: res?.message || 'Failed to resend OTP',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || 'Something went wrong',
        visibilityTime: 4000,
      });
    } finally {
      setResendLoading(false);
    }
  };

  const saveLoginData = async (data) => {
    try {
      if (data.token) {
        await AsyncStorage.setItem('token', data.token);
      }
      if (data.user) {
        await AsyncStorage.setItem('user', JSON.stringify(data.user));
      }

      await AsyncStorage.setItem('isLoggedIn', 'true');

      return true;
    } catch (error) {
      return false;
    }
  };

  const handleVerify = async () => {
    const enteredOtp = otp.join("");

    if (enteredOtp.length !== 4) {
      Toast.show({
        type: 'error',
        text1: 'Invalid OTP',
        text2: 'Please enter 4-digit OTP',
        visibilityTime: 3000,
      });
      return;
    }

    try {
      setLoading(true);

      const res = await verifyOtp({
        phone: mobile,
        otp: enteredOtp,
      });


      if (res?.success) {
        const saveSuccess = await storeLoginData({
          token: res.data?.token,
          user: res.data?.user
        });


        if (saveSuccess) {
          Toast.show({
            type: 'success',
            text1: 'Success',
            text2: 'Login successful!',
            visibilityTime: 3000,
          });
          const storedToken = await AsyncStorage.getItem('token');
          setTimeout(() => {
            navigation.replace("MainTabs");
          }, 1500);
        } else {
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'Failed to save login data',
            visibilityTime: 3000,
          });
        }
      } else {
        Toast.show({
          type: 'error',
          text1: 'Verification Failed',
          text2: res?.message || 'Invalid OTP',
          visibilityTime: 3000,
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error?.response?.data?.message || 'Something went wrong',
        visibilityTime: 4000,
      });
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={20} color="#000" />
      </TouchableOpacity>
      <View style={styles.header}>
        <Text style={styles.title}>Verify OTP</Text>
        <Text style={styles.subtitle}>
          Enter the 4-digit code sent to +91{" "}
          <Text style={styles.phone}>{mobile}</Text>
        </Text>
      </View>

      <View style={styles.otpContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputs.current[index] = ref)}
            style={styles.otpInput}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={(value) => handleChange(value, index)}
            onKeyPress={(e) => handleBackspace(e, index)}
          />
        ))}
      </View>

      <Text style={styles.resendText}>
        Didn't receive code?{" "}
        {canResend ? (
          <TouchableOpacity onPress={handleResendOtp} disabled={resendLoading}>
            <Text style={styles.resendLink}>
              {resendLoading ? "Resending..." : "Resend OTP"}
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.timerText}>Resend in {formatTime(timer)}</Text>
        )}
      </Text>

      <TouchableOpacity
        style={styles.verifyButton}
        onPress={handleVerify}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.verifyText}>Verify & Continue</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default OtpScreen;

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

  title: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 30,
    color: "#0D0D0D",
  },

  subtitle: {
    fontSize: 14,
    color: "#6B6B6B",
    marginTop: 8,
    lineHeight: 20,
  },

  phone: {
    color: "#0D0D0D",
    fontWeight: "600",
  },

  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-evenly",
    marginTop: 25,
  },

  otpInput: {
    width: 64,
    height: 64,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    textAlign: "center",
    fontSize: 22,
    fontWeight: "600",
    color: "#000",
  },

  resendText: {
    textAlign: "center",
    marginTop: 24,
    fontSize: 13,
    color: "#6B6B6B",
  },

  resendLink: {
    color: "#341a50",
    fontWeight: "500",
  },

  timerText: {
    color: "#FF3B30",
    fontWeight: "500",
  },

  verifyButton: {
    backgroundColor: "#341a50",
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: "center",
    marginTop: 20,
  },
  verifyText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
});