import React, { useState, useEffect, useCallback } from 'react';
import { Mic, MicOff, Calendar, Activity, ChevronLeft, Calendar as CalendarIcon } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from '../services/firebase';
import { Theme, Medication, Diagnosis, ExtendedPatient, ScheduleViewType, ScheduleEvent, EventType } from '../types';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { PrescribeModal } from './modals/PrescribeModal';
import { DiagnosisModal } from './modals/DiagnosisModal';
import { NoteModal } from './modals/NoteModal';
import { SymptomsModal } from './modals/patient/SymptomsModal';
import { AddPatientModal } from './modals/AddPatientModal';
import { AddEventModal } from './modals/AddEventModal';
import { ScheduleView } from './ScheduleView';
import { PatientTable } from './PatientTable';
import { PatientDetailsView } from './PatientDetailsView';
import { getTodayString, formatInputDate } from '../utils/dateUtils';
import { generateMockPatients, generateMockSchedule } from '../utils/mockData';

interface DoctorDashboardProps {
  user: User;
  theme: Theme;
}

type ViewState = 'dashboard' | 'all-patients' | 'critical-patients' | 'patient-details' | 'schedule';

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ user, theme }) => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [scheduleView, setScheduleView] = useState<ScheduleViewType>('daily'); 
  const [selectedPatient, setSelectedPatient] = useState<ExtendedPatient | null>(null);
  const [patients, setPatients] = useState<ExtendedPatient[]>([]);
  const [schedule, setSchedule] = useState<ScheduleEvent[]>([]);
  const [doctorName, setDoctorName] = useState<string>('Doctor');

  // Modal States
  const [showPrescribeModal, setShowPrescribeModal] = useState(false);
  const [showDiagnosisModal, setShowDiagnosisModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showSymptomsModal, setShowSymptomsModal] = useState(false);
  const [showAddPatientModal, setShowAddPatientModal] = useState(false);
  const [showAddEventModal, setShowAddEventModal] = useState(false);
  
  const [noteContent, setNoteContent] = useState('');
  const [symptomForm, setSymptomForm] = useState({ description: '', severity: '5', duration: '' });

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
            const firstName = userDocSnap.data()?.fullName?.split(' ')[0] || 'Doctor';
            setDoctorName(firstName.charAt(0).toUpperCase() + firstName.slice(1));
          }
        }
      } catch (e) { console.error(e); }
      setPatients(generateMockPatients());
      setSchedule(generateMockSchedule());
    };
    initializeData();
  }, [user]);

  const handleVoiceInput = useCallback((transcript: string) => {
    const lowerTranscript = transcript.toLowerCase();

    if (lowerTranscript.includes('open schedule') || lowerTranscript.includes('show schedule')) {
      setView('schedule');
      return;
    }
    if (lowerTranscript.includes('show critical') || lowerTranscript.includes('emergencies')) {
      setView('critical-patients');
      return;
    }
    if (lowerTranscript.includes('go home') || lowerTranscript.includes('main dashboard')) {
      setView('dashboard');
      return;
    }
    if (lowerTranscript.includes('open chart for') || lowerTranscript.includes('show patient')) {
      const matchedPatient = patients.find(p => lowerTranscript.includes(p.name.toLowerCase().split(' ')[0]));
      if (matchedPatient) {
        setSelectedPatient(matchedPatient);
        setView('patient-details');
      }
      return;
    }
  }, [patients]);

  const { isListening, startListening } = useVoiceAssistant({ onTranscriptChange: handleVoiceInput });

  const handlePatientClick = (patient: ExtendedPatient) => {
    setSelectedPatient(patient);
    setView('patient-details');
  };

  // --- DATA SAVING HANDLERS ---
  const handleSaveNote = () => {
    if (!selectedPatient || !noteContent.trim()) return;
    const noteEntry: Diagnosis = {
      id: Math.random().toString(36).substr(2, 9),
      condition: 'Clinical Note',
      notes: noteContent,
      date: getTodayString(),
      doctor: `Dr. ${doctorName}`
    };
    const updatedPatient = { ...selectedPatient, diagnoses: [noteEntry, ...(selectedPatient.diagnoses || [])] };
    setSelectedPatient(updatedPatient);
    setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
    setNoteContent('');
    setShowNoteModal(false);
  };

  const handleSaveDiagnosis = (diag: { condition: string; notes: string }) => {
    if (!selectedPatient) return;
    const newDiag: Diagnosis = {
      id: Math.random().toString(36).substr(2, 9),
      condition: diag.condition,
      notes: diag.notes,
      date: getTodayString(),
      doctor: `Dr. ${doctorName}`
    };
    const updatedPatient = { ...selectedPatient, diagnoses: [newDiag, ...(selectedPatient.diagnoses || [])] };
    setSelectedPatient(updatedPatient);
    setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
    setShowDiagnosisModal(false);
  };

  const handleSavePrescription = (med: { name: string; dosage: string; frequency: string }) => {
    if (!selectedPatient) return;
    const newMed: Medication = {
      id: Math.random().toString(36).substr(2, 9),
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      startDate: getTodayString(),
      active: true
    };
    const updatedPatient = { ...selectedPatient, medications: [newMed, ...(selectedPatient.medications || [])] };
    setSelectedPatient(updatedPatient);
    setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
    setShowPrescribeModal(false);
  };

  const handleSaveSymptom = () => {
    if (!selectedPatient || !symptomForm.description.trim()) return;
    const symptomEntry: Diagnosis = {
      id: Math.random().toString(36).substr(2, 9),
      condition: `Symptom: ${symptomForm.description}`,
      notes: `Severity: ${symptomForm.severity}/10. Duration: ${symptomForm.duration}`,
      date: getTodayString(),
      doctor: `Dr. ${doctorName}`
    };
    const updatedPatient = { ...selectedPatient, diagnoses: [symptomEntry, ...(selectedPatient.diagnoses || [])] };
    setSelectedPatient(updatedPatient);
    setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
    setSymptomForm({ description: '', severity: '5', duration: '' });
    setShowSymptomsModal(false);
  };

  // Reusing NoteModal for quick medication administration logging
  const handleAdministerMed = (medName: string) => {
    setNoteContent(`Administered Medication: ${medName}\nDosage Given: `);
    setShowNoteModal(true);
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
      assignedDoctor: eventData.assignedDoctor
    };
    setSchedule(prev => [...prev, newEvent]);
    setShowAddEventModal(false);
  };

  return (
    <div className={`w-full min-h-screen p-6 space-y-6 ${mainBgClass}`}>
      <header className={`flex justify-between items-center p-6 rounded-xl border ${isDark ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-100'}`}>
        <div>
          <h1 className={`text-2xl font-bold ${titleColor}`}>Dr. {doctorName}</h1>
          <p className={subTextColor}>Doctor Dashboard</p>
        </div>
        <div className="flex gap-4 items-center">
          <button onClick={startListening} className={`p-3 rounded-full flex items-center gap-2 ${isListening ? 'bg-red-600 animate-pulse text-white' : 'bg-blue-600/10 text-blue-400'}`}>
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            <span className="hidden md:inline font-medium text-sm">{isListening ? "Listening..." : "Voice Actions"}</span>
          </button>
          <button onClick={() => setView('schedule')} className={`p-2 rounded-lg ${isDark ? 'bg-gray-800 text-blue-400' : 'bg-blue-50 text-blue-600'}`}><Calendar className="w-5 h-5" /></button>
          <button onClick={() => setView('critical-patients')} className={`p-2 rounded-lg ${view === 'critical-patients' ? 'bg-red-500/20 text-red-400' : isDark ? 'bg-gray-800 text-blue-400' : 'bg-blue-50 text-blue-600'}`}><Activity className="w-5 h-5" /></button>
        </div>
      </header>

      {view === 'patient-details' && selectedPatient ? (
        <PatientDetailsView 
          patient={selectedPatient} 
          isDark={isDark} 
          userRole="Doctor" 
          onBack={() => setView('dashboard')} 
          onPrescribe={() => setShowPrescribeModal(true)} 
          onAddDiagnosis={() => setShowDiagnosisModal(true)} 
          onAddNote={() => setShowNoteModal(true)} 
          onLogSymptom={() => setShowSymptomsModal(true)} 
          onAdministerMed={handleAdministerMed} 
          onEditNote={() => {}} 
          onDeleteNote={() => {}} 
        />
      ) : view === 'critical-patients' ? (
        <div className="space-y-4">
          <button onClick={() => setView('dashboard')} className={`flex items-center gap-2 ${subTextColor}`}><ChevronLeft className="w-4 h-4" /> Back</button>
          <PatientTable data={patients.filter(p => p.status === 'Critical')} title="Critical Patients" isDark={isDark} onPatientClick={handlePatientClick} />
        </div>
      ) : view === 'schedule' ? (
        <ScheduleView 
          schedule={schedule} 
          scheduleView={scheduleView} 
          setScheduleView={setScheduleView}
          onBack={() => setView('dashboard')} 
          onAddEvent={() => setShowAddEventModal(true)} 
          isDark={isDark}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div onClick={() => setView('all-patients')} className={`p-6 rounded-xl border cursor-pointer hover:scale-[1.02] transition-transform ${cardBgClass}`}>
                <p className={`text-sm ${subTextColor}`}>Total Patients</p>
                <h3 className={`text-2xl font-bold ${titleColor}`}>{patients.length}</h3>
            </div>
            
            <div onClick={() => setView('schedule')} className={`p-6 rounded-xl border cursor-pointer hover:scale-[1.02] transition-transform border-l-4 border-l-blue-500 ${cardBgClass}`}>
                <p className={`text-sm ${subTextColor}`}>Schedule</p>
                <h3 className={`text-2xl font-bold text-blue-500`}>{schedule.length}</h3>
            </div>

            <div onClick={() => setView('critical-patients')} className={`p-6 rounded-xl border cursor-pointer hover:scale-[1.02] transition-transform border-l-4 border-l-red-500 ${cardBgClass}`}>
                <p className={`text-sm ${subTextColor}`}>Critical Cases</p>
                <h3 className={`text-2xl font-bold ${titleColor}`}>{patients.filter(p => p.status === 'Critical').length}</h3>
            </div>
          </div>
          <PatientTable data={patients.slice(0, 5)} title="Recent Patients" isDark={isDark} onPatientClick={handlePatientClick} />
        </>
      )}

      {/* --- MODALS --- */}
      <PrescribeModal isOpen={showPrescribeModal} onClose={() => setShowPrescribeModal(false)} onSave={handleSavePrescription} theme={theme} />
      <DiagnosisModal isOpen={showDiagnosisModal} onClose={() => setShowDiagnosisModal(false)} onSave={handleSaveDiagnosis} theme={theme} />
      <NoteModal isOpen={showNoteModal} onClose={() => setShowNoteModal(false)} onSave={handleSaveNote} noteContent={noteContent} setNoteContent={setNoteContent} patientName={selectedPatient?.name} theme={theme} />
      <SymptomsModal isOpen={showSymptomsModal} isDark={isDark} theme={theme} symptomForm={symptomForm} setSymptomForm={setSymptomForm} onClose={() => setShowSymptomsModal(false)} onSave={handleSaveSymptom} />
      
      <AddEventModal 
        isOpen={showAddEventModal} 
        theme={theme} 
        onClose={() => setShowAddEventModal(false)} 
        onSave={handleAddEvent} 
        userRole="Doctor"
        defaultDoctor={`Dr. ${doctorName}`}
      />
    </div>
  );
};

export default DoctorDashboard;