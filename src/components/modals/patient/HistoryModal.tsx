import React from 'react';
import { ModalWrapper } from '../ModalWrapper';
import { Theme, VitalsKey, VitalLog } from '../../../types';

interface HistoryModalProps {
  isOpen: boolean;
  isDark: boolean;
  theme: Theme;
  viewingHistoryKey: VitalsKey | null;
  vitalHistory: Record<string, VitalLog[]>;
  editingVital: { label: string; key: VitalsKey; unit: string } | null;
  onClose: () => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({ 
  isOpen, isDark, theme, viewingHistoryKey, vitalHistory, editingVital, onClose 
}) => {
  const logs = viewingHistoryKey ? vitalHistory[viewingHistoryKey] || [] : [];
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title={`${editingVital?.label} History`} theme={theme}>
      <div className="max-h-[300px] space-y-3">
        {logs.length > 0 ? logs.map((log, idx) => (
          <div key={idx} className={`flex items-center justify-between p-3 rounded-lg border ${isDark ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50'}`}>
            <div>
              <p className={`font-bold ${titleColor}`}>{log.value}</p>
              <p className={`text-xs ${subTextColor}`}>{log.date} at {log.time}</p>
            </div>
            {log.status && (
              <span className={`px-2 py-1 rounded text-xs font-bold ${log.status === 'Normal' || log.status === 'Stable' ? 'bg-green-500/10 text-green-500' : log.status === 'Warning' ? 'bg-orange-500/10 text-orange-500' : 'bg-red-500/10 text-red-500'}`}>
                {log.status}
              </span>
            )}
          </div>
        )) : <p className={`text-center py-4 ${subTextColor}`}>No history recorded yet.</p>}
      </div>
    </ModalWrapper>
  );
};