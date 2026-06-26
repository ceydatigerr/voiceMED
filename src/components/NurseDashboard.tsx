import React, { useState, useEffect } from 'react';
import { Mic, MicOff, ScanLine, Bell, ChevronLeft, Syringe, AlertCircle, X } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db } from '../services/firebase';
import { Theme, ExtendedPatient, Diagnosis } from '../types';
import { useVoiceAssistant } from '../hooks/useVoiceAssistant';
import { PatientTable } from './PatientTable';
import { PatientDetailsView } from './PatientDetailsView';
import { BarcodeScannerModal } from './modals/BarcodeScannerModal';
import { NoteModal } from './modals/NoteModal';
import { generateMockPatients } from '../utils/mockData';
import { getTodayString } from '../utils/dateUtils';

interface NurseDashboardProps {
  user: User;
  theme: Theme;
}

type ViewState = 'dashboard' | 'all-patients' | 'critical-patients' | 'pending-meds' | 'patient-details';

const NurseDashboard: React.FC<NurseDashboardProps> = ({ user, theme }) => {
  const [view, setView] = useState<ViewState>('dashboard');
  const [selectedPatient, setSelectedPatient] = useState<ExtendedPatient | null>(null);
  const [patients, setPatients] = useState<ExtendedPatient[]>([]);
  const [nurseName, setNurseName] = useState<string>('Nurse');
  
  // Modal States
  const [showScanner, setShowScanner] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteContent, setNoteContent] = useState('');

  // Logging States
  const [showSymptomModal, setShowSymptomModal] = useState(false);
  const [symptomName, setSymptomName] = useState('');
  const [symptomSeverity, setSymptomSeverity] = useState('5');
  
  const [showMedModal, setShowMedModal] = useState(false);
  const [selectedMedToAdminister, setSelectedMedToAdminister] = useState('');
  const [medDosage, setMedDosage] = useState('');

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
            const firstName = userDocSnap.data()?.fullName?.split(' ')[0] || 'Nurse';
            setNurseName(firstName.charAt(0).toUpperCase() + firstName.slice(1));
          }
        }
      } catch (e) { console.error(e); }
      setPatients(generateMockPatients());
    };
    initializeData();
  }, [user]);

  const { isListening, startListening } = useVoiceAssistant({ 
    onCommand: (transcript) => console.log("Nurse Voice Command:", transcript) 
  });

  const handlePatientClick = (patient: ExtendedPatient) => {
    setSelectedPatient(patient);
    setView('patient-details');
  };

  const handleScanSuccess = (patientId: string) => {
    setShowScanner(false);
    const found = patients.find(p => p.id === patientId) || patients[0]; 
    if (found) {
      setSelectedPatient(found);
      setView('patient-details');
    }
  };

  const updatePatientRecord = (newEntry: Diagnosis) => {
    if (!selectedPatient) return;
    const updatedPatient = { ...selectedPatient, diagnoses: [newEntry, ...(selectedPatient.diagnoses || [])] };
    setSelectedPatient(updatedPatient);
    setPatients(prev => prev.map(p => p.id === updatedPatient.id ? updatedPatient : p));
  };

  const handleSaveNote = () => {
    if (!noteContent.trim()) return;
    updatePatientRecord({
      id: Math.random().toString(36).substr(2, 9),
      condition: 'Clinical Note',
      notes: noteContent,
      date: getTodayString(),
      doctor: `Nurse ${nurseName}`
    });
    setNoteContent('');
    setShowNoteModal(false);
  };

  const handleSaveSymptom = () => {
    if (!symptomName.trim()) return;
    updatePatientRecord({
      id: Math.random().toString(36).substr(2, 9),
      condition: `Symptom: ${symptomName}`,
      notes: `Severity: ${symptomSeverity}/10`,
      date: getTodayString(),
      doctor: `Nurse ${nurseName}`
    });
    setSymptomName('');
    setSymptomSeverity('5');
    setShowSymptomModal(false);
  };

  const handleSaveMedAdmin = () => {
    if (!medDosage.trim()) return;
    updatePatientRecord({
      id: Math.random().toString(36).substr(2, 9),
      condition: 'Clinical Note',
      notes: `✅ Administered: ${selectedMedToAdminister}\nDosage Given: ${medDosage}`,
      date: getTodayString(),
      doctor: `Nurse ${nurseName}`
    });
    setMedDosage('');
    setShowMedModal(false);
  };

  return (
    <div className={`w-full min-h-screen p-6 space-y-6 ${mainBgClass}`}>
      <header className={`flex justify-between items-center p-6 rounded-xl border ${isDark ? 'bg-[#0a0a0a] border-gray-800' : 'bg-white border-gray-100'}`}>
        <div>
          <h1 className={`text-2xl font-bold ${titleColor}`}>{nurseName} (RN)</h1>
          <p className={subTextColor}>Nursing Station Dashboard</p>
        </div>
        <div className="flex gap-4 items-center">
          <button className={`p-3 rounded-full relative transition-colors ${isDark ? 'bg-gray-800 text-gray-300 hover:text-white' : 'bg-gray-100 text-gray-600 hover:text-black'}`}>
            <Bell className="w-5 h-5" />
            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-white dark:border-[#0a0a0a] rounded-full animate-pulse"></span>
          </button>
          <button onClick={() => setShowScanner(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold transition-colors">
            <ScanLine className="w-5 h-5" />
            <span className="hidden md:inline">Scan Chart</span>
          </button>
          <button onClick={startListening} className={`p-3 rounded-full flex items-center gap-2 transition-colors ${isListening ? 'bg-red-600 animate-pulse text-white' : 'bg-blue-600/10 text-blue-400 hover:bg-blue-600/20'}`}>
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* VIEW ROUTING */}
      {view === 'patient-details' && selectedPatient ? (
        <PatientDetailsView 
          patient={selectedPatient} 
          isDark={isDark} 
          userRole="Nurse"
          onBack={() => setView('dashboard')} 
          onPrescribe={() => {}} 
          onAddDiagnosis={() => {}} 
          onAddNote={() => setShowNoteModal(true)} 
          onLogSymptom={() => setShowSymptomModal(true)} 
          onAdministerMed={(medName: string) => { setSelectedMedToAdminister(medName); setShowMedModal(true); }}
          onEditNote={() => {}} 
          onDeleteNote={() => {}} 
        />
      ) : view === 'critical-patients' ? (
        <div className="space-y-4 animate-fade-in">
          <button onClick={() => setView('dashboard')} className={`flex items-center gap-2 font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}>
            <ChevronLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <PatientTable data={patients.filter(p => p.status === 'Critical')} title="Critical Patients (Immediate Attention)" isDark={isDark} onPatientClick={handlePatientClick} />
        </div>
      ) : view === 'pending-meds' ? (
        <div className="space-y-4 animate-fade-in">
          <button onClick={() => setView('dashboard')} className={`flex items-center gap-2 font-medium transition-colors ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}>
            <ChevronLeft className="w-5 h-5" /> Back to Dashboard
          </button>
          <div className={`p-6 rounded-xl border shadow-sm ${cardBgClass}`}>
            <h2 className={`text-lg font-semibold mb-6 ${titleColor}`}>Pending Medications Schedule</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {patients.map(p => 
                p.medications?.filter(m => m.active).map((med, idx) => (
                  <div key={`${p.id}-${idx}`} className={`p-5 rounded-lg border flex flex-col justify-between transition-colors ${isDark ? 'bg-[#1c1c1e] border-gray-800' : 'bg-white border-gray-200'}`}>
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className={`font-bold text-lg ${titleColor}`}>{p.name}</h4>
                        <p className={`text-sm ${subTextColor}`}>Patient ID: {p.id} • Ward 4</p>
                      </div>
                      <span className="text-xs font-bold bg-blue-500/20 text-blue-500 px-3 py-1 rounded-full">{med.frequency}</span>
                    </div>
                    <div className={`p-3 rounded-md mb-4 ${isDark ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                      <p className={`font-semibold ${titleColor}`}>{med.name}</p>
                      <p className={`text-sm ${subTextColor}`}>Dose: {med.dosage}</p>
                    </div>
                    <button 
                      onClick={() => { setSelectedPatient(p); setSelectedMedToAdminister(med.name); setShowMedModal(true); }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                    >
                      <Syringe className="w-4 h-4" /> Log Administration
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div onClick={() => setView('all-patients')} className={`p-6 rounded-xl border cursor-pointer transition-transform hover:scale-[1.02] ${cardBgClass}`}>
                <p className={`text-sm ${subTextColor}`}>My Assigned Patients</p>
                <h3 className={`text-3xl font-bold mt-2 ${titleColor}`}>{patients.length}</h3>
            </div>
            <div onClick={() => setView('pending-meds')} className={`p-6 rounded-xl border cursor-pointer transition-transform hover:scale-[1.02] border-l-4 border-l-blue-500 ${cardBgClass}`}>
                <p className={`text-sm ${subTextColor}`}>Meds to Administer</p>
                <h3 className="text-3xl font-bold mt-2 text-blue-500">
                  {patients.reduce((acc, p) => acc + (p.medications?.filter(m => m.active).length || 0), 0)} Pending
                </h3>
            </div>
            <div onClick={() => setView('critical-patients')} className={`p-6 rounded-xl border cursor-pointer transition-transform hover:scale-[1.02] border-l-4 border-l-red-500 ${cardBgClass}`}>
                <p className={`text-sm ${subTextColor}`}>Needs Immediate Attention</p>
                <h3 className={`text-3xl font-bold mt-2 ${titleColor}`}>{patients.filter(p => p.status === 'Critical').length}</h3>
            </div>
          </div>
          <PatientTable data={patients} title="Ward Overview" isDark={isDark} onPatientClick={handlePatientClick} />
        </>
      )}

      {/* External Modals */}
      <BarcodeScannerModal isOpen={showScanner} theme={theme} onClose={() => setShowScanner(false)} onScanSuccess={handleScanSuccess} />
      <NoteModal isOpen={showNoteModal} onClose={() => setShowNoteModal(false)} onSave={handleSaveNote} noteContent={noteContent} setNoteContent={setNoteContent} patientName={selectedPatient?.name} theme={theme} />

      {/* Inline Symptom Modal */}
      {showSymptomModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl shadow-xl overflow-hidden ${isDark ? 'bg-[#1c1c1e] border border-gray-800' : 'bg-white'}`}>
            <div className={`flex justify-between items-center p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
              <h3 className={`font-semibold flex items-center gap-2 ${titleColor}`}><AlertCircle className="w-5 h-5 text-red-500" /> Log Symptom</h3>
              <button onClick={() => setShowSymptomModal(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-1 ${subTextColor}`}>Symptom Description</label>
                <input type="text" value={symptomName} onChange={e => setSymptomName(e.target.value)} placeholder="e.g., Shortness of breath, Nausea" className={`w-full p-3 rounded-lg border outline-none ${isDark ? 'bg-[#2c2c2e] border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`} />
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${subTextColor}`}>Severity (1-10): <span className="text-blue-500 font-bold">{symptomSeverity}</span></label>
                <input type="range" min="1" max="10" value={symptomSeverity} onChange={e => setSymptomSeverity(e.target.value)} className="w-full accent-blue-500" />
              </div>
              <button onClick={handleSaveSymptom} className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-colors">Save Symptom</button>
            </div>
          </div>
        </div>
      )}

      {/* Inline Administer Med Modal */}
      {showMedModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md rounded-2xl shadow-xl overflow-hidden ${isDark ? 'bg-[#1c1c1e] border border-gray-800' : 'bg-white'}`}>
            <div className={`flex justify-between items-center p-4 border-b ${isDark ? 'border-gray-800' : 'border-gray-200'}`}>
              <h3 className={`font-semibold flex items-center gap-2 ${titleColor}`}><Syringe className="w-5 h-5 text-emerald-500" /> Administer Medication</h3>
              <button onClick={() => setShowMedModal(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className={`p-4 rounded-lg border ${isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                <p className={`text-sm ${subTextColor}`}>Patient</p>
                <p className={`font-bold ${titleColor}`}>{selectedPatient?.name}</p>
                <p className={`text-sm mt-2 ${subTextColor}`}>Medication</p>
                <p className={`font-bold text-emerald-500`}>{selectedMedToAdminister}</p>
              </div>
              <div>
                <label className={`block text-sm font-medium mb-1 ${subTextColor}`}>Confirm Dosage Given</label>
                <input type="text" value={medDosage} onChange={e => setMedDosage(e.target.value)} placeholder="e.g., 1 Pill, 50mg IV" className={`w-full p-3 rounded-lg border outline-none ${isDark ? 'bg-[#2c2c2e] border-gray-700 text-white focus:border-emerald-500' : 'bg-white border-gray-200 focus:border-emerald-500'}`} />
              </div>
              <button onClick={handleSaveMedAdmin} className="w-full py-3 mt-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-colors">Confirm & Log</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default NurseDashboard;