import React from 'react';
import { SalarySlip } from '../../types';

interface SalarySlipModalProps {
  isOpen: boolean;
  onClose: () => void;
  slip: SalarySlip | null;
  theme: 'light' | 'dark';
}

const SalarySlipModal: React.FC<SalarySlipModalProps> = ({ isOpen, onClose, slip, theme }) => {
  if (!isOpen || !slip) return null;

  const totalEarnings = slip.components.earnings.reduce((sum, item) => sum + item.amount, 0);
  const totalDeductions = slip.components.deductions.reduce((sum, item) => sum + item.amount, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className={`rounded-lg shadow-xl p-6 w-full max-w-lg m-4 border ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-800 bg-[radial-gradient(circle_at_top,rgba(74,124,133,0.1),transparent_40%)]' : 'bg-white border-slate-200'}`}>
        <div className="flex justify-between items-center mb-4">
          <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Salary Slip</h2>
          <button onClick={onClose} className={`${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'}`}>&times;</button>
        </div>
        <div className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
          <p><strong>Employee:</strong> John Doe</p>
          <p><strong>Period:</strong> {slip.month} {slip.year}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <h3 className={`text-lg font-semibold text-green-500 pb-2 mb-2 ${theme === 'dark' ? 'border-b border-slate-600' : 'border-b border-slate-200'}`}>Earnings</h3>
            {slip.components.earnings.map(item => (
              <div key={item.name} className="flex justify-between">
                <span>{item.name}</span>
                <span>{item.amount.toFixed(2)}</span>
              </div>
            ))}
            <div className={`flex justify-between font-bold pt-2 mt-2 ${theme === 'dark' ? 'border-t border-slate-600' : 'border-t border-slate-200'}`}>
              <span>Total Earnings</span>
              <span>{totalEarnings.toFixed(2)}</span>
            </div>
          </div>
          <div>
            <h3 className={`text-lg font-semibold text-red-500 pb-2 mb-2 ${theme === 'dark' ? 'border-b border-slate-600' : 'border-b border-slate-200'}`}>Deductions</h3>
            {slip.components.deductions.map(item => (
              <div key={item.name} className="flex justify-between">
                <span>{item.name}</span>
                <span>{item.amount.toFixed(2)}</span>
              </div>
            ))}
            <div className={`flex justify-between font-bold pt-2 mt-2 ${theme === 'dark' ? 'border-t border-slate-600' : 'border-t border-slate-200'}`}>
              <span>Total Deductions</span>
              <span>{totalDeductions.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <div className={`p-4 rounded-md text-center mb-6 ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100'}`}>
          <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Net Salary</p>
          <p className={`text-3xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{slip.netPay.toFixed(2)}</p>
        </div>
        <div className="flex justify-end gap-4">
          <button onClick={onClose} className={`px-4 py-2 rounded-md transition ${theme === 'dark' ? 'text-white bg-slate-600 hover:bg-slate-500' : 'text-slate-700 bg-slate-200 hover:bg-slate-300'}`}>Close</button>
          <button onClick={() => alert('Downloading PDF...')} className="px-4 py-2 rounded-md text-white bg-nexo-teal hover:bg-nexo-teal-light transition">Download PDF</button>
        </div>
      </div>
    </div>
  );
};

export default SalarySlipModal;