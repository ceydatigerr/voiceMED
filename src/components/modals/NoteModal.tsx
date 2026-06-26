import React, { useState } from 'react';
import { X, Save, Mic, MicOff } from 'lucide-react';
import { Theme } from '../../types';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  noteContent: string;
  setNoteContent: React.Dispatch<React.SetStateAction<string>>;
  patientName?: string;
  theme: Theme;
}

export const NoteModal: React.FC<NoteModalProps> = ({ 
  isOpen, onClose, onSave, noteContent, setNoteContent, patientName, theme 
}) => {
  const [isRecordingNote, setIsRecordingNote] = useState(false);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-2 rounded-lg border outline-none focus:ring-2 ${isDark ? 'bg-gray-900 border-gray-700 text-white focus:ring-blue-600' : 'bg-white border-gray-300'}`;

  const toggleRecording = () => {
    if (isRecordingNote) {
      setIsRecordingNote(false);
    } else {
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.onstart = () => setIsRecordingNote(true);
        recognition.onend = () => setIsRecordingNote(false);
        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
          }
          if (finalTranscript) {
            let text = finalTranscript.trim();
            text = text.charAt(0).toUpperCase() + text.slice(1);
            setNoteContent(prev => prev + (prev ? ' ' : '') + text);
          }
        };
        recognition.start();
      } else {
        alert("Speech recognition is not supported in this browser.");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-lg p-6 rounded-xl shadow-2xl border ${cardBgClass} animate-fade-in`}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-blue-500" />
            <h3 className={`text-xl font-bold ${titleColor}`}>Quick Note: {patientName}</h3>
          </div>
          <button onClick={onClose} className={`p-1 rounded hover:bg-gray-700 ${subTextColor}`}><X className="w-5 h-5"/></button>
        </div>
        <div className="space-y-4">
          <p className={`text-sm ${subTextColor}`}>Clinical note will be saved to the patient's record.</p>
          <div className="relative">
            <textarea 
              rows={6} 
              value={noteContent} 
              onChange={(e) => setNoteContent(e.target.value)} 
              className={inputClass} 
              placeholder="Begin typing or use dictation..." 
              autoFocus
            />
            <button 
              onClick={toggleRecording}
              className={`absolute bottom-3 right-3 p-2 rounded-full shadow-lg transition-all ${isRecordingNote ? 'bg-red-600 text-white animate-pulse' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
            >
              {isRecordingNote ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={onClose} className={`flex-1 py-2 rounded-lg font-medium ${isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>Cancel</button>
            <button onClick={onSave} className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
              <Save className="w-4 h-4" /> Save Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
