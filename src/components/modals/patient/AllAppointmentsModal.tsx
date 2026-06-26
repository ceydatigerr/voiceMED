import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { ModalWrapper } from '../ModalWrapper';
import { Theme, Appointment, AppointmentTab } from '../../../types';
import { pastAppointments } from '../../../utils/mockData';

interface AllAppointmentsModalProps {
  isOpen: boolean;
  isDark: boolean;
  theme: Theme;
  appointmentTab: AppointmentTab;
  setAppointmentTab: (tab: AppointmentTab) => void;
  appointments: Appointment[];
  onClose: () => void;
}

export const AllAppointmentsModal: React.FC<AllAppointmentsModalProps> = ({
  isOpen, isDark, theme, appointmentTab, setAppointmentTab, appointments, onClose
}) => {
  const listToRender = appointmentTab === 'upcoming' ? appointments : pastAppointments;
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose} title="My Appointments" theme={theme} maxWidth="max-w-2xl">
      <div className={`flex p-1 rounded-xl mb-6 ${isDark ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <button 
          onClick={() => setAppointmentTab('upcoming')} 
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${appointmentTab === 'upcoming' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Upcoming
        </button>
        <button 
          onClick={() => setAppointmentTab('past')} 
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${appointmentTab === 'past' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Past
        </button>
      </div>

      <div className="space-y-4">
        {listToRender.map((apt) => (
          <div key={apt.id} className={`flex items-center justify-between p-4 rounded-xl border transition-colors ${isDark ? 'bg-[#0a0a0a] border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 border rounded-xl ${isDark ? 'bg-[#121212] border-gray-700' : 'bg-white border-gray-200'}`}>
                <Calendar className={`w-6 h-6 ${appointmentTab === 'upcoming' ? 'text-blue-600' : 'text-gray-500'}`} />
              </div>
              <div>
                <h4 className={`font-bold ${titleColor}`}>{apt.doctorName}</h4>
                <p className={`text-sm ${subTextColor}`}>{apt.specialty} at {apt.hospital || 'Hospital'} ({apt.city || 'City'})</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`flex items-center justify-end gap-2 font-bold ${titleColor} mt-1`}>
                <Clock className="w-4 h-4 text-gray-400" />
                {apt.time}
              </div>
              <p className={`text-sm font-medium ${subTextColor}`}>{apt.date}</p>
            </div>
          </div>
        ))}
      </div>
    </ModalWrapper>
  );
};