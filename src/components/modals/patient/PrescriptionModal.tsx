import React from 'react';
import { Pill } from 'lucide-react';
import { ModalWrapper } from '../ModalWrapper';
import { Theme, RxForm } from '../../../types';

interface PrescriptionModalProps {
  isOpen: boolean;
  isDark: boolean;
  theme: Theme;
  rxForm: RxForm;
  setRxForm: (form: RxForm) => void;
  onClose: () => void;
}

export const PrescriptionModal: React.FC<PrescriptionModalProps> = ({ 
  isOpen, isDark, theme, rxForm, setRxForm, onClose 
}) => {
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-3 rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
    isDark ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'
  }`;

  const modalTitle = (
    <div className="flex items-center gap-2">
      <div className="p-2 bg-blue-500/10 rounded-lg text-blue-500">
        <Pill className="w-5 h-5" />
      </div>
      <span>Request Prescription</span>
    </div>
  );

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title={modalTitle} theme={theme}>
      <div className="space-y-4">
        <input 
          type="text" 
          placeholder="Medication" 
          value={rxForm.medication} 
          onChange={(e) => setRxForm({...rxForm, medication: e.target.value})} 
          className={inputClass} 
        />
        <input 
          type="text" 
          placeholder="Dosage" 
          value={rxForm.dosage} 
          onChange={(e) => setRxForm({...rxForm, dosage: e.target.value})} 
          className={inputClass} 
        />
        <input 
          type="text" 
          placeholder="Pharmacy" 
          value={rxForm.pharmacy} 
          onChange={(e) => setRxForm({...rxForm, pharmacy: e.target.value})} 
          className={inputClass} 
        />
        <button 
          onClick={onClose} 
          className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-colors"
        >
          Send Request
        </button>
      </div>
    </ModalWrapper>
  );
};