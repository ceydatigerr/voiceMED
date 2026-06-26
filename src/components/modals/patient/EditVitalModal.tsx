import React, { useState } from 'react';
import { ModalWrapper } from '../ModalWrapper';
import { Theme, VitalsKey } from '../../../types';

interface EditVitalModalProps {
  isOpen: boolean;
  isDark: boolean;
  theme: Theme;
  editingVital: { label: string; key: VitalsKey; unit: string; hasValue?: boolean } | null;
  tempVitalValue: string;
  setTempVitalValue: (val: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export const EditVitalModal: React.FC<EditVitalModalProps> = ({ 
  isOpen, isDark, theme, editingVital, tempVitalValue, setTempVitalValue, onSave, onClose 
}) => {
  const [focusedInput, setFocusedInput] = useState<'sys' | 'dia' | null>(null);

  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-3 rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 transition-all ${isDark ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`;
  const bpInputClass = `w-full p-3 rounded-xl border outline-none focus:ring-2 focus:ring-blue-500 transition-all text-center ${isDark ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    const key = editingVital?.key;

    if (!key) {
      setTempVitalValue(val);
      return;
    }

    if (key === 'heartRate' || key === 'height' || key === 'oxygenSaturation') {
      val = val.replace(/[^0-9]/g, '');
    } else if (key === 'bodyTemperature' || key === 'weight') {
      let clean = val.replace(/[^0-9]/g, '');
      if (clean.length === 0) {
        val = '';
      } else {
        val = (parseInt(clean, 10) / 10).toFixed(1);
      }
    }

    setTempVitalValue(val);
  };

  const handleBpChange = (type: 'sys' | 'dia', e: React.ChangeEvent<HTMLInputElement>) => {
    let parts = tempVitalValue.split('/');
    let sys = parts[0] || '';
    let dia = parts[1] || '';

    let val = e.target.value.replace(/[^0-9]/g, '');

    if (type === 'sys') sys = val;
    else dia = val;

    setTempVitalValue(`${sys}/${dia}`);
  };

  const renderInput = () => {
    if (editingVital?.key === 'gender') {
      return (
        <select 
          value={tempVitalValue} 
          onChange={(e) => setTempVitalValue(e.target.value)} 
          className={inputClass}
          autoFocus
        >
          <option value="" disabled>Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
      );
    }

    if (editingVital?.key === 'bloodPressure') {
      let parts = (tempVitalValue || '').split('/');
      let sys = parts[0] || '';
      let dia = parts[1] || '';
      
      return (
        <div className="flex items-center gap-4">
          <input 
            type="text" 
            value={sys} 
            onChange={(e) => handleBpChange('sys', e)} 
            onFocus={() => setFocusedInput('sys')}
            onBlur={() => setFocusedInput(null)}
            className={bpInputClass}
            placeholder={focusedInput === 'sys' ? '' : "Sys"}
            autoFocus
          />
          <span className={`text-2xl font-light ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>/</span>
          <input 
            type="text" 
            value={dia} 
            onChange={(e) => handleBpChange('dia', e)} 
            onFocus={() => setFocusedInput('dia')}
            onBlur={() => setFocusedInput(null)}
            className={bpInputClass}
            placeholder={focusedInput === 'dia' ? '' : "Dia"}
          />
        </div>
      );
    }

    return (
      <input 
        type="text" 
        value={tempVitalValue} 
        onChange={handleChange} 
        className={inputClass} 
        autoFocus 
      />
    );
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title={`${editingVital?.hasValue ? 'Update' : 'Enter'} ${editingVital?.label}`} theme={theme} maxWidth="max-w-sm" closeOnOutsideClick={false}>
      <div>
        <label className={`block text-sm mb-2 font-medium ${subTextColor}`}>New Value ({editingVital?.unit})</label>
        {renderInput()}
      </div>
      <button 
        onClick={onSave} 
        className="w-full py-3 mt-6 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-colors"
      >
        Save Update
      </button>
    </ModalWrapper>
  );
};