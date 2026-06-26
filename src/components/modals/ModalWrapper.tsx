import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Theme } from '../../types';

interface ModalWrapperProps {
  isOpen: boolean;
  onClose: () => void;
  title: string | React.ReactNode;
  theme: Theme;
  children: React.ReactNode;
  maxWidth?: string;
  preventScroll?: boolean;
  closeOnOutsideClick?: boolean;
}

export const ModalWrapper: React.FC<ModalWrapperProps> = ({ 
  isOpen, onClose, title, theme, children, maxWidth = 'max-w-md',
  preventScroll = false,
  closeOnOutsideClick = true
}) => {
  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen && preventScroll) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen, preventScroll]);

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';

  return (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={closeOnOutsideClick ? onClose : undefined}
    >
      <div 
        className={`w-full ${maxWidth} p-6 rounded-2xl shadow-2xl border ${cardBgClass} flex flex-col max-h-[90vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <div className={`text-xl font-bold ${titleColor}`}>{title}</div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-lg hover:bg-gray-500/20 text-gray-500 transition-colors"
          >
            <X className="w-5 h-5"/>
          </button>
        </div>
        
        <div className="overflow-y-auto overflow-x-hidden pr-2 pl-1 -ml-1 py-1 -my-1 custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};