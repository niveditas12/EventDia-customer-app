import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRef, useState } from "react";
import {
    Dimensions,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width: screenWidth } = Dimensions.get("window");

const onboardingData = [
    {
        id: '1',
        image: require("../assets/images/first.png"),
        title: "Start Your Event Planning Journey",
        subtitle: "Discover trusted vendors, manage every detail with ease—all in one place.",
        buttonText: "Next"
    },
    {
        id: '2',
        image: require("../assets/images/second.png"),
        title: "Plan Smarter. Celebrate Better.",
        subtitle: "From planning to execution, Eventdia has you covered.",
        buttonText: "Next"
    },
    {
        id: '3',
        image: require("../assets/images/third.png"),
        title: "Where Celebrations are larger than life.",
        subtitle: "Find the right vendors without the hassle. Eventdia makes every celebration memorable.",
        buttonText: "Get Started"
    }
];

const OnboardingScreen = ({ navigation }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef(null);

    const handleNext = () => {
        if (currentIndex < onboardingData.length - 1) {
            const nextIndex = currentIndex + 1;
            setCurrentIndex(nextIndex);
            flatListRef.current.scrollToIndex({
                index: nextIndex,
                animated: true
            });
        } else {
            navigation.navigate("LoginScreen");
        }
    };

    const handleSignIn = () => {
        navigation.navigate("SignupScreen");
    };

  const handleGuest = async () => {
    await AsyncStorage.setItem("userType", "guest");
    navigation.replace("MainTabs"); 
};
    const handleDotPress = (index) => {
        setCurrentIndex(index);
        flatListRef.current.scrollToIndex({
            index: index,
            animated: true
        });
    };

    const handleScrollEnd = (event) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const newIndex = Math.round(offsetX / screenWidth);

        if (newIndex !== currentIndex) {
            setCurrentIndex(newIndex);
        }
    };

    const renderItem = ({ item, index }) => {
        return (
            <View style={styles.slide}>
                <View style={styles.imageCard}>
                    <Image
                        source={item.image}
                        style={styles.image}
                        resizeMode="cover"
                    />
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.subtitle}>{item.subtitle}</Text>

                <View style={styles.dotsContainer}>
                    {onboardingData.map((_, dotIndex) => (
                        <TouchableOpacity
                            key={dotIndex}
                            onPress={() => handleDotPress(dotIndex)}
                            style={styles.dotTouchable}
                            activeOpacity={0.7}
                        >
                            <View
                                style={[
                                    styles.dot,
                                    dotIndex === currentIndex ? styles.activeDot : styles.inactiveDot
                                ]}
                            />
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container}>

            <FlatList
                ref={flatListRef}
                data={onboardingData}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                scrollEnabled={true}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleScrollEnd}
                initialScrollIndex={0}
                getItemLayout={(data, index) => ({
                    length: screenWidth,
                    offset: screenWidth * index,
                    index,
                })}
                style={styles.carousel}
            />

            <View style={styles.bottomButtonContainer}>
                <View style={styles.buttonContainer}>
                    <TouchableOpacity
                        style={styles.primaryButton}
                        activeOpacity={0.8}
                        onPress={handleNext}
                    >
                        <Text style={styles.primaryButtonText}>
                            {onboardingData[currentIndex].buttonText}
                        </Text>
                    </TouchableOpacity>

                    <View style={styles.signInContainer}>
                        <Text style={styles.accountText}>Don’t have an account?</Text>
                        <TouchableOpacity
                            activeOpacity={0.8}
                            onPress={handleSignIn}
                        >
                            <Text style={styles.signInText}> Sign Up</Text>
                        </TouchableOpacity>

                    </View>
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={handleGuest}
                    >
                        <Text style={styles.guestText}>Continue as Guest</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    carousel: {
        width: screenWidth,
        flex: 1,
    },

    slide: {
        width: screenWidth,
        paddingHorizontal: 24,
        alignItems: "center",
        paddingTop: 40,
        paddingBottom: 180,
    },

    imageCard: {
        width: "100%",
        height: 280,
        borderRadius: 25,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
        marginBottom: 20,
        elevation: 5,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 5,
    },

    image: {
        width: "100%",
        height: "100%",
        borderRadius: 20,
    },


    header: {
        marginTop: 20,
        marginBottom: 30,
    },

    title: {
        fontSize: 18,
        fontWeight: "700",
        color: "#0D0D0D",
        marginBottom: 4,
        textAlign: "center",

    },

    subtitle: {
        fontSize: 14,
        color: "#6B6B6B",
        marginBottom: 0,
        textAlign: "center",
        marginTop: 0
    },

    dotsContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 5,
    },

    dotTouchable: {
        padding: 2,
    },

    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginHorizontal: 2,
    },

    activeDot: {
        backgroundColor: "#341a50",
        width: 8,
    },

    inactiveDot: {
        backgroundColor: "#E5E5E5",
    },

    bottomButtonContainer: {
        position: "absolute",
        bottom: 40,
        left: 24,
        right: 24,
    },

    buttonContainer: {
        width: "100%",
        alignItems: "center",
    },

    primaryButton: {
        backgroundColor: "#341a50",
        paddingVertical: 16,
        borderRadius: 50,
        alignItems: "center",
        marginBottom: 10,
        width: "100%",
    },

    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "600",
    },

    signInContainer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 10,
    },

    accountText: {
        fontSize: 12,
        color: "#6B6B6B",
    },

    signInText: {
        fontSize: 15,
        fontWeight: "600",
    },
    guestText: {
        fontSize: 13,
        color: "#341a50",
        fontWeight: "500",
    },
});

export default OnboardingScreen;