import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { Appointment } from '../../types';

interface UpcomingAppointmentsProps {
  isDark: boolean;
  appointments: Appointment[];
  onViewAll: () => void;
}

export const UpcomingAppointments: React.FC<UpcomingAppointmentsProps> = ({ isDark, appointments, onViewAll }) => {
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className={`lg:col-span-2 rounded-2xl shadow-sm border overflow-hidden ${cardBgClass}`}>
       <div className={`p-6 border-b flex justify-between items-center ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
        <h2 className={`text-lg font-bold ${titleColor}`}>Upcoming Appointments</h2>
        <button onClick={onViewAll} className="text-blue-600 text-sm font-bold hover:text-blue-700 hover:underline">View All</button>
      </div>
      <div className="p-6 space-y-4">
         {appointments.length > 0 ? appointments.slice(0, 2).map((apt) => (
          <div key={apt.id} className={`flex items-center justify-between p-4 rounded-xl transition-colors ${isDark ? 'bg-[#0a0a0a] hover:bg-black' : 'bg-gray-50 hover:bg-gray-100'}`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 border rounded-xl shadow-sm ${isDark ? 'bg-[#121212] border-gray-700' : 'bg-white border-gray-200'}`}>
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className={`font-bold ${titleColor}`}>{apt.doctorName}</h4>
                <p className={`text-sm ${subTextColor}`}>{apt.specialty} at {apt.hospital || 'Hospital'} ({apt.city || 'City'})</p>
              </div>
            </div>
            <div className="text-right">
              <div className={`flex items-center justify-end gap-2 font-bold ${titleColor}`}>
                <Clock className="w-4 h-4 text-gray-400" />{apt.time}
              </div>
              <p className={`text-sm font-medium ${subTextColor}`}>{apt.date}</p>
            </div>
          </div>
        )) : (
          <p className={`text-center py-4 ${subTextColor} italic`}>No upcoming appointments scheduled.</p>
        )}
      </div>
    </div>
  );
};

