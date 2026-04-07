import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import {
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const EventCreateScreen = () => {
  const navigation = useNavigation();

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handleHostPress = () => {
    navigation.navigate("CreateEventStepOne");
  };

  const handleVendorPress = () => {
    navigation.navigate("CreateEventStepOne", { userType: "user" });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.bannerContainer}>
        <Image
          source={require("../assets/images/first.png")}
          style={styles.banner}
        />
        <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
          <Ionicons name="arrow-back" size={20} color="#000" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Utsav Events</Text>
          <Text style={styles.subtitle}>
            Plan your dream celebration with India's finest vendors
          </Text>

          <Text style={styles.sectionTitle}>
            How do you want to use Utsav?
          </Text>

          <TouchableOpacity 
            style={styles.card} 
            onPress={handleHostPress} 
          >
            <View style={styles.iconCircle}>
              <Text style={styles.icon}>✨</Text>
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>I'm a Host</Text>
              <Text style={styles.cardSubtitle}>
                Planning a wedding, party, or corporate event.
              </Text>
            </View>
          </TouchableOpacity>

          {/* Vendor Card */}
          <TouchableOpacity 
            style={styles.card} 
            onPress={handleVendorPress} // Added onPress
          >
            <View style={styles.iconCircle}>
              <Text style={styles.icon}>🎁</Text>
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>I'm a Vendor</Text>
              <Text style={styles.cardSubtitle}>
                Offering catering, decor, or photography services.
              </Text>
            </View>
          </TouchableOpacity>
          
          <View style={styles.bottomSpace} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

// Styles remain the same
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
  },


  scrollContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },

  bannerContainer: {
    position: "relative",
  },

  banner: {
    width: "100%",
    height: 300,
    resizeMode: "cover",
  },

  backButton: {
    position: "absolute",
    top: 20,
    left: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },

  content: {
    padding: 20,
    paddingBottom: 40,
    flex: 1,
    marginTop: 50, 
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#000",
    marginTop: 10,
    marginBottom: 8,
  },

  subtitle: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 40,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 20,
    color: "#000",
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EAEAEA",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },

  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  icon: {
    fontSize: 20,
  },

  cardText: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
  },

  cardSubtitle: {
    fontSize: 13,
    color: "#666",
    marginTop: 4,
    lineHeight: 18,
  },

  bottomSpace: {
    height: 60,
  },
});

export default EventCreateScreen;