import { Ionicons } from "@expo/vector-icons";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useState } from "react";

import EventPlanningScreen from "../containers/EventPlanningScreen";
import HomeScreen from "../containers/HomeScreen";
import MyProfileScreen from "../containers/MyProfileScreen";
import SavedScreen from "../containers/SavedScreen";
import SearchResultsScreen from "../containers/SearchResultsScreen";

import { getToken } from "../apis/storageService";
import GuestAuthPopup from "../components/GuestAuthPopup";

const Tab = createBottomTabNavigator();

const BottomTabNavigator = ({ navigation }) => {
  const [guestPopupVisible, setGuestPopupVisible] = useState(false);

  const checkLoginBeforeOpen = async (e) => {
    const token = await getToken();

    if (!token) {
      e.preventDefault(); 
      setGuestPopupVisible(true);
    }
  };

  return (
    <>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarShowLabel: true,
          tabBarActiveTintColor: "#6D5EF5",
          tabBarInactiveTintColor: "#B5B5B5",
          tabBarLabelStyle: {
            fontSize: 11,
            marginTop: -2,
          },
          tabBarStyle: {
            height: 68,
            paddingTop: 6,
            paddingBottom: 8,
            borderTopWidth: 0.5,
          },
          tabBarIcon: ({ color }) => {
            let iconName;

            switch (route.name) {
              case "Home":
                iconName = "home-outline";
                break;
              case "Search":
                iconName = "search-outline";
                break;
              case "Saved":
                iconName = "heart-outline";
                break;
              case "Plannings":
                iconName = "calendar-outline";
                break;
              case "Profile":
                iconName = "person-outline";
                break;
            }

            return <Ionicons name={iconName} size={22} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen name="Search" component={SearchResultsScreen} />

        <Tab.Screen
          name="Saved"
          component={SavedScreen}
          listeners={{
            tabPress: (e) => checkLoginBeforeOpen(e),
          }}
        />

        <Tab.Screen
          name="Plannings"
          component={EventPlanningScreen}
          listeners={{
            tabPress: (e) => checkLoginBeforeOpen(e),
          }}
        />

        <Tab.Screen
          name="Profile"
          component={MyProfileScreen}
          listeners={{
            tabPress: (e) => checkLoginBeforeOpen(e),
          }}
        />
      </Tab.Navigator>

      <GuestAuthPopup
        visible={guestPopupVisible}
        onClose={() => {
          setGuestPopupVisible(false);
          navigation.reset({
            index: 0,
            routes: [{ name: "MainTabs", params: { screen: "Home" } }],
          });
        }}
        onLogin={() => {
          setGuestPopupVisible(false);
          navigation.reset({
            index: 0,
            routes: [{ name: "MainTabs", params: { screen: "Home" } }],
          });
          setTimeout(() => {
            navigation.navigate("LoginScreen");
          }, 50);
        }}
        onSignup={() => {
          setGuestPopupVisible(false);
          navigation.reset({
            index: 0,
            routes: [{ name: "MainTabs", params: { screen: "Home" } }],
          });
          setTimeout(() => {
            navigation.navigate("SignupScreen");
          }, 50);
        }}
      />
    </>
  );
};

export default BottomTabNavigator;