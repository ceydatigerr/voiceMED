import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CloseIcon } from '../components/Icons';
import { useTheme } from '../context/ThemeContext';

const Support = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="relative w-full max-w-7xl mx-auto py-20 px-6 text-center animate-fade-in">
      <button 
        onClick={() => navigate('/')}
        className={`absolute top-6 right-6 p-2 rounded-full transition-colors ${
          isDark 
            ? 'text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-800' 
            : 'text-gray-500 hover:text-black bg-gray-100 hover:bg-gray-200'
        }`}
        aria-label="Exit"
      >
        <CloseIcon className="w-6 h-6" />
      </button>

      <h1 className={`text-5xl font-bold mb-6 tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
        Help & Support
      </h1>
      <p className={`text-xl max-w-2xl mx-auto leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        Need assistance with your VoiceMED dashboard? Our support team is available 24/7.
      </p>
      <div className="mt-12 flex flex-col md:flex-row items-center justify-center gap-6">
        <button className={`px-8 py-4 rounded-xl font-bold text-lg transition-transform hover:scale-105 ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
          Contact Support
        </button>
        <button className={`px-8 py-4 rounded-xl font-bold text-lg border transition-transform hover:scale-105 ${isDark ? 'border-gray-700 text-white hover:bg-gray-900' : 'border-gray-200 text-black hover:bg-gray-50'}`}>
          Read Documentation
        </button>
      </div>
    </div>
  );
};

export default Support;