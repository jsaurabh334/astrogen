import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SOCKET_URL = __DEV__
    ? 'http://192.168.29.210:3000'  // Use your Mac's IP for Android emulator
    : 'https://api.astrochat.com';

class SocketClient {
    private socket: Socket | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;

    async connect() {
        const token = await AsyncStorage.getItem('accessToken');

        if (!token) {
            console.error('No access token found');
            return;
        }

        this.socket = io(SOCKET_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 5000,
            reconnectionAttempts: this.maxReconnectAttempts,
        });

        this.setupEventHandlers();
    }

    private setupEventHandlers() {
        if (!this.socket) return;

        this.socket.on('connect', () => {
            console.log('Socket connected');
            this.reconnectAttempts = 0;
        });

        this.socket.on('disconnect', (reason) => {
            console.log('Socket disconnected:', reason);
        });

        this.socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
            this.reconnectAttempts++;

            if (this.reconnectAttempts >= this.maxReconnectAttempts) {
                console.error('Max reconnection attempts reached');
            }
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }

    // Chat events
    joinSession(sessionId: string, callback?: (response: any) => void) {
        this.socket?.emit('chat:join', { sessionId }, callback);
    }

    leaveSession(sessionId: string) {
        this.socket?.emit('chat:leave', { sessionId });
    }

    sendMessage(
        sessionId: string,
        message: string,
        options: { language?: string; style?: string } = {},
        callback?: (response: any) => void
    ) {
        this.socket?.emit(
            'chat:message',
            { sessionId, message, ...options },
            callback
        );
    }

    onNewMessage(callback: (data: any) => void) {
        this.socket?.on('chat:newMessage', callback);
    }

    onTyping(callback: (data: { userId: string; isTyping: boolean }) => void) {
        this.socket?.on('chat:typing', callback);
    }

    startTyping(sessionId: string) {
        this.socket?.emit('chat:typing:start', { sessionId });
    }

    stopTyping(sessionId: string) {
        this.socket?.emit('chat:typing:stop', { sessionId });
    }

    markAsRead(sessionId: string, callback?: (response: any) => void) {
        this.socket?.emit('chat:markRead', { sessionId }, callback);
    }

    getMessages(
        sessionId: string,
        limit: number,
        skip: number,
        callback?: (response: any) => void
    ) {
        this.socket?.emit('chat:getMessages', { sessionId, limit, skip }, callback);
    }

    // Remove event listeners
    offNewMessage() {
        this.socket?.off('chat:newMessage');
    }

    offTyping() {
        this.socket?.off('chat:typing');
    }

    isConnected() {
        return this.socket?.connected || false;
    }
}

export default new SocketClient();
