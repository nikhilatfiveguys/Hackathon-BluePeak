import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mic } from 'lucide-react';
import { MessageBubble } from './MessageBubble';
import { TypingIndicator } from './TypingIndicator';
import { ChatInput } from './ChatInput';
import { Button } from '../ui/button';
import type { Message } from '../../types';
import { sendMessageToClaude, convertMessagesToClaudeFormat } from '../../services/claude';

interface ChatInterfaceProps {
  onClose?: () => void;
  onVoiceToggle?: () => void;
  initialMessages?: Message[];
  title?: string;
}

export function ChatInterface({ 
  onClose,
  onVoiceToggle,
  initialMessages = [],
  title = 'Discovery Session'
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (content: string) => {
    if (!content.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
      status: 'sending',
    };

    const sentUserMessage = { ...userMessage, status: 'sent' as const };
    setMessages((prev) => [...prev, sentUserMessage]);
    setIsTyping(true);
    setError(null);

    try {
      // Prepare messages for Claude API
      const messagesForClaude = [...messages, sentUserMessage];
      const claudeMessages = convertMessagesToClaudeFormat(messagesForClaude);

      const assistantMessageId = (Date.now() + 1).toString();

      let fullContent = '';
      await sendMessageToClaude(claudeMessages, (chunk: string) => {
        fullContent += chunk;
        setMessages((prev) => {
          const existing = prev.find(m => m.id === assistantMessageId);
          if (existing) {
            return prev.map(m => 
              m.id === assistantMessageId 
                ? { ...m, content: fullContent }
                : m
            );
          } else {
            return [...prev, {
              id: assistantMessageId,
              role: 'assistant',
              content: fullContent,
              timestamp: new Date(),
              status: 'sent',
            }];
          }
        });
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
      setMessages((prev) => prev.map(m => 
        m.id === userMessage.id ? { ...m, status: 'error' } : m
      ));
    } finally {
      setIsTyping(false);
    }
  };

  // Initialize with welcome message if no messages
  useEffect(() => {
    if (messages.length === 0) {
      const welcomeMessage: Message = {
        id: 'welcome',
        role: 'assistant',
        content: "Hello! I'm your BluePeak onboarding assistant. I'm here to help you through the discovery process. Let's start by learning about your business goals and marketing challenges. What would you like to share?",
        timestamp: new Date(),
        status: 'sent',
      };
      setMessages([welcomeMessage]);
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
          <p className="text-sm text-gray-500">AI-powered discovery session</p>
        </div>
        <div className="flex items-center gap-2">
          {onVoiceToggle && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onVoiceToggle}
              title="Switch to voice mode"
            >
              <Mic className="w-5 h-5" />
            </Button>
          )}
          {onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
            >
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <AnimatePresence>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
          </AnimatePresence>
          
          {isTyping && <TypingIndicator />}
          
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4"
            >
              <p className="text-sm text-red-700">{error}</p>
              <Button
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => {
                  setError(null);
                  const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
                  if (lastUserMessage) {
                    handleSend(lastUserMessage.content);
                  }
                }}
              >
                Retry
              </Button>
            </motion.div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput 
        onSend={handleSend} 
        onVoiceToggle={onVoiceToggle}
        disabled={isTyping} 
      />
    </div>
  );
}

