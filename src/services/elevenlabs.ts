// API keys are now handled by the backend proxy server
// const ELEVENLABS_API_KEY = '...';
const ELEVENLABS_VOICE_ID = 'WAhoMTNdLdMoq1j3wf3I';
// const ELEVENLABS_MODEL = 'eleven_turbo_v2_5';

export async function generateSpeech(text: string, voiceId: string = ELEVENLABS_VOICE_ID): Promise<Blob> {
  try {
    console.log('Calling ElevenLabs API with voiceId:', voiceId);
    const response = await fetch('http://localhost:3001/api/elevenlabs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voiceId,
      }),
    });

    console.log('ElevenLabs response status:', response.status);
    console.log('ElevenLabs response headers:', Object.fromEntries(response.headers.entries()));

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', response.status, errorText);
      throw new Error(`ElevenLabs API error (${response.status}): ${response.statusText}. ${errorText}`);
    }

    // Get the content type from response headers
    const contentType = response.headers.get('Content-Type') || 'audio/mpeg';
    console.log('Response Content-Type:', contentType);
    
    const blob = await response.blob();
    console.log('Received audio blob, original type:', blob.type, 'size:', blob.size);
    
    if (blob.size === 0) {
      throw new Error('Received empty audio blob from ElevenLabs');
    }

    // Create a new blob with the correct MIME type if it's missing
    if (!blob.type || blob.type === 'application/octet-stream') {
      const typedBlob = new Blob([blob], { type: contentType });
      console.log('Created typed blob, type:', typedBlob.type);
      return typedBlob;
    }

    return blob;
  } catch (error) {
    console.error('ElevenLabs request failed:', error);
    
    if (error instanceof TypeError) {
      const errorMsg = error.message || String(error);
      if (errorMsg.includes('fetch') || errorMsg.includes('Failed to fetch') || errorMsg.toLowerCase().includes('network')) {
        throw new Error(`Cannot connect to proxy server on port 3001. Make sure the server is running. Run: npm run server. Original error: ${errorMsg}`);
      }
      throw new Error(`Network/Connection error: ${errorMsg}. Make sure the proxy server is running on port 3001.`);
    }
    
    if (error instanceof Error) {
      // If it's already an Error with a message, use it
      throw error;
    }
    
    throw new Error(`Unknown error: ${String(error)}`);
  }
}

export function createAudioUrl(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokeAudioUrl(url: string): void {
  URL.revokeObjectURL(url);
}

