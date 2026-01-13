import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Alert
} from 'react-native';
import { useState, useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';

import * as Clipboard from 'expo-clipboard';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const API_URL = 'http://192.168.29.210:3000';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    source?: string;
    suggestions?: string[];
}

interface ChatScreenProps {
    userId: string | null;
}

export default function ChatScreen({ userId }: ChatScreenProps) {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            role: 'assistant',
            content: '🌟 Namaste! I\'m your AI Vedic Astrologer.\n\nYour personalized Kundli has been created! I will now provide accurate predictions based on YOUR birth chart.\n\nAsk me about career, marriage, health, wealth, or any life question!',
            timestamp: new Date(),
            source: 'system',
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [language, setLanguage] = useState<'en' | 'hi'>('en');
    const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking');

    const scrollViewRef = useRef<ScrollView>(null);
    const insets = useSafeAreaInsets();

    const scrollToBottom = () => {
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    };

    useEffect(() => {
        checkBackendConnection();
    }, []);

    const checkBackendConnection = async () => {
        try {
            const response = await fetch(`${API_URL}/health`);
            const data = await response.json();
            if (data.status === 'ok') {
                setBackendStatus('connected');
            } else {
                setBackendStatus('disconnected');
            }
        } catch (error) {
            setBackendStatus('disconnected');
        }
    };

    const sendMessage = async () => {
        if (!inputText.trim() || isLoading) return;

        if (backendStatus === 'disconnected') {
            Alert.alert(
                'Backend Offline',
                'The backend server is not running. Please start it first.',
                [{ text: 'OK' }]
            );
            return;
        }

        const userMessage: Message = {
            id: Date.now().toString(),
            role: 'user',
            content: inputText.trim(),
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setInputText('');
        setIsLoading(true);

        setIsLoading(true);

        scrollToBottom();

        try {
            const response = await fetch(`${API_URL}/api/chat/public/message`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: userMessage.content,
                    userId: userId,
                    language: language,
                    style: 'balanced',
                }),
            });

            if (!response.ok) {
                throw new Error('Backend request failed');
            }

            const data = await response.json();

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: data.response || 'I received your question.',
                timestamp: new Date(),
                source: data.source || 'backend',
                suggestions: data.suggestions || [],
            };

            setMessages(prev => [...prev, aiMessage]);

        } catch (error: any) {
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: `❌ Error: ${error.message}\n\nPlease make sure the backend is running.`,
                timestamp: new Date(),
                source: 'error',
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
            scrollToBottom();
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { paddingBottom: insets.bottom }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            {/* Header */}
            <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
                <View style={styles.headerTop}>
                    <Text style={styles.headerTitle}>🌟 Astro Chat</Text>
                    <View style={[
                        styles.statusIndicator,
                        backendStatus === 'connected' && styles.statusConnected,
                        backendStatus === 'disconnected' && styles.statusDisconnected,
                    ]}>
                        <Text style={styles.statusText}>
                            {backendStatus === 'checking' ? '...' : backendStatus === 'connected' ? '●' : '○'}
                        </Text>
                    </View>
                </View>
                <Text style={styles.headerSubtitle}>Personalized Vedic Astrology</Text>
            </View>

            {/* Messages */}
            <ScrollView
                ref={scrollViewRef}
                style={styles.messagesContainer}
                contentContainerStyle={styles.messagesContent}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {messages.map((message) => (
                    <View
                        key={message.id}
                        style={[
                            styles.messageBubble,
                            message.role === 'user' ? styles.userBubble : styles.aiBubble
                        ]}
                    >
                        <Text style={styles.messageText}>{message.content}</Text>
                        <View style={styles.messageFooter}>
                            <Text style={styles.timestamp}>
                                {message.timestamp.toLocaleTimeString([], {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </Text>
                            {message.role === 'assistant' && (
                                <View style={styles.aiFooterRight}>
                                    {message.source && (
                                        <Text style={styles.sourceTag}>
                                            {message.source === 'vedic_engine' ? '🔮 Vedic' :
                                                message.source === 'system' ? '💫' : '🤖 AI'}
                                        </Text>
                                    )}
                                    <TouchableOpacity
                                        style={styles.copyButton}
                                        onPress={async () => {
                                            await Clipboard.setStringAsync(message.content);
                                            // You could add a toast here if you have a toast library
                                        }}
                                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                                    >
                                        <Ionicons name="copy-outline" size={16} color="#9d4edd" />
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                        {/* Suggestions Chips (Improvement 7) */}
                        {message.suggestions && message.suggestions.length > 0 && (
                            <View style={styles.suggestionsContainer}>
                                {message.suggestions.map((suggestion, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={styles.suggestionChip}
                                        onPress={() => setInputText(suggestion)}
                                    >
                                        <Text style={styles.suggestionText}>{suggestion}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                ))}

                {isLoading && (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="small" color="#9d4edd" />
                        <Text style={styles.loadingText}>
                            Analyzing your Kundli...
                        </Text>
                    </View>
                )}
            </ScrollView>

            {/* Input Area */}
            <View style={styles.inputContainer}>
                <TouchableOpacity
                    style={styles.languageButton}
                    onPress={() => setLanguage(prev => prev === 'en' ? 'hi' : 'en')}
                >
                    <Text style={styles.languageText}>{language === 'en' ? 'EN' : 'HI'}</Text>
                </TouchableOpacity>
                <TextInput
                    style={styles.input}
                    value={inputText}
                    onChangeText={setInputText}
                    placeholder="Ask about your horoscope..."
                    placeholderTextColor="#666"
                    multiline
                    maxLength={500}
                    editable={!isLoading}
                    onSubmitEditing={sendMessage}
                />
                <TouchableOpacity
                    style={[styles.sendButton, (!inputText.trim() || isLoading) && styles.sendButtonDisabled]}
                    onPress={sendMessage}
                    disabled={!inputText.trim() || isLoading}
                >
                    <Text style={styles.sendButtonText}>
                        {isLoading ? '...' : '📤'}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Quick Questions */}
            <ScrollView
                horizontal
                style={styles.quickQuestions}
                showsHorizontalScrollIndicator={false}
            >
                <TouchableOpacity
                    style={styles.quickButton}
                    onPress={() => setInputText('Tell me about my career prospects')}
                >
                    <Text style={styles.quickButtonText}>💼 Career</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickButton}
                    onPress={() => setInputText('When will I get married?')}
                >
                    <Text style={styles.quickButtonText}>💍 Marriage</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickButton}
                    onPress={() => setInputText('What about my love life?')}
                >
                    <Text style={styles.quickButtonText}>❤️ Love</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickButton}
                    onPress={() => setInputText('Analyze my wealth and finances')}
                >
                    <Text style={styles.quickButtonText}>💰 Wealth</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.quickButton}
                    onPress={() => setInputText('Tell me about my health')}
                >
                    <Text style={styles.quickButtonText}>🏥 Health</Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f1e',
    },
    header: {
        backgroundColor: '#1a1a2e',
        paddingBottom: 15,
        paddingHorizontal: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#9d4edd',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ffffff',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#9d4edd',
        marginTop: 4,
    },
    statusIndicator: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#333',
    },
    statusConnected: {
        backgroundColor: '#00ff88',
    },
    statusDisconnected: {
        backgroundColor: '#ff4444',
    },
    statusText: {
        color: '#000',
        fontSize: 18,
        fontWeight: 'bold',
    },
    messagesContainer: {
        flex: 1,
    },
    messagesContent: {
        padding: 15,
        paddingBottom: 20,
    },
    messageBubble: {
        maxWidth: '85%',
        padding: 12,
        borderRadius: 15,
        marginBottom: 10,
    },
    userBubble: {
        alignSelf: 'flex-end',
        backgroundColor: '#9d4edd',
    },
    aiBubble: {
        alignSelf: 'flex-start',
        backgroundColor: '#1a1a2e',
        borderWidth: 1,
        borderColor: '#9d4edd',
    },
    messageText: {
        color: '#ffffff',
        fontSize: 15,
        lineHeight: 20,
    },
    messageFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    aiFooterRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    copyButton: {
        padding: 4,
    },
    timestamp: {
        color: '#999',
        fontSize: 11,
    },
    sourceTag: {
        color: '#9d4edd',
        fontSize: 10,
        marginLeft: 8,
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        backgroundColor: '#1a1a2e',
        padding: 12,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#9d4edd',
    },
    loadingText: {
        color: '#9d4edd',
        marginLeft: 10,
        fontSize: 14,
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 10,
        backgroundColor: '#1a1a2e',
        borderTopWidth: 1,
        borderTopColor: '#333',
        alignItems: 'flex-end',
    },
    input: {
        flex: 1,
        backgroundColor: '#0f0f1e',
        borderRadius: 20,
        paddingHorizontal: 15,
        paddingVertical: 10,
        color: '#ffffff',
        fontSize: 15,
        maxHeight: 100,
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#333',
    },
    sendButton: {
        backgroundColor: '#9d4edd',
        width: 44,
        height: 44,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: '#555',
    },
    sendButtonText: {
        fontSize: 20,
    },
    quickQuestions: {
        backgroundColor: '#1a1a2e',
        borderTopWidth: 1,
        borderTopColor: '#333',
        paddingVertical: 10,
        paddingHorizontal: 10,
        maxHeight: 50,
    },
    quickButton: {
        backgroundColor: '#0f0f1e',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        borderWidth: 1,
        borderColor: '#9d4edd',
    },
    quickButtonText: {
        color: '#9d4edd',
        fontSize: 13,
        fontWeight: '600',
    },
    languageButton: {
        height: 44,
        width: 44,
        borderRadius: 22,
        backgroundColor: '#1a1a2e',
        borderWidth: 1,
        borderColor: '#9d4edd',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    languageText: {
        color: '#9d4edd',
        fontSize: 14,
        fontWeight: 'bold',
    },
    suggestionsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginTop: 10,
        gap: 8,
    },
    suggestionChip: {
        backgroundColor: 'rgba(157, 78, 221, 0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#9d4edd',
    },
    suggestionText: {
        color: '#e0aaff',
        fontSize: 12,
    },
});
