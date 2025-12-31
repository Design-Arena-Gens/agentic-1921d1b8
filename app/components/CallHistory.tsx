'use client';

import { useState, useEffect } from 'react';

interface Message {
  role: 'agent' | 'user';
  text: string;
  timestamp: Date;
}

interface CallRecord {
  id: number;
  type: 'sales' | 'support';
  duration: number;
  messages: Message[];
  timestamp: Date;
}

export default function CallHistory() {
  const [history, setHistory] = useState<CallRecord[]>([]);
  const [selectedCall, setSelectedCall] = useState<CallRecord | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const saved = localStorage.getItem('callHistory');
    if (saved) {
      const parsed = JSON.parse(saved);
      setHistory(parsed);
    }
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear all call history?')) {
      localStorage.removeItem('callHistory');
      setHistory([]);
      setSelectedCall(null);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (date: string | Date) => {
    const d = new Date(date);
    return d.toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-2xl p-6 md:p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Call History</h2>
        {history.length > 0 && (
          <button
            onClick={clearHistory}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all"
          >
            Clear All
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📞</div>
          <div className="text-xl text-gray-600">No call history yet</div>
          <div className="text-gray-500 mt-2">Start making calls to see them here</div>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Call List */}
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {history.map((call) => (
              <div
                key={call.id}
                onClick={() => setSelectedCall(call)}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  selectedCall?.id === call.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                        call.type === 'sales'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-green-100 text-green-700'
                      }`}
                    >
                      {call.type === 'sales' ? '📈 Sales' : '🛠️ Support'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatTime(call.duration)}
                  </div>
                </div>
                <div className="text-sm text-gray-600">
                  {formatDate(call.timestamp)}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {call.messages.length} messages
                </div>
              </div>
            ))}
          </div>

          {/* Call Details */}
          <div className="border-2 border-gray-200 rounded-lg p-4">
            {selectedCall ? (
              <div>
                <div className="mb-4 pb-4 border-b">
                  <div className="flex justify-between items-start">
                    <div>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-2 ${
                          selectedCall.type === 'sales'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {selectedCall.type === 'sales' ? '📈 Sales Call' : '🛠️ Support Call'}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Duration</div>
                      <div className="font-mono text-lg font-semibold">
                        {formatTime(selectedCall.duration)}
                      </div>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600 mt-2">
                    {formatDate(selectedCall.timestamp)}
                  </div>
                </div>

                <div className="space-y-3 max-h-[450px] overflow-y-auto">
                  <h3 className="font-semibold text-gray-800 mb-3">Conversation</h3>
                  {selectedCall.messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'agent' ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-[85%] p-3 rounded-lg ${
                          msg.role === 'agent'
                            ? 'bg-blue-100 text-blue-900'
                            : 'bg-green-100 text-green-900'
                        }`}
                      >
                        <div className="text-xs opacity-60 mb-1">
                          {msg.role === 'agent' ? '🤖 Agent' : '👤 User'}
                        </div>
                        <div className="text-sm">{msg.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                Select a call to view details
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
