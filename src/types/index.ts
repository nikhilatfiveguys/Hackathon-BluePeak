export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
  audioUrl?: string;
  transcription?: string;
}

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'upcoming';
  icon?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  company?: string;
}

export interface VoiceState {
  isListening: boolean;
  isProcessing: boolean;
  isSpeaking: boolean;
  currentTranscript: string;
  audioLevel: number;
}

export interface ChatConversation {
  id: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

