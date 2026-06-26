import React from 'react';
import { Search, Plus } from 'lucide-react';
import { ExtendedPatient } from '../types';

interface PatientTableProps {
  data: ExtendedPatient[];
  title: string;
  showViewAll?: boolean;
  isDark: boolean;
  onViewAll?: () => void;
  showAddButton?: boolean;
  onAddPatient?: () => void;
  onPatientClick: (patient: ExtendedPatient) => void;
}

export const PatientTable: React.FC<PatientTableProps> = ({
  data,
  title,
  showViewAll = false,
  isDark,
  onViewAll,
  showAddButton = false,
  onAddPatient,
  onPatientClick
}) => {
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';

  return (
    <div className={`rounded-xl shadow-sm border overflow-hidden ${cardBgClass}`}>
      <div className={`p-6 border-b flex justify-between items-center ${isDark ? 'border-gray-800' : 'border-gray-100'}`}>
        <h2 className={`text-lg font-semibold ${titleColor}`}>{title}</h2>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search patients..." 
              className={`pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${isDark ? 'bg-[#0a0a0a] border-gray-700 text-white focus:ring-gray-600' : 'bg-white border-gray-200 text-gray-900 focus:ring-blue-500'}`}
            />
          </div>
          <div className="flex gap-2">
            {showViewAll && onViewAll && (
              <button onClick={onViewAll} className="text-blue-500 hover:text-blue-400 text-sm font-medium mr-2">
                View All
              </button>
            )}
            {showAddButton && onAddPatient && (
              <button onClick={onAddPatient} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-colors ${isDark ? 'bg-blue-600 hover:bg-blue-500 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}>
                <Plus className="w-4 h-4" /> Add Patient
              </button>
            )}
          </div>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className={isDark ? 'bg-[#0a0a0a]' : 'bg-gray-50'}>
            <tr>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${subTextColor}`}>Patient Name</th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${subTextColor}`}>Date of Birth</th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${subTextColor}`}>Status</th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${subTextColor}`}>Last Visit</th>
              <th className={`px-6 py-4 text-left text-sm font-semibold ${subTextColor}`}>Actions</th>
            </tr>
          </thead>
          <tbody className={`divide-y ${isDark ? 'divide-gray-800' : 'divide-gray-100'}`}>
            {data.map((patient) => (
              <tr key={patient.id} onClick={() => onPatientClick(patient)} className={`cursor-pointer ${isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50'} transition-colors`}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${isDark ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-600'}`}>{patient.name.charAt(0)}</div>
                    <span className={`font-medium ${titleColor}`}>{patient.name}</span>
                  </div>
                </td>
                <td className={`px-6 py-4 ${subTextColor}`}>{patient.dob}</td>
                <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${patient.status === 'Stable' ? (isDark ? 'bg-green-900/30 text-green-400' : 'bg-green-100 text-green-700') : patient.status === 'Critical' ? (isDark ? 'bg-red-900/30 text-red-400' : 'bg-red-100 text-red-700') : (isDark ? 'bg-yellow-900/30 text-yellow-400' : 'bg-yellow-100 text-yellow-700')}`}>{patient.status}</span></td>
                <td className={`px-6 py-4 ${subTextColor}`}>{patient.lastVisit}</td>
                <td className="px-6 py-4"><button className="text-blue-500 hover:text-blue-400 font-medium text-sm">View Details</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
