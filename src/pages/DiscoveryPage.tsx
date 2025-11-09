import { useState } from 'react';
import { ChatInterface } from '../components/chat/ChatInterface';
import { VoiceModeInterface } from '../components/voice/VoiceModeInterface';
import type { Message } from '../types';

export function DiscoveryPage() {
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [messages] = useState<Message[]>([]);

  if (isVoiceMode) {
    return (
      <VoiceModeInterface
        onSwitchToText={() => setIsVoiceMode(false)}
        initialMessages={messages}
      />
    );
  }

  return (
    <ChatInterface
      title="Discovery Session"
      initialMessages={messages}
      onVoiceToggle={() => setIsVoiceMode(true)}
    />
  );
}

