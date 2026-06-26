import React from 'react';
import { Ambulance } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  isDark: boolean;
  onClose: () => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({ isOpen, isDark, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Background Pulse */}
      <div className="absolute inset-0 bg-red-900/40 backdrop-blur-sm animate-pulse" />
      
      <div className={`relative z-10 w-full max-w-md p-8 rounded-2xl shadow-2xl border ${isDark ? 'bg-[#121212] border-red-500' : 'bg-white border-red-500'}`}>
        <div className="flex flex-col items-center text-center space-y-6">
          <div className={`p-6 rounded-full animate-bounce ${isDark ? 'bg-red-900/30 text-red-500' : 'bg-red-100 text-red-600'}`}>
            <Ambulance className="w-16 h-16" />
          </div>
          <div>
            <h3 className={`text-3xl font-bold mb-2 ${isDark ? 'text-red-500' : 'text-red-600'}`}>
              EMERGENCY ASSISTANCE
            </h3>
            <p className={`text-lg ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              Help is being requested. Please stay calm and remain at your current location.
            </p>
          </div>
          <button 
            onClick={onClose} 
            className={`w-full py-4 rounded-xl font-bold transition-colors ${isDark ? 'bg-gray-800 hover:bg-gray-700 text-white' : 'bg-gray-200 hover:bg-gray-300 text-gray-800'}`}
          >
            Cancel Request
          </button>
        </div>
      </div>
    </div>
  );
};