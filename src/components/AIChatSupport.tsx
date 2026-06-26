import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Send, User, Bot, Loader2, Mic, MicOff } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Theme } from '../types';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { auth, db } from '../services/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';

interface AIChatSupportProps {
  theme: Theme;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const MedicalBotIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {/* Body */}
    <path d="M5 22v-1a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v1" />
    
    {/* Cap */}
    <path d="M7 7V4a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3" />
    
    {/* Large Medical Cross on Cap */}
    <path d="M12 3v3" />
    <path d="M10.5 4.5h3" />
    
    {/* Head */}
    <rect x="3" y="7" width="18" height="11" rx="3" />
    
    {/* Ears */}
    <path d="M3 11H2v3h1" />
    <path d="M21 11h1v3h-1" />
    
    {/* Eyes */}
    <circle cx="8.5" cy="12.5" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="15.5" cy="12.5" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

export const AIChatSupport: React.FC<AIChatSupportProps> = ({ theme }) => {
  const isDark = theme === 'dark';
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 80) + 'px';
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [input]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        getDoc(doc(db, 'chat_histories', currentUser.uid))
          .then((docSnap) => {
            if (docSnap.exists() && docSnap.data().messages) {
              setMessages(docSnap.data().messages);
            } else {
              setMessages([{ id: '1', role: 'model', text: 'Hello! I am your VoiceMed AI Health Assistant. How can I help you today?' }]);
            }
          })
          .catch((err) => console.error('Error fetching chat history', err));
      } else {
        setMessages([
          { id: '1', role: 'model', text: 'Hello! I am your VoiceMed AI Health Assistant. How can I help you today?' }
        ]);
      }
    });

    return () => unsubscribe();
  }, []);

  const saveHistory = async (newMessages: ChatMessage[]) => {
    if (user) {
      try {
        await setDoc(doc(db, 'chat_histories', user.uid), { messages: newMessages }, { merge: true });
      } catch (error) {
        console.error('Error saving chat history:', error);
      }
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const baseInputRef = useRef(input);

  const handleVoiceTranscriptChange = useCallback((runTranscript: string) => {
    setInput(baseInputRef.current + (baseInputRef.current && runTranscript ? " " : "") + runTranscript);
  }, []);

  const { isListening, startListening, stopListening } = useVoiceAssistant({
    onTranscriptChange: handleVoiceTranscriptChange
  });

  const handleSend = async (textOverride?: string | React.MouseEvent | React.KeyboardEvent) => {
    const textToSend = typeof textOverride === 'string' ? textOverride : input;
    if (!textToSend.trim() || isLoading) return;

    if (isListening) {
      stopListening();
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend.trim()
    };

    const newMessages = [...messages, userMessage].slice(-20);
    setMessages(newMessages);
    saveHistory(newMessages);
    
    if (typeof textOverride !== 'string') setInput('');
    setIsLoading(true);

    try {
      // Create history array without the new message for the request (use last 20 messages for context)
      const history = messages.slice(-20).map(m => ({ role: m.role, text: m.text }));
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history,
          message: userMessage.text
        })
      });

      const responseText = await response.text();
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error('The AI model is currently unavailable due to high demand. Please try again later.');
      }
      
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to get response');
      }
      
      const finalMessages = [...newMessages, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: data.text
      } as ChatMessage].slice(-20);
      setMessages(finalMessages);
      saveHistory(finalMessages);
    } catch (error: any) {
      console.error(error);
      const errorMessages = [...newMessages, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: error.message || 'Sorry, I cannot connect to the server right now. Please try again later.'
      } as ChatMessage];
      setMessages(errorMessages);
      // we don't necessarily want to save the error states to history, or maybe we do, but let's skip saving errors
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartVoice = () => {
    baseInputRef.current = input;
    startListening();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (isListening) {
      stopListening();
    }
  };

  useEffect(() => {
    const handleOpenAndListen = () => {
      setIsOpen(true);
      handleStartVoice();
    };
    window.addEventListener('open-ai-chat-listen', handleOpenAndListen);
    return () => window.removeEventListener('open-ai-chat-listen', handleOpenAndListen);
  }, [startListening, input]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 rounded-full shadow-xl transition-all hover:scale-110 active:scale-95 z-40 flex items-center justify-center ${
          isDark ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-emerald-500 hover:bg-emerald-600 text-white'
        } ${isOpen ? 'opacity-0 pointer-events-none scale-0' : 'opacity-100 scale-100 duration-300'}`}
        aria-label="Open AI Assistant"
      >
        <MedicalBotIcon className="w-7 h-7" />
      </button>

      {/* Chat Window */}
      <div 
        className={`fixed bottom-6 right-6 w-[350px] max-w-[calc(100vw-3rem)] h-[500px] max-h-[calc(100vh-6rem)] rounded-2xl shadow-2xl flex flex-col z-50 transition-all duration-300 origin-bottom-right ${
          isDark ? 'bg-[#1c1c1e] border border-gray-800' : 'bg-white border border-gray-200'
        } ${isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}
      >
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${isDark ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-100 text-emerald-600'}`}>
              <MedicalBotIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">AI Health Assistant</h3>
              <p className={`text-xs ${isDark ? 'text-green-400' : 'text-green-600'}`}>Online</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-400 focus:bg-gray-800' : 'hover:bg-gray-100 text-gray-500 focus:bg-gray-100'}`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${isDark ? 'bg-[#121212]' : 'bg-gray-50'}`}>
          {messages.slice(-20).map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-sm' 
                  : isDark 
                    ? 'bg-[#2c2c2e] text-white rounded-tl-sm' 
                    : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-tl-sm'
              }`}>
                <div className="markdown-chat">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className={`p-3 rounded-2xl rounded-tl-sm flex items-center gap-2 ${
                isDark ? 'bg-[#2c2c2e]' : 'bg-white shadow-sm border border-gray-100'
              }`}>
                <Loader2 className={`w-4 h-4 animate-spin ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Typing...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className={`p-4 border-t ${isDark ? 'border-gray-800 bg-[#1c1c1e]' : 'border-gray-200 bg-white'} rounded-b-2xl`}>
          <div className={`flex items-end gap-2 px-3 py-2 rounded-xl border ${
            isDark ? 'bg-[#2c2c2e] border-gray-700' : 'bg-gray-50 border-gray-200'
          }`}>
            <textarea 
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyPress}
              placeholder="Type your message..."
              rows={1}
              className="flex-1 bg-transparent border-none outline-none text-sm placeholder:text-gray-400 resize-none py-1.5 focus:ring-0 max-h-[80px] overflow-y-auto scrollbar-thin"
              style={{ minHeight: '32px' }}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className={`p-1.5 mb-0.5 flex flex-shrink-0 items-center justify-center rounded-lg transition-colors ${
                !input.trim() || isLoading 
                  ? 'opacity-50 cursor-not-allowed' 
                  : isDark 
                    ? 'text-blue-400 hover:bg-blue-500/20' 
                    : 'text-blue-600 hover:bg-blue-50'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
            <button 
              onClick={isListening ? stopListening : handleStartVoice}
              disabled={isLoading}
              className={`p-1.5 mb-0.5 flex flex-shrink-0 items-center justify-center rounded-lg transition-colors ${
                isListening 
                  ? 'text-red-500 bg-red-500/10 animate-pulse'
                  : isLoading
                    ? 'opacity-50 cursor-not-allowed'
                    : isDark 
                      ? 'text-gray-400 hover:bg-gray-700' 
                      : 'text-gray-500 hover:bg-gray-100'
              }`}
              title="Voice Input"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
