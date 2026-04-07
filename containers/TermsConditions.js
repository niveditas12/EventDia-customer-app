import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { getSettings } from '../apis/api';

const TermsConditions = ({ navigation }) => {
    const [termsConditions, setTermsConditions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedSections, setExpandedSections] = useState({});
    const [scrollY, setScrollY] = useState(0);

    useEffect(() => {
        fetchTermsConditions();
    }, []);

    const fetchTermsConditions = async () => {
        try {
            setLoading(true);
            const response = await getSettings();

            if (response.success && response.settings?.terms_conditions) {
                setTermsConditions(response.settings.terms_conditions);
                const initialExpandedState = {};
                response.settings.terms_conditions.forEach((item, index) => {
                    initialExpandedState[index] = false;
                });
                setExpandedSections(initialExpandedState);
            }
        } catch (err) {
            setError('Failed to load terms & conditions');
            console.error('Error fetching terms & conditions:', err);
        } finally {
            setLoading(false);
        }
    };

    const toggleSection = (index) => {
        setExpandedSections(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    const renderHtmlContent = (htmlString) => {
        const text = htmlString
            .replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

        return text;
    };

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    const renderTermItem = (item, index) => {
        const isExpanded = expandedSections[index] || false;
        const isIntro = item.type === 'intro';
        const isDisclaimer = item.type === 'disclaimer';

        let cardStyle = styles.termCard;
        let titleStyle = styles.termTitle;

        return (
            <View key={index} style={cardStyle}>
                <TouchableOpacity
                    onPress={() => !isIntro && !isDisclaimer && toggleSection(index)}
                    activeOpacity={0.7}
                    style={styles.cardHeader}
                >
                    <View style={styles.headerContent}>
                        {item.section && (
                            <View style={styles.sectionNumber}>
                                <Text style={styles.sectionNumberText}>{item.section}</Text>
                            </View>
                        )}
                        <View style={styles.titleContainer}>
                            <Text style={titleStyle}>
                                {item.title}
                            </Text>
                        </View>
                    </View>

                    {!isIntro && !isDisclaimer && (
                        <Ionicons
                            name={isExpanded ? 'chevron-up' : 'chevron-down'}
                            size={20}
                            color="#666"
                        />
                    )}
                </TouchableOpacity>

                {(isExpanded || isIntro || isDisclaimer) && (
                    <View style={styles.cardContent}>
                        <Text style={styles.termDescription}>
                            {renderHtmlContent(item.description)}
                        </Text>
                    </View>
                )}
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
                {/* Fixed Header for Loading */}
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={22} color="#111827" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitleCentered}>Terms & Conditions</Text>
                        <View style={styles.placeholder} />
                    </View>
                </View>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#4F46E5" />
                    <Text style={styles.loadingText}>Loading Terms & Conditions...</Text>
                </View>
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
                {/* Fixed Header for Error */}
                <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                    <View style={styles.headerContent}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Ionicons name="arrow-back" size={22} color="#111827" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitleCentered}>Terms & Conditions</Text>
                        <View style={styles.placeholder} />
                    </View>
                </View>
                <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle-outline" size={50} color="#EF4444" />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity
                        style={styles.retryButton}
                        onPress={fetchTermsConditions}
                    >
                        <Text style={styles.retryButtonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFF" />

            {/* Fixed Header */}
            <View style={[styles.fixedHeader, scrollY > 10 && styles.fixedHeaderShadow]}>
                <View style={styles.headerContent}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#111827" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitleCentered}>Terms & Conditions</Text>
                    <View style={styles.placeholder} />
                </View>
            </View>

            <ScrollView
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Header Info */}
                <View style={styles.infoCard}>
                    <Ionicons name="document-text" size={28} color="#4F46E5" style={styles.infoIcon} />
                    <Text style={styles.infoTitle}>Platform Terms & Conditions</Text>
                    <Text style={styles.infoDescription}>
                        Important legal terms governing your use of Eventdia platform
                    </Text>
                </View>

                {termsConditions.map((item, index) => renderTermItem(item, index))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    
    /* Fixed Header Styles - NEW */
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

    /* Keep all original styles below - NO CHANGES */
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        paddingHorizontal: 20,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#6B7280',
        fontWeight: '500',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
        backgroundColor: '#F9FAFB',
    },
    errorText: {
        marginTop: 16,
        fontSize: 14,
        color: '#374151',
        textAlign: 'center',
        fontWeight: '500',
        marginBottom: 24,
    },
    retryButton: {
        backgroundColor: '#341a50',
        paddingHorizontal: 32,
        paddingVertical: 12,
        borderRadius: 12,
    },
    retryButtonText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '600',
    },
    scrollContent: {
        paddingTop: 140, // Updated for fixed header
        paddingHorizontal: 16,
        paddingBottom: 40,
    },
    infoCard: {
        backgroundColor: '#F0F9FF',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0F2FE',
    },
    infoIcon: {
        marginBottom: 12,
    },
    infoTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0369A1',
        marginBottom: 8,
        textAlign: 'center',
    },
    infoDescription: {
        fontSize: 14,
        color: '#0C4A6E',
        textAlign: 'center',
        lineHeight: 20,
    },
    termCard: {
        backgroundColor: '#FFF',
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    introCard: {
        backgroundColor: '#341a50',
        borderColor: '#341a50',
    },
    disclaimerCard: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    sectionNumber: {
        backgroundColor: '#4F46E5',
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    sectionNumberText: {
        color: '#FFF',
        fontSize: 12,
        fontWeight: '700',
    },
    titleContainer: {
        flex: 1,
    },
    termTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    introTitle: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '700',
    },
    disclaimerTitle: {
        color: '#92400E',
        fontSize: 14,
        fontWeight: '600',
    },
    cardContent: {
        padding: 16,
        paddingTop: 0,
    },
    termDescription: {
        fontSize: 14,
        color: '#6B7280',
        lineHeight: 22,
    },
    disclaimerText: {
        color: '#6B7280',
        fontWeight: '400',
    },
    noticeContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        backgroundColor: '#FFFBEB',
        padding: 16,
        borderRadius: 12,
        marginTop: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#FDE68A',
        gap: 12,
    },
    noticeText: {
        flex: 1,
        fontSize: 14,
        color: '#92400E',
        lineHeight: 20,
    },
    updateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFF',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    updateText: {
        fontSize: 14,
        color: '#6B7280',
        marginLeft: 8,
        fontWeight: '500',
    },
});

export default TermsConditions;