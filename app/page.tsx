'use client';

import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

interface MessageData {
  senderId: string;
  text: string;
}

let socket: Socket;

export default function ChatPage() {
  const [message, setMessage] = useState('');
  const [chat, setChat] = useState<MessageData[]>([]);
  const [myId, setMyId] = useState<string>('');

  useEffect(() => {
    socket = io();

    socket.on('connect', () => {
      setMyId(socket.id || '');
    });

    socket.on('message', (data: MessageData) => {
      setChat((prev) => [...prev, data]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim()) {
      socket.emit('message', { senderId: myId, text: message });
      setMessage('');
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4" dir="rtl">
      <div className="w-full max-w-md bg-white rounded-lg shadow-md p-6 flex flex-col h-[500px]">
        <h1 className="text-2xl font-bold mb-1 text-center text-gray-800">Socket.io Chat</h1>
        
        {/* תיקון כיוון הטקסט של ה-ID */}
        <p className="text-xs text-center text-gray-400 mb-4 flex justify-center gap-1">
          <span>ה-ID שלך:</span>
          <span dir="ltr">{myId ? `${myId.substring(0, 5)}...` : 'מתחבר...'}</span>
        </p>
        
        {/* פיד ההודעות */}
        <div className="flex-1 overflow-y-auto mb-4 p-3 bg-gray-50 rounded border border-gray-200 space-y-3 flex flex-col">
          {chat.map((msg, index) => {
            const isMe = msg.senderId === myId;
            return (
              <div
                key={index}
                className={`flex flex-col max-w-[85%] ${
                  isMe ? 'self-start items-start' : 'self-end items-end'
                }`}
              >
                {/* שם השולח עם כיוון טקסט קבוע למזהה */}
                <span className="text-[10px] text-gray-400 mb-0.5 px-1 flex gap-1">
                  {isMe ? (
                    'אתה'
                  ) : (
                    <>
                      <span>משתמש</span>
                      <span dir="ltr">{msg.senderId.substring(0, 4)}</span>
                    </>
                  )}
                </span>
                
                {/* בועת ההודעה */}
                <div
                  className={`p-2.5 rounded-2xl text-sm break-words shadow-sm ${
                    isMe
                      ? 'bg-blue-600 text-white rounded-tr-none'
                      : 'bg-gray-200 text-gray-800 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
        </div>

        {/* טופס קלט */}
        <form onSubmit={sendMessage} className="flex gap-2">
          <input
            type="text"
            className="flex-1 border rounded-lg px-3 py-2 text-black focus:outline-none focus:ring-2 focus:ring-blue-500 text-right"
            placeholder="הקלד הודעה..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <button 
            type="submit" 
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            שלח
          </button>
        </form>
      </div>
    </main>
  );
}
