import { useState, useRef, useCallback, useEffect } from 'react';

interface UseVoiceOptions {
  onTranscript: (text: string) => Promise<string>;
  onInterimTranscript?: (text: string) => void; // Real-time transcription updates
  onError: (error: Error) => void;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

export const useVoice = ({ onTranscript, onInterimTranscript, onError }: UseVoiceOptions) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isStartingRef = useRef(false); // Prevent multiple simultaneous starts

  const startListening = useCallback(async () => {
    // Prevent multiple simultaneous starts
    if (isStartingRef.current || isListening) {
      console.log('Speech recognition already starting or active, ignoring duplicate start');
      return;
    }

    // Check browser support
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      onError(new Error('Speech recognition not supported in this browser. Please use Chrome, Edge, or Safari.'));
      return;
    }

    // Check if we're on HTTPS or localhost (required for Web Speech API)
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      console.warn('Web Speech API requires HTTPS or localhost');
    }

    // Clean up any existing recognition instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
      recognitionRef.current = null;
    }

    isStartingRef.current = true;

    // Request microphone permission first
    try {
      console.log('Requesting microphone permission...');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        isStartingRef.current = false;
        onError(new Error('Microphone access not available. Please use a modern browser like Chrome, Edge, or Safari.'));
        return;
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('Microphone permission granted');
      // Stop the stream immediately - we just needed permission
      stream.getTracks().forEach(track => track.stop());
    } catch (permError) {
      isStartingRef.current = false;
      console.error('Microphone permission error:', permError);
      if (permError instanceof Error) {
        if (permError.name === 'NotAllowedError' || permError.name === 'PermissionDeniedError') {
          onError(new Error('Microphone permission denied. Please allow microphone access in your browser settings and reload the page.'));
          return;
        } else if (permError.name === 'NotFoundError' || permError.name === 'DevicesNotFoundError') {
          onError(new Error('No microphone found. Please connect a microphone and try again.'));
          return;
        } else if (permError.name === 'NotReadableError' || permError.name === 'TrackStartError') {
          onError(new Error('Microphone is already in use by another application. Please close other apps using the microphone.'));
          return;
        }
      }
      onError(new Error(`Microphone access failed: ${permError instanceof Error ? permError.message : String(permError)}. Please check your browser settings.`));
      return;
    }

    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();

      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        console.log('Speech recognition started successfully');
        isStartingRef.current = false;
        setIsListening(true);
      };

    recognition.onresult = async (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      let interimTranscript = '';

      // Separate final and interim results
      for (let i = 0; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      // Show real-time transcription while speaking
      if (interimTranscript && onInterimTranscript) {
        onInterimTranscript(interimTranscript);
      }

      // Process final transcript when user finishes speaking
      if (finalTranscript.trim()) {
        setIsListening(false);
        recognition.stop();
        if (onInterimTranscript) {
          onInterimTranscript(''); // Clear interim transcript
        }
        try {
          await onTranscript(finalTranscript.trim());
        } catch (err) {
          onError(err instanceof Error ? err : new Error('Transcript processing failed'));
        }
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      console.error('Error details:', {
        error: event.error,
        type: typeof event.error,
        recognitionState: recognitionRef.current ? 'exists' : 'null',
        isStarting: isStartingRef.current,
        isListening
      });
      
      isStartingRef.current = false;
      
      // Don't show error for "aborted" if we're not listening - it's likely intentional cleanup
      if (event.error === 'aborted' && !isListening) {
        console.log('Speech recognition aborted (likely intentional cleanup), ignoring error');
        setIsListening(false);
        return;
      }
      
      let errorMessage = 'Speech recognition error';
      
      // Map common speech recognition errors to user-friendly messages
      switch (event.error) {
        case 'no-speech':
          errorMessage = 'No speech detected. Please try speaking again.';
          break;
        case 'audio-capture':
          errorMessage = 'Microphone access denied or not available. Please check your microphone permissions and try again.';
          break;
        case 'network':
          errorMessage = 'Network error: Cannot connect to Google\'s speech recognition servers. This requires an active internet connection. Please check:\n\n1. Your internet connection is active\n2. You\'re not behind a firewall blocking Google\'s servers\n3. Try refreshing the page\n4. If the issue persists, use text mode instead';
          break;
        case 'aborted':
          // Only show aborted error if we were actually listening
          if (isListening) {
            errorMessage = 'Speech recognition was interrupted. Please try again.';
          } else {
            // Silent abort - don't show error
            setIsListening(false);
            return;
          }
          break;
        case 'not-allowed':
          errorMessage = 'Microphone permission denied. Please allow microphone access in your browser settings and reload the page.';
          break;
        case 'service-not-allowed':
          errorMessage = 'Speech recognition service is not allowed. Please check your browser settings.';
          break;
        default:
          errorMessage = `Speech recognition error: ${event.error}. Please try again or use text mode.`;
      }
      
      onError(new Error(errorMessage));
      setIsListening(false);
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');
      isStartingRef.current = false;
      setIsListening(false);
    };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (error) {
      isStartingRef.current = false;
      console.error('Failed to start speech recognition:', error);
      onError(new Error(`Failed to start speech recognition: ${error instanceof Error ? error.message : String(error)}`));
      setIsListening(false);
    }
  }, [onTranscript, onInterimTranscript, onError, isListening]);

  const stopListening = useCallback(() => {
    isStartingRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
      setIsListening(false);
    }
  }, []);

  const speak = useCallback(async (text: string) => {
    try {
      setIsSpeaking(true);
      
      // Import dynamically to avoid SSR issues
      const { generateSpeech, createAudioUrl, revokeAudioUrl } = await import('../services/elevenlabs');
      
      console.log('Generating speech for text:', text.substring(0, 50) + '...');
      const audioBlob = await generateSpeech(text);
      console.log('Audio blob received, size:', audioBlob.size);
      
      // Validate blob before creating URL
      if (!audioBlob || audioBlob.size === 0) {
        throw new Error('Received empty or invalid audio blob from server');
      }
      
      if (!audioBlob.type || !audioBlob.type.startsWith('audio/')) {
        console.warn('Audio blob type:', audioBlob.type, '- may not be valid audio');
      }

      // Verify blob is valid
      if (!(audioBlob instanceof Blob)) {
        throw new Error('Invalid audio blob received from server');
      }

      const audioUrl = createAudioUrl(audioBlob);
      console.log('Audio URL created:', audioUrl, 'blob type:', audioBlob.type, 'blob size:', audioBlob.size);

      // Create audio element - using constructor with URL should auto-load
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      
      // Set preload to ensure audio is ready
      audio.preload = 'auto';
      
      console.log('Audio element created, src:', audio.src.substring(0, 50) + '...');

      audio.onended = () => {
        console.log('Audio playback ended');
        setIsSpeaking(false);
        revokeAudioUrl(audioUrl);
      };

      audio.onerror = (e) => {
        console.error('Audio playback error event:', e);
        console.error('Audio error object:', audio.error);
        console.error('Audio src:', audio.src);
        setIsSpeaking(false);
        revokeAudioUrl(audioUrl);
        
        let errorMsg = 'Audio playback failed';
        if (audio.error) {
          const errorCode = audio.error.code;
          const errorMessage = (audio.error.message || '').trim();
          console.log('MediaError code:', errorCode, 'message:', errorMessage, 'full error:', audio.error);
          
          // MediaError constants
          const MEDIA_ERR_ABORTED = 1;
          const MEDIA_ERR_NETWORK = 2;
          const MEDIA_ERR_DECODE = 3;
          const MEDIA_ERR_SRC_NOT_SUPPORTED = 4;
          
          switch (errorCode) {
            case MEDIA_ERR_ABORTED:
              errorMsg = 'Audio playback was aborted by the browser. Try clicking the play button again.';
              break;
            case MEDIA_ERR_NETWORK:
              if (errorMessage && errorMessage.toLowerCase() === 'network') {
                errorMsg = 'Network error: The browser cannot load the audio file. This usually means the audio blob is corrupted or the browser blocked access. Try generating the audio again.';
              } else {
                errorMsg = `Network error: Could not load audio file from blob URL. ${errorMessage ? `Browser says: "${errorMessage}"` : 'The audio blob may be corrupted or the browser cannot access it.'} Try clicking "Retry Audio" to regenerate.`;
              }
              break;
            case MEDIA_ERR_DECODE:
              errorMsg = `Audio decoding error: The audio file format may be corrupted or unsupported. ${errorMessage ? `Browser says: "${errorMessage}"` : 'The server may have returned invalid audio data.'}`;
              break;
            case MEDIA_ERR_SRC_NOT_SUPPORTED:
              errorMsg = `Audio format not supported: Your browser cannot play MP3 audio. ${errorMessage ? `Browser says: "${errorMessage}"` : 'Try using a different browser like Chrome or Firefox.'}`;
              break;
            default:
              errorMsg = `Audio playback error (code: ${errorCode}). ${errorMessage ? `Browser says: "${errorMessage}"` : 'Unknown error occurred.'} Check browser console for more details.`;
          }
        } else {
          errorMsg = 'Audio element failed to load. The blob URL may be invalid or the browser cannot access it. Try clicking "Retry Audio".';
        }
        
        console.error('Setting error message:', errorMsg);
        onError(new Error(errorMsg));
      };

      // Wait for audio to be ready before playing
      await new Promise<void>((resolve, reject) => {
        let resolved = false;
        
        const cleanup = () => {
          audio.removeEventListener('canplaythrough', onCanPlay);
          audio.removeEventListener('canplay', onCanPlay);
          audio.removeEventListener('loadeddata', onCanPlay);
          audio.removeEventListener('error', onErrorHandler);
        };

        const timeout = setTimeout(() => {
          if (!resolved) {
            cleanup();
            console.error('Audio load timeout. ReadyState:', audio.readyState, 'NetworkState:', audio.networkState);
            reject(new Error('Audio failed to load within 10 seconds. ReadyState: ' + audio.readyState + ', NetworkState: ' + audio.networkState));
          }
        }, 10000);

        const onCanPlay = () => {
          if (!resolved && audio.readyState >= 3) {
            resolved = true;
            clearTimeout(timeout);
            cleanup();
            console.log('Audio ready to play, readyState:', audio.readyState);
            resolve();
          }
        };

        const onErrorHandler = (e: Event) => {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeout);
            cleanup();
            console.error('Audio load error:', e, audio.error);
            // Error will be handled by the main error handler
            reject(new Error('Audio failed to load - check browser console for details'));
          }
        };

        // Listen to multiple events to catch when audio is ready
        audio.addEventListener('canplaythrough', onCanPlay);
        audio.addEventListener('canplay', onCanPlay);
        audio.addEventListener('loadeddata', onCanPlay);
        audio.addEventListener('error', onErrorHandler);

        // If already loaded, resolve immediately
        if (audio.readyState >= 3) {
          if (!resolved) {
            resolved = true;
            clearTimeout(timeout);
            cleanup();
            resolve();
          }
        } else {
          // Force load if not already loading
          if (audio.readyState === 0) {
            audio.load();
          }
        }
      });

      try {
        // Try to play - browsers require user interaction first
        const playPromise = audio.play();
        
        if (playPromise !== undefined) {
          await playPromise;
          console.log('Audio playback started');
        } else {
          // Fallback for older browsers
          audio.play();
          console.log('Audio playback started (fallback)');
        }
      } catch (playError: unknown) {
        console.error('Play error:', playError);
        setIsSpeaking(false);
        revokeAudioUrl(audioUrl);
        
        let errorMessage = 'Failed to play audio';
        if (playError instanceof Error) {
          if (playError.name === 'NotAllowedError') {
            errorMessage = 'Browser blocked audio playback. Please click the microphone button first to allow audio.';
          } else {
            errorMessage = `Audio playback error: ${playError.message}`;
          }
        }
        
        onError(new Error(errorMessage));
      }
    } catch (error) {
      console.error('Speech generation error:', error);
      setIsSpeaking(false);
      onError(error instanceof Error ? error : new Error('Speech generation failed'));
    }
  }, [onError]);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsSpeaking(false);
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
      stopSpeaking();
    };
  }, [stopListening, stopSpeaking]);

  return {
    isListening,
    isSpeaking,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
};
