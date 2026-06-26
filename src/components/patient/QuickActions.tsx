import React from 'react';
import { Calendar, Activity, Heart, Ambulance } from 'lucide-react';

export const QuickActions = ({ onBookAppointment, onLogSymptoms, onRequestPrescription, onEmergency }: any) => {
  return (
    <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-8 text-white h-fit shadow-xl">
      <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
      <div className="space-y-4">
        {[
          { icon: Calendar, label: "Book Appointment", action: onBookAppointment },
          { icon: Activity, label: "Log Symptoms", action: onLogSymptoms },
          { icon: Heart, label: "Request Prescription", action: onRequestPrescription }
        ].map((btn, i) => (
          <button key={i} onClick={btn.action} className="w-full py-4 px-5 bg-white/10 hover:bg-white/20 rounded-xl flex items-center gap-4">
            <btn.icon className="w-5 h-5" />
            <span className="font-semibold">{btn.label}</span>
          </button>
        ))}
        <button onClick={onEmergency} className="w-full py-4 px-5 bg-red-600 hover:bg-red-700 rounded-xl flex items-center gap-4 mt-4 shadow-lg">
          <div className="p-2 bg-white/20 rounded-lg"><Ambulance className="w-6 h-6 animate-pulse" /></div>
          <div>
            <span className="font-bold text-lg block">Emergency Help</span>
            <span className="text-red-100 text-[10px] uppercase tracking-widest">Immediate Ambulance Response</span>
          </div>
        </button>
      </div>
    </div>
  );
};