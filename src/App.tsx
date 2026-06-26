import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { auth, db } from './services/firebase';
import { onAuthStateChanged, User, signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

// Import the Theme Hook
import { useTheme } from './context/ThemeContext';

// Import all your top-level components
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AuthModals from './components/AuthModals';
import Footer from './components/Footer';

// Import your Pages
import About from './pages/About';
import Solutions from './pages/Solutions';
import Support from './pages/Support';

// Import your Dashboards
import DoctorDashboard from './components/DoctorDashboard';
import PatientDashboard from './components/PatientDashboard';
import NurseDashboard from './components/NurseDashboard';
import AssistantDashboard from './components/AssistantDashboard';

const App = () => {
  // Pull the theme from our new global context!
  const { theme, isDark } = useTheme();

  // App State
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Auth Modal State
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isLoginView, setIsLoginView] = useState(true);

  // The Firebase Listener
  useEffect(() => {
    let unsubscribeSnapshot: () => void;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userDocRef = doc(db, 'users', currentUser.uid);
        unsubscribeSnapshot = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            setUserRole(docSnap.data().role);
          } else {
            setUserRole(null);
          }
          setIsLoading(false);
        });
      } else {
        setUserRole(null);
        setIsLoading(false);
        if (unsubscribeSnapshot) unsubscribeSnapshot();
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUserRole(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (isLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${isDark ? 'bg-[#0a0a0a]' : 'bg-[#fcfcfc]'}`}>
        <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${isDark ? 'bg-[#0a0a0a] text-white' : 'bg-[#fcfcfc] text-black'}`}>
        
        {/* Look how clean the Navbar is now! No theme props needed. */}
        <Navbar 
          openLogin={() => { setIsLoginView(true); setIsAuthModalOpen(true); }}
          user={user}
          onLogout={handleLogout}
        />

        <main className="flex-grow flex flex-col items-center justify-center px-6 pt-12 pb-24">
          <Routes>
            <Route path="/" element={
              userRole ? (
                <Navigate to={`/${userRole.toLowerCase()}`} replace />
              ) : (
                <Hero 
                  openLogin={() => { setIsLoginView(true); setIsAuthModalOpen(true); }} 
                  openSignup={() => { setIsLoginView(false); setIsAuthModalOpen(true); }} 
                />
              )
            } />
            
            {/* Pages no longer need theme props! */}
            <Route path="/about" element={<About />} />
            <Route path="/solutions" element={<Solutions />} />
            <Route path="/support" element={<Support />} />

            {/* DASHBOARD ROUTES: Passing theme down just so they don't break during transition */}
            <Route path="/doctor" element={ userRole === 'Doctor' ? <DoctorDashboard user={user!} theme={theme} /> : <Navigate to="/" replace /> } />
            <Route path="/nurse" element={ userRole === 'Nurse' ? <NurseDashboard user={user!} theme={theme} /> : <Navigate to="/" replace /> } />
            <Route path="/assistant" element={ userRole === 'Assistant' ? <AssistantDashboard user={user!} theme={theme} /> : <Navigate to="/" replace /> } />
            <Route path="/patient" element={ userRole === 'Patient' ? <PatientDashboard user={user!} theme={theme} /> : <Navigate to="/" replace /> } />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer />

        {/* Auth Modals */}
        {isAuthModalOpen && !user && (
          <AuthModals 
            isLoginView={isLoginView}
            theme={theme}
            onClose={() => setIsAuthModalOpen(false)}
            onSwitchToSignup={() => setIsLoginView(false)}
            onSwitchToLogin={() => setIsLoginView(true)}
          />
        )}
      </div>
    </BrowserRouter>
  );
};

export default App;