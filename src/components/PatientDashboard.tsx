import React, { useEffect, useState, useCallback } from 'react';
import { Mic } from 'lucide-react';
import { Appointment, Theme, VitalsData, VitalsKey, BookingStep, MetricType, AppointmentTab, VitalLog } from '../types';
import { getTodayString, formatInputDate } from '../utils/dateUtils';
import { analyzeVital } from '../utils/vitalUtils';
import { AIChatSupport } from './AIChatSupport';

import { EmergencyModal } from './modals/patient/EmergencyModal';
import { HistoryModal } from './modals/patient/HistoryModal';
import { EditVitalModal } from './modals/patient/EditVitalModal';
import { AiResultModal } from './modals/patient/AiResultModal';
import { AppointmentWizardModal } from './modals/patient/AppointmentWizardModal';
import { AllAppointmentsModal } from './modals/patient/AllAppointmentsModal';
import { SymptomsModal } from './modals/patient/SymptomsModal';
import { PrescriptionModal } from './modals/patient/PrescriptionModal';
import { VitalsGrid } from './patient/VitalsGrid';
import { UpcomingAppointments } from './patient/UpcomingAppointments';
import { QuickActions } from './patient/QuickActions';
import { WearableStatusCard } from './patient/WearableStatusCard';

// Firebase imports
import { User } from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

interface PatientDashboardProps {
  user: User;
  theme: Theme;
}

// --- INITIAL DATA EXTRACTED FOR CLEANLINESS & PERFORMANCE ---
const INITIAL_VITALS: VitalsData = {
  heartRate: null, bloodPressure: null, bodyTemperature: null, oxygenSaturation: null, weight: null, height: null, gender: null, bloodSugar: null, age: null
};

const INITIAL_VITAL_HISTORY: Record<string, VitalLog[]> = {};

const PatientDashboard: React.FC<PatientDashboardProps> = ({ user, theme }) => {
  const [userName, setUserName] = useState<string>('');
  const isDark = theme === 'dark';

  // --- STYLING ---
  const mainBgClass = isDark ? 'bg-[#0a0a0a]' : 'bg-gray-50';
  const headerBgClass = isDark ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';

  // --- DASHBOARD STATE ---
  const [vitals, setVitals] = useState<VitalsData>(INITIAL_VITALS);
  const [vitalHistory, setVitalHistory] = useState<Record<string, VitalLog[]>>(INITIAL_VITAL_HISTORY);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeModal, setActiveModal] = useState<'appointment' | 'symptoms' | 'prescription' | 'all-appointments' | 'edit-vital' | 'ai-result' | 'view-history' | 'emergency' | null>(null);
  
  // --- MODAL STATE ---
  const [appointmentTab, setAppointmentTab] = useState<AppointmentTab>('upcoming');
  const [editingVital, setEditingVital] = useState<{label: string, key: VitalsKey, unit: string, hasValue?: boolean} | null>(null);
  const [tempVitalValue, setTempVitalValue] = useState('');
  const [viewingHistoryKey, setViewingHistoryKey] = useState<VitalsKey | null>(null);
  const [selectedMetric, setSelectedMetric] = useState<MetricType>(() => (localStorage.getItem('pinnedMetric') as MetricType) || 'oxygen');
  const [bookingStep, setBookingStep] = useState<BookingStep>('location');
  const [bookingData, setBookingData] = useState({ city: '', hospital: '', specialty: '', doctor: '', date: '', time: '' });
  const [locationSearch, setLocationSearch] = useState('');
  const [hospitalSearch, setHospitalSearch] = useState('');
  const [symptomForm, setSymptomForm] = useState({ description: '', severity: '5', duration: '' });
  const [rxForm, setRxForm] = useState({ medication: '', dosage: '', pharmacy: '' });

  useEffect(() => {
    let unsubscribeHealthParams: (() => void) | undefined;
    let unsubscribeAppointments: (() => void) | undefined;
    let unsubscribeEmergency: (() => void) | undefined;
    
    const fetchUserData = async () => {
      try {
        if (user?.uid) {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) setUserName(userDocSnap.data().fullName || '');

          // 1. Listen for Health Metrics
          const healthParamsRef = doc(db, 'health_metrics', user.uid);
          unsubscribeHealthParams = onSnapshot(healthParamsRef, (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              setVitals(prev => ({
                ...prev,
                heartRate: data.heartRate ?? prev.heartRate,
                bloodPressure: data.bloodPressure ?? prev.bloodPressure,
                bodyTemperature: data.bodyTemperature ?? prev.bodyTemperature,
                oxygenSaturation: data.oxygenSaturation ?? prev.oxygenSaturation,
                weight: data.weight ?? prev.weight,
                height: data.height ?? prev.height,
              }));
              if (data.history) {
                 const newHist: Record<string, any> = {};
                 const keys = ['heartRate', 'bloodPressure', 'bodyTemperature', 'oxygenSaturation', 'weight', 'height'];
                 keys.forEach(k => {
                   if (data.history[k]) newHist[k] = data.history[k];
                 });
                 setVitalHistory(newHist);
              }
            }
          });

          // 2. Listen for Appointments
          const appointmentsRef = doc(db, 'appointments', user.uid);
          unsubscribeAppointments = onSnapshot(appointmentsRef, (docSnap) => {
            if (docSnap.exists()) {
               setAppointments(docSnap.data().appointments || []);
            } else {
               setAppointments([]);
            }
          });

          // 3. Listen for Smartwatch Emergencies (SOS)
          const emergencyRef = doc(db, 'emergencies', user.uid);
          unsubscribeEmergency = onSnapshot(emergencyRef, (docSnap) => {
            if (docSnap.exists()) {
              const data = docSnap.data();
              if (data.active === true) {
                setActiveModal('emergency');
              }
            }
          });
        }
      } catch (error) { console.error('Error fetching user data:', error); }
    };
    
    fetchUserData();

    return () => {
      if (unsubscribeHealthParams) unsubscribeHealthParams();
      if (unsubscribeAppointments) unsubscribeAppointments();
      if (unsubscribeEmergency) unsubscribeEmergency();
    };
  }, [user]);

  // --- CORE HANDLERS ---
  const resetBooking = () => {
    setBookingStep('location');
    setBookingData({ city: '', hospital: '', specialty: '', doctor: '', date: '', time: '' });
    setLocationSearch('');
    setHospitalSearch('');
    setActiveModal(null);
  };

  const handleBookingBack = () => {
    const steps: BookingStep[] = ['location', 'hospital', 'specialty', 'doctor', 'schedule', 'confirmation'];
    const currentIdx = steps.indexOf(bookingStep);
    if (currentIdx > 0) setBookingStep(steps[currentIdx - 1]);
  };

  const handleSaveVital = async () => {
    if (editingVital) {
      const key = editingVital.key;
      const value = tempVitalValue;
      const newVitals = { ...vitals, [key]: value };
      
      const analysis = analyzeVital(key, value);
      const newLog: VitalLog = {
        value: value,
        date: getTodayString(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: analysis.status
      };
      
      const newHistory = { ...vitalHistory, [key]: [newLog, ...(vitalHistory[key] || [])].slice(0, 3) };
      
      // Clean undefined keys
      Object.keys(newHistory).forEach(k => {
        if (newHistory[k] === undefined) {
          delete newHistory[k];
        }
      });
      
      // Update local state optimistic
      setVitals(newVitals);
      setVitalHistory(newHistory);
      setActiveModal(null);

      // Save to Firebase
      if (user?.uid) {
        try {
          const healthParamsRef = doc(db, 'health_metrics', user.uid);
          await setDoc(healthParamsRef, {
             ...newVitals,
             history: newHistory
          }, { merge: true });
        } catch(error) {
           console.error("Error updating health metrics:", error);
        }
      }

      if (analysis.message && (analysis.message.includes('Crisis') || analysis.status === 'Critical')) {
        setTimeout(() => setActiveModal('emergency'), 300);
      }
    }
  };

  const handleBookAppointment = async () => {
    const newAppointment: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      doctorName: bookingData.doctor || 'Unknown Doctor',
      patientName: userName,
      specialty: bookingData.specialty || 'General',
      city: bookingData.city,
      hospital: bookingData.hospital,
      date: formatInputDate(bookingData.date),
      time: bookingData.time
    };
    
    if (user?.uid) {
      try {
        const appointmentsRef = doc(db, 'appointments', user.uid);
        const newAppointments = [newAppointment, ...appointments];
        await setDoc(appointmentsRef, { appointments: newAppointments }, { merge: true });
      } catch (error) {
         console.error('Error saving appointment:', error);
      }
    } else {
      setAppointments(prev => [newAppointment, ...prev]);
    }
    
    setBookingStep('confirmation');
  };

  const handleOpenAIChatAndListen = useCallback(() => {
    window.dispatchEvent(new Event('open-ai-chat-listen'));
  }, []);

  return (
    <div className={`w-full max-w-7xl mx-auto space-y-6 ${mainBgClass}`}>
      <header className={`flex flex-col md:flex-row justify-between items-start md:items-center p-6 rounded-2xl shadow-sm border ${headerBgClass}`}>
        <div>
            <h1 className={`text-2xl font-bold ${titleColor}`}>Welcome{userName ? `, ${userName}` : ''}</h1>
            <p className={`${subTextColor} mt-1`}>Overview of your health metrics</p>
        </div>
        <div className={`mt-4 md:mt-0 text-sm font-medium px-4 py-2 rounded-lg border ${isDark ? 'bg-gray-900 border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'}`}>
            Today: {getTodayString()}
        </div>
      </header>

      {/* WEARABLE STATUS CARD */}
      <WearableStatusCard isDark={isDark} />

      <div className={`rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-6 shadow-sm border relative overflow-hidden transition-colors ${isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100'}`}>
        <div className="relative z-10 flex flex-col items-center">
          <h2 className={`text-2xl font-medium tracking-wide mb-6 ${titleColor}`}>
            How can I help you today?
          </h2>
          <button 
            onClick={handleOpenAIChatAndListen} 
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer group shadow-lg border ${
                  isDark 
                    ? 'bg-[#1c1c1e] border-white/10 hover:bg-[#2c2c2e]' 
                    : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
            } active:scale-95`}
          >
            <Mic className={`w-8 h-8 transition-transform group-hover:scale-110 ${isDark ? 'text-white' : 'text-blue-600'}`} />
          </button>
        </div>
      </div>

      <VitalsGrid 
        isDark={isDark} 
        vitals={vitals} 
        selectedMetric={selectedMetric} 
        setSelectedMetric={setSelectedMetric} 
        handleOpenHistory={(key, label) => { setViewingHistoryKey(key); setEditingVital({ label, key, unit: '' }); setActiveModal('view-history'); }} 
        handleOpenEditVital={(label, key, unit) => { setEditingVital({ label, key, unit, hasValue: vitals[key] != null && vitals[key] !== '' }); setTempVitalValue(vitals[key]?.toString() || ''); setActiveModal('edit-vital'); }} 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <UpcomingAppointments isDark={isDark} appointments={appointments} onViewAll={() => setActiveModal('all-appointments')} />
        <QuickActions onBookAppointment={() => setActiveModal('appointment')} onLogSymptoms={() => setActiveModal('symptoms')} onRequestPrescription={() => setActiveModal('prescription')} onEmergency={() => setActiveModal('emergency')} />
      </div>

      <AppointmentWizardModal 
        isOpen={activeModal === 'appointment'}
        theme={theme}
        isDark={isDark} 
        bookingStep={bookingStep} 
        bookingData={bookingData} 
        locationSearch={locationSearch} 
        hospitalSearch={hospitalSearch} 
        setBookingData={setBookingData} 
        setBookingStep={setBookingStep} 
        setLocationSearch={setLocationSearch} 
        setHospitalSearch={setHospitalSearch} 
        onBack={handleBookingBack} 
        onBook={handleBookAppointment} 
        onReset={resetBooking} 
        onClose={() => setActiveModal(null)} 
      />

      <AllAppointmentsModal 
        isOpen={activeModal === 'all-appointments'}
        theme={theme}
        isDark={isDark} 
        appointmentTab={appointmentTab} 
        setAppointmentTab={setAppointmentTab} 
        appointments={appointments} 
        onClose={() => setActiveModal(null)} 
      />

      <SymptomsModal 
        isOpen={activeModal === 'symptoms'}
        theme={theme}
        isDark={isDark} 
        symptomForm={symptomForm} 
        setSymptomForm={setSymptomForm} 
        onClose={() => setActiveModal(null)} 
      />

      <PrescriptionModal 
        isOpen={activeModal === 'prescription'}
        theme={theme}
        isDark={isDark} 
        rxForm={rxForm} 
        setRxForm={setRxForm} 
        onClose={() => setActiveModal(null)} 
      />

      <EditVitalModal 
        isOpen={activeModal === 'edit-vital'}
        theme={theme}
        isDark={isDark} 
        editingVital={editingVital} 
        tempVitalValue={tempVitalValue} 
        setTempVitalValue={setTempVitalValue} 
        onSave={handleSaveVital} 
        onClose={() => setActiveModal(null)} 
      />

      <HistoryModal 
        isOpen={activeModal === 'view-history'}
        theme={theme}
        isDark={isDark} 
        viewingHistoryKey={viewingHistoryKey} 
        vitalHistory={vitalHistory} 
        editingVital={editingVital} 
        onClose={() => setActiveModal(null)} 
      />

      <EmergencyModal 
        isOpen={activeModal === 'emergency'}
        isDark={isDark} 
        onClose={() => setActiveModal(null)} 
      />

      <AIChatSupport theme={theme} />
    </div>
  );
};

export default PatientDashboard;