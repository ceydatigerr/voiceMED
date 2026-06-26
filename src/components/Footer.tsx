import React from 'react';
import { StarIcon } from './Icons';
import { useTheme } from '../context/ThemeContext';

const Footer: React.FC = () => {
  const { isDark } = useTheme();

  return (
    <footer className={`w-full py-16 px-6 lg:px-8 border-t ${
      isDark ? 'border-gray-900 bg-[#0a0a0a]' : 'border-gray-100 bg-[#fcfcfc]'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-3 cursor-default">
          <div className={`p-2 rounded-lg ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
            <StarIcon className="w-4 h-4" />
          </div>
          <span className="font-bold text-lg">VoiceMED</span>
        </div>
        
        <p className={`text-base font-medium ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
          © 2026 VoiceMED Inc. All rights reserved.
        </p>

        <div className="flex items-center gap-8">
          <button className={`text-base font-semibold transition-colors ${isDark ? 'text-gray-500 hover:text-white' : 'text-gray-500 hover:text-black'}`}>Privacy Policy</button>
          <button className={`text-base font-semibold transition-colors ${isDark ? 'text-gray-500 hover:text-white' : 'text-gray-500 hover:text-black'}`}>Terms of Service</button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;