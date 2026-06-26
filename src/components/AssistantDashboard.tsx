import React, { useState, useEffect } from 'react';
import { Calendar as CalendarIcon, Users, ScanLine, Clock, Mic, MicOff, Filter } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from '../services/firebase';
import { Theme, ExtendedPatient, ScheduleEvent, ScheduleViewType, EventType } from '../types';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { PatientTable } from './PatientTable';
import { PatientDetailsView } from './PatientDetailsView';
import { ScheduleView } from './ScheduleView';
import { BarcodeScannerModal } from './modals/BarcodeScannerModal';
import { AddPatientModal } from './modals/AddPatientModal';
import { AddEventModal } from './modals/AddEventModal';
import { generateMockPatients, generateMockSchedule } from '../utils/mockData';

interface AssistantDashboardProps {
  user: User;
  theme: Theme;
}

type ViewState = 'dashboard' | 'patient-details' | 'schedule';

// Mock list of doctors for the assistant to manage
const CLINIC_DOCTORS = ['Dr. Smith', 'Dr. Johnson', 'Dr. Lee', 'Dr. Davis'];

const AssistantDashboard: React.FC<AssistantDashboardProps> = ({ user, theme }) => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [scheduleView, setScheduleView] = useState<ScheduleViewType>('daily');
  const [selectedPatient, setSelectedPatient] = useState<ExtendedPatient | null>(null);
  const [patients, setPatients] = useState<ExtendedPatient[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEvent[]>([]);
  const [assistantName, setAssistantName] = useState<string>('Assistant');
  
  // Doctor Filter State
  const [selectedDoctorFilter, setSelectedDoctorFilter] = useState<string>('All');
  
  const [showScanner, setShowScanner] = useState(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);

  const isDark = theme === 'dark';
  const mainBgClass = isDark ? 'bg-[#0a0a0a]' : 'bg-gray-50';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';

  useEffect(() => {
    const initializeData = async () => {
      try {
        if (user?.uid) {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const firstName = userDocSnap.data()?.fullName?.split(' ')[0] || 'Assistant';
            setAssistantName(firstName.charAt(0).toUpperCase() + firstName.slice(1));
          }
        }
      } catch (e) { console.error(e); }
      setPatients(generateMockPatients());
      
      // Inject random doctors into the mock schedule for testing
      const mockedSchedule = generateMockSchedule().map((ev, i) => ({
        ...ev,
        assignedDoctor: CLINIC_DOCTORS[i % CLINIC_DOCTORS.length]
      }));
      setSchedule(mockedSchedule);
    };
    initializeData();
  }, [user]);

  const { isListening, startListening } = useVoiceAssistant({ 
    onCommand: (transcript) => console.log("Assistant Voice Command:", transcript) 
  });

  const handlePatientClick = (patient: ExtendedPatient) => {
    setSelectedPatient(patient);
    setView('patient-details');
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

  const handleAddPatient = (patientData: any) => {
    const newPatient: ExtendedPatient = {
      id: `PT-${Math.floor(Math.random() * 10000)}`,
      name: patientData.name,
      dob: patientData.dob,
      age: calculateAge(patientData.dob),
      gender: patientData.gender,
      bloodType: patientData.bloodType,
      status: 'Stable',
      lastVisit: 'Today',
      stats: [], medications: [], diagnoses: []
    };
    setPatients(prev => [newPatient, ...prev]);
    setShowAddPatientModal(false);
  };

  const handleAddEvent = (eventData: any) => {
    const [year, month, day] = eventData.date.split('-');
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    const newEvent: ScheduleEvent = {
      id: `EV-${Math.floor(Math.random() * 10000)}`,
      title: eventData.title,
      type: eventData.type as EventType,
      date: dateObj.getDate(),
      day: days[dateObj.getDay()],
      startTime: eventData.startTime,
      endTime: eventData.endTime,
      status: 'Upcoming',
      patientName: eventData.patientName,
      assignedDoctor: eventData.assignedDoctor // Assistant assigned doctor
    };
    setSchedule(prev => [...prev, newEvent]);
    setShowAddEventModal(false);
  };

  // Filter schedule based on selected doctor
  const displayedSchedule = selectedDoctorFilter === 'All' 
    ? schedule 
    : schedule.filter(ev => ev.assignedDoctor === selectedDoctorFilter);

  const renderContent = () => {
    if (view === 'patient-details' && selectedPatient) {
      return (
        <PatientDetailsView 
          patient={selectedPatient} isDark={isDark} userRole="Assistant"
          onBack={() => setView('dashboard')} onPrescribe={() => {}} onAddDiagnosis={() => {}} 
          onAddNote={() => {}} onLogSymptom={() => {}} onAdministerMed={() => {}} 
          onEditNote={() => {}} onDeleteNote={() => {}} 
        />
      );
    }
    if (view === 'schedule') {
      return (
        <ScheduleView 
          schedule={displayedSchedule} scheduleView={scheduleView} setScheduleView={setScheduleView}
          onBack={() => setView('dashboard')} onAddEvent={() => setShowAddEventModal(true)} isDark={isDark}
        />
      );
    }
    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
          <div onClick={() => setView('schedule')} className={`p-6 rounded-xl border flex items-center justify-between cursor-pointer transition-transform hover:scale-[1.02] ${cardBgClass}`}>
            <div>
              <p className={`text-sm ${subTextColor}`}>Schedule</p>
              <h3 className={`text-2xl font-bold ${titleColor}`}>{schedule.length}</h3>
            </div>
            <CalendarIcon className="w-8 h-8 text-blue-500 opacity-80" />
          </div>
          <div className={`p-6 rounded-xl border flex items-center justify-between ${cardBgClass}`}>
            <div>
              <p className={`text-sm ${subTextColor}`}>Checked In</p>
              <h3 className={`text-2xl font-bold ${titleColor}`}>{patients.length}</h3>
            </div>
            <Users className="w-8 h-8 text-green-500 opacity-80" />
          </div>
          <div className={`p-6 rounded-xl border flex items-center justify-between ${cardBgClass}`}>
            <div>
              <p className={`text-sm ${subTextColor}`}>Pending Vitals</p>
              <h3 className={`text-2xl font-bold ${titleColor}`}>4</h3>
            </div>
            <Clock className="w-8 h-8 text-orange-500 opacity-80" />
          </div>
        </div>
        
        <div className="animate-fade-in">
          <PatientTable 
            data={patients} title="Check-In Queue" isDark={isDark} onPatientClick={handlePatientClick}
            showAddButton={true} onAddPatient={() => setShowAddPatientModal(true)} 
          />
        </div>
      </>
    );
  };

  return (
    <div className={`w-full min-h-screen p-6 space-y-6 ${mainBgClass}`}>
      <header className={`flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-6 rounded-xl border ${isDark ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-100'}`}>
        <div>
          <h1 className={`text-2xl font-bold ${titleColor}`}>{assistantName}</h1>
          <p className={subTextColor}>Medical Assistant / Triage</p>
        </div>
        <div className="flex gap-4 items-center w-full md:w-auto">
          
          {/* DOCTOR FILTER (Only visible in Schedule View) */}
          {view === 'schedule' && (
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${isDark ? 'bg-[#121212] border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
              <Filter className="w-4 h-4 text-gray-500" />
              <select 
                value={selectedDoctorFilter}
                onChange={(e) => setSelectedDoctorFilter(e.target.value)}
                className={`bg-transparent outline-none text-sm font-medium ${isDark ? 'text-white' : 'text-black'}`}
              >
                <option value="All">All Doctors</option>
                {CLINIC_DOCTORS.map(doc => (
                  <option key={doc} value={doc}>{doc}</option>
                ))}
              </select>
            </div>
          )}

          <button onClick={() => setView('schedule')} className={`p-2 rounded-lg transition-colors ${isDark ? 'bg-gray-800 text-blue-400 hover:bg-gray-700' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}`} title="Manage Doctor's Schedule">
            <CalendarIcon className="w-6 h-6" />
          </button>
          <button onClick={() => setShowScanner(true)} className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-semibold transition-colors">
            <ScanLine className="w-5 h-5" />
            <span className="hidden md:inline">Scan Patient</span>
          </button>
        </div>
      </header>

      {renderContent()}

      <BarcodeScannerModal isOpen={showScanner} theme={theme} onClose={() => setShowScanner(false)} onScanSuccess={() => {}} />
      <AddPatientModal isOpen={showAddPatientModal} theme={theme} onClose={() => setShowAddPatientModal(false)} onSave={handleAddPatient} />
      
      {/* Passing Assistant Role and Doctor List to Modal */}
      <AddEventModal 
        isOpen={showAddEventModal} 
        theme={theme} 
        onClose={() => setShowAddEventModal(false)} 
        onSave={handleAddEvent} 
        userRole="Assistant"
        doctorsList={CLINIC_DOCTORS}
        defaultDoctor={selectedDoctorFilter !== 'All' ? selectedDoctorFilter : CLINIC_DOCTORS[0]}
      />
    </div>
  );
};

export default AssistantDashboard;