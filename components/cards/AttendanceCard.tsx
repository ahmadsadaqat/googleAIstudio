import React from 'react';
import { CheckIn } from '../../types';
import { ClockIcon, LocationMarkerIcon } from '../IconComponents';

interface AttendanceCardProps {
  todayCheckIn: CheckIn | undefined;
  onCheckIn: () => void;
  onCheckOut: () => void;
  theme: 'light' | 'dark';
}

const AttendanceCard: React.FC<AttendanceCardProps> = ({ todayCheckIn, onCheckIn, onCheckOut, theme }) => {
  const hasCheckedIn = !!todayCheckIn;
  const hasCheckedOut = !!todayCheckIn?.checkOutTime;

  const renderStatus = () => {
    if (hasCheckedOut) {
      return (
        <div className="text-center">
          <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Checked out for the day.</p>
          <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Have a great evening!</p>
        </div>
      );
    }
    if (hasCheckedIn) {
      return (
        <div className="text-center">
          <button
            onClick={onCheckOut}
            className="w-full px-6 py-3 rounded-lg text-white font-semibold bg-gradient-to-r from-amber-500 to-orange-500 hover:opacity-90 transition-all duration-300 shadow-lg"
          >
            Check Out
          </button>
        </div>
      );
    }
    return (
      <div className="text-center">
        <button
          onClick={onCheckIn}
          className="w-full px-6 py-3 rounded-lg text-white font-semibold bg-nexo-teal hover:bg-nexo-teal-light transition-all duration-300 shadow-lg"
        >
          Check In
        </button>
      </div>
    );
  };

  return (
    <div className={`p-6 rounded-lg shadow-lg flex flex-col h-full bg-[radial-gradient(circle_at_top_left,rgba(74,124,133,0.1),transparent_30%)] transition-all duration-300 hover:border-nexo-teal/50 hover:shadow-xl hover:shadow-nexo-teal/10 ${
        theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'
    }`}>
      <div className="flex items-center mb-4">
        <ClockIcon className="w-6 h-6 text-nexo-teal mr-3" />
        <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Attendance</h3>
      </div>
      <div className="flex-grow flex flex-col justify-center space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Check In</p>
            <p className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              {todayCheckIn?.checkInTime ? new Date(todayCheckIn.checkInTime).toLocaleTimeString() : '--:--'}
            </p>
             {todayCheckIn?.checkInLocationName && (
                <div className={`flex items-center justify-center text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    <LocationMarkerIcon className="w-3 h-3 mr-1" />
                    <span>{todayCheckIn.checkInLocationName}</span>
                </div>
            )}
          </div>
          <div className="text-center">
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Check Out</p>
            <p className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
              {todayCheckIn?.checkOutTime ? new Date(todayCheckIn.checkOutTime).toLocaleTimeString() : '--:--'}
            </p>
            {todayCheckIn?.checkOutLocationName && (
                <div className={`flex items-center justify-center text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    <LocationMarkerIcon className="w-3 h-3 mr-1" />
                    <span>{todayCheckIn.checkOutLocationName}</span>
                </div>
            )}
          </div>
        </div>
        <div className="pt-4">
          {renderStatus()}
        </div>
      </div>
    </div>
  );
};

export default AttendanceCard;