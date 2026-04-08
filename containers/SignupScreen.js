import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { customerSignup, resendVendorOTP, verifyVendorOTP } from '../apis/api';

const SignupScreen = () => {
    const navigation = useNavigation();
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const [verificationSuccess, setVerificationSuccess] = useState(false);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        confirmPassword: '',
        agreeTerms: false,
    });

    const [otp, setOtp] = useState(['', '', '', '']);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [passwordErrors, setPasswordErrors] = useState([]);

    const [registeredUserData, setRegisteredUserData] = useState(null);

    const passwordRules = [
        { test: (pwd) => pwd.length >= 8, message: "At least 8 characters" },
        { test: (pwd) => /[A-Z]/.test(pwd), message: "One uppercase letter" },
        { test: (pwd) => /[a-z]/.test(pwd), message: "One lowercase letter" },
        { test: (pwd) => /[0-9]/.test(pwd), message: "One number" },
        { test: (pwd) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(pwd), message: "One special character" }
    ];

    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [countdown]);

    const validatePassword = (password) => {
        const errors = passwordRules
            .filter(rule => !rule.test(password))
            .map(rule => rule.message);
        setPasswordErrors(errors);
        return errors.length === 0;
    };

    const handleChange = (field, value) => {
        let processedValue = value;

        if (field === 'phone') {
            processedValue = value.replace(/[^0-9]/g, '');
            if (processedValue.length > 10) {
                processedValue = processedValue.slice(0, 10);
            }
        }

        setFormData(prev => ({
            ...prev,
            [field]: processedValue,
        }));

        if (field === 'password') {
            validatePassword(processedValue);
        }
    };
    const handleOtpChange = (index, value) => {
        // Only allow numbers
        if (!/^\d?$/.test(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Move to next input if value entered
        if (value !== '' && index < 3) {
            setTimeout(() => {
                otpRefs.current[index + 1]?.current?.focus();
            }, 10);
        }

        // Auto submit if all filled
        if (index === 3 && value !== '') {
            const allFilled = newOtp.every(digit => digit !== '');
            if (allFilled) {
                setTimeout(() => {
                    handleOtpSubmit();
                }, 100);
            }
        }
    };

    // Add this new function for backspace handling
    const handleOtpBackspace = (index) => {
        if (index > 0 && otp[index] === '') {
            // If current box is empty and we want to go back, clear previous box and focus it
            const newOtp = [...otp];
            newOtp[index - 1] = '';
            setOtp(newOtp);

            setTimeout(() => {
                otpRefs.current[index - 1]?.current?.focus();
            }, 10);
        }
    };
    const handleOtpKeyPress = (index, e) => {
        // Handle backspace to focus previous input
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            const newOtp = [...otp];
            newOtp[index - 1] = '';
            setOtp(newOtp);
            otpRefs.current[index - 1]?.current?.focus();
        }
    };
    const handleOtpSubmit = async () => {
        const otpCode = otp.join('');
        if (otpCode.length !== 4) {
            Toast.show({
                type: 'error',
                text1: 'Invalid OTP',
                text2: 'Please enter a valid 4-digit OTP',
                visibilityTime: 3000,
            });
            return;
        }

        try {
            setOtpLoading(true);

            const otpData = {
                user_id: registeredUserData.user_id,
                otp: otpCode
            };

            const response = await verifyVendorOTP(otpData);

            if (response.success || response.status === 'success') {
                setVerificationSuccess(true);

                Toast.show({
                    type: 'success',
                    text1: 'Account Verified!',
                    text2: 'Account verified successfully! Redirecting to login...',
                    visibilityTime: 3000,
                });

                setTimeout(() => {
                    setCurrentStep(3);
                }, 2000);
            } else {
                const errorMsg = response.message || response.error || 'Invalid OTP. Please try again.';
                Toast.show({
                    type: 'error',
                    text1: 'OTP Verification Failed',
                    text2: errorMsg,
                    visibilityTime: 4000,
                });
            }
        } catch (error) {
            console.error('OTP verification error for customer:', error);

            let errorMsg = 'OTP verification failed. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMsg = apiError.message || apiError.error || errorMsg;
            } else {
                errorMsg = error.message || errorMsg;
            }

            Toast.show({
                type: 'error',
                text1: 'Verification Error',
                text2: errorMsg,
                visibilityTime: 4000,
            });
        } finally {
            setOtpLoading(false);
        }
    };

    const otp1Ref = useRef(null);
    const otp2Ref = useRef(null);
    const otp3Ref = useRef(null);
    const otp4Ref = useRef(null);

    const otpRefs = useRef([otp1Ref, otp2Ref, otp3Ref, otp4Ref]);

    const handleResendOtp = async () => {
        if (countdown > 0) return;

        try {
            const resendData = {
                user_id: registeredUserData.user_id,
                email: registeredUserData.email
            };
            const response = await resendVendorOTP(resendData);
            if (response.success || response.status === 'success') {
                Toast.show({
                    type: 'success',
                    text1: 'OTP Sent!',
                    text2: 'New OTP has been sent to your email!',
                    visibilityTime: 3000,
                });
                setCountdown(30);
            } else {
                const errorMsg = response.message || response.error || 'Failed to resend OTP. Please try again.';
                Toast.show({
                    type: 'error',
                    text1: 'Resend Failed',
                    text2: errorMsg,
                    visibilityTime: 4000,
                });
            }
        } catch (error) {
            console.error('Resend OTP error for customer:', error);

            let errorMsg = 'Failed to resend OTP. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMsg = apiError.message || apiError.error || errorMsg;
            } else {
                errorMsg = error.message || errorMsg;
            }

            Toast.show({
                type: 'error',
                text1: 'Resend Error',
                text2: errorMsg,
                visibilityTime: 4000,
            });
        }
    };

    const handleTermsToggle = () => {
        setFormData(prev => ({
            ...prev,
            agreeTerms: !prev.agreeTerms,
        }));
    };

    const handleSubmit = async () => {
        // Validation
        if (!formData.fullName.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Full Name Required',
                text2: 'Full name is required',
                visibilityTime: 3000,
            });
            return;
        }

        if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            Toast.show({
                type: 'error',
                text1: 'Invalid Email',
                text2: 'Please enter a valid email address',
                visibilityTime: 3000,
            });
            return;
        }

        if (formData.phone.length !== 10 || !/^[6-9]\d{9}$/.test(formData.phone)) {
            Toast.show({
                type: 'error',
                text1: 'Invalid Phone Number',
                text2: 'Please enter a valid 10-digit Indian mobile number',
                visibilityTime: 3000,
            });
            return;
        }

        if (!validatePassword(formData.password)) {
            Toast.show({
                type: 'error',
                text1: 'Password Requirements',
                text2: 'Please fix password requirements',
                visibilityTime: 3000,
            });
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            Toast.show({
                type: 'error',
                text1: 'Password Mismatch',
                text2: 'Passwords do not match',
                visibilityTime: 3000,
            });
            return;
        }

        if (!formData.agreeTerms) {
            Toast.show({
                type: 'error',
                text1: 'Terms Required',
                text2: 'You must agree to the Terms of Service and Privacy Policy',
                visibilityTime: 3000,
            });
            return;
        }

        try {
            setLoading(true);

            const requestData = {
                name: formData.fullName,
                email: formData.email,
                phone: formData.phone, // Send plain 10-digit number without +91
                password: formData.password,
                confirm_password: formData.confirmPassword
            };

            const response = await customerSignup(requestData);

            if (response.success || response.status === 'success') {
                const user_id = response.data?.user_id || response.data?.id || response.user_id;

                if (!user_id) {
                    throw new Error('User ID not received from server');
                }

                setRegisteredUserData({
                    user_id: user_id,
                    email: formData.email,
                    name: formData.fullName,
                    phone: formData.phone // Store plain 10-digit number
                });

                Toast.show({
                    type: 'success',
                    text1: 'Registration Successful!',
                    text2: 'Please check your email for OTP verification.',
                    visibilityTime: 3000,
                });

                setCountdown(30);
                setCurrentStep(2); // OTP screen

                // Clear form data
                setFormData({
                    fullName: '',
                    email: '',
                    phone: '',
                    password: '',
                    confirmPassword: '',
                    agreeTerms: false,
                });
                setPasswordErrors([]);

            } else {
                const errorMessage = response.message || response.error || 'Registration failed. Please try again.';
                Toast.show({
                    type: 'error',
                    text1: 'Registration Failed',
                    text2: errorMessage,
                    visibilityTime: 4000,
                });
            }
        } catch (error) {
            console.error('Customer registration error:', error);

            let errorMessage = 'Registration failed. Please try again.';
            if (error.response?.data) {
                const apiError = error.response.data;
                errorMessage = apiError.message || apiError.error || errorMessage;
            } else {
                errorMessage = error.message || errorMessage;
            }

            Toast.show({
                type: 'error',
                text1: 'Registration Error',
                text2: errorMessage,
                visibilityTime: 4000,
            });
        } finally {
            setLoading(false);
        }
    };

    const goBackToRegistration = () => {
        setCurrentStep(1);
        setOtp(['', '', '', '']);
        setCountdown(0);
        setVerificationSuccess(false);
    };

    const goToLogin = () => {
        navigation.navigate('LoginScreen');
    };

    const isPasswordValid = passwordErrors.length === 0 && formData.password.length > 0;
    const passwordsMatch = formData.password === formData.confirmPassword;
    const isPhoneValid = formData.phone.length === 10 && /^[6-9]\d{9}$/.test(formData.phone);
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
    const isFormValid =
        formData.fullName.trim() &&
        isEmailValid &&
        isPhoneValid &&
        isPasswordValid &&
        passwordsMatch &&
        formData.agreeTerms;

    // Render Registration Form
    const renderRegistrationForm = () => (
        <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
        >
            <View style={styles.content}>
                <View style={styles.form}>
                    {/* Full Name */}
                    <View style={styles.inputBox}>
                        <Text style={styles.label}>Full Name *</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter your full name"
                            value={formData.fullName}
                            onChangeText={(text) => handleChange('fullName', text)}
                            autoCapitalize="words"
                            editable={!loading}
                        />
                    </View>

                    {/* Email */}
                    <View style={styles.inputBox}>
                        <Text style={styles.label}>Email Address *</Text>
                        <TextInput
                            style={[styles.input, isEmailValid && formData.email ? styles.inputValid : {}]}
                            placeholder="your.email@example.com"
                            value={formData.email}
                            onChangeText={(text) => handleChange('email', text)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            editable={!loading}
                        />
                        {isEmailValid && formData.email ? (
                            <Ionicons
                                name="checkmark-circle"
                                size={20}
                                color="#10B981"
                                style={styles.validationIcon}
                            />
                        ) : null}
                    </View>

                    {/* Phone Number */}
                    <View style={styles.inputBox}>
                        <Text style={styles.label}>Phone Number *</Text>
                        <View style={styles.phoneContainer}>
                            <View style={styles.countryCode}>
                                <Text style={styles.countryCodeText}>+91</Text>
                            </View>
                            <TextInput
                                style={[styles.phoneInput, isPhoneValid ? styles.inputValid : {}]}
                                placeholder="9876543210"
                                value={formData.phone}
                                onChangeText={(text) => handleChange('phone', text)}
                                keyboardType="phone-pad"
                                maxLength={10}
                                editable={!loading}
                            />
                            {isPhoneValid ? (
                                <Ionicons
                                    name="checkmark-circle"
                                    size={20}
                                    color="#10B981"
                                    style={styles.phoneValidationIcon}
                                />
                            ) : null}
                        </View>
                        <Text style={styles.phoneHint}>Enter 10-digit Indian mobile number</Text>
                    </View>

                    {/* Password */}
                    <View style={styles.inputBox}>
                        <Text style={styles.label}>Password *</Text>
                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={[
                                    styles.passwordInput,
                                    formData.password && !isPasswordValid ? styles.inputError : {},
                                    isPasswordValid ? styles.inputValid : {}
                                ]}
                                placeholder="Create a strong password"
                                value={formData.password}
                                onChangeText={(text) => handleChange('password', text)}
                                secureTextEntry={!showPassword}
                                editable={!loading}
                            />
                            <TouchableOpacity
                                style={styles.eyeIcon}
                                onPress={() => setShowPassword(!showPassword)}
                                disabled={loading}
                            >
                                <Ionicons
                                    name={showPassword ? "eye-off" : "eye"}
                                    size={20}
                                    color="#6B7280"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Password Requirements */}
                        {formData.password ? (
                            <View style={styles.passwordRequirements}>
                                <Text style={styles.requirementsTitle}>Password must contain:</Text>
                                {passwordRules.map((rule, index) => {
                                    const isMet = rule.test(formData.password);
                                    return (
                                        <View key={index} style={styles.requirementRow}>
                                            <Ionicons
                                                name={isMet ? "checkmark-circle" : "close-circle"}
                                                size={16}
                                                color={isMet ? "#10B981" : "#EF4444"}
                                            />
                                            <Text style={[
                                                styles.requirementText,
                                                { color: isMet ? "#10B981" : "#6B7280" }
                                            ]}>
                                                {rule.message}
                                            </Text>
                                        </View>
                                    );
                                })}
                            </View>
                        ) : null}
                    </View>

                    {/* Confirm Password */}
                    <View style={styles.inputBox}>
                        <Text style={styles.label}>Confirm Password *</Text>
                        <View style={styles.passwordContainer}>
                            <TextInput
                                style={[
                                    styles.passwordInput,
                                    formData.confirmPassword && !passwordsMatch ? styles.inputError : {},
                                    passwordsMatch && formData.confirmPassword ? styles.inputValid : {}
                                ]}
                                placeholder="Confirm your password"
                                value={formData.confirmPassword}
                                onChangeText={(text) => handleChange('confirmPassword', text)}
                                secureTextEntry={!showConfirmPassword}
                                editable={!loading}
                            />
                            <TouchableOpacity
                                style={styles.eyeIcon}
                                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                                disabled={loading}
                            >
                                <Ionicons
                                    name={showConfirmPassword ? "eye-off" : "eye"}
                                    size={20}
                                    color="#6B7280"
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Password Match Status */}
                        {formData.confirmPassword ? (
                            <View style={styles.matchStatus}>
                                <Ionicons
                                    name={passwordsMatch ? "checkmark-circle" : "close-circle"}
                                    size={16}
                                    color={passwordsMatch ? "#10B981" : "#EF4444"}
                                />
                                <Text style={[
                                    styles.matchText,
                                    { color: passwordsMatch ? "#10B981" : "#EF4444" }
                                ]}>
                                    {passwordsMatch ? 'Passwords match' : "Passwords don't match"}
                                </Text>
                            </View>
                        ) : null}
                    </View>

                 <TouchableOpacity
                            style={styles.termsContainer}
                            onPress={handleTermsToggle}
                            activeOpacity={0.7}
                            disabled={loading}
                        >
                            <View style={[
                                styles.checkbox,
                                formData.agreeTerms && styles.checkboxChecked
                            ]}>
                                {formData.agreeTerms ? (
                                    <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                                ) : null}
                            </View>
                            <Text style={styles.termsText}>
                                By creating an account, you agree to our User{' '}
                                 <Text
                                    style={styles.termsLink}
                                    onPress={() => navigation.navigate('UserDataPrivacyPolicy')}
                                >
                                    User Data Privacy Policy,{' '}
                                </Text>
                                <Text
                                    style={styles.termsLink}
                                    onPress={() => navigation.navigate('TermsConditions')}
                                >
                                    Terms of Service
                                </Text>
                                {' '}and{' '}
                                <Text
                                    style={styles.termsLink}
                                    onPress={() => navigation.navigate('PrivacyPolicy')}
                                >
                                    Privacy Policy
                                </Text>
                                . We collect your name, email, and phone number to create and manage your account and provide booking services.
                            </Text>
                        </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={[
                        styles.primaryBtn,
                        !isFormValid && styles.btnDisabled
                    ]}
                    onPress={handleSubmit}
                    disabled={!isFormValid || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.primaryBtnText}>Create Customer Account</Text>
                    )}
                </TouchableOpacity>

                <View style={styles.loginContainer}>
                    <Text style={styles.loginText}>Already have an account? </Text>
                    <TouchableOpacity onPress={goToLogin}>
                        <Text style={styles.loginLink}>Log in here</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
    );

    const renderOTPVerification = () => (
        <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.otpContainer}
        >
            <View style={styles.otpContent}>
                <Text style={styles.otpTitle}>Verify Your Account</Text>
                <Text style={styles.otpSubtitle}>
                    We've sent a 4-digit code to <Text style={styles.phoneHighlight}>+91 {registeredUserData?.phone}</Text>
                </Text>

                {/* OTP Inputs */}
                <View style={styles.otpInputContainer}>
                    <Text style={styles.otpLabel}>Enter Verification Code</Text>
                    <View style={styles.otpBoxes}>
                        {[0, 1, 2, 3].map((index) => (
                            <TextInput
                                key={index}
                                style={[
                                    styles.otpInput,
                                    verificationSuccess && styles.otpInputSuccess
                                ]}
                                maxLength={1}
                                keyboardType="number-pad"
                                value={otp[index]}
                                onChangeText={(value) => handleOtpChange(index, value)}
                                onKeyPress={({ nativeEvent }) => {
                                    if (nativeEvent.key === 'Backspace' && !otp[index]) {
                                        // If backspace pressed on empty box, go to previous box
                                        handleOtpBackspace(index);
                                    }
                                }}
                                ref={otpRefs.current[index]}
                                autoFocus={index === 0}
                                editable={!otpLoading && !verificationSuccess}
                                selectTextOnFocus
                            />
                        ))}
                    </View>
                    <Text style={styles.otpHint}>
                        Enter the 4-digit code sent to your mobile number
                    </Text>
                </View>

                {/* Verify Button */}
                <TouchableOpacity
                    style={[
                        styles.primaryBtn,
                        (otpLoading || verificationSuccess || otp.join('').length !== 4) && styles.btnDisabled
                    ]}
                    onPress={handleOtpSubmit}
                    disabled={otpLoading || verificationSuccess || otp.join('').length !== 4}
                >
                    {otpLoading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : verificationSuccess ? (
                        <>
                            <Ionicons name="checkmark" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Text style={styles.primaryBtnText}>Verified!</Text>
                        </>
                    ) : (
                        <Text style={styles.primaryBtnText}>Verify & Continue</Text>
                    )}
                </TouchableOpacity>

                {/* Resend OTP */}
                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>Didn't receive the code? </Text>
                    <TouchableOpacity
                        onPress={handleResendOtp}
                        disabled={countdown > 0}
                    >
                        <Text style={[
                            styles.resendLink,
                            countdown > 0 && styles.resendLinkDisabled
                        ]}>
                            {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Back Button */}
                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={goBackToRegistration}
                >
                    <Ionicons name="arrow-back" size={18} color="#666" style={{ marginRight: 8 }} />
                    <Text style={styles.secondaryBtnText}>Back to Registration</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );

    // Render Success Screen
    const renderSuccessScreen = () => (
        <View style={styles.successContainer}>
            <View style={styles.successContent}>
                <View style={styles.successIcon}>
                    <Ionicons name="checkmark-circle" size={80} color="#10B981" />
                </View>
                <Text style={styles.successTitle}>Account Verified Successfully!</Text>
                <Text style={styles.successMessage}>
                    Your customer account has been created and verified. You can now login to your account.
                </Text>
                <View style={styles.successActions}>
                    <TouchableOpacity style={styles.primaryBtn} onPress={goToLogin}>
                        <Text style={styles.primaryBtnText}>Go to Login</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.secondaryBtn} onPress={goBackToRegistration}>
                        <Text style={styles.secondaryBtnText}>Register Another Account</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => currentStep === 1 ? navigation.goBack() : goBackToRegistration()}>
                        <Ionicons name="arrow-back" size={24} color="#000" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>
                        {currentStep === 1 ? 'Create Account' :
                            currentStep === 2 ? 'Verify OTP' :
                                'Success'}
                    </Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Render current step */}
                {currentStep === 1 && renderRegistrationForm()}
                {currentStep === 2 && renderOTPVerification()}
                {currentStep === 3 && renderSuccessScreen()}
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingTop: 80,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#000',
    },
    scrollView: {
        flex: 1,
    },
    content: {
        paddingHorizontal: 24,
        paddingTop: 24,
        paddingBottom: 40,
    },
    form: {
        marginBottom: 24,
    },
    inputBox: {
        marginBottom: 16,
        position: 'relative',
    },
    label: {
        fontSize: 14,
        color: '#374151',
        marginBottom: 6,
        fontWeight: '500',
    },
    input: {
        height: 50,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        color: '#111827',
    },
    inputValid: {
        borderColor: '#10B981',
        backgroundColor: '#F0FDF4',
    },
    inputError: {
        borderColor: '#EF4444',
        backgroundColor: '#FEF2F2',
    },
    validationIcon: {
        position: 'absolute',
        right: 16,
        top: 40,
    },
    phoneContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        position: 'relative',
    },
    countryCode: {
        height: 50,
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRightWidth: 0,
        borderTopLeftRadius: 12,
        borderBottomLeftRadius: 12,
        paddingHorizontal: 16,
        justifyContent: 'center',
    },
    countryCodeText: {
        fontSize: 16,
        color: '#374151',
        fontWeight: '500',
    },
    phoneInput: {
        flex: 1,
        height: 50,
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderLeftWidth: 0,
        borderTopRightRadius: 12,
        borderBottomRightRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        color: '#111827',
    },
    phoneValidationIcon: {
        position: 'absolute',
        right: 16,
        top: 15,
    },
    phoneHint: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 6,
    },
    passwordContainer: {
        position: 'relative',
    },
    passwordInput: {
        height: 50,
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 16,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        color: '#111827',
        paddingRight: 50,
    },
    eyeIcon: {
        position: 'absolute',
        right: 16,
        top: 15,
    },
    passwordRequirements: {
        marginTop: 12,
        padding: 16,
        backgroundColor: '#F9FAFB',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    requirementsTitle: {
        fontSize: 14,
        color: '#374151',
        fontWeight: '500',
        marginBottom: 12,
    },
    requirementRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    requirementText: {
        fontSize: 13,
        marginLeft: 8,
    },
    matchStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
    },
    matchText: {
        fontSize: 14,
        marginLeft: 6,
    },
    termsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 8,
    },
    checkbox: {
        width: 24,
        height: 24,
        borderRadius: 6,
        borderWidth: 2,
        borderColor: '#D1D5DB',
        marginRight: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    checkboxChecked: {
        backgroundColor: '#341a50',
        borderColor: '#341a50',
    },
    termsText: {
        fontSize: 14,
        color: '#374151',
        flex: 1,
        flexWrap: 'wrap',
    },
    termsLink: {
        color: '#6366F1',
        fontWeight: '600',
    },
    primaryBtn: {
        backgroundColor: '#341a50',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
    },
    primaryBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    btnDisabled: {
        backgroundColor: '#9CA3AF',
    },
    secondaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        backgroundColor: 'transparent',
    },
    secondaryBtnText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#666',
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    loginText: {
        fontSize: 14,
        color: '#6B7280',
    },
    loginLink: {
        fontSize: 14,
        color: '#6366F1',
        fontWeight: '600',
        marginLeft: 4,
    },
    // OTP Screen Styles
    otpContainer: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    otpContent: {
        paddingHorizontal: 20,
        paddingVertical: 40,
    },
    otpTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
        textAlign: 'center',
        marginBottom: 8,
    },
    otpSubtitle: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    phoneHighlight: {
        fontWeight: '600',
        color: '#111827',
    },
    otpInputContainer: {
        marginBottom: 32,
    },
    otpLabel: {
        fontSize: 16,
        color: '#374151',
        fontWeight: '500',
        marginBottom: 16,
        textAlign: 'center',
    },
    otpBoxes: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 16,
        marginBottom: 8,
    },
    otpInput: {
        width: 60,
        height: 60,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        fontSize: 28,
        fontWeight: '600',
        textAlign: 'center',
        color: '#111827',
        backgroundColor: '#FFFFFF',
    },
    otpInputSuccess: {
        borderColor: '#10B981',
        backgroundColor: '#F0FDF4',
    },
    otpHint: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginTop: 8,
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 32,
    },
    resendText: {
        fontSize: 14,
        color: '#6B7280',
    },
    resendLink: {
        fontSize: 14,
        color: '#6366F1',
        fontWeight: '600',
    },
    resendLinkDisabled: {
        color: '#9CA3AF',
    },
    // Success Screen Styles
    successContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    successContent: {
        alignItems: 'center',
        width: '100%',
    },
    successIcon: {
        marginBottom: 24,
    },
    successTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
        textAlign: 'center',
        marginBottom: 16,
    },
    successMessage: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    successActions: {
        width: '100%',
        gap: 12,
    },
});

export default SignupScreen;