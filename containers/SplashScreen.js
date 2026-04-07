import { LinearGradient } from "expo-linear-gradient";
import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { isLoggedIn } from "../apis/storageService";

const SplashScreen = ({ navigation }) => {
 
useEffect(() => {

  const checkLogin = async () => {

    const loggedIn = await isLoggedIn();

    const timer = setTimeout(() => {
      if (loggedIn) {
        navigation.replace("MainTabs");
      } else {
        navigation.replace("OnboardingScreen");
      }
    }, 2000);

    return () => clearTimeout(timer);
  };

  checkLogin();

}, []);

  return (
    <LinearGradient
      colors={["#3d2167", "#5c3bb4", "#8b5cf6", "#8b5cf6", "#8b5cf6"]}
      locations={[0, 0.25, 0.5, 0.75, 1]}
      start={{ x: 0, y: 0 }} 
      end={{ x: 1, y: 1 }}   
      style={styles.container}
    >
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <View style={styles.logoBox}>
            <Image 
              source={require("../assets/images/App icon.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <Text style={styles.title}>EventDia</Text>
          <Text style={styles.tagline}>Your perfect event starts here</Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  safe: {
    flex: 1,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  logoBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
 
  },

  logoImage: {
    width: 60, 
    height: 60,
 
  },

  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  tagline: {
    fontSize: 16,
    color: "#E0E7FF",
    marginTop: 4,
  },
});

export default SplashScreen;