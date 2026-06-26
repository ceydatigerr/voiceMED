import React from 'react';
import { Brain, Calendar } from 'lucide-react';
import { ModalWrapper } from '../ModalWrapper';
import { Theme } from '../../../types';

export interface AiResponseData {
  message: string;
  type: 'info' | 'alert' | 'success';
  recommendedDoctor?: string;
}

interface AiResultModalProps {
  isOpen: boolean;
  isDark: boolean;
  theme: Theme;
  aiResponse: AiResponseData | null;
  onBookDoctor: (specialty: string) => void;
  onClose: () => void;
}

export const AiResultModal: React.FC<AiResultModalProps> = ({ 
  isOpen, isDark, theme, aiResponse, onBookDoctor, onClose 
}) => {
  const modalTitle = (
    <div className="flex items-center gap-2">
      <div className="p-2 bg-purple-500/10 rounded-lg text-purple-500">
        <Brain className="w-6 h-6" />
      </div>
      <span>VoiceMED AI</span>
    </div>
  );

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title={modalTitle} theme={theme}>
      <div className={`p-4 rounded-xl mb-6 border ${aiResponse?.type === 'alert' ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-blue-500/10 border-blue-500/30 text-blue-400'}`}>
        <p className="text-lg leading-relaxed">{aiResponse?.message}</p>
      </div>
      
      {aiResponse?.recommendedDoctor && (
        <button 
          onClick={() => onBookDoctor(aiResponse.recommendedDoctor!)} 
          className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-colors"
        >
          <Calendar className="w-5 h-5" />
          Book {aiResponse.recommendedDoctor}
        </button>
      )}
    </ModalWrapper>
  );
};