import React, { useState, useRef, useEffect } from 'react';
import { Heart, Activity, Thermometer, History, Edit2, Wind, Weight, Ruler, Droplets, User, ArrowRight, ArrowLeft } from 'lucide-react';
import { VitalsKey, VitalsData, MetricType, CardConfig } from '../../types';
import { analyzeVital } from '../../utils/vitalUtils';

// --- MAIN GRID COMPONENT ---
interface VitalsGridProps {
  isDark: boolean;
  vitals: VitalsData;
  selectedMetric?: MetricType;
  setSelectedMetric?: (metric: MetricType) => void;
  handleOpenHistory: (key: VitalsKey, label: string) => void;
  handleOpenEditVital: (label: string, key: VitalsKey, unit: string) => void;
}

export const VitalsGrid: React.FC<VitalsGridProps> = ({
  isDark, vitals, handleOpenHistory, handleOpenEditVital
}) => {
  const [page, setPage] = useState<1 | 2>(1);
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';

  const firstPageItems: { key: VitalsKey; icon: any; label: string; value: any; unit: string }[] = [
    { key: 'heartRate', icon: Heart, label: 'Heart Rate', value: vitals.heartRate, unit: 'bpm' },
    { key: 'bloodPressure', icon: Activity, label: 'Blood Pressure', value: vitals.bloodPressure, unit: 'mmHg' },
    { key: 'bloodSugar', icon: Droplets, label: 'Blood Sugar', value: vitals.bloodSugar, unit: 'mg/dL' },
    { key: 'oxygenSaturation', icon: Wind, label: 'Oxygen Saturation', value: vitals.oxygenSaturation, unit: '%' },
  ];

  const secondPageItems: { key: VitalsKey; icon: any; label: string; value: any; unit: string }[] = [
    { key: 'gender', icon: User, label: 'Gender', value: vitals.gender, unit: '' },
    { key: 'height', icon: Ruler, label: 'Height', value: vitals.height, unit: 'cm' },
    { key: 'weight', icon: Weight, label: 'Weight', value: vitals.weight, unit: 'kg' },
    { key: 'bodyTemperature', icon: Thermometer, label: 'Body Temperature', value: vitals.bodyTemperature, unit: '°C' },
  ];

  const getCardStyle = (status: string) => {
    if (status === 'Critical') {
      return isDark ? 'bg-red-500/10 border-red-500/50' : 'bg-red-50 border-red-400';
    }
    if (status === 'Warning') {
      return isDark ? 'bg-orange-500/10 border-orange-500/50' : 'bg-orange-50 border-orange-400';
    }
    if (status === 'No Data') {
      return isDark ? 'bg-[#121212] border-gray-800' : 'bg-gray-50 border-gray-100/50';
    }
    return isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  };

  const currentItems = page === 1 ? firstPageItems : secondPageItems;

  return (
    <div className="relative w-full group">
      {page === 1 && (
        <button 
          onClick={() => setPage(2)} 
          className={`absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full shadow-lg flex items-center justify-center z-20 transition-all ${isDark ? 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-700' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
        >
          <ArrowRight className="w-5 h-5" />
        </button>
      )}
      
      {page === 2 && (
        <button 
          onClick={() => setPage(1)} 
          className={`absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full shadow-lg flex items-center justify-center z-20 transition-all ${isDark ? 'bg-gray-800 text-white hover:bg-gray-700 border border-gray-700' : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'}`}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}

      <div className="overflow-hidden w-full rounded-2xl">
        <div 
          className="flex transition-transform duration-500 ease-in-out w-[200%]"
          style={{ transform: page === 1 ? 'translateX(0)' : 'translateX(-50%)' }}
        >
          {/* PAGE 1 */}
          <div className="w-1/2 min-w-[50%] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {firstPageItems.map((item) => {
              const analysis = analyzeVital(item.key, item.value);
              const statusColor = analysis.status === 'Critical' ? 'text-red-500' : 
                                  analysis.status === 'Warning' ? 'text-orange-500' : 
                                  analysis.status === 'No Data' ? 'text-gray-400' : 
                                  analysis.status === '' ? (isDark ? 'text-blue-400' : 'text-blue-600') : 'text-green-500';
              
              return (
                <div 
                  key={item.key} 
                  className={`p-6 rounded-2xl border relative group/card transition-all ${getCardStyle(analysis.status)}`}
                >
                  <div className="flex justify-between mb-4">
                    <div className={`p-3 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-100'} ${statusColor}`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                    
                    {analysis.status && (
                      <span className={`text-xs font-bold uppercase tracking-wider mt-2 ${statusColor}`}>
                        {analysis.status}
                      </span>
                    )}
                  </div>
                  <p className={`text-sm mb-1 ${subTextColor}`}>{item.label}</p>
                  <h3 className={`text-3xl font-bold ${titleColor}`}>{item.value ?? '--'} <span className="text-sm font-normal">{item.unit}</span></h3>
                  
                  <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover/card:opacity-100 transition-opacity">
                    <button onClick={() => handleOpenHistory(item.key, item.label)} className={`p-2 rounded-full ${isDark ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-gray-200 text-gray-600 hover:text-gray-900'}`}><History className="w-4 h-4" /></button>
                    <button onClick={() => handleOpenEditVital(item.label, item.key, item.unit)} className="p-2 rounded-full bg-blue-600 text-white hover:bg-blue-500"><Edit2 className="w-4 h-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PAGE 2 */}
          <div className="w-1/2 min-w-[50%] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-1 md:px-0">
            {secondPageItems.map((item) => {
              const analysis = analyzeVital(item.key, item.value);
              const statusColor = analysis.status === 'Critical' ? 'text-red-500' : 
                                  analysis.status === 'Warning' ? 'text-orange-500' : 
                                  analysis.status === 'No Data' ? 'text-gray-400' : 
                                  analysis.status === '' ? (isDark ? 'text-blue-400' : 'text-blue-600') : 'text-green-500';
              
              return (
                <div 
                  key={item.key} 
                  className={`p-6 rounded-2xl border relative group/card transition-all ${getCardStyle(analysis.status)}`}
                >
                  <div className="flex justify-between mb-4">
                    <div className={`p-3 rounded-xl ${isDark ? 'bg-gray-800' : 'bg-gray-100'} ${statusColor}`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                    
                    {analysis.status && (
                      <span className={`text-xs font-bold uppercase tracking-wider mt-2 ${statusColor}`}>
                        {analysis.status}
                      </span>
                    )}
                  </div>
                  <p className={`text-sm mb-1 ${subTextColor}`}>{item.label}</p>
                  <h3 className={`text-3xl font-bold ${titleColor}`}>{item.value ?? '--'} <span className="text-sm font-normal">{item.unit}</span></h3>
                  
                  <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover/card:opacity-100 transition-opacity">
                    <button onClick={() => handleOpenHistory(item.key, item.label)} className={`p-2 rounded-full ${isDark ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-gray-200 text-gray-600 hover:text-gray-900'}`}><History className="w-4 h-4" /></button>
                    <button onClick={() => handleOpenEditVital(item.label, item.key, item.unit)} className="p-2 rounded-full bg-blue-600 text-white hover:bg-blue-500"><Edit2 className="w-4 h-4" /></button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};