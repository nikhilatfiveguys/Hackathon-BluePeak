import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Volume2, Type } from 'lucide-react';
import { Button } from '../ui/button';
import { useVoice } from '../../hooks/useVoice';
import { AudioVisualizer } from './AudioVisualizer';
import { sendMessageToClaude, convertMessagesToClaudeFormat } from '../../services/claude';
import type { Message } from '../../types';

interface VoiceModeInterfaceProps {
  onSwitchToText: () => void;
  initialMessages?: Message[];
}

export function VoiceModeInterface({ 
  onSwitchToText,
  initialMessages = []
}: VoiceModeInterfaceProps) {
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState(''); // Real-time transcription while speaking
  const [aiResponse, setAiResponse] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleTranscript = async (text: string): Promise<string> => {
    setTranscript(text);
    setIsProcessing(true);
    setError(null);

    try {
      const userMessage: Message = {
        id: Date.now().toString(),
        role: 'user',
        content: text,
        timestamp: new Date(),
        status: 'sent',
      };

      const updatedMessages = [...messages, userMessage];
      setMessages(updatedMessages);

      const claudeMessages = convertMessagesToClaudeFormat(updatedMessages);
      const response = await sendMessageToClaude(claudeMessages);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        status: 'sent',
      };

      setMessages([...updatedMessages, assistantMessage]);
      setAiResponse(response);
      setIsProcessing(false);

      // Auto-play the AI response after receiving it
      setTimeout(() => {
        speak(response).catch((err) => {
          console.error('Auto-play failed:', err);
          // Don't show error for auto-play failures, user can click button
        });
      }, 500);

      return response;
    } catch (err) {
      setIsProcessing(false);
      let errorMsg = 'Failed to process message';
      
      if (err instanceof Error) {
        errorMsg = err.message;
      } else if (typeof err === 'string') {
        errorMsg = err;
      } else {
        errorMsg = `Error: ${String(err)}`;
      }
      
      console.error('Voice mode error:', err);
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  const { 
    isListening, 
    isSpeaking, 
    startListening, 
    stopListening,
    speak
  } = useVoice({
    onTranscript: handleTranscript,
    onInterimTranscript: (text) => {
      // Update real-time transcription while user is speaking
      setInterimTranscript(text);
    },
    onError: (err) => {
      let errorMsg = 'An error occurred';
      if (err instanceof Error) {
        errorMsg = err.message || 'Unknown error occurred';
      } else if (typeof err === 'string') {
        errorMsg = err;
      } else {
        errorMsg = `Error: ${String(err)}`;
      }
      console.error('Voice hook error:', err, 'Formatted message:', errorMsg);
      setError(errorMsg);
      setIsProcessing(false);
    }
  });

  // Note: Audio playback requires user interaction due to browser autoplay policies
  // Users can click the "Play Audio Response" button after receiving a response

  // Keyboard shortcut: spacebar to talk
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isListening && !isSpeaking && !isProcessing) {
        e.preventDefault();
        startListening();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && isListening) {
        e.preventDefault();
        stopListening();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isListening, isSpeaking, isProcessing, startListening, stopListening]);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-primary-50 via-white to-accent-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-xl p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Discovery Session</h1>
            <p className="text-sm text-gray-600">Voice Mode Active</p>
          </div>
          <Button
            variant="ghost"
            onClick={onSwitchToText}
            className="flex items-center gap-2"
          >
            <Type className="w-4 h-4" />
            Switch to Text
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Microphone Button */}
        <motion.button
          onMouseDown={(e) => {
            e.preventDefault();
            startListening();
          }}
          onMouseUp={(e) => {
            e.preventDefault();
            stopListening();
          }}
          onTouchStart={(e) => {
            e.preventDefault();
            startListening();
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            stopListening();
          }}
          onClick={(e) => {
            // User interaction - this allows audio to play
            e.preventDefault();
            if (aiResponse && !isSpeaking && !isListening) {
              setError(null);
              speak(aiResponse).catch((err) => {
                setError(`Failed to play audio: ${err.message}`);
              });
            }
          }}
          disabled={isProcessing}
          className="relative disabled:opacity-50 disabled:cursor-not-allowed"
          whileHover={{ scale: isProcessing ? 1 : 1.05 }}
          whileTap={{ scale: isProcessing ? 1 : 0.95 }}
        >
          <motion.div
            className={`
              w-32 h-32 rounded-full flex items-center justify-center
              transition-all duration-300 shadow-2xl
              ${isListening 
                ? 'bg-gradient-to-br from-primary-500 to-primary-700' 
                : isSpeaking
                ? 'bg-gradient-to-br from-accent-400 to-accent-600'
                : isProcessing
                ? 'bg-gradient-to-br from-gray-400 to-gray-500'
                : 'bg-gradient-to-br from-gray-200 to-gray-300'
              }
            `}
            animate={{
              scale: isListening ? [1, 1.1, 1] : 1,
            }}
            transition={{
              repeat: isListening ? Infinity : 0,
              duration: 1.5
            }}
          >
            {isProcessing ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-12 h-12 border-4 border-white border-t-transparent rounded-full"
              />
            ) : isListening ? (
              <Square className="w-12 h-12 text-white" />
            ) : isSpeaking ? (
              <Volume2 className="w-12 h-12 text-white" />
            ) : (
              <Mic className="w-12 h-12 text-gray-700" />
            )}
          </motion.div>

          {/* Pulse rings when active */}
          <AnimatePresence>
            {(isListening || isSpeaking) && (
              <>
                {[1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className={`
                      absolute inset-0 rounded-full border-2
                      ${isListening ? 'border-primary-400' : 'border-accent-400'}
                    `}
                    initial={{ scale: 1, opacity: 0.6 }}
                    animate={{ scale: 1.5 + i * 0.3, opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.3
                    }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Instruction Text */}
        <motion.p
          className="mt-8 text-gray-600 text-center max-w-md"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {isListening 
            ? "Listening... speak now" 
            : isSpeaking 
            ? "AI is responding..."
            : isProcessing
            ? "Processing your message..."
            : error && error.includes('Speech recognition')
            ? "Speech recognition error - try clicking the mic button again"
            : "Hold the microphone button or press spacebar to speak"
          }
        </motion.p>
        
        {/* Browser compatibility warning */}
        {!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 max-w-md bg-yellow-50 border border-yellow-200 rounded-lg p-4"
          >
            <p className="text-sm text-yellow-800">
              ⚠️ Speech recognition requires Chrome, Edge, or Safari. Your browser may not support voice input.
            </p>
          </motion.div>
        )}

        {/* Audio Visualizer */}
        {(isListening || isSpeaking) && (
          <motion.div
            className="mt-12 w-full max-w-2xl"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <AudioVisualizer 
              isActive={isListening || isSpeaking}
              type={isListening ? 'user' : 'ai'}
            />
          </motion.div>
        )}

        {/* Live Transcript - Show real-time while speaking, final after */}
        <AnimatePresence mode="wait">
          {(interimTranscript || transcript) && (
            <motion.div
              key={interimTranscript || transcript}
              className="mt-8 max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                <p className="text-sm font-medium text-gray-500 mb-2">
                  {interimTranscript ? 'Speaking...' : 'You said:'}
                </p>
                <p className={`text-lg ${interimTranscript ? 'text-gray-600 italic' : 'text-gray-900'}`}>
                  {interimTranscript || transcript}
                  {interimTranscript && (
                    <span className="inline-block w-2 h-5 bg-primary-500 ml-1 animate-pulse" />
                  )}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* AI Response */}
        <AnimatePresence>
          {aiResponse && (
            <motion.div
              className="mt-4 max-w-2xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="bg-primary-50 rounded-2xl p-6 border border-primary-200">
                <p className="text-sm font-medium text-primary-700 mb-2">AI Response:</p>
                <p className="text-lg text-gray-900 mb-4">{aiResponse}</p>
                {!isSpeaking && (
                  <button
                    onClick={async () => {
                      setError(null);
                      try {
                        await speak(aiResponse);
                      } catch (err) {
                        const errMsg = err instanceof Error ? err.message : String(err);
                        console.error('Play audio error:', err);
                        setError(`Failed to play audio: ${errMsg}`);
                      }
                    }}
                    className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    <Volume2 className="w-4 h-4" />
                    {isSpeaking ? 'Playing...' : 'Play Audio Response'}
                  </button>
                )}
                {isSpeaking && (
                  <div className="w-full px-4 py-2 bg-primary-100 text-primary-700 rounded-lg font-medium flex items-center justify-center gap-2">
                    <Volume2 className="w-4 h-4 animate-pulse" />
                    Playing audio...
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error Message - Always visible if there's an error */}
        {error && (
          <motion.div
            className="mt-4 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="bg-red-50 rounded-xl p-6 border-2 border-red-300 shadow-lg">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0">
                  <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-red-900 mb-1">Error</h3>
                  <p className="text-sm text-red-700 mb-2 break-words whitespace-pre-wrap">{error}</p>
                  
                  {(error.toLowerCase().includes('speech recognition') || error.toLowerCase().includes('network')) && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                      <p className="text-xs text-blue-800 mb-2">
                        <strong>Note:</strong> Web Speech API requires an internet connection to Google's servers. 
                        If you're offline or behind a firewall, voice mode won't work.
                      </p>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={onSwitchToText}
                        className="w-full"
                      >
                        <Type className="w-4 h-4 mr-2" />
                        Switch to Text Mode Instead
                      </Button>
                    </div>
                  )}
                  
                  {error.toLowerCase().includes('audio') && !error.toLowerCase().includes('speech') && (
                    <p className="text-xs text-red-600 mb-3">
                      Troubleshooting: 1) Check if server is running (npm run server), 2) Verify port 3001 is accessible, 3) Check browser console for CORS errors
                    </p>
                  )}
                  
                  <div className="flex gap-2">
                    {error.toLowerCase().includes('audio') && !error.toLowerCase().includes('speech') && (
                      <button
                        onClick={() => {
                          setError(null);
                          if (aiResponse) {
                            speak(aiResponse).catch((err) => {
                              const errMsg = err instanceof Error ? err.message : String(err);
                              setError(`Retry failed: ${errMsg}`);
                            });
                          }
                        }}
                        className="text-xs px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-lg font-medium transition-colors"
                      >
                        Retry Audio
                      </button>
                    )}
                    <button
                      onClick={() => setError(null)}
                      className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium transition-colors"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </main>

      {/* Keyboard Shortcut Hint */}
      <div className="p-4 text-center">
        <p className="text-sm text-gray-500">
          Press <kbd className="px-2 py-1 bg-gray-100 rounded text-xs font-mono">Space</kbd> to talk
        </p>
      </div>
    </div>
  );
}

