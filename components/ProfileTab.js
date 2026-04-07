import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

const ProfileTab = ({ navigation }) => {
  const handleSaveAndContinue = () => {
  };

  return (
    <View style={styles.card}>
      <View style={styles.progressBox}>
        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>PROFILE COMPLETION</Text>
            <Text style={styles.progressPercent}>65%</Text>
          </View>
          <View style={styles.progressBar}>
            <View style={styles.progressFill} />
          </View>
          <Text style={styles.kycHint}>
            Complete KYC to reach 80%
          </Text>
        </View>
      </View>

      <Text style={styles.label}>Business Name</Text>
      <TextInput style={styles.input} value="Dream Weddings & Events" />

      <Text style={styles.label}>Primary Category</Text>
      <TextInput style={styles.input} value="Event Planner" />

      <View style={styles.rowContainer}>
        <View style={styles.halfContainer}>
          <Text style={styles.label}>City</Text>
          <TextInput style={styles.halfInput} value="New York" />
        </View>
        
        <View style={styles.halfContainer}>
          <Text style={styles.label}>Area / Zip</Text>
          <TextInput style={styles.halfInput} value="10001" />
        </View>
      </View>

      <Text style={styles.label}>Short Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        multiline
        value="We specialize in creating unforgettable moments..."
      />

      <TouchableOpacity
        style={styles.saveContinueButton}
        activeOpacity={0.8}
        onPress={handleSaveAndContinue}
      >
        <Text style={styles.saveContinueText}>Save & Continue</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f7f9fb",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  progressBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  progressContainer: {
    // marginBottom: 16, // Removed as progressBox already has margin
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    color: "#6B6B6B",
    fontWeight: "600",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  progressPercent: {
    color: "#6C63FF",
    fontWeight: "700",
    fontSize: 14,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#E5E5E5",
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFill: {
    width: '65%',
    height: '100%',
    backgroundColor: "#6C63FF",
    borderRadius: 3,
  },
  kycHint: {
    fontSize: 11,
    color: '#6B6B6B',
    fontStyle: 'italic',
    marginTop: 2,
  },
  label: {
    fontSize: 13,
    color: '#6B6B6B',
    marginTop: 12,
    marginBottom: 15,
    fontWeight: '500',
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#E5E5E5",
  },
  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // marginTop: 12,
  },
  halfContainer: {
    flex: 1,
    marginRight: 8,
  },
  halfInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    // marginTop: 15,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 30,
    marginTop: 12,
  },
  saveContinueButton: {
    backgroundColor: "#341a50",
    paddingVertical: 16,
    borderRadius: 50,
    alignItems: "center",
    marginTop: 8,
  },
  saveContinueText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default ProfileTab;