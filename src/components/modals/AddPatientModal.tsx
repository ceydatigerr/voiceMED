import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Theme } from '../../types';

interface AddPatientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (patient: { name: string; dob: string; gender: string; bloodType: string; status: string; assignedDoctor: string }) => void;
  theme: Theme;
}

export const AddPatientModal: React.FC<AddPatientModalProps> = ({ isOpen, onClose, onSave, theme }) => {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [bloodType, setBloodType] = useState('');
  const [status, setStatus] = useState('Stable');
  const [assignedDoctor, setAssignedDoctor] = useState('Dr. Smith'); // <-- NEW STATE

  if (!isOpen) return null;

  const isDark = theme === 'dark';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const inputClass = `w-full p-2 rounded-lg border outline-none focus:ring-2 ${isDark ? 'bg-gray-900 border-gray-700 text-white focus:ring-blue-600' : 'bg-white border-gray-300'}`;

  const handleSave = () => {
    if (!name) return;
    onSave({ name, dob, gender, bloodType, status, assignedDoctor }); // <-- PASSED TO SAVE
    // Reset state
    setName('');
    setDob('');
    setGender('Male');
    setBloodType('');
    setStatus('Stable');
    setAssignedDoctor('Dr. Smith');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className={`w-full max-w-md p-6 rounded-xl shadow-2xl border ${cardBgClass}`}>
        <div className="flex justify-between items-center mb-6">
          <h3 className={`text-xl font-bold ${titleColor}`}>Add New Patient</h3>
          <button onClick={onClose} className={`p-1 rounded hover:bg-gray-700 ${subTextColor}`}>
            <X className="w-5 h-5"/>
          </button>
        </div>
        <div className="space-y-4">
          
          {/* NEW DOCTOR SELECTION FIELD */}
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Assign to Doctor</label>
            <select value={assignedDoctor} onChange={(e) => setAssignedDoctor(e.target.value)} className={inputClass}>
              <option value="Dr. Smith">Dr. Smith (Cardiology)</option>
              <option value="Dr. Johnson">Dr. Johnson (Neurology)</option>
              <option value="Dr. Williams">Dr. Williams (General)</option>
            </select>
          </div>

          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} placeholder="e.g. John Doe"/>
          </div>
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Date of Birth</label>
            <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} className={inputClass}/>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm mb-1 ${subTextColor}`}>Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className={inputClass}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className={`block text-sm mb-1 ${subTextColor}`}>Blood Type</label>
              <input type="text" value={bloodType} onChange={(e) => setBloodType(e.target.value)} className={inputClass} placeholder="e.g. O+"/>
            </div>
          </div>
          <div>
            <label className={`block text-sm mb-1 ${subTextColor}`}>Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
              <option>Stable</option>
              <option>Critical</option>
              <option>Recovering</option>
            </select>
          </div>
          <button onClick={handleSave} className="w-full py-2 mt-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors">
            Add Patient
          </button>
        </div>
      </div>
    </div>
  );
};