
import React from 'react';
import { Employee, CheckIn, LeaveBalance, LeaveType } from '../../types';
import { UserCircleIcon } from '../IconComponents';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: Employee | null;
  records: CheckIn[];
  leaveBalances: LeaveBalance[];
  leaveTypes: LeaveType[];
  theme: 'light' | 'dark';
}

const ProfileModal: React.FC<ProfileModalProps> = ({ isOpen, onClose, employee, records, leaveBalances, leaveTypes, theme }) => {
  if (!isOpen || !employee) return null;

  const getMonthStats = () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    const monthlyRecords = records.filter(r => {
        const recordDate = new Date(r.date + 'T00:00:00');
        return r.employeeId === employee.id &&
               recordDate >= startOfMonth &&
               recordDate <= endOfMonth;
    });

    return {
        present: monthlyRecords.filter(r => r.status === 'Present').length,
        absent: monthlyRecords.filter(r => r.status === 'Absent').length,
        onLeave: monthlyRecords.filter(r => r.status === 'On Leave').length,
    };
  };
  
  const getWeekStats = () => {
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sunday
    const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const weeklyRecords = records.filter(r => {
      const recordDate = new Date(r.date + 'T00:00:00');
      return r.employeeId === employee.id &&
             recordDate >= startOfWeek &&
             recordDate <= endOfWeek;
    });

    return {
      present: weeklyRecords.filter(r => r.status === 'Present').length,
    };
  };

  const monthStats = getMonthStats();
  const weekStats = getWeekStats();

  const leaveColors: { [key: string]: string } = {
    'Annual Leave': 'bg-blue-500',
    'Sick Leave': 'bg-amber-500',
    'Casual Leave': 'bg-green-500',
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className={`rounded-lg shadow-xl p-6 w-full max-w-lg m-4 border ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-800 bg-[radial-gradient(circle_at_top,rgba(74,124,133,0.1),transparent_40%)]' : 'bg-white border-slate-200'}`}>
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <UserCircleIcon className={`w-8 h-8 text-nexo-teal`} />
            <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Employee Profile</h2>
          </div>
          <button onClick={onClose} className={`text-2xl font-bold ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}>&times;</button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Details */}
          <div className={`space-y-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            <div>
              <p className="text-sm text-gray-400">Name</p>
              <p className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{employee.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Employee ID</p>
              <p className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{employee.id}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Email</p>
              <p className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{employee.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-400">Role</p>
              <p className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{employee.role}</p>
            </div>
          </div>

          {/* Right Column: Stats */}
          <div className="space-y-6">
            <div>
                <h3 className={`text-lg font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Leave Balances</h3>
                <div className="space-y-4">
                    {leaveBalances.map(balance => {
                        const leaveType = leaveTypes.find(lt => lt.id === balance.leaveTypeId);
                        if (!leaveType) return null;
                        const colorClass = leaveColors[leaveType.name] || 'bg-gray-400';
                        const percentage = balance.total > 0 ? (balance.used / balance.total) * 100 : 0;
                        return (
                            <div key={leaveType.id}>
                                <div className="flex justify-between items-center mb-1">
                                    <span className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>{leaveType.name}</span>
                                    <span className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{balance.used} / {balance.total} days</span>
                                </div>
                                <div className={`w-full rounded-full h-2.5 ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-200'}`}>
                                    <div className={`${colorClass} h-2.5 rounded-full`} style={{ width: `${percentage}%` }}></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
            
            <div>
                <h3 className={`text-lg font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>This Month's Attendance</h3>
                <div className={`grid grid-cols-3 gap-2 text-center p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100 border'}`}>
                    <div>
                        <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Present</p>
                        <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{monthStats.present}</p>
                    </div>
                    <div>
                        <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Absent</p>
                        <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>{monthStats.absent}</p>
                    </div>
                    <div>
                        <p className={`text-sm font-medium ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>On Leave</p>
                        <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-amber-400' : 'text-amber-600'}`}>{monthStats.onLeave}</p>
                    </div>
                </div>
            </div>

            <div>
                <h3 className={`text-lg font-bold mb-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>This Week's Attendance</h3>
                <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100 border'}`}>
                    <div className="flex justify-between items-center">
                        <span className={`font-medium ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Days Present</span>
                        <p className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{weekStats.present}</p>
                    </div>
                </div>
            </div>

          </div>
        </div>
        
         <div className="flex justify-end mt-6">
          <button
            onClick={onClose}
            className={`px-4 py-2 rounded-md transition ${theme === 'dark' ? 'text-white bg-slate-600 hover:bg-slate-500' : 'text-slate-700 bg-slate-200 hover:bg-slate-300'}`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
