import { StyleSheet, Text, View } from "react-native";

const OutgoingMessage = ({ text, time }) => {
  return (
    <View style={styles.row}>
      <View style={styles.bubble}>
        <Text style={styles.text}>{text}</Text>
      </View>
      <Text style={styles.time}>{time}</Text>
    </View>
  );
};

export default OutgoingMessage;

const styles = StyleSheet.create({
  row: {
    alignItems: "flex-end",
    marginBottom: 12,
  },
  bubble: {
    backgroundColor: "#4F46E5",
    padding: 10,
    borderRadius: 12,
    maxWidth: "80%",
  },
  text: {
    color: "#FFF",
    fontSize: 12,
  },
  time: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
  },
});
