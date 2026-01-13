import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

interface WelcomeScreenProps {
    onGetStarted: () => void;
}

export default function WelcomeScreen({ onGetStarted }: WelcomeScreenProps) {
    return (
        <LinearGradient
            colors={['#0f0f1e', '#1a1a2e', '#16213e']}
            style={styles.container}
        >
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.logo}>🌟</Text>
                <Text style={styles.title}>Astro Chat</Text>
                <Text style={styles.subtitle}>AI-Powered Vedic Astrology</Text>
            </View>

            {/* Features */}
            <View style={styles.features}>
                <View style={styles.feature}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>🔮</Text>
                    </View>
                    <Text style={styles.featureTitle}>Accurate Predictions</Text>
                    <Text style={styles.featureText}>
                        Based on your real birth chart
                    </Text>
                </View>

                <View style={styles.feature}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>💬</Text>
                    </View>
                    <Text style={styles.featureTitle}>AI Astrologer</Text>
                    <Text style={styles.featureText}>
                        Chat with intelligent Vedic AI
                    </Text>
                </View>

                <View style={styles.feature}>
                    <View style={styles.featureIconContainer}>
                        <Text style={styles.featureIcon}>📊</Text>
                    </View>
                    <Text style={styles.featureTitle}>Personalized</Text>
                    <Text style={styles.featureText}>
                        Insights tailored just for you
                    </Text>
                </View>
            </View>

            {/* CTA */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.button} onPress={onGetStarted}>
                    <LinearGradient
                        colors={['#9d4edd', '#7b2cbf']}
                        style={styles.buttonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                    >
                        <Text style={styles.buttonText}>Get Started ✨</Text>
                    </LinearGradient>
                </TouchableOpacity>

                <Text style={styles.disclaimer}>
                    Free • No credit card required
                </Text>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        paddingTop: 100,
    },
    logo: {
        fontSize: 80,
        marginBottom: 20,
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 18,
        color: '#9d4edd',
    },
    features: {
        paddingHorizontal: 30,
    },
    feature: {
        alignItems: 'center',
        marginBottom: 40,
    },
    featureIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(157, 78, 221, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
    },
    featureIcon: {
        fontSize: 40,
    },
    featureTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#ffffff',
        marginBottom: 8,
    },
    featureText: {
        fontSize: 15,
        color: '#999',
        textAlign: 'center',
    },
    footer: {
        paddingHorizontal: 30,
        paddingBottom: 50,
    },
    button: {
        borderRadius: 30,
        marginBottom: 20,
        shadowColor: '#9d4edd',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    buttonGradient: {
        paddingVertical: 18,
        borderRadius: 30,
        alignItems: 'center',
    },
    buttonText: {
        color: '#ffffff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    disclaimer: {
        textAlign: 'center',
        color: '#666',
        fontSize: 14,
    },
});
