import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import Toast from 'react-native-toast-message';
import {
    requestAccountDeletion,
    resendDeleteAccountOtp,
    verifyDeleteAccountOtp
} from '../apis/api';

const AccountDeletionScreen = () => {
    const navigation = useNavigation();

    // Step management: 'delete-form' | 'delete-otp' | 'delete-success'
    const [currentStep, setCurrentStep] = useState('delete-form');

    // Loading states
    const [loading, setLoading] = useState(false);
    const [otpLoading, setOtpLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [scrollY, setScrollY] = useState(0);

    // Countdown for resend OTP
    const [countdown, setCountdown] = useState(0);

    // Form data
    const [formData, setFormData] = useState({
        email: '',
        phone: '',
        reason: ''
    });

    // OTP data
    const [otpData, setOtpData] = useState({
        request_id: null,
        email: '',
        otp: ['', '', '', '']
    });

    // Success data
    const [estimatedCompletion, setEstimatedCompletion] = useState(null);
    const [phoneError, setPhoneError] = useState('');

    // Refs for OTP inputs
    const otpRefs = useRef([
        useRef(null),
        useRef(null),
        useRef(null),
        useRef(null)
    ]);

    // Countdown timer effect
    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => {
            if (timer) clearTimeout(timer);
        };
    }, [countdown]);

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    // Handle form input changes
    const handleChange = (field, value) => {
        let processedValue = value;

        // Special handling for phone
        if (field === 'phone') {
            // Remove non-digits and limit to 10
            processedValue = value.replace(/[^0-9]/g, '');
            if (processedValue.length > 10) {
                processedValue = processedValue.slice(0, 10);
            }

            // Validate phone
            if (processedValue.length > 0 && processedValue.length !== 10) {
                setPhoneError('Phone number must be 10 digits');
            } else {
                setPhoneError('');
            }
        }

        setFormData(prev => ({
            ...prev,
            [field]: processedValue
        }));
    };

    // Handle OTP input changes
    const handleOtpChange = (index, value) => {
        // Only allow numbers
        if (!/^\d?$/.test(value)) return;

        const newOtp = [...otpData.otp];
        newOtp[index] = value;
        setOtpData(prev => ({
            ...prev,
            otp: newOtp
        }));

        // Auto-focus next input
        if (value !== '' && index < 3) {
            setTimeout(() => {
                otpRefs.current[index + 1]?.current?.focus();
            }, 10);
        }

        // Auto-submit if all filled
        if (index === 3 && value !== '') {
            const allFilled = newOtp.every(digit => digit !== '');
            if (allFilled) {
                setTimeout(() => {
                    handleVerifyOtp();
                }, 100);
            }
        }
    };

    // Handle OTP backspace
    const handleOtpBackspace = (index) => {
        if (index > 0 && otpData.otp[index] === '') {
            const newOtp = [...otpData.otp];
            newOtp[index - 1] = '';
            setOtpData(prev => ({
                ...prev,
                otp: newOtp
            }));

            setTimeout(() => {
                otpRefs.current[index - 1]?.current?.focus();
            }, 10);
        }
    };

    // Validate phone number
    const validatePhone = (phone) => {
        return phone.length === 10 && /^[6-9]\d{9}$/.test(phone);
    };

    // Handle form submission (Step 1)
    const handleSubmit = async () => {
        // Validation
        if (!formData.email.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Email Required',
                text2: 'Please enter your email address',
                visibilityTime: 3000,
            });
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            Toast.show({
                type: 'error',
                text1: 'Invalid Email',
                text2: 'Please enter a valid email address',
                visibilityTime: 3000,
            });
            return;
        }

        if (!formData.phone || formData.phone.length !== 10) {
            Toast.show({
                type: 'error',
                text1: 'Phone Required',
                text2: 'Please enter a valid 10-digit phone number',
                visibilityTime: 3000,
            });
            return;
        }

        if (!validatePhone(formData.phone)) {
            Toast.show({
                type: 'error',
                text1: 'Invalid Phone',
                text2: 'Please enter a valid Indian mobile number',
                visibilityTime: 3000,
            });
            return;
        }

        if (!formData.reason.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Reason Required',
                text2: 'Please provide a reason for account deletion',
                visibilityTime: 3000,
            });
            return;
        }

        try {
            setLoading(true);

            const requestData = {
                email: formData.email,
                phone: formData.phone,
                reason: formData.reason
            };

            const response = await requestAccountDeletion(requestData);

            if (response.success || response.status === 'success') {
                // Set OTP data from response
                setOtpData({
                    request_id: response.data?.request_id,
                    email: response.data?.email || formData.email,
                    otp: ['', '', '', '']
                });

                setCountdown(30);
                setCurrentStep('delete-otp');

                Toast.show({
                    type: 'success',
                    text1: 'Request Submitted',
                    text2: 'OTP sent to your email for verification',
                    visibilityTime: 3000,
                });
            } else {
                const errorMsg = response.message || response.error || 'Failed to submit request';
                Toast.show({
                    type: 'error',
                    text1: 'Request Failed',
                    text2: errorMsg,
                    visibilityTime: 4000,
                });
            }
        } catch (error) {
            console.error('Account deletion request error:', error);

            let errorMsg = 'Failed to submit request. Please try again.';
            if (error.response?.data) {
                errorMsg = error.response.data.message || error.response.data.error || errorMsg;
            }

            Toast.show({
                type: 'error',
                text1: 'Request Error',
                text2: errorMsg,
                visibilityTime: 4000,
            });
        } finally {
            setLoading(false);
        }
    };

    // Handle OTP verification (Step 2)
    const handleVerifyOtp = async () => {
        const otpCode = otpData.otp.join('');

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

            const verifyData = {
                request_id: otpData.request_id,
                email: otpData.email,
                otp: otpCode
            };

            const response = await verifyDeleteAccountOtp(verifyData);

            if (response.success || response.status === 'success') {
                setEstimatedCompletion(response.data?.estimated_completion);

                Toast.show({
                    type: 'success',
                    text1: 'Verified Successfully',
                    text2: 'Your account deletion request has been confirmed',
                    visibilityTime: 3000,
                });

                setTimeout(() => {
                    setCurrentStep('delete-success');
                }, 1500);
            } else {
                const errorMsg = response.message || response.error || 'OTP verification failed';
                Toast.show({
                    type: 'error',
                    text1: 'Verification Failed',
                    text2: errorMsg,
                    visibilityTime: 4000,
                });
            }
        } catch (error) {
            console.error('OTP verification error:', error);

            let errorMsg = 'OTP verification failed. Please try again.';
            if (error.response?.data) {
                errorMsg = error.response.data.message || error.response.data.error || errorMsg;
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

    // Handle resend OTP
    const handleResendOtp = async () => {
        if (countdown > 0) return;

        try {
            setResendLoading(true);

            const resendData = {
                request_id: otpData.request_id,
                email: otpData.email
            };

            const response = await resendDeleteAccountOtp(resendData);

            if (response.success || response.status === 'success') {
                Toast.show({
                    type: 'success',
                    text1: 'OTP Resent',
                    text2: 'New OTP has been sent to your email',
                    visibilityTime: 3000,
                });
                setCountdown(30);
            } else {
                const errorMsg = response.message || response.error || 'Failed to resend OTP';
                Toast.show({
                    type: 'error',
                    text1: 'Resend Failed',
                    text2: errorMsg,
                    visibilityTime: 4000,
                });
            }
        } catch (error) {
            console.error('Resend OTP error:', error);

            let errorMsg = 'Failed to resend OTP. Please try again.';
            if (error.response?.data) {
                errorMsg = error.response.data.message || error.response.data.error || errorMsg;
            }

            Toast.show({
                type: 'error',
                text1: 'Resend Error',
                text2: errorMsg,
                visibilityTime: 4000,
            });
        } finally {
            setResendLoading(false);
        }
    };

    useEffect(() => {
        if (currentStep === 'delete-success') {
            const timer = setTimeout(() => {
                navigation.replace("LoginScreen");
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [currentStep]);

    // Handle back navigation
    const handleBack = () => {
        if (currentStep === 'delete-form') {
            navigation.goBack();
        } else if (currentStep === 'delete-otp') {
            setCurrentStep('delete-form');
            setOtpData({
                request_id: null,
                email: '',
                otp: ['', '', '', '']
            });
            setCountdown(0);
        } else {
            navigation.navigate('Home');
        }
    };

    // Handle cancel deletion
    const handleCancel = () => {
        setCurrentStep('delete-form');
        setFormData({ email: '', phone: '', reason: '' });
        setOtpData({
            request_id: null,
            email: '',
            otp: ['', '', '', '']
        });
        setCountdown(0);
        setPhoneError('');
    };

    // Navigate to home
    const goToHome = () => {
        navigation.navigate('LoginScreen');
    };

    // Form validation
    const isPhoneValid = formData.phone.length === 10 && /^[6-9]\d{9}$/.test(formData.phone);
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
    const isFormValid = isEmailValid && isPhoneValid && formData.reason.trim().length > 0;

    // Get step title for header
    const getStepTitle = () => {
        switch (currentStep) {
            case 'delete-form': return 'Delete Account';
            case 'delete-otp': return 'Verify OTP';
            case 'delete-success': return 'Request Complete';
            default: return 'Delete Account';
        }
    };

    // Render step indicators
    const renderStepIndicators = () => (
        <View style={styles.stepIndicatorContainer}>
            <View style={styles.stepIndicator}>
                <View style={[
                    styles.stepDot,
                    currentStep === 'delete-form' && styles.stepDotActive,
                    (currentStep === 'delete-otp' || currentStep === 'delete-success') && styles.stepDotCompleted
                ]}>
                    {(currentStep === 'delete-otp' || currentStep === 'delete-success') ? (
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    ) : (
                        <Text style={styles.stepDotText}>1</Text>
                    )}
                </View>
                <Text style={[
                    styles.stepLabel,
                    currentStep === 'delete-form' && styles.stepLabelActive
                ]}>Request</Text>
            </View>

            <View style={[
                styles.stepLine,
                (currentStep === 'delete-otp' || currentStep === 'delete-success') && styles.stepLineActive
            ]} />

            <View style={styles.stepIndicator}>
                <View style={[
                    styles.stepDot,
                    currentStep === 'delete-otp' && styles.stepDotActive,
                    currentStep === 'delete-success' && styles.stepDotCompleted
                ]}>
                    {currentStep === 'delete-success' ? (
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                    ) : (
                        <Text style={styles.stepDotText}>2</Text>
                    )}
                </View>
                <Text style={[
                    styles.stepLabel,
                    currentStep === 'delete-otp' && styles.stepLabelActive,
                    currentStep === 'delete-success' && styles.stepLabelActive
                ]}>Verify</Text>
            </View>

            <View style={[
                styles.stepLine,
                currentStep === 'delete-success' && styles.stepLineActive
            ]} />

            <View style={styles.stepIndicator}>
                <View style={[
                    styles.stepDot,
                    currentStep === 'delete-success' && styles.stepDotCompleted
                ]}>
                    <Text style={styles.stepDotText}>3</Text>
                </View>
                <Text style={[
                    styles.stepLabel,
                    currentStep === 'delete-success' && styles.stepLabelActive
                ]}>Complete</Text>
            </View>
        </View>
    );

    // Render Delete Account Form (Step 1)
    const renderDeleteForm = () => (
        <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            contentContainerStyle={styles.scrollContent}
        >
            <View style={styles.content}>
                <View style={styles.warningContainer}>
                    <Ionicons name="warning" size={20} color="#EF4444" />
                    <Text style={styles.warningTitle}>Delete Account</Text>
                    <Text style={styles.warningText}>
                        This action is irreversible. Please provide your details to proceed.
                    </Text>
                </View>

                <View style={styles.form}>
                    {/* Email */}
                    <View style={styles.inputBox}>
                        <Text style={styles.label}>Email Address *</Text>
                        <TextInput
                            style={[styles.input, isEmailValid && formData.email ? styles.inputValid : {}]}
                            placeholder="Enter your email"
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
                                style={[
                                    styles.phoneInput,
                                    isPhoneValid ? styles.inputValid : {},
                                    phoneError ? styles.inputError : {}
                                ]}
                                placeholder="Enter your phone number"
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
                        {phoneError ? (
                            <Text style={styles.errorText}>{phoneError}</Text>
                        ) : (
                            <Text style={styles.phoneHint}>Enter 10-digit Indian mobile number</Text>
                        )}
                    </View>

                    {/* Reason for Deletion */}
                    <View style={styles.inputBox}>
                        <Text style={styles.label}>Reason for Deletion *</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Tell us why you want to delete your account"
                            value={formData.reason}
                            onChangeText={(text) => handleChange('reason', text)}
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                            editable={!loading}
                        />
                    </View>
                </View>

                {/* Delete Button */}
                <TouchableOpacity
                    style={[
                        styles.deleteBtn,
                        !isFormValid && styles.btnDisabled
                    ]}
                    onPress={handleSubmit}
                    disabled={!isFormValid || loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <>
                            <Ionicons name="trash-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                            <Text style={styles.deleteBtnText}>Delete My Account</Text>
                        </>
                    )}
                </TouchableOpacity>

                {/* Cancel Button */}
                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.secondaryBtnText}>Cancel</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );

    // Render OTP Verification (Step 2)
    const renderOTPVerification = () => (
        <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            contentContainerStyle={styles.otpContainer}
        >
            <View style={styles.otpContent}>
                <View style={styles.otpWarningIcon}>
                    <Ionicons name="shield-checkmark" size={30} color="#341a50" />
                </View>

                <Text style={styles.otpTitle}>Verify Your Request</Text>
                <Text style={styles.otpSubtitle}>

                </Text>

                {/* OTP Inputs */}
                <View style={styles.otpInputContainer}>
                    <Text style={styles.otpLabel}>Enter Verification Code</Text>
                    <View style={styles.otpBoxes}>
                        {[0, 1, 2, 3].map((index) => (
                            <TextInput
                                key={index}
                                style={styles.otpInput}
                                maxLength={1}
                                keyboardType="number-pad"
                                value={otpData.otp[index]}
                                onChangeText={(value) => handleOtpChange(index, value)}
                                onKeyPress={({ nativeEvent }) => {
                                    if (nativeEvent.key === 'Backspace') {
                                        handleOtpBackspace(index);
                                    }
                                }}
                                ref={otpRefs.current[index]}
                                autoFocus={index === 0}
                                editable={!otpLoading && !resendLoading}
                                selectTextOnFocus
                            />
                        ))}
                    </View>
                    <Text style={styles.otpHint}>
                        Enter the 4-digit code
                    </Text>
                </View>

                {/* Verify Button */}
                <TouchableOpacity
                    style={[
                        styles.primaryBtn,
                        (otpLoading || otpData.otp.join('').length !== 4) && styles.btnDisabled
                    ]}
                    onPress={handleVerifyOtp}
                    disabled={otpLoading || otpData.otp.join('').length !== 4}
                >
                    {otpLoading ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <Text style={styles.primaryBtnText}>Verify & Confirm</Text>
                    )}
                </TouchableOpacity>

                {/* Resend OTP */}
                <View style={styles.resendContainer}>
                    <Text style={styles.resendText}>Didn't receive the code? </Text>
                    <TouchableOpacity
                        onPress={handleResendOtp}
                        disabled={countdown > 0 || resendLoading}
                    >
                        {resendLoading ? (
                            <ActivityIndicator size="small" color="#6366F1" />
                        ) : (
                            <Text style={[
                                styles.resendLink,
                                countdown > 0 && styles.resendLinkDisabled
                            ]}>
                                {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Back Button */}
                <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={handleCancel}
                >
                    <Ionicons name="arrow-back" size={18} color="#666" style={{ marginRight: 8 }} />
                    <Text style={styles.secondaryBtnText}>Back to Form</Text>
                </TouchableOpacity>

                {/* Warning Message */}
                <View style={styles.otpWarningContainer}>
                    <Ionicons name="information-circle" size={20} color="#EF4444" />
                    <Text style={styles.otpWarningText}>
                        This action is irreversible. Your account will be permanently deleted.
                    </Text>
                </View>
            </View>
        </ScrollView>
    );

    // Render Success Screen (Step 3)
    const renderSuccessScreen = () => (
        <View style={styles.successContainer}>
            <View style={styles.successContent}>
                <View style={styles.successIcon}>
                    <Ionicons name="checkmark-circle" size={30} color="#10B981" />
                </View>

                <Text style={styles.successTitle}>Request Confirmed</Text>
                <Text style={styles.successMessage}>
                    Your account deletion request has been successfully verified and confirmed.
                </Text>

                <View style={styles.successDetails}>
                    <View style={styles.successDetailItem}>
                        <Ionicons name="mail-outline" size={20} color="#6B7280" />
                        <Text style={styles.successDetailText}>
                            Confirmation sent to: <Text style={styles.successDetailStrong}>{otpData.email}</Text>
                        </Text>
                    </View>
                    <View style={styles.successDetailItem}>
                        <Ionicons name="call-outline" size={20} color="#6B7280" />
                        <Text style={styles.successDetailText}>
                            Confirmation sent to: <Text style={styles.successDetailStrong}>+91 {formData.phone}</Text>
                        </Text>
                    </View>
                    {estimatedCompletion && (
                        <View style={styles.successDetailItem}>
                            <Ionicons name="time-outline" size={20} color="#6B7280" />
                            <Text style={styles.successDetailText}>
                                Estimated completion: {new Date(estimatedCompletion).toLocaleDateString()}
                            </Text>
                        </View>
                    )}
                </View>

                <View style={styles.successActions}>
                    <TouchableOpacity style={styles.primaryBtn} onPress={goToHome}>
                        <Ionicons name="log-in-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
                        <Text style={styles.primaryBtnText}>Back to Login</Text>
                    </TouchableOpacity>
                </View>

            </View>
        </View>
    );

    return (
        <View style={styles.mainContainer}>
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                {/* Fixed Header */}
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={22} color="#111827" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitleCentered}>{getStepTitle()}</Text>
                        <View style={styles.placeholder} />
                    </View>
                </View>

                {/* Step Indicators */}
                {renderStepIndicators()}

                {/* Render current step */}
                {currentStep === 'delete-form' && renderDeleteForm()}
                {currentStep === 'delete-otp' && renderOTPVerification()}
                {currentStep === 'delete-success' && renderSuccessScreen()}
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    
    /* Fixed Header Styles */
    fixedHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        zIndex: 100,
        paddingTop: 80,
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 0,
        borderBottomColor: 'transparent',
    },
    
    fixedHeaderShadow: {
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 3.84,
        elevation: 5,
    },

    headerContent: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    backButton: {
        width: 40,
    },

    placeholder: {
        width: 40,
    },

    headerTitleCentered: {
        flex: 1,
        textAlign: "center",
        fontSize: 18,
        fontWeight: "700",
        color: "#111827",
    },

    scrollView: {
        flex: 1,
    },
    scrollContent: {
        // paddingTop: 140,
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    content: {
        paddingTop: 24,
        paddingBottom: 40,
    },
    warningContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    warningTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
        marginBottom: 8,
    },
    warningText: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        lineHeight: 20,
    },
    form: {
        marginBottom: 24,
    },
    inputBox: {
        marginBottom: 20,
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
    textArea: {
        height: 100,
        paddingTop: 12,
        paddingBottom: 12,
        textAlignVertical: 'top',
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
    errorText: {
        fontSize: 12,
        color: '#EF4444',
        marginTop: 6,
    },
    deleteBtn: {
        backgroundColor: '#EF4444',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        flexDirection: 'row',
    },
    deleteBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    primaryBtn: {
        backgroundColor: '#341a50',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        flexDirection: 'row',
    },
    primaryBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    secondaryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        backgroundColor: 'transparent',
    },
    secondaryBtnText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#666',
    },
    btnDisabled: {
        backgroundColor: '#9CA3AF',
    },
    // Step Indicators
    stepIndicatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 24,
        paddingTop: 140,
        paddingBottom: 20,
        backgroundColor: '#FFFFFF',
    },
    stepIndicator: {
        alignItems: 'center',
    },
    stepDot: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#F3F4F6',
        borderWidth: 2,
        borderColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    stepDotActive: {
        backgroundColor: '#341a50',
        borderColor: '#341a50',
    },
    stepDotCompleted: {
        backgroundColor: '#10B981',
        borderColor: '#10B981',
    },
    stepDotText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#ffff',
    },
    stepLabel: {
        fontSize: 10,
        color: '#9CA3AF',
    },
    stepLabelActive: {
        color: '#341a50',
        fontWeight: '500',
    },
    stepLine: {
        width: 40,
        height: 2,
        backgroundColor: '#E5E7EB',
        marginHorizontal: 8,
    },
    stepLineActive: {
        backgroundColor: '#341a50',
    },
    // OTP Styles
    otpContainer: {
        flexGrow: 1,
    },
    otpContent: {
        paddingHorizontal: 24,
        paddingVertical: 32,
        paddingTop: 140,
    },
    otpWarningIcon: {
        alignItems: 'center',
        marginBottom: 10,
    },
    otpTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: '#111827',
        textAlign: 'center',
        marginBottom: 8,
    },
    otpSubtitle: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 20,
    },
    phoneHighlight: {
        fontWeight: '600',
        color: '#111827',
    },
    otpInputContainer: {
        marginBottom: 32,
    },
    otpLabel: {
        fontSize: 14,
        color: '#374151',
        fontWeight: '500',
        marginBottom: 16,
        textAlign: 'center',
    },
    otpBoxes: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginBottom: 8,
    },
    otpInput: {
        width: 55,
        height: 55,
        borderWidth: 2,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        fontSize: 24,
        fontWeight: '600',
        textAlign: 'center',
        color: '#111827',
        backgroundColor: '#FFFFFF',
    },
    otpHint: {
        fontSize: 12,
        color: '#6B7280',
        textAlign: 'center',
        marginTop: 8,
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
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
    otpWarningContainer: {
        flexDirection: 'row',
        backgroundColor: '#FEF2F2',
        borderRadius: 12,
        padding: 16,
        marginTop: 24,
        alignItems: 'center',
    },
    otpWarningText: {
        fontSize: 13,
        color: '#EF4444',
        marginLeft: 8,
        flex: 1,
    },
    // Success Styles
    successContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 140,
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
        marginBottom: 12,
    },
    successMessage: {
        fontSize: 16,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24,
    },
    successDetails: {
        width: '100%',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        padding: 16,
        marginBottom: 32,
    },
    successDetailItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    successDetailText: {
        fontSize: 14,
        color: '#4B5563',
        marginLeft: 12,
        flex: 1,
    },
    successDetailStrong: {
        fontWeight: '600',
        color: '#111827',
    },
    successActions: {
        width: '100%',
        marginBottom: 16,
    },
    successFootnote: {
        fontSize: 12,
        color: '#9CA3AF',
        textAlign: 'center',
    },
});

export default AccountDeletionScreen;