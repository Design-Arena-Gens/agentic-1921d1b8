'use client';

import { useState } from 'react';
import VoiceAgent from './components/VoiceAgent';
import CallHistory from './components/CallHistory';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'agent' | 'history'>('agent');

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
            🎙️ AI Voice Calling Agent
          </h1>
          <p className="text-gray-600 text-lg">
            Advanced Voice Agent with Hinglish Support
          </p>
        </header>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-6">
          <div className="bg-white rounded-lg shadow-md p-1 inline-flex">
            <button
              onClick={() => setActiveTab('agent')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                activeTab === 'agent'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Voice Agent
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                activeTab === 'history'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Call History
            </button>
          </div>
        </div>

        {/* Content */}
        {activeTab === 'agent' ? <VoiceAgent /> : <CallHistory />}

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-600 text-sm">
          <p>🤖 Powered by AI • Speaks Hinglish & English</p>
        </footer>
      </div>
    </main>
  );
}
