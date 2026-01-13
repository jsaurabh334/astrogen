import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../stores/authStore';

const API_BASE_URL = __DEV__
    ? 'http://192.168.29.210:3000/api'  // Use your Mac's IP for Android emulator
    : 'https://api.astrochat.com/api';

class APIClient {
    private client: AxiosInstance;

    constructor() {
        this.client = axios.create({
            baseURL: API_BASE_URL,
            timeout: 30000,
            headers: {
                'Content-Type': 'application/json',
            },
        });

        this.setupInterceptors();
    }

    private setupInterceptors() {
        // Request interceptor - add user ID header
        this.client.interceptors.request.use(
            async (config) => {
                // BYPASS AUTH: Use x-user-id instead of Bearer token
                const userId = await AsyncStorage.getItem('@user_id');

                if (userId) {
                    config.headers['x-user-id'] = userId;
                }

                return config;
            },
            (error) => Promise.reject(error)
        );

        // Response interceptor - basic error handling (no refresh logic needed)
        this.client.interceptors.response.use(
            (response) => response,
            async (error: AxiosError) => {
                console.error('API Error:', error.response?.status, error.message);
                return Promise.reject(error);
            }
        );
    }

    // Auth endpoints
    async googleAuth(idToken: string) {
        const response = await this.client.post('/auth/google', { idToken });
        return response.data;
    }

    async sendOTP(phone: string) {
        const response = await this.client.post('/auth/otp/send', { phone });
        return response.data;
    }

    async verifyOTP(phone: string, otp: string, name?: string) {
        const response = await this.client.post('/auth/otp/verify', { phone, otp, name });
        return response.data;
    }

    async addDeviceToken(token: string, platform: 'ios' | 'android') {
        const response = await this.client.post('/auth/device-token', { token, platform });
        return response.data;
    }

    // Kundli endpoints
    async createKundli(data: {
        birthDate: string;
        birthTime: { hour: number; minute: number; second?: number };
        birthPlace: {
            name: string;
            latitude: number;
            longitude: number;
            timezone: string;
        };
    }) {
        const response = await this.client.post('/kundli/create', data);
        return response.data;
    }

    async getKundli() {
        const response = await this.client.get('/kundli/get');
        return response.data;
    }

    async getKundliSummary() {
        const response = await this.client.get('/kundli/summary');
        return response.data;
    }

    // Chat endpoints
    async getChatSessions(limit = 20) {
        const response = await this.client.get('/chat/sessions', { params: { limit } });
        return response.data;
    }

    async getSessionMessages(sessionId: string, limit = 50, skip = 0) {
        const response = await this.client.get(`/chat/sessions/${sessionId}/messages`, {
            params: { limit, skip },
        });
        return response.data;
    }

    async exportChatHistory(sessionId: string) {
        const response = await this.client.get(`/chat/sessions/${sessionId}/export`);
        return response.data;
    }

    async deleteSession(sessionId: string) {
        const response = await this.client.delete(`/chat/sessions/${sessionId}`);
        return response.data;
    }
}

export default new APIClient();
