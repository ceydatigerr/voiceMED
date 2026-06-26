import React, { useState, useEffect } from 'react';
import { X, ScanLine, Search } from 'lucide-react';
import { Theme } from '../../types';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  theme: Theme;
  onClose: () => void;
  onScanSuccess: (patientId: string) => void;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ isOpen, theme, onClose, onScanSuccess }) => {
  const [manualId, setManualId] = useState('');
  const [isScanning, setIsScanning] = useState(true);
  const isDark = theme === 'dark';

  // Simulate a scan finding a patient after 3 seconds for demonstration
  // Remove this useEffect if you implement a real camera scanner library
  useEffect(() => {
    if (isOpen && isScanning) {
      const timer = setTimeout(() => {
        // Mock finding a patient by their ID
        onScanSuccess('PT-001'); // Replace 'PT-001' with real logic or remove mock
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isScanning, onScanSuccess]);

  if (!isOpen) return null;

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualId.trim()) {
      onScanSuccess(manualId.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className={`w-full max-w-md rounded-2xl shadow-xl overflow-hidden ${isDark ? 'bg-[#1c1c1e] text-white' : 'bg-white text-gray-900'}`}>
        
        <div className={`flex justify-between items-center p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-blue-500" /> Scan Patient Chart / Wristband
          </h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-500/20 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center">
          {/* Scanner Camera Placeholder */}
          <div className="relative w-full aspect-square max-w-[250px] bg-black rounded-xl overflow-hidden flex items-center justify-center mb-6 shadow-inner">
            <div className="absolute inset-0 border-2 border-blue-500/50 m-4 rounded-lg"></div>
            {isScanning && <div className="absolute top-0 w-full h-1 bg-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-scan-line"></div>}
            <p className="text-gray-500 text-sm animate-pulse">Camera Active...</p>
          </div>

          <p className={`text-sm mb-4 text-center ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            Align the barcode or QR code within the frame to automatically load the patient's record.
          </p>

          <div className="w-full flex items-center gap-4 my-4">
            <div className={`flex-1 h-px ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}></div>
            <span className={`text-xs font-medium uppercase ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>OR ENTER ID</span>
            <div className={`flex-1 h-px ${isDark ? 'bg-gray-800' : 'bg-gray-200'}`}></div>
          </div>

          {/* Manual Entry Fallback */}
          <form onSubmit={handleManualSubmit} className="w-full relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="e.g. PT-12345" 
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              className={`w-full pl-10 pr-24 py-3 rounded-lg border focus:outline-none focus:ring-2 transition-all ${
                isDark ? 'bg-[#2c2c2e] border-gray-700 text-white focus:ring-blue-500' : 'bg-gray-50 border-gray-200 text-gray-900 focus:ring-blue-500'
              }`}
            />
            <button 
              type="submit" 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-md text-sm font-medium transition-colors"
            >
              Lookup
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};