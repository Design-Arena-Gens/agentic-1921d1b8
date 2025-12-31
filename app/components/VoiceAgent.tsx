'use client';

import { useState, useRef, useEffect } from 'react';

type CallType = 'sales' | 'support';
type CallStage = 'idle' | 'greeting' | 'conversation' | 'closing' | 'ended';

interface Message {
  role: 'agent' | 'user';
  text: string;
  timestamp: Date;
}

export default function VoiceAgent() {
  const [callType, setCallType] = useState<CallType>('sales');
  const [callStage, setCallStage] = useState<CallStage>('idle');
  const [companyName, setCompanyName] = useState('TechCorp');
  const [agentName, setAgentName] = useState('Raj');
  const [messages, setMessages] = useState<Message[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (callStage !== 'idle' && callStage !== 'ended') {
      timerRef.current = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [callStage]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const addMessage = (role: 'agent' | 'user', text: string) => {
    setMessages((prev) => [...prev, { role, text, timestamp: new Date() }]);

    // Simulate voice with Web Speech API (text-to-speech)
    if (role === 'agent' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'hi-IN'; // Hindi/Hinglish
      utterance.rate = 0.9;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startCall = () => {
    setCallStage('greeting');
    setMessages([]);
    setCallDuration(0);

    setTimeout(() => {
      addMessage(
        'agent',
        `Hello 👋, this is an automated call from ${companyName}. Main ${agentName} bol raha hoon. Kya abhi baat karna convenient hai?`
      );
    }, 500);
  };

  const handleUserResponse = (response: string) => {
    if (!response.trim()) return;

    addMessage('user', response);
    setUserInput('');

    // AI Response Logic
    setTimeout(() => {
      let agentResponse = '';

      if (callStage === 'greeting') {
        if (response.toLowerCase().includes('yes') || response.toLowerCase().includes('ha') || response.toLowerCase().includes('haan')) {
          agentResponse = 'Great 😊 thank you. Main sirf 1–2 short questions puchunga.';
          setCallStage('conversation');
        } else if (response.toLowerCase().includes('no') || response.toLowerCase().includes('nahi')) {
          agentResponse = 'Koi problem nahi. Main baad mein call back schedule kar deta hoon. Thank you for your time!';
          setCallStage('closing');
          setTimeout(() => endCall(), 2000);
        } else {
          agentResponse = 'Sorry, main samajh nahi paya. Kya aap abhi baat kar sakte hain? Please reply with yes or no.';
        }
      } else if (callStage === 'conversation') {
        if (callType === 'sales') {
          agentResponse = getSalesResponse(response);
        } else {
          agentResponse = getSupportResponse(response);
        }
      }

      if (agentResponse) {
        addMessage('agent', agentResponse);
      }
    }, 1000);
  };

  const getSalesResponse = (userResponse: string): string => {
    const responses = [
      'Samajh gaya. Aap kis type ki service/product dekh rahe ho?',
      'Bilkul. Ye personal use ke liye hai ya business ke liye?',
      'Makes sense. Approx budget range kya sochi hai?',
      'Perfect. Decision kab tak lena hai?',
      'Based on jo aapne bataya, best rahega agar ek short demo / call schedule kar lein. Main aapke liye slot book kar doon?',
    ];

    const currentMessageCount = messages.filter((m) => m.role === 'agent').length;

    if (currentMessageCount - 1 < responses.length) {
      return responses[currentMessageCount - 1];
    } else {
      setCallStage('closing');
      return 'Thank you so much for your time 😊 Aapka din accha rahe. Goodbye 👋';
    }
  };

  const getSupportResponse = (userResponse: string): string => {
    const lowerResponse = userResponse.toLowerCase();

    if (lowerResponse.includes('problem') || lowerResponse.includes('issue') || lowerResponse.includes('not working')) {
      return 'Toh issue ye hai ki ' + userResponse + ', sahi samjha main? Main aapki help karne ki koshish karta hoon.';
    } else if (lowerResponse.includes('solved') || lowerResponse.includes('fixed') || lowerResponse.includes('working')) {
      setCallStage('closing');
      return 'Bahut accha! Happy to help. Agar aur kuch chahiye toh please call back karein. Thank you!';
    } else {
      return 'Main ye issue human support team ko forward kar raha hoon. Aapko 24 hours ke andar update mil jayega. Kuch aur help chahiye?';
    }
  };

  const endCall = () => {
    setCallStage('ended');
    addMessage('agent', 'Call ended. Thank you! 👋');

    // Save to history
    const callData = {
      id: Date.now(),
      type: callType,
      duration: callDuration,
      messages: messages,
      timestamp: new Date(),
    };

    const history = JSON.parse(localStorage.getItem('callHistory') || '[]');
    history.unshift(callData);
    localStorage.setItem('callHistory', JSON.stringify(history.slice(0, 50)));

    setTimeout(() => {
      setCallStage('idle');
      setMessages([]);
      setCallDuration(0);
    }, 3000);
  };

  const toggleListening = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'hi-IN';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserInput(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } else {
      alert('Speech recognition not supported in your browser');
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8">
      {/* Configuration */}
      {callStage === 'idle' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Company Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Agent Name
              </label>
              <input
                type="text"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Call Type
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setCallType('sales')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  callType === 'sales'
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-300 hover:border-blue-300'
                }`}
              >
                <div className="text-2xl mb-2">📈</div>
                <div className="font-semibold">Sales / Lead Gen</div>
              </button>
              <button
                onClick={() => setCallType('support')}
                className={`p-4 rounded-lg border-2 transition-all ${
                  callType === 'support'
                    ? 'border-green-600 bg-green-50 text-green-700'
                    : 'border-gray-300 hover:border-green-300'
                }`}
              >
                <div className="text-2xl mb-2">🛠️</div>
                <div className="font-semibold">Customer Support</div>
              </button>
            </div>
          </div>

          <button
            onClick={startCall}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-lg font-semibold text-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
          >
            🎙️ Start Call
          </button>
        </div>
      )}

      {/* Active Call */}
      {(callStage === 'greeting' || callStage === 'conversation' || callStage === 'closing') && (
        <div className="space-y-4">
          {/* Call Info */}
          <div className="flex justify-between items-center bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
            <div>
              <div className="text-sm text-gray-600">
                {callType === 'sales' ? '📈 Sales Call' : '🛠️ Support Call'}
              </div>
              <div className="font-semibold text-lg">{companyName} - {agentName}</div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Duration</div>
              <div className="font-mono text-xl font-semibold text-blue-600">
                {formatTime(callDuration)}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="bg-gray-50 rounded-lg p-4 h-96 overflow-y-auto space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'agent' ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    msg.role === 'agent'
                      ? 'bg-blue-100 text-blue-900'
                      : 'bg-green-100 text-green-900'
                  }`}
                >
                  <div className="text-xs opacity-60 mb-1">
                    {msg.role === 'agent' ? '🤖 Agent' : '👤 You'}
                  </div>
                  <div>{msg.text}</div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleUserResponse(userInput)}
              placeholder="Type your response..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={callStage === 'closing'}
            />
            <button
              onClick={toggleListening}
              className={`px-4 py-3 rounded-lg font-semibold transition-all ${
                isListening
                  ? 'bg-red-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              disabled={callStage === 'closing'}
            >
              {isListening ? '🔴' : '🎤'}
            </button>
            <button
              onClick={() => handleUserResponse(userInput)}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all"
              disabled={callStage === 'closing'}
            >
              Send
            </button>
          </div>

          {/* End Call Button */}
          <button
            onClick={endCall}
            className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-all"
          >
            ❌ End Call
          </button>
        </div>
      )}

      {/* Call Ended */}
      {callStage === 'ended' && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">✅</div>
          <div className="text-2xl font-semibold text-gray-800 mb-2">Call Ended</div>
          <div className="text-gray-600">Duration: {formatTime(callDuration)}</div>
        </div>
      )}
    </div>
  );
}
