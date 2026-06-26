import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { Theme } from '../../types';

interface PrescribeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (med: { name: string; dosage: string; frequency: string }) => void;
  theme: Theme;
}

export const PrescribeModal: React.FC<PrescribeModalProps> = ({ isOpen, onClose, onSave, theme }) => {
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-2 rounded-lg border outline-none focus:ring-2 ${isDark ? 'bg-gray-900 border-gray-700 text-white focus:ring-blue-600' : 'bg-white border-gray-300'}`;

  const handleSave = () => {
    if (!name) return;
    onSave({ name, dosage, frequency });
    setName('');
    setDosage('');
    setFrequency('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-md p-6 rounded-xl shadow-2xl border ${cardBgClass}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className={`text-xl font-bold ${titleColor}`}>Prescribe Medication</h3>
          <button onClick={onClose} className={`p-1 rounded hover:bg-gray-700 ${subTextColor}`}>
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="space-y-4">
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Medication Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. Amoxicillin"/>
          </div>
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Dosage</label>
            <input type="text" value={dosage} onChange={(e) => setDosage(e.target.value)} className={inputClass} placeholder="e.g. 500mg"/>
          </div>
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Frequency</label>
            <input type="text" value={frequency} onChange={(e) => setFrequency(e.target.value)} className={inputClass} placeholder="e.g. Twice daily"/>
          </div>
          <button onClick={handleSave} className="w-full py-2 mt-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium flex items-center justify-center gap-2">
            <Save className="w-4 h-4" /> Prescribe
          </button>
        </div>
      </div>
    </div>
  );
};
