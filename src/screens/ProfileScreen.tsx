import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '../stores/authStore';

interface ProfileScreenProps {
    onClose?: () => void;
}

export default function ProfileScreen({ onClose }: ProfileScreenProps) {
    const { user, logout } = useAuthStore();

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to logout?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        if (onClose) onClose();
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <LinearGradient
                colors={['#0f0f1e', '#1a1a2e', '#16213e']}
                style={styles.gradient}
            >
                <ScrollView style={styles.scrollView}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.avatarContainer}>
                            <Text style={styles.avatarText}>
                                {user?.name?.charAt(0).toUpperCase() || '👤'}
                            </Text>
                        </View>
                        <Text style={styles.name}>{user?.name || 'Guest User'}</Text>
                        <Text style={styles.email}>{user?.email || 'Not logged in'}</Text>
                    </View>

                    {/* Subscription Info */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Subscription</Text>
                        <View style={styles.card}>
                            <View style={styles.cardRow}>
                                <Text style={styles.cardLabel}>Plan</Text>
                                <Text style={styles.cardValue}>
                                    {user?.subscriptionTier || 'Free'}
                                </Text>
                            </View>
                            <View style={styles.cardRow}>
                                <Text style={styles.cardLabel}>Credits</Text>
                                <Text style={styles.cardValue}>
                                    {user?.credits || 0}
                                </Text>
                            </View>
                            <View style={styles.cardRow}>
                                <Text style={styles.cardLabel}>Free Messages Today</Text>
                                <Text style={styles.cardValue}>
                                    {user?.freeMessagesToday || 0}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Settings */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Settings</Text>

                        <TouchableOpacity style={styles.settingItem}>
                            <Text style={styles.settingText}>🌙 Dark Mode</Text>
                            <Text style={styles.settingValue}>On</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.settingItem}>
                            <Text style={styles.settingText}>🔔 Notifications</Text>
                            <Text style={styles.settingValue}>Off</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.settingItem}>
                            <Text style={styles.settingText}>🌐 Language</Text>
                            <Text style={styles.settingValue}>English</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Actions */}
                    <View style={styles.section}>
                        <TouchableOpacity style={styles.actionButton}>
                            <Text style={styles.actionButtonText}>📜 Terms of Service</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionButton}>
                            <Text style={styles.actionButtonText}>🔒 Privacy Policy</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.actionButton}>
                            <Text style={styles.actionButtonText}>💬 Contact Support</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Logout Button */}
                    {user && (
                        <TouchableOpacity
                            style={styles.logoutButton}
                            onPress={handleLogout}
                        >
                            <Text style={styles.logoutButtonText}>Logout</Text>
                        </TouchableOpacity>
                    )}

                    {/* Version */}
                    <Text style={styles.version}>Version 1.0.0</Text>
                </ScrollView>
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
    scrollView: {
        flex: 1,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#9d4edd',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatarText: {
        fontSize: 40,
        color: '#ffffff',
        fontWeight: 'bold',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffffff',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: '#999',
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#ffffff',
        marginBottom: 12,
    },
    card: {
        backgroundColor: 'rgba(157, 78, 221, 0.1)',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: 'rgba(157, 78, 221, 0.2)',
    },
    cardRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
    },
    cardLabel: {
        fontSize: 14,
        color: '#999',
    },
    cardValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ffffff',
    },
    settingItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    settingText: {
        fontSize: 16,
        color: '#ffffff',
    },
    settingValue: {
        fontSize: 14,
        color: '#9d4edd',
    },
    actionButton: {
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    },
    actionButtonText: {
        fontSize: 16,
        color: '#ffffff',
    },
    logoutButton: {
        marginHorizontal: 20,
        marginVertical: 20,
        paddingVertical: 16,
        borderRadius: 12,
        backgroundColor: '#ff4444',
        alignItems: 'center',
    },
    logoutButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#ffffff',
    },
    version: {
        textAlign: 'center',
        color: '#666',
        fontSize: 12,
        paddingBottom: 40,
    },
});
