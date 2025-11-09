# BluePeak Onboarding AI Portal

A modern, premium client onboarding portal for BluePeak Marketing with AI-powered discovery sessions, voice interaction, and comprehensive onboarding tracking.

## Features

- 🎨 **Premium Design**: Stripe-level polish with generous whitespace and subtle animations
- 💬 **AI Chat Interface**: Full-screen conversational interface powered by Claude AI
- 🎤 **Voice Mode**: Voice-first interaction with ElevenLabs TTS and Web Speech API STT
- 📊 **Progress Tracking**: Visual onboarding checklist with real-time progress updates
- 🚀 **Floating Chat Widget**: Always-accessible AI assistant from any page
- 📱 **Responsive Design**: Works perfectly on all screen sizes

## Tech Stack

- **React 18+** with TypeScript
- **Tailwind CSS** + shadcn/ui components
- **Framer Motion** for animations
- **React Router v6** for routing
- **Claude API** (Anthropic) for AI conversations
- **ElevenLabs** for text-to-speech
- **Web Speech API** for speech-to-text

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Claude API key (Anthropic)
- ElevenLabs API key (optional, for voice mode)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd Hackathon
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Create a .env file in the root directory
cp .env.example .env

# Edit .env and add your API keys:
# CLAUDE_API_KEY=your_claude_api_key_here
# ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
```

4. Start the backend proxy server (required for API calls):
```bash
npm run server
```

5. In a new terminal, start the development server:
```bash
npm run dev
```

6. Open your browser to `http://localhost:5173`

### Login

The app uses demo authentication - you can use any email and password to log in.

## Project Structure

```
src/
├── components/
│   ├── ui/              # shadcn/ui base components
│   ├── layout/          # Sidebar, Layout components
│   ├── chat/            # Chat interface components
│   ├── voice/           # Voice mode components
│   └── onboarding/      # Progress tracking components
├── pages/               # Main page components
├── services/            # API integrations (Claude, ElevenLabs, Auth)
├── hooks/               # Custom React hooks
├── types/               # TypeScript interfaces
└── utils/               # Utility functions
```

## Key Pages

- **Login**: Clean, centered authentication page
- **Dashboard**: Overview with progress tracker and quick actions
- **Discovery**: AI-powered chat interface with voice mode toggle
- **Proposal**: View and review customized marketing proposal
- **Checklist**: Detailed onboarding progress tracker

## Voice Mode

The voice interface supports:
- Push-to-talk (hold spacebar or microphone button)
- Real-time transcription
- AI voice responses via ElevenLabs
- Visual audio waveform feedback
- Smooth transitions between voice and text modes

## Environment Variables

The app requires the following environment variables (set in `.env` file):

- `CLAUDE_API_KEY` or `ANTHROPIC_API_KEY`: Your Claude API key from Anthropic
- `ELEVENLABS_API_KEY`: Your ElevenLabs API key (optional, for voice mode)

**Important**: Never commit your `.env` file to version control. The `.env` file is already in `.gitignore`.

## Development

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

## Design System

The app follows a comprehensive design system with:
- Professional blue/orange color palette
- Consistent spacing scale
- Modern typography (Inter font)
- Smooth animations and micro-interactions
- Accessible components (WCAG 2.1 AA compliant)

## License

MIT
