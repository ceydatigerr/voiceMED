import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CloseIcon } from '../components/Icons';
import { useTheme } from '../context/ThemeContext';

const About = () => {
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
        About VoiceMED
      </h1>
      <p className={`text-xl max-w-2xl mx-auto leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        VoiceMED was built with one goal: to let medical professionals spend less time typing and more time caring for patients. By harnessing advanced voice-recognition and AI, we bring clinical notes and data entry into the modern era.
      </p>
    </div>
  );
};

export default About;