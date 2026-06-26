import React from 'react';
import { Watch, BatteryMedium, Wifi, CheckCircle2 } from 'lucide-react';

interface WearableStatusCardProps {
  isDark: boolean;
  lastSyncTime?: string;
  batteryLevel?: number;
  isConnected?: boolean;
}

export const WearableStatusCard: React.FC<WearableStatusCardProps> = ({ 
  isDark, 
  lastSyncTime = "Just now", 
  batteryLevel = 82, 
  isConnected = true 
}) => {
  const cardBgClass = isDark ? 'bg-[#121212] border-gray-800' : 'bg-white border-gray-100';
  const titleColor = isDark ? 'text-white' : 'text-gray-900';
  const subTextColor = isDark ? 'text-gray-400' : 'text-gray-500';

  return (
    <div className={`p-6 rounded-2xl border shadow-sm ${cardBgClass} flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full`}>
      
      {/* Device Info */}
      <div className="flex items-center gap-4">
        <div className={`p-4 rounded-full ${isConnected ? 'bg-emerald-500/10 text-emerald-500' : 'bg-gray-500/10 text-gray-500'}`}>
          <Watch className="w-8 h-8" />
        </div>
        <div>
          <h3 className={`text-lg font-bold flex items-center gap-2 ${titleColor}`}>
            Apple Watch Series 9
            {isConnected && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
          </h3>
          <p className={`text-sm ${subTextColor}`}>Patient Wearable • ID: AW-9942</p>
        </div>
      </div>

      {/* Live Status Indicators */}
      <div className="flex flex-wrap items-center gap-6">
        <div className="flex flex-col items-start md:items-end">
          <span className={`text-xs font-semibold uppercase tracking-wider ${subTextColor}`}>Status</span>
          <span className={`font-bold flex items-center gap-1.5 ${isConnected ? 'text-emerald-500' : 'text-gray-500'}`}>
            <Wifi className="w-4 h-4" /> {isConnected ? 'Active Sync' : 'Offline'}
          </span>
        </div>
        
        <div className="flex flex-col items-start md:items-end">
          <span className={`text-xs font-semibold uppercase tracking-wider ${subTextColor}`}>Battery</span>
          <span className={`font-bold flex items-center gap-1.5 ${titleColor}`}>
            <BatteryMedium className="w-4 h-4 text-green-500" /> {batteryLevel}%
          </span>
        </div>

        <div className="flex flex-col items-start md:items-end">
          <span className={`text-xs font-semibold uppercase tracking-wider ${subTextColor}`}>Last Vitals Pull</span>
          <span className={`font-bold ${titleColor}`}>{lastSyncTime}</span>
        </div>
      </div>

    </div>
  );
};