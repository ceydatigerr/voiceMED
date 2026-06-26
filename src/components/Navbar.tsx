import React from 'react';
import { Link } from 'react-router-dom';
import { StarIcon, ChevronDown, MoonIcon, SunIcon } from './Icons';
import { User } from 'firebase/auth';
import { useTheme } from '../context/ThemeContext'; // <-- Global Context

interface NavbarProps {
  openLogin: () => void;
  user?: User | null;     
  onLogout?: () => void;  
}

const Navbar: React.FC<NavbarProps> = ({ openLogin, user, onLogout }) => {
  const { isDark, toggleTheme } = useTheme(); // <-- Getting theme safely

  return (
    <nav className="max-w-7xl mx-auto w-full flex items-center justify-between pt-10 pb-2 px-6 lg:px-8">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-3 group cursor-pointer">
        <div className={`p-2 rounded-xl transition-colors ${isDark ? 'bg-white text-black' : 'bg-black text-white'}`}>
          <StarIcon className="w-6 h-6" />
        </div>
        <span className="text-2xl font-bold tracking-tight">VoiceMED</span>
      </Link>

      <div className="hidden md:flex items-center gap-10">
        <Link to="/solutions" className={`flex items-center gap-2 text-base font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}>
          Solutions
        </Link>
        <Link to="/about" className={`flex items-center gap-2 text-base font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}>
          About
        </Link>
        <Link to="/support" className={`flex items-center gap-2 text-base font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}>
          Support <ChevronDown className="w-4 h-4" />
        </Link>
      </div>

      {/* Right Side Actions */}
      <div className="flex items-center gap-6">
        <button 
          onClick={toggleTheme}
          className={`w-10 h-10 grid place-items-center flex-shrink-0 rounded-full border transition-all overflow-hidden ${
            isDark 
            ? 'bg-[#121212] border-gray-800 text-gray-400 hover:text-white' 
            : 'bg-gray-50 border-gray-200 text-gray-500 hover:text-black'
          }`}
        >
          <div className={`flex items-center justify-center transform transition-transform ${isDark ? 'translate-x-[1px]' : 'translate-x-0'}`}>
            {isDark ? <MoonIcon className="w-5 h-5" /> : <SunIcon className="w-5 h-5" />}
          </div>
        </button>

        <button 
          onClick={user && onLogout ? onLogout : openLogin}
          className={`px-8 py-3 rounded-full text-base font-bold transition-all ${
            isDark 
            ? 'bg-white text-black hover:bg-gray-200' 
            : 'bg-black text-white hover:bg-gray-800'
          }`}
        >
          {user ? 'Log Out' : 'Log In'}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;