import { useState, useRef, useEffect } from 'react';
import { Send, Mic, Type } from 'lucide-react';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';

interface ChatInputProps {
  onSend: (message: string) => void;
  onVoiceToggle?: () => void;
  isVoiceMode?: boolean;
  disabled?: boolean;
}

export function ChatInput({ 
  onSend, 
  onVoiceToggle, 
  isVoiceMode = false,
  disabled = false 
}: ChatInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-200 bg-white p-4">
      <div className="max-w-4xl mx-auto flex items-end gap-3">
        {onVoiceToggle && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onVoiceToggle}
            className={isVoiceMode ? "bg-primary-50 text-primary-600" : ""}
            title={isVoiceMode ? "Switch to text mode" : "Switch to voice mode"}
          >
            {isVoiceMode ? <Type className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </Button>
        )}
        
        <div className="flex-1 relative">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isVoiceMode ? "Type your message or use voice..." : "Type your message... (Press Enter to send, Shift+Enter for new line)"}
            disabled={disabled}
            className="min-h-[60px] max-h-[200px] pr-12 resize-none"
            rows={1}
          />
          <div className="absolute bottom-3 right-3 text-xs text-gray-400">
            Enter to send
          </div>
        </div>
        
        <Button
          type="submit"
          disabled={!message.trim() || disabled}
          size="icon"
          className="h-[60px] w-[60px]"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>
    </form>
  );
}

