import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CloseIcon } from '../components/Icons';
import { useTheme } from '../context/ThemeContext';

const Solutions = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  return (
    <div className="relative w-full max-w-7xl mx-auto py-20 px-6 animate-fade-in">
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
        Our Solutions
      </h1>
      <p className={`text-xl max-w-3xl leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
        VoiceMED provides cutting-edge voice AI integrations for modern healthcare facilities. 
        Whether you are a solo practitioner or a massive hospital network, our tools streamline 
        patient intake, vital logging, and clinical note-taking.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16">
        <div className={`p-8 rounded-[2rem] border ${isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100 shadow-xl'}`}>
          <h3 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-black'}`}>For Doctors</h3>
          <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>Dictate clinical notes directly into the system, access patient history hands-free during procedures, and automate prescription requests.</p>
        </div>
        <div className={`p-8 rounded-[2rem] border ${isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100 shadow-xl'}`}>
          <h3 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-black'}`}>For Nurses</h3>
          <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>Log vitals instantly using your voice or a connected smartwatch, scan patient IDs, and manage medication administration seamlessly.</p>
        </div>
      </div>
    </div>
  );
};

export default Solutions;