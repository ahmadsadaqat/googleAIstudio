


import React from 'react';
import { LeaveApplication, LeaveBalance, LeaveType } from '../../types';
import LeaveBalanceChart from '../LeaveBalanceChart';
import { CalendarIcon, CheckCircleIcon, XCircleIcon, InformationCircleIcon } from '../IconComponents';
import { getLeaveStatusInfo } from '../../utils';

interface LeaveCardProps {
  balances: LeaveBalance[];
  leaveTypes: LeaveType[];
  applications: LeaveApplication[];
  onApplyLeave: () => void;
  theme: 'light' | 'dark';
}

const LeaveStatusIcon = ({ status }: { status: LeaveApplication['status'] }) => {
    switch (status) {
        case 'Approved':
            return <CheckCircleIcon className="w-5 h-5 text-green-400" />;
        case 'Rejected':
            return <XCircleIcon className="w-5 h-5 text-red-400" />;
        case 'Applied':
            return <InformationCircleIcon className="w-5 h-5 text-yellow-400" />;
        default:
            return null;
    }
};

const LeaveCard: React.FC<LeaveCardProps> = ({ balances, leaveTypes, applications, onApplyLeave, theme }) => {
    const getLeaveTypeName = (id: string) => leaveTypes.find(lt => lt.id === id)?.name || 'N/A';
  
  return (
    <div className={`p-6 rounded-lg shadow-lg flex flex-col h-full bg-[radial-gradient(circle_at_top_left,rgba(74,124,133,0.1),transparent_30%)] transition-all duration-300 hover:border-nexo-teal/50 hover:shadow-xl hover:shadow-nexo-teal/10 ${
        theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'
    }`}>
      <div className="flex items-center mb-4">
        <CalendarIcon className="w-6 h-6 text-nexo-teal mr-3" />
        <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Leave Management</h3>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-grow">
        <div>
          <h4 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-slate-800'}`}>Leave Balances</h4>
          <LeaveBalanceChart balances={balances} leaveTypes={leaveTypes} theme={theme} />
          <button
            onClick={onApplyLeave}
            className="mt-4 w-full px-6 py-2 rounded-lg text-white font-semibold bg-nexo-teal hover:bg-nexo-teal-light transition-all duration-300 shadow-lg"
          >
            Apply for Leave
          </button>
        </div>
        <div>
            <h4 className={`text-lg font-semibold mb-2 ${theme === 'dark' ? 'text-gray-200' : 'text-slate-800'}`}>Recent Applications</h4>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                {applications.length > 0 ? applications.map(app => {
                    const statusInfo = getLeaveStatusInfo(app.status, theme);
                    return (
                        <div key={app.id} className={`p-3 rounded-md flex items-center justify-between ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50 border border-slate-200'}`}>
                            <div className="flex items-center">
                               <LeaveStatusIcon status={app.status}/>
                               <div className="ml-3">
                                    <p className={`text-sm font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{getLeaveTypeName(app.leaveTypeId)}</p>
                                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{app.fromDate} to {app.toDate}</p>
                               </div>
                            </div>
                            <span className={statusInfo.className}>
                                {statusInfo.text}
                            </span>
                        </div>
                    );
                }) : (
                    <p className={`text-center mt-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No recent applications.</p>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default LeaveCard;