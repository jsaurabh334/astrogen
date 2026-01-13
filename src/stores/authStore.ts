import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../api/apiClient';
import socketClient from '../sockets/socketClient';

interface User {
    _id: string;
    email: string;
    name: string;
    profilePicture?: string;
    subscriptionTier: string;
    credits: number;
    freeMessagesToday: number;
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;

    // Actions
    setUser: (user: User) => void;
    setTokens: (accessToken: string, refreshToken: string) => void;
    login: (user: User, accessToken: string, refreshToken: string) => Promise<void>;
    logout: () => Promise<void>;
    loadStoredAuth: () => Promise<void>;
    updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: true,

    setUser: (user) => set({ user, isAuthenticated: true }),

    setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),

    login: async (user, accessToken, refreshToken) => {
        // Store tokens
        await AsyncStorage.setItem('accessToken', accessToken);
        await AsyncStorage.setItem('refreshToken', refreshToken);
        await AsyncStorage.setItem('user', JSON.stringify(user));

        set({
            user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            isLoading: false,
        });

        // Connect to WebSocket
        await socketClient.connect();
    },

    logout: async () => {
        // Clear storage
        await AsyncStorage.multiRemove(['accessToken', 'refreshToken', 'user']);

        // Disconnect socket
        socketClient.disconnect();

        set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
        });
    },

    loadStoredAuth: async () => {
        try {
            const [accessToken, refreshToken, userStr] = await AsyncStorage.multiGet([
                'accessToken',
                'refreshToken',
                'user',
            ]);

            if (accessToken[1] && refreshToken[1] && userStr[1]) {
                const user = JSON.parse(userStr[1]);

                set({
                    user,
                    accessToken: accessToken[1],
                    refreshToken: refreshToken[1],
                    isAuthenticated: true,
                    isLoading: false,
                });

                // Connect to WebSocket
                await socketClient.connect();
            } else {
                set({ isLoading: false });
            }
        } catch (error) {
            console.error('Error loading stored auth:', error);
            set({ isLoading: false });
        }
    },

    updateUser: (updates) => {
        const currentUser = get().user;
        if (currentUser) {
            const updatedUser = { ...currentUser, ...updates };
            set({ user: updatedUser });
            AsyncStorage.setItem('user', JSON.stringify(updatedUser));
        }
    },
}));
