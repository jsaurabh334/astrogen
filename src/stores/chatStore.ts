import { create } from 'zustand';

interface Message {
    _id: string;
    sessionId: string;
    role: 'user' | 'assistant';
    content: string;
    aiMetadata?: {
        confidenceScore?: number;
        model?: string;
    };
    suggestedQuestions?: string[];
    createdAt: string;
}

interface Session {
    _id: string;
    title: string;
    topic: string;
    lastMessageAt: string;
    messageCount: number;
}

interface ChatState {
    sessions: Session[];
    currentSession: Session | null;
    messages: Message[];
    isTyping: boolean;
    isLoading: boolean;

    // Actions
    setSessions: (sessions: Session[]) => void;
    setCurrentSession: (session: Session | null) => void;
    setMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    setIsTyping: (isTyping: boolean) => void;
    setIsLoading: (isLoading: boolean) => void;
    clearMessages: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
    sessions: [],
    currentSession: null,
    messages: [],
    isTyping: false,
    isLoading: false,

    setSessions: (sessions) => set({ sessions }),

    setCurrentSession: (session) => set({ currentSession: session }),

    setMessages: (messages) => set({ messages }),

    addMessage: (message) =>
        set((state) => ({
            messages: [...state.messages, message],
        })),

    setIsTyping: (isTyping) => set({ isTyping }),

    setIsLoading: (isLoading) => set({ isLoading }),

    clearMessages: () => set({ messages: [] }),
}));
