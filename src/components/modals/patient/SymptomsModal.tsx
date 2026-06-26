import React from 'react';
import { Activity } from 'lucide-react';
import { ModalWrapper } from '../ModalWrapper';
import { Theme, SymptomForm } from '../../../types';

interface SymptomsModalProps {
  isOpen: boolean;
  isDark: boolean;
  theme: Theme;
  symptomForm: SymptomForm;
  setSymptomForm: (form: SymptomForm) => void;
  onClose: () => void;
  onSave?: () => void; 
}

export const SymptomsModal: React.FC<SymptomsModalProps> = ({ 
  isOpen, isDark, theme, symptomForm, setSymptomForm, onClose, onSave 
}) => {
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-3 rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
    isDark ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'
  }`;

  const modalTitle = (
    <div className="flex items-center gap-2">
      <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
        <Activity className="w-5 h-5" />
      </div>
      <span>Log Symptoms</span>
    </div>
  );

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title={modalTitle} theme={theme}>
      <div className="space-y-4">
        <div>
          <label className={`block text-sm mb-1 font-medium ${subTextColor}`}>Description</label>
          <textarea 
            rows={3} 
            placeholder="Describe your symptoms..." 
            value={symptomForm.description} 
            onChange={(e) => setSymptomForm({...symptomForm, description: e.target.value})} 
            className={inputClass} 
          />
        </div>
        <div>
          <label className={`block text-sm mb-1 font-medium ${subTextColor}`}>Severity (1-10)</label>
          <div className="flex items-center gap-4">
            <input 
              type="range" 
              min="1" max="10" 
              value={symptomForm.severity} 
              onChange={(e) => setSymptomForm({...symptomForm, severity: e.target.value})} 
              className="w-full" 
            />
            <span className={`font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{symptomForm.severity}</span>
          </div>
        </div>
        <div>
          <label className={`block text-sm mb-1 font-medium ${subTextColor}`}>Duration</label>
          <input 
            type="text" 
            placeholder="e.g. 3 days, 2 weeks" 
            value={symptomForm.duration} 
            onChange={(e) => setSymptomForm({...symptomForm, duration: e.target.value})} 
            className={inputClass} 
          />
        </div>
        <button 
          onClick={onSave || onClose} 
          className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all"
        >
          Log Symptoms
        </button>
      </div>
    </ModalWrapper>
  );
};