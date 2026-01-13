import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import apiClient from '../api/apiClient';
import { useAuthStore } from '../stores/authStore';
import config from '../config/config';

interface AuthenticationScreenProps {
    onAuthComplete: () => void;
}

export default function AuthenticationScreen({ onAuthComplete }: AuthenticationScreenProps) {
    const login = useAuthStore((state) => state.login);
    const [isLoading, setIsLoading] = useState(false);

    const handleDevLogin = async () => {
        if (!config.dev.enableMockAuth) {
            Alert.alert('Dev Mode Disabled', 'Mock authentication is only available in development mode');
            return;
        }

        setIsLoading(true);
        try {
            // Use the backend's MOCK_TOKEN_ bypass
            const mockToken = 'MOCK_TOKEN_dev@astrochat.com';
            const response = await apiClient.googleAuth(mockToken);

            const authData = response.data || response;
            const { user, accessToken, refreshToken } = authData;

            if (user && accessToken && refreshToken) {
                await login(user, accessToken, refreshToken);
                onAuthComplete();
            } else {
                Alert.alert('Login Failed', 'Invalid response from server');
            }
        } catch (error: any) {
            Alert.alert('Dev Login Error', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSkip = () => {
        onAuthComplete();
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="light" />

            <LinearGradient
                colors={['#0f0f1e', '#1a1a2e', '#16213e']}
                style={styles.gradient}
            >
                <View style={styles.content}>
                    {/* Header */}
                    <View style={styles.header}>
                        <Text style={styles.logo}>🌟</Text>
                        <Text style={styles.title}>Astro Chat</Text>
                        <Text style={styles.subtitle}>Discover your cosmic destiny</Text>
                    </View>

                    {/* Form */}
                    <View style={styles.formContainer}>
                        {/* Dev Mode Login */}
                        {config.dev.enableMockAuth && (
                            <TouchableOpacity
                                style={[styles.devButton, isLoading && styles.buttonDisabled]}
                                onPress={handleDevLogin}
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <ActivityIndicator color="#ffffff" />
                                ) : (
                                    <Text style={styles.devButtonText}>🔧 Dev Login (Mock)</Text>
                                )}
                            </TouchableOpacity>
                        )}

                        {/* Guest Mode */}
                        <TouchableOpacity
                            style={styles.skipButton}
                            onPress={handleSkip}
                            disabled={isLoading}
                        >
                            <Text style={styles.skipButtonText}>Continue as Guest</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Footer */}
                    <View style={styles.footer}>
                        <Text style={styles.disclaimer}>
                            Google Sign-In will be available after native configuration
                        </Text>
                    </View>
                </View>
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1e',
    },
    gradient: {
        flex: 1,
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'space-between',
        paddingVertical: 60,
    },
    header: {
        alignItems: 'center',
        marginTop: 60,
    },
    logo: {
        fontSize: 80,
        marginBottom: 20,
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 18,
        color: '#9d4edd',
        textAlign: 'center',
    },
    formContainer: {
        width: '100%',
        gap: 16,
    },
    devButton: {
        backgroundColor: '#ff6b35',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#ff6b35',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    devButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ffffff',
    },
    buttonDisabled: {
        opacity: 0.6,
    },
    skipButton: {
        paddingVertical: 16,
        alignItems: 'center',
    },
    skipButtonText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#9d4edd',
        textDecorationLine: 'underline',
    },
    footer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    disclaimer: {
        fontSize: 12,
        color: '#666',
        textAlign: 'center',
    },
});
