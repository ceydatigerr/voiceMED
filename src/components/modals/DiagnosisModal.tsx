import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Theme } from '../../types';

interface DiagnosisModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (diag: { condition: string; notes: string }) => void;
  theme: Theme;
}

export const DiagnosisModal: React.FC<DiagnosisModalProps> = ({ isOpen, onClose, onSave, theme }) => {
  const [condition, setCondition] = useState('');
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-2 rounded-lg border outline-none focus:ring-2 ${isDark ? 'bg-gray-900 border-gray-700 text-white focus:ring-blue-600' : 'bg-white border-gray-300'}`;

  const handleSave = () => {
    if (!condition) return;
    onSave({ condition, notes });
    setCondition('');
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-md p-6 rounded-xl shadow-2xl border ${cardBgClass}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className={`text-xl font-bold ${titleColor}`}>Add Diagnosis</h3>
          <button onClick={onClose} className={`p-1 rounded hover:bg-gray-700 ${subTextColor}`}>
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Condition / Disease</label>
            <input type="text" value={condition} onChange={(e) => setCondition(e.target.value)} className={inputClass} placeholder="e.g. Type 2 Diabetes"/>
          </div>
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Notes & Observations</label>
            <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} placeholder="Add clinical notes here..."/>
          </div>
          <button onClick={handleSave} className="w-full py-2 mt-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors">
            <Save className="w-4 h-4" /> Save Diagnosis
          </button>
        </div>
      </div>
    </div>
  );
};