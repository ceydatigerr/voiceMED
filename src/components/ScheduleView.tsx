import React from 'react';
import { ChevronLeft, Plus, Scissors, Briefcase, Stethoscope, Clock } from 'lucide-react';
import { ScheduleEvent, ScheduleViewType, EventType } from '../types';
import { getTodayString } from '../utils/dateUtils';

interface ScheduleViewProps {
  schedule: ScheduleEvent[];
  scheduleView: ScheduleViewType;
  setScheduleView: (view: ScheduleViewType) => void;
  onBack: () => void;
  onAddEvent: () => void;
  isDark: boolean;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  schedule,
  scheduleView,
  setScheduleView,
  onBack,
  onAddEvent,
  isDark
}) => {
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';

  const getEventIcon = (type: EventType) => {
    switch (type) {
      case 'Surgery': return <Scissors className="w-5 h-5 text-red-500" />;
      case 'Meeting': return <Briefcase className="w-5 h-5 text-orange-500" />;
      case 'Appointment': return <Stethoscope className="w-5 h-5 text-blue-500" />;
      default: return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className={`p-2 rounded-lg transition-colors ${isDark ? 'hover:bg-gray-800 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}>
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className={`text-2xl font-bold ${titleColor}`}>Schedule</h1>
            <p className={subTextColor}>Manage your appointments and surgeries</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className={`flex p-1 rounded-lg border ${isDark ? 'bg-gray-900 border-gray-700' : 'bg-gray-100 border-gray-200'}`}>
            {(['daily', 'weekly', 'monthly'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setScheduleView(tab)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  scheduleView === tab
                    ? (isDark ? 'bg-gray-800 text-white shadow-sm' : 'bg-white text-gray-900 shadow-sm')
                    : (isDark ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700')
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
          
          <button onClick={onAddEvent} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${isDark ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
            <Plus className="w-4 h-4" /> Add Event
          </button>
        </div>
      </div>

      <div className={`p-6 rounded-xl border shadow-sm min-h-[500px] ${cardBgClass}`}>
        {scheduleView === 'daily' && (
          <div className="space-y-4">
            {/* DATE HEADER IN ENGLISH */}
            <h3 className={`text-lg font-semibold mb-4 ${titleColor}`}>Today, {getTodayString()}</h3>
            {schedule.filter(s => s.day === 'Mon').map((event) => (
              <div key={event.id} className={`flex flex-col md:flex-row gap-4 p-4 rounded-lg border transition-all ${isDark ? 'bg-gray-900/30 border-gray-800 hover:border-gray-700' : 'bg-white border-gray-200 hover:border-blue-200'}`}>
                <div className="flex-shrink-0 w-32 flex flex-col justify-center">
                  <span className={`text-sm font-bold ${titleColor}`}>{event.startTime}</span>
                  <span className={`text-xs ${subTextColor}`}>{event.endTime}</span>
                </div>
                <div className="flex-grow flex items-center gap-4">
                  <div className={`p-3 rounded-full flex-shrink-0 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>{getEventIcon(event.type)}</div>
                  <div>
                    <h3 className={`font-semibold ${titleColor}`}>{event.title}</h3>
                    <div className="flex flex-wrap gap-2 text-sm text-gray-500 mt-1">
                      <span>{event.type}</span>
                      {event.location && <span>• {event.location}</span>}
                      {event.patientName && <span className="text-blue-500">• Patient: {event.patientName}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end min-w-[100px]">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${event.status === 'Completed' ? 'bg-gray-500/20 text-gray-400' : event.status === 'In Progress' ? 'bg-green-500/20 text-green-500 animate-pulse' : 'bg-blue-500/20 text-blue-500'}`}>{event.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {scheduleView === 'weekly' && (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day) => (
              <div key={day} className={`p-4 rounded-lg border min-h-[400px] ${isDark ? 'bg-gray-900/30 border-gray-800' : 'bg-gray-50 border-gray-200'}`}>
                <h3 className={`font-bold mb-4 text-center ${titleColor}`}>{day}</h3>
                <div className="space-y-3">
                  {schedule.filter(s => s.day === day).map((event) => (
                    <div key={event.id} className={`p-3 rounded-lg text-sm border-l-4 ${event.type === 'Surgery' ? 'border-red-500 bg-red-500/10' : event.type === 'Meeting' ? 'border-orange-500 bg-orange-500/10' : 'border-blue-500 bg-blue-500/10'}`}>
                      <p className={`font-semibold ${titleColor}`}>{event.title}</p>
                      <p className={`text-xs ${subTextColor}`}>{event.startTime}</p>
                    </div>
                  ))}
                  {schedule.filter(s => s.day === day).length === 0 && (
                     <p className={`text-xs text-center italic ${subTextColor} mt-10`}>No events</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {scheduleView === 'monthly' && (
          <div className="grid grid-cols-7 gap-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className={`p-2 text-center font-bold text-sm ${subTextColor}`}>{day}</div>
            ))}
            
            {Array.from({ length: 30 }, (_, i) => i + 1).map((date) => {
               const dayEvents = schedule.filter(s => s.date === date);
               return (
                <div key={date} className={`min-h-[100px] p-2 rounded-lg border relative ${isDark ? 'bg-gray-900/30 border-gray-800 hover:bg-gray-800' : 'bg-white border-gray-200 hover:bg-gray-50'}`}>
                  <span className={`text-sm font-semibold ${titleColor}`}>{date}</span>
                  <div className="mt-1 space-y-1">
                    {dayEvents.map(event => (
                      <div key={event.id} className={`h-1.5 w-full rounded-full ${event.type === 'Surgery' ? 'bg-red-500' : event.type === 'Meeting' ? 'bg-orange-500' : 'bg-blue-500'}`} title={event.title} />
                    ))}
                  </div>
                </div>
               );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
