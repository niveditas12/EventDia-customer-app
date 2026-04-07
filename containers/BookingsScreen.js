import { StyleSheet, Text, View } from "react-native";

const BookingsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello Bookings</Text>
    </View>
  );
};

export default BookingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 22,
    fontWeight: "600",
  },
});
