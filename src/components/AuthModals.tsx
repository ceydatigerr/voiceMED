import React, { useState, useEffect } from 'react';
import { auth, db } from '../services/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { CloseIcon } from './Icons';

const AuthModals = ({ isLoginView, theme, onClose, onSwitchToSignup, onSwitchToLogin }: any) => {
  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // New Role Selection State
  const [mainCategory, setMainCategory] = useState<'Patient' | 'Staff'>('Patient');
  const [staffRole, setStaffRole] = useState<'Doctor' | 'Nurse' | 'Assistant'>('Doctor');
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthDate, setBirthDate] = useState('');

  // Status State
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setError('');
  }, [isLoginView]);

  const formatName = (name: string) => {
    if (!name) return '';
    return name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
  };

  const calculateAge = (dobString: string): number => {
    if (!dobString) return 0;
    const today = new Date();
    const birthDate = new Date(dobString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLoginView) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        const formattedFirstName = formatName(firstName.trim());
        const formattedLastName = formatName(lastName.trim());
        const fullName = `${formattedFirstName} ${formattedLastName}`;
        const age = calculateAge(birthDate);
        
        // Determine final role based on selection
        const finalRole = mainCategory === 'Patient' ? 'Patient' : staffRole;
        
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          createdAt: new Date().toISOString(),
          birthDate: birthDate,
          age: age,
          fullName: fullName,
          role: finalRole,
          email: email
        });
      }
      onClose(); 
    } catch (err: any) {
      console.error("Firebase Auth Error:", err);
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyles = "w-full bg-[#181a24] text-white placeholder-gray-500 rounded-xl px-4 py-4 outline-none border border-transparent focus:border-gray-600 transition-colors mb-4";

  return (
    <div 
      className="fixed inset-0 flex items-center justify-center bg-black/80 backdrop-blur-sm z-50 overflow-y-auto"
      onClick={onClose}
    >
      <div 
        className="relative bg-black rounded-[24px] p-10 w-full max-w-[420px] my-8 border border-[#2a2a35] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-6 right-6 p-2 text-gray-500 hover:text-white transition-colors"
        >
          <CloseIcon className="w-5 h-5" />
        </button>

        <h2 className="text-[28px] font-bold text-white mb-8 tracking-tight">
          {isLoginView ? 'Welcome' : 'Create an Account'}
        </h2>
        
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col">
          
          {!isLoginView && (
            <div className="space-y-4 mb-4 animate-fade-in">
              {/* Primary Category Selection */}
              <div className="flex gap-4">
                <label className={`flex-1 p-3 rounded-xl border-2 cursor-pointer transition-all text-center font-semibold ${
                  mainCategory === 'Patient' ? 'border-white bg-[#181a24] text-white' : 'border-transparent bg-[#181a24] text-gray-500'
                }`}>
                  <input type="radio" value="Patient" checked={mainCategory === 'Patient'} onChange={() => setMainCategory('Patient')} className="hidden" />
                  Patient
                </label>
                <label className={`flex-1 p-3 rounded-xl border-2 cursor-pointer transition-all text-center font-semibold ${
                  mainCategory === 'Staff' ? 'border-white bg-[#181a24] text-white' : 'border-transparent bg-[#181a24] text-gray-500'
                }`}>
                  <input type="radio" value="Staff" checked={mainCategory === 'Staff'} onChange={() => setMainCategory('Staff')} className="hidden" />
                  Medical Staff
                </label>
              </div>

              {/* Sub-role Selection for Staff */}
              {mainCategory === 'Staff' && (
                <div className="flex gap-2 animate-fade-in">
                  {(['Doctor', 'Nurse', 'Assistant'] as const).map((roleOption) => (
                    <label key={roleOption} className={`flex-1 p-2 rounded-lg border-2 cursor-pointer transition-all text-center text-sm font-medium ${
                      staffRole === roleOption ? 'border-blue-500 bg-blue-500/10 text-blue-400' : 'border-transparent bg-[#181a24] text-gray-500'
                    }`}>
                      <input type="radio" value={roleOption} checked={staffRole === roleOption} onChange={() => setStaffRole(roleOption)} className="hidden" />
                      {roleOption}
                    </label>
                  ))}
                </div>
              )}

              <div className="flex gap-4 mt-4">
                <input type="text" placeholder="First Name" value={firstName} onChange={e => setFirstName(e.target.value)} className={`${inputStyles} capitalize`} required={!isLoginView} />
                <input type="text" placeholder="Last Name" value={lastName} onChange={e => setLastName(e.target.value)} className={`${inputStyles} capitalize`} required={!isLoginView} />
              </div>

              <div className="relative">
                <label className="absolute -top-2.5 left-4 px-1 text-xs font-semibold bg-black text-gray-400">Date of Birth</label>
                <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} className={`${inputStyles} [color-scheme:dark]`} required={!isLoginView} />
              </div>
            </div>
          )}

          <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} className={inputStyles} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className={inputStyles} required />

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full py-4 mt-2 bg-white text-black font-bold rounded-xl text-[16px] transition-transform active:scale-95 ${
              isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-200'
            }`}
          >
            {isLoading ? 'Processing...' : (isLoginView ? 'Log In' : 'Sign Up')}
          </button>
        </form>

        <div className="mt-8 text-center text-sm">
          {isLoginView ? (
            <p className="text-gray-400">
              Don't have an account?{' '}
              <button type="button" onClick={onSwitchToSignup} className="font-bold text-white hover:underline ml-1">Sign Up</button>
            </p>
          ) : (
            <p className="text-gray-400">
              Already have an account?{' '}
              <button type="button" onClick={onSwitchToLogin} className="font-bold text-white hover:underline ml-1">Log In</button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthModals;