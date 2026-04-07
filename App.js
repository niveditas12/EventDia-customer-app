import { Ionicons } from "@expo/vector-icons";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import * as NavigationBar from "expo-navigation-bar";
import { useEffect } from "react";
import { StatusBar, Text, View } from "react-native";
import Toast from "react-native-toast-message";
import BottomTabNavigator from "./components/BottomTabNavigator";
import AccountDeletionScreen from "./containers/AccountDeletionScreen";
import AvailabilityScreen from "./containers/AvailabilityScreen";
import BookingDetailsScreen from "./containers/BookingDetailsScreen";
import BookingProgressScreen from "./containers/BookingProgressScreen";
import BudgetCalculatorScreen from "./containers/BudgetCalculatorScreen";
import CategoryDetailScreen from "./containers/CategoryDetailScreen";
import CategoryListScreen from "./containers/CategoryListScreen";
import ChatVendorScreen from "./containers/ChatVendorScreen";
import CreateEventStepOne from "./containers/CreateEventStepOne";
import CreateEventStepTwo from "./containers/CreateEventStepTwo";
import EditProfileScreen from "./containers/EditProfileScreen";
import EnquiryDetailsScreen from "./containers/EnquiryDetailsScreen";
import EventCreateScreen from "./containers/EventCreateScreen";
import LoginScreen from "./containers/LoginScreen";
import MyBookingsScreen from "./containers/MyBookingsScreen";
import MyEnquiriesScreen from "./containers/MyEnquiriesScreen";
import MyProfileScreen from "./containers/MyProfileScreen";
import MyReviewsScreen from "./containers/MyReviewsScreen";
import NotificationsAll from "./containers/NotificationsAll";
import OnboardingScreen from "./containers/OnboardingScreen";
import OtpScreen from "./containers/OtpScreen";
import PortfolioGalleryScreen from "./containers/PortfolioGalleryScreen";
import PricingPackagesScreen from "./containers/PricingPackagesScreen";
import PrivacyPolicy from "./containers/PrivacyPolicy";
import ReviewCategoryScreen from "./containers/ReviewCategoryScreen";
import SavedVendorsScreen from "./containers/SavedVendorsScreen";
import SearchResultsScreen from "./containers/SearchResultsScreen";
import SearchScreen from "./containers/SearchScreen";
import SendEnquiryScreen from "./containers/SendEnquiryScreen";
import SettingsScreen from "./containers/SettingsScreen";
import SignupScreen from "./containers/SignupScreen";
import SplashScreen from "./containers/SplashScreen";
import TermsConditions from "./containers/TermsConditions";
import UserDataPrivacyPolicy from "./containers/UserDataPrivacyPolicy";

const Stack = createNativeStackNavigator();

const toastConfig = {
  success: ({ text1, text2 }) => (
    <View style={{
      backgroundColor: '#10B981',
      padding: 16,
      marginHorizontal: 20,
      marginBottom: 20,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    }}>
      <View style={{
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
      }}>
        <Ionicons name="checkmark-circle" size={24} color="white" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{
          color: 'white',
          fontWeight: 'bold',
          fontSize: 16,
          marginBottom: 2
        }}>
          {text1}
        </Text>
        {text2 && (
          <Text style={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: 14,
            lineHeight: 18
          }}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),

  error: ({ text1, text2 }) => (
    <View style={{
      backgroundColor: '#EF4444',
      padding: 16,
      marginHorizontal: 20,
      marginBottom: 20,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    }}>
      <View style={{
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
      }}>
        <Ionicons name="alert-circle" size={24} color="white" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{
          color: 'white',
          fontWeight: 'bold',
          fontSize: 16,
          marginBottom: 2
        }}>
          {text1}
        </Text>
        {text2 && (
          <Text style={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: 14,
            lineHeight: 18
          }}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),

  info: ({ text1, text2 }) => (
    <View style={{
      backgroundColor: '#3B82F6',
      padding: 16,
      marginHorizontal: 20,
      marginBottom: 20,
      borderRadius: 12,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    }}>
      <View style={{
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
      }}>
        <Ionicons name="information-circle" size={24} color="white" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{
          color: 'white',
          fontWeight: 'bold',
          fontSize: 16,
          marginBottom: 2
        }}>
          {text1}
        </Text>
        {text2 && (
          <Text style={{
            color: 'rgba(255, 255, 255, 0.9)',
            fontSize: 14,
            lineHeight: 18
          }}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),
};

const App = () => {

  useEffect(() => {
    NavigationBar.setVisibilityAsync("hidden");
    NavigationBar.setBehaviorAsync("overlay-swipe");
  }, []);

  return (
    <>
      <NavigationContainer>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

        <Stack.Navigator
          initialRouteName="SplashScreen"
          screenOptions={{
            headerShown: false,
            animation: "slide_from_right",
            // Disable back gesture globally by default
            gestureEnabled: false,
          }}
        >
          {/* Splash Screen */}
          <Stack.Screen 
            name="SplashScreen" 
            component={SplashScreen} 
          />

          {/* Onboarding Screen */}
          <Stack.Screen 
            name="OnboardingScreen" 
            component={OnboardingScreen} 
          />

          {/* Auth Flow - Enable gesture for auth screens if needed */}
          <Stack.Screen 
            name="LoginScreen" 
            component={LoginScreen}
            options={{
              gestureEnabled: true, // Allow back gesture on login screen
            }}
          />
          <Stack.Screen 
            name="OtpScreen" 
            component={OtpScreen}
            options={{
              gestureEnabled: true, // Allow back gesture on OTP screen
            }}
          />
          <Stack.Screen 
            name="SignupScreen" 
            component={SignupScreen}
            options={{
              gestureEnabled: true, // Allow back gesture on signup screen
            }}
          />

          {/* Main App Screens - ALL GESTURES DISABLED */}
          <Stack.Screen 
            name="MainTabs" 
            component={BottomTabNavigator}
            options={{
              gestureEnabled: false, // Disable back gesture from home screen
            }}
          />
          
          <Stack.Screen 
            name="CategoryDetailScreen" 
            component={CategoryDetailScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="PortfolioGalleryScreen" 
            component={PortfolioGalleryScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="PricingPackagesScreen" 
            component={PricingPackagesScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="AvailabilityScreen" 
            component={AvailabilityScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="SearchResultsScreen" 
            component={SearchResultsScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="SendEnquiryScreen" 
            component={SendEnquiryScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="ChatVendorScreen" 
            component={ChatVendorScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="BookingDetailsScreen" 
            component={BookingDetailsScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="BookingProgressScreen" 
            component={BookingProgressScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="MyProfileScreen" 
            component={MyProfileScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="MyEnquiriesScreen" 
            component={MyEnquiriesScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="MyBookingsScreen" 
            component={MyBookingsScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="SavedVendorsScreen" 
            component={SavedVendorsScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="MyReviewsScreen" 
            component={MyReviewsScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="EditProfileScreen" 
            component={EditProfileScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="SettingsScreen" 
            component={SettingsScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="SearchScreen" 
            component={SearchScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="NotificationsAll" 
            component={NotificationsAll}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="EventCreateScreen" 
            component={EventCreateScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="CreateEventStepOne" 
            component={CreateEventStepOne}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="CreateEventStepTwo" 
            component={CreateEventStepTwo}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="CategoryListScreen" 
            component={CategoryListScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="ReviewCategoryScreen" 
            component={ReviewCategoryScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="BudgetCalculatorScreen" 
            component={BudgetCalculatorScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="PrivacyPolicy" 
            component={PrivacyPolicy}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="TermsConditions" 
            component={TermsConditions}
            options={{
              gestureEnabled: false,
            }}
          />
           <Stack.Screen 
            name="UserDataPrivacyPolicy" 
            component={UserDataPrivacyPolicy}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="EnquiryDetailsScreen" 
            component={EnquiryDetailsScreen}
            options={{
              gestureEnabled: false,
            }}
          />
          <Stack.Screen 
            name="AccountDeletionScreen" 
            component={AccountDeletionScreen}
            options={{
              gestureEnabled: false,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>

      {/* Toast Component with custom config and bottom position */}
      <Toast
        config={toastConfig}
        position="bottom"
        bottomOffset={20}
        visibilityTime={3000}
        autoHide={true}
      />
    </>
  );
};

export default App;