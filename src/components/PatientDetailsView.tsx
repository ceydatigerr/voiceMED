import React, { useState } from 'react';
import { ChevronLeft, Activity, ChevronUp, ChevronDown, Plus, StickyNote, Pencil, Trash2, FileText, Syringe, AlertCircle, Heart, Thermometer, Wind, Weight, Ruler, Pill } from 'lucide-react';
import { ExtendedPatient, PatientStat, Diagnosis } from '../types';

interface PatientDetailsViewProps {
  patient: ExtendedPatient;
  isDark: boolean;
  userRole: string; // 'Doctor', 'Nurse', or 'Assistant'
  onBack: () => void;
  onPrescribe: () => void;
  onAddDiagnosis: () => void;
  onAddNote: () => void;
  onLogSymptom: () => void;
  onAdministerMed: (medName: string) => void;
  onEditNote: (note: Diagnosis) => void;
  onDeleteNote: (id: string) => void;
}

export const PatientDetailsView: React.FC<PatientDetailsViewProps> = ({
  patient, isDark, userRole, onBack, onPrescribe, onAddDiagnosis, onAddNote, onLogSymptom, onAdministerMed, onEditNote, onDeleteNote
}) => {
  const [expandedVital, setExpandedVital] = useState<string | null>(null);

  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';

  const isDoctor = userRole === 'Doctor';
  const isNurse = userRole === 'Nurse';

  const groupVitals = (stats: PatientStat[]) => {
    const grouped: Record<string, PatientStat[]> = {};
    stats?.forEach(stat => {
      if (!grouped[stat.label]) grouped[stat.label] = [];
      grouped[stat.label].push(stat);
    });
    return grouped;
  };

  const sortNewestFirst = (a: Diagnosis, b: Diagnosis) => {
    const timeA = new Date(a.date).getTime();
    const timeB = new Date(b.date).getTime();
    if (isNaN(timeA) || isNaN(timeB)) return 0;
    return timeB - timeA;
  };

  const diagnosisHistory = (patient.diagnoses || [])
    .filter(d => d.condition !== 'Clinical Note')
    .sort(sortNewestFirst);

  const clinicalNotes = (patient.diagnoses || [])
    .filter(d => d.condition === 'Clinical Note')
    .sort(sortNewestFirst);
    
  const groupedStats = groupVitals(patient.stats || []);

  return (
    <div className="space-y-6 animate-fade-in relative">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}>
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div>
          <h1 className={`text-2xl font-bold ${titleColor}`}>{patient.name}</h1>
          <p className={subTextColor}>Patient ID: {patient.id} • {patient.dob}</p>
        </div>
        <div className="ml-auto flex gap-3">
          <span className={`px-4 py-2 rounded-full text-sm font-medium ${patient.status === 'Stable' ? (isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700') : patient.status === 'Critical' ? (isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-700') : (isDark ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700')}`}>
            {patient.status}
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <div className={`p-6 rounded-xl border shadow-sm ${cardBgClass}`}>
            <h3 className={`text-lg font-semibold mb-4 ${titleColor}`}>Latest Vitals</h3>
            <div className="space-y-4">
              {Object.keys(groupedStats).map((label) => {
                const stats = groupedStats[label];
                const latest = stats[0];
                const history = stats.slice(1);
                const isExpanded = expandedVital === label;
                
                let VitalIcon = Activity;
                if (label.includes('Heart')) VitalIcon = Heart;
                else if (label.includes('Pressure')) VitalIcon = Activity;
                else if (label.includes('Oxygen')) VitalIcon = Wind;
                else if (label.includes('Temperature')) VitalIcon = Thermometer;
                else if (label.includes('Weight')) VitalIcon = Weight;
                else if (label.includes('Height')) VitalIcon = Ruler;

                return (
                  <div key={label} className={`rounded-lg transition-all ${isDark ? 'bg-gray-800/50' : 'bg-gray-50'}`}>
                    <div className="p-4 flex justify-between items-center cursor-pointer" onClick={() => setExpandedVital(isExpanded ? null : label)}>
                      <div>
                        <p className={`text-xs ${subTextColor}`}>{latest.label}</p>
                        <p className={`text-xl font-bold ${titleColor}`}>{latest.value} <span className="text-sm font-normal text-gray-500">{latest.unit}</span></p>
                        <p className={`text-[10px] ${subTextColor} mt-1`}>{latest.date}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <VitalIcon className={`w-5 h-5 ${latest.status === 'Critical' ? 'text-red-500' : latest.status === 'Warning' ? 'text-orange-500' : 'text-green-500'}`} />
                        {history.length > 0 && (isExpanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          
          <div className={`p-6 rounded-xl border shadow-sm ${cardBgClass}`}>
            <h3 className={`text-lg font-semibold mb-4 ${titleColor}`}>Information</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-gray-800 pb-2"><span className={subTextColor}>Date of Birth</span><span className={titleColor}>{patient.dob}</span></div>
              <div className="flex justify-between border-b border-gray-800 pb-2"><span className={subTextColor}>Gender</span><span className={titleColor}>{patient.gender}</span></div>
              <div className="flex justify-between border-b border-gray-800 pb-2"><span className={subTextColor}>Blood Type</span><span className={titleColor}>{patient.bloodType}</span></div>
            </div>
          </div>
        </div>
        
        <div className="lg:col-span-2 space-y-6">
          <div className={`p-6 rounded-xl border shadow-sm ${cardBgClass}`}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <Pill className="w-5 h-5 text-blue-500" />
                <h3 className={`text-lg font-semibold ${titleColor}`}>Medications & Schedule</h3>
              </div>
              {isDoctor && (
                <button onClick={onPrescribe} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDark ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-blue-100 hover:bg-blue-200 text-blue-700'}`}>
                  <Plus className="w-4 h-4" /> Prescribe
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {patient.medications?.map((med) => (
                <div key={med.id} className={`p-4 rounded-lg border relative flex flex-col justify-between ${isDark ? 'border-gray-700 bg-gray-900/30' : 'border-gray-200 bg-white'}`}>
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className={`font-semibold ${titleColor}`}>{med.name}</h4>
                      {med.active ? <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded">Active</span> : <span className="text-xs bg-gray-700 text-gray-400 px-2 py-0.5 rounded">Past</span>}
                    </div>
                    <p className={`text-sm ${subTextColor} mb-1`}>{med.dosage} • {med.frequency}</p>
                  </div>
                  
                  {/* BOTH Doctors and Nurses see the Administer Button */}
                  {(isNurse || isDoctor) && med.active && (
                    <button 
                      onClick={() => onAdministerMed(med.name)} 
                      className={`mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-md text-sm font-semibold transition-colors ${isDark ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30' : 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'}`}
                    >
                      <Syringe className="w-4 h-4" /> Log Administration
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className={`p-6 rounded-xl border shadow-sm ${cardBgClass}`}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-yellow-500" />
                <h3 className={`text-lg font-semibold ${titleColor}`}>Clinical Notes (Recent First)</h3>
              </div>
              <button onClick={onAddNote} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDark ? 'bg-yellow-600/20 hover:bg-yellow-600/30 text-yellow-500' : 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'}`}>
                <Plus className="w-4 h-4" /> Add Note
              </button>
            </div>
            <div className="space-y-4">
              {clinicalNotes.length > 0 ? clinicalNotes.map((note) => (
                <div key={note.id} className={`p-4 rounded-lg border ${isDark ? 'border-gray-800 bg-gray-900/50' : 'border-gray-200 bg-gray-50'}`}>
                  <p className={`text-sm ${titleColor} whitespace-pre-wrap`}>{note.notes}</p>
                  <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-700/50">
                    <div className="flex items-center gap-2">
                       <span className={`text-xs ${subTextColor}`}>{note.doctor}</span>
                       <span className={`text-xs font-mono ${subTextColor}`}>• {note.date}</span>
                    </div>
                  </div>
                </div>
              )) : <p className={`text-sm ${subTextColor} italic`}>No clinical notes yet.</p>}
            </div>
          </div>

          <div className={`p-6 rounded-xl border shadow-sm ${cardBgClass}`}>
             <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <h3 className={`text-lg font-semibold ${titleColor}`}>Symptom Log</h3>
              </div>
              <button onClick={onLogSymptom} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDark ? 'bg-red-500/20 hover:bg-red-500/30 text-red-400' : 'bg-red-100 hover:bg-red-200 text-red-700'}`}>
                <Plus className="w-4 h-4" /> Log Symptom
              </button>
            </div>
            <p className={`text-sm ${subTextColor} italic`}>Recent symptoms will appear in the Diagnosis History.</p>
          </div>
          
          <div className={`p-6 rounded-xl border shadow-sm ${cardBgClass}`}>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-orange-500" />
                <h3 className={`text-lg font-semibold ${titleColor}`}>Diagnosis & Symptom History (Recent First)</h3>
              </div>
              {isDoctor && (
                <button onClick={onAddDiagnosis} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${isDark ? 'bg-orange-600 hover:bg-orange-500 text-white' : 'bg-orange-100 hover:bg-orange-200 text-orange-700'}`}>
                  <Plus className="w-4 h-4" /> Add Diagnosis
                </button>
              )}
            </div>
            <div className="relative border-l border-gray-700 ml-3 space-y-8">
              {diagnosisHistory.length > 0 ? diagnosisHistory.map((diag) => (
                <div key={diag.id} className="relative pl-8">
                  <div className={`absolute -left-1.5 top-1.5 w-3 h-3 rounded-full ${isDark ? 'bg-orange-500' : 'bg-orange-400'}`} />
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start">
                    <div>
                      <h4 className={`text-base font-semibold ${titleColor}`}>{diag.condition}</h4>
                      <p className={`text-sm mt-1 ${subTextColor}`}>{diag.notes}</p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                        <span className="bg-gray-800 px-2 py-1 rounded">{diag.doctor.includes('Dr.') ? '' : 'Logged by '}{diag.doctor}</span>
                      </div>
                    </div>
                    <span className={`text-sm font-mono mt-2 sm:mt-0 ${subTextColor}`}>{diag.date}</span>
                  </div>
                </div>
              )) : <p className={`text-sm ${subTextColor} italic pl-8`}>No diagnosis history available.</p>}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};