import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Theme } from '../../types';

interface AddEventModalProps {
  isOpen: boolean;
  theme: Theme;
  onClose: () => void;
  onSave: (eventData: any) => void;
  userRole?: 'Doctor' | 'Assistant';
  defaultDoctor?: string;
  doctorsList?: string[];
}

export const AddEventModal: React.FC<AddEventModalProps> = ({ 
  isOpen, theme, onClose, onSave, userRole = 'Doctor', defaultDoctor = '', doctorsList = [] 
}) => {
  const isDark = theme === 'dark';
  
  const [title, setTitle] = useState('');
  const [patientName, setPatientName] = useState('');
  const [type, setType] = useState('Consultation');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [assignedDoctor, setAssignedDoctor] = useState(defaultDoctor);

  // Set the assigned doctor ONLY when the modal first opens, never while typing
  useEffect(() => {
    if (isOpen && !assignedDoctor) {
      setAssignedDoctor(userRole === 'Doctor' ? defaultDoctor : (doctorsList[0] || ''));
    }
  }, [isOpen, userRole, defaultDoctor, doctorsList, assignedDoctor]);

  if (!isOpen) return null;

  // Manual reset function - only fires when YOU click a button
  const resetForm = () => {
    setTitle('');
    setPatientName('');
    setType('Consultation');
    setDate('');
    setStartTime('');
    setEndTime('');
    setAssignedDoctor(userRole === 'Doctor' ? defaultDoctor : (doctorsList[0] || ''));
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      title,
      patientName,
      type,
      date,
      startTime,
      endTime,
      assignedDoctor: userRole === 'Doctor' ? defaultDoctor : assignedDoctor
    });
    resetForm();
  };

  const inputClass = `w-full p-3 rounded-xl border outline-none transition-colors ${
    isDark 
    ? 'bg-[#121212] border-gray-800 text-white focus:border-blue-500' 
    : 'bg-gray-50 border-gray-200 text-black focus:border-blue-500'
  }`;

  const labelClass = `block text-sm font-semibold mb-2 ${isDark ? 'text-gray-400' : 'text-gray-600'}`;

  // If the event is Personal or a Meeting, a patient name might not be required.
  const isPatientOptional = type === 'Meeting' || type === 'Personal';

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className={`w-full max-w-lg rounded-[24px] shadow-2xl overflow-hidden ${isDark ? 'bg-[#1c1c1e]' : 'bg-white'}`}>
        
        <div className={`flex justify-between items-center p-6 border-b ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
          <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>Schedule Event</h3>
          {/* Changed this button to use handleClose */}
          <button type="button" onClick={handleClose} className={`p-2 rounded-full transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {userRole === 'Assistant' && (
            <div>
              <label className={labelClass}>Assign to Doctor</label>
              <select required value={assignedDoctor} onChange={e => setAssignedDoctor(e.target.value)} className={inputClass}>
                {doctorsList.map(doc => (
                  <option key={doc} value={doc}>{doc}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Event Title</label>
              <input required type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Annual Checkup" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>
                Patient Name {isPatientOptional && <span className="text-gray-500 font-normal">(Optional)</span>}
              </label>
              <input 
                required={!isPatientOptional} 
                type="text" 
                value={patientName} 
                onChange={e => setPatientName(e.target.value)} 
                placeholder={isPatientOptional ? "N/A" : "e.g., Jane Doe"} 
                className={inputClass} 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Event Type</label>
              <select value={type} onChange={e => setType(e.target.value)} className={inputClass}>
                <option value="Consultation">Consultation</option>
                <option value="Procedure">Procedure</option>
                <option value="Follow-up">Follow-up</option>
                <option value="Meeting">Meeting</option>
                <option value="Personal">Personal</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Date</label>
              <input required type="date" value={date} onChange={e => setDate(e.target.value)} className={`${inputClass} [color-scheme:dark]`} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Start Time</label>
              <input required type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className={`${inputClass} [color-scheme:dark]`} />
            </div>
            <div>
              <label className={labelClass}>End Time</label>
              <input required type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className={`${inputClass} [color-scheme:dark]`} />
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            {/* Changed this button to use handleClose */}
            <button type="button" onClick={handleClose} className={`flex-1 py-3 rounded-xl font-bold transition-colors ${isDark ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-gray-100 text-black hover:bg-gray-200'}`}>
              Cancel
            </button>
            <button type="submit" className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-colors">
              Save Event
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};