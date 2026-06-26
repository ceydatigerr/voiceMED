import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface HeroProps {
  openLogin: () => void;
  openSignup: () => void;
}

const Hero: React.FC<HeroProps> = ({ openLogin, openSignup }) => {
  const { isDark } = useTheme();

  return (
    <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-20 lg:gap-28 items-stretch">
      <div className="relative group order-2 lg:order-1">
        <div className={`relative overflow-hidden rounded-[3rem] transition-all duration-500 aspect-[4/3] lg:w-[560px] lg:h-[420px] lg:ml-auto ${
          isDark ? 'bg-[#000] shadow-2xl' : 'bg-gray-100 shadow-xl'
        }`}>
          <img 
            src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=1200" 
            alt="Person working at medical station" 
            className={`w-full h-full object-cover opacity-60 transition-transform duration-1000 group-hover:scale-105 ${!isDark ? 'opacity-90 grayscale-0' : ''}`}
          />
        </div>
      </div>
      
      <div className="flex flex-col justify-center order-1 lg:order-2">
        <div className="space-y-8">
          <h1 className="text-[4rem] sm:text-[4.5rem] lg:text-[5rem] font-bold leading-[0.9] tracking-tighter">
            <span className="block whitespace-nowrap">Smarter care.</span>
            Just say the<br />
            word.
          </h1>
          <p className={`text-xl md:text-2xl max-w-xl leading-relaxed ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Interact with your medical system using voice. Access records, update notes, and get AI-powered clinical support—quickly and securely.
          </p>
        </div>
        
        <div className="flex items-center gap-6 pt-12 w-full sm:w-auto">
          <button 
            onClick={openLogin}
            className={`flex-1 sm:flex-none px-12 py-5 rounded-full text-xl font-extrabold transition-all transform hover:scale-105 ${
              isDark 
              ? 'bg-white text-black hover:bg-gray-100' 
              : 'bg-slate-900 text-white hover:bg-black'
            }`}
          >
            Log In
          </button>
          <button 
            onClick={openSignup}
            className={`flex-1 sm:flex-none px-12 py-5 rounded-full text-xl font-extrabold border transition-all transform hover:scale-105 ${
              isDark 
              ? 'bg-transparent border-gray-700 text-white hover:bg-white/5' 
              : 'bg-transparent border-gray-200 text-black hover:bg-gray-50'
            }`}
          >
            Sign Up
          </button>
        </div>
      </div>
    </div>
  );
};

export default Hero;