
import React, { useState } from 'react';
import { LeaveBalance, LeaveType } from '../../types';

interface LeaveApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (leaveTypeId: string, fromDate: string, toDate: string, reason: string) => void;
  leaveTypes: LeaveType[];
  leaveBalances: LeaveBalance[];
  theme: 'light' | 'dark';
}

const LeaveApplicationModal: React.FC<LeaveApplicationModalProps> = ({ isOpen, onClose, onSubmit, leaveTypes, leaveBalances, theme }) => {
  const [leaveTypeId, setLeaveTypeId] = useState<string>(leaveTypes[0]?.id || '');
  const [fromDate, setFromDate] = useState<string>('');
  const [toDate, setToDate] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); // Clear previous errors

    if (!leaveTypeId || !fromDate || !toDate || !reason) {
      setError('All fields are required.');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const from = new Date(fromDate + 'T00:00:00');
    const to = new Date(toDate + 'T00:00:00');

    if (from < today) {
        setError('The start date cannot be in the past.');
        return;
    }

    if (from > to) {
      setError('The "To Date" cannot be before the "From Date".');
      return;
    }

    const duration = (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24) + 1;
     if (duration <= 0) {
        setError('Invalid date range. The duration must be at least one day.');
        return;
    }

    const balance = leaveBalances.find(b => b.leaveTypeId === leaveTypeId);
    if (balance) {
        const remaining = balance.total - balance.used;
        if (duration > remaining) {
            setError(`Insufficient leave balance. You have ${remaining} day(s) remaining for this leave type.`);
            return;
        }
    } else {
        setError('Could not verify leave balance for the selected type.');
        return;
    }

    onSubmit(leaveTypeId, fromDate, toDate, reason);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className={`rounded-lg shadow-xl p-6 w-full max-w-md m-4 border ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-800 bg-[radial-gradient(circle_at_top,rgba(74,124,133,0.1),transparent_40%)]' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Apply for Leave</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="leaveType" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Leave Type</label>
            <select
              id="leaveType"
              value={leaveTypeId}
              onChange={(e) => setLeaveTypeId(e.target.value)}
              className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white border-slate-600'
                  : 'bg-white text-slate-800 border-slate-300'
              }`}
            >
              {leaveTypes.map(lt => <option key={lt.id} value={lt.id}>{lt.name}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="fromDate" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>From Date</label>
              <input
                type="date"
                id="fromDate"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                 className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${
                    theme === 'dark'
                    ? 'bg-slate-700 text-white border-slate-600'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
              />
            </div>
            <div>
              <label htmlFor="toDate" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>To Date</label>
              <input
                type="date"
                id="toDate"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                 className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${
                    theme === 'dark'
                    ? 'bg-slate-700 text-white border-slate-600'
                    : 'bg-white text-slate-800 border-slate-300'
                }`}
              />
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="reason" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Reason</label>
            <textarea
              id="reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white border-slate-600'
                  : 'bg-white text-slate-800 border-slate-300'
              }`}
            />
          </div>
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-md transition ${theme === 'dark' ? 'text-white bg-slate-600 hover:bg-slate-500' : 'text-slate-700 bg-slate-200 hover:bg-slate-300'}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-md text-white bg-nexo-teal hover:bg-nexo-teal-light transition"
            >
              Submit Application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeaveApplicationModal;
