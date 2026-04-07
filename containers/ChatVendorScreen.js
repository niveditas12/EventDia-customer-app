import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import BookingConfirmedModal from "../components/BookingConfirmedModal";

const ChatVendorScreen = ({ navigation, route }) => {
  const [message, setMessage] = useState("");
  const [showBookingModal, setShowBookingModal] = useState(false);
  
  // Get vendor data from route params
  const { 
    vendorName = "Golden Hour Photography",
    vendorImage,
    enquiryData
  } = route.params || {};

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      setMessage("");
    }
  };

  const handleConfirmBooking = () => {
    setShowBookingModal(true);
  };

  const handleCloseModal = () => {
    setShowBookingModal(false);
  };

  const handleViewBookingDetails = () => {
    setShowBookingModal(false);
  };

  const handleBackToHome = () => {
    setShowBookingModal(false);
    navigation.navigate('MainTabs'); 
  };

  const handleAttachFile = () => {
  };

  return (
    <View style={styles.container}>
<View style={styles.header}>
  <TouchableOpacity onPress={handleBackPress}>
    <Ionicons name="arrow-back" size={22} color="#111827" />
  </TouchableOpacity>

  {/* AVATAR */}
  <View style={styles.avatarWrapper}>
    {vendorImage ? (
      <Image source={{ uri: vendorImage }} style={styles.avatar} />
    ) : (
      <View style={styles.avatarPlaceholder} />
    )}
  </View>

  {/* NAME + STATUS */}
  <View style={styles.headerInfo}>
    <Text style={styles.vendorName}>{vendorName}</Text>
    <View style={styles.onlineRow}>
      <View style={styles.onlineDot} />
      <Text style={styles.onlineText}>Online</Text>
    </View>
  </View>

  <TouchableOpacity>
    <Ionicons name="ellipsis-vertical" size={18} color="#111827" />
  </TouchableOpacity>
</View>


      {/* STATUS BAR */}
      <View style={styles.statusBar}>
        <Ionicons name="time-outline" size={14} color="#F97316" />
        <Text style={styles.statusText}>
          Enquiry Status: Awaiting Response
        </Text>
      </View>

      {/* CHAT */}
      <ScrollView 
        contentContainerStyle={styles.chatArea}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.dateBadge}>
          <Text style={styles.dateText}>Today, October 10</Text>
        </View>

        {/* Vendor Message */}
        <ChatBubble
          side="left"
          time="10:30 AM"
          text="Hi! Thanks for your enquiry. I would love to photograph your wedding! 😊"
        />

        <ChatBubble
          side="left"
          time="10:31 AM"
          text="I have availability on October 15th. Would you like to discuss the package details?"
        />

        {/* User Message */}
        <ChatBubble
          side="right"
          time="10:35 AM"
          text="Yes, that would be great! What does the Standard package include?"
        />

        {/* Vendor Message */}
        <ChatBubble
          side="left"
          time="10:38 AM"
          text="The Standard package includes 500+ edited photos, a cinematic highlight video, and a premium album. Perfect for full-day weddings!"
        />

        {/* User Message */}
        <ChatBubble
          side="right"
          time="10:40 AM"
          text="Sounds perfect! How do we proceed with booking?"
        />

        {/* Vendor Message */}
        <ChatBubble
          side="left"
          time="10:41 AM"
          text="Great! I'll send you a booking confirmation. A 30% deposit secures your date. 📄✨"
        />

        <View style={{ height: 80 }} />
      </ScrollView>

      {/* INPUT */}
      <View style={styles.inputBar}>
        <TouchableOpacity onPress={handleAttachFile}>
          <Ionicons name="attach-outline" size={22} color="#6B7280" />
        </TouchableOpacity>

        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Type a message..."
          style={styles.input}
          multiline
        />

        <TouchableOpacity 
          style={styles.sendBtn}
          onPress={handleSendMessage}
        >
          <Ionicons name="send" size={16} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* CONFIRM BUTTON */}
      <TouchableOpacity 
        style={styles.confirmBtn}
        onPress={handleConfirmBooking}
      >
        <Ionicons name="checkmark-circle" size={18} color="#fff" />
        <Text style={styles.confirmText}>Confirm Booking</Text>
      </TouchableOpacity>

      {/* BOOKING CONFIRMED MODAL */}
      <BookingConfirmedModal
        visible={showBookingModal} 
        onClose={handleCloseModal}
        vendorName={vendorName}
      />
    </View>
  );
};

const ChatBubble = ({ side, text, time }) => {
  const isLeft = side === "left";

  return (
    <View
      style={[
        styles.bubbleWrap,
        isLeft ? styles.leftWrap : styles.rightWrap,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isLeft ? styles.leftBubble : styles.rightBubble,
        ]}
      >
        <Text
          style={[
            styles.bubbleText,
            !isLeft && { color: "#FFFFFF" },
          ]}
        >
          {text}
        </Text>
      </View>

      <Text style={styles.timeText}>{time}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  /* HEADER */
header: {
  flexDirection: "row",
  alignItems: "center",
  paddingHorizontal: 12,
  paddingTop: 40,
  paddingBottom: 12,
  borderBottomWidth: 1,
  borderColor: "#F3F4F6",
  gap: 10,
},

avatarWrapper: {
  width: 38,
  height: 38,
  borderRadius: 19,
  overflow: "hidden",
},

avatar: {
  width: "100%",
  height: "100%",
  borderRadius: 19,
},

avatarPlaceholder: {
  width: 38,
  height: 38,
  borderRadius: 19,
  backgroundColor: "#E5E7EB",
},

headerInfo: {
  flex: 1,
  justifyContent: "center",
},

vendorName: {
  fontSize: 14,
  fontWeight: "700",
  color: "#111827",
},


  headerCenter: {
    flex: 1,
    alignItems: "center",
  },



  onlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },

  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#22C55E",
  },

  onlineText: {
    fontSize: 11,
    color: "#6B7280",
  },

  /* STATUS */
  statusBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFF7ED",
    padding: 10,
  },

  statusText: {
    fontSize: 11,
    color: "#F97316",
    fontWeight: "600",
    
  },

  /* CHAT */
  chatArea: {
    padding: 16,
  },

  dateBadge: {
    alignSelf: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 12,
  },

  dateText: {
    fontSize: 11,
    color: "#6B7280",
  },

  bubbleWrap: {
    marginBottom: 10,
    maxWidth: "80%",
  },

  leftWrap: {
    alignSelf: "flex-start",
  },

  rightWrap: {
    alignSelf: "flex-end",
    alignItems: "flex-end",
  },

  bubble: {
    padding: 10,
    borderRadius: 12,
  },

  leftBubble: {
    backgroundColor: "#F3F4F6",
    borderTopLeftRadius: 4,
  },

  rightBubble: {
    backgroundColor: "#6366F1",
    borderTopRightRadius: 4,
  },

  bubbleText: {
    fontSize: 12,
    color: "#111827",
    lineHeight: 18,
  },

  timeText: {
    fontSize: 10,
    color: "#9CA3AF",
    marginTop: 4,
  },

  /* INPUT */
  inputBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderColor: "#F3F4F6",
  },

  input: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    maxHeight: 100,
  },

  sendBtn: {
    backgroundColor: "#6366F1",
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  /* CONFIRM */
  confirmBtn: {
    backgroundColor: "#10B981",
    margin: 16,
    paddingVertical: 14,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },

  confirmText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default ChatVendorScreen;