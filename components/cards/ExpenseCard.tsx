import React from 'react';
import { ExpenseClaim } from '../../types';
import { CreditCardIcon, CheckCircleIcon, XCircleIcon, InformationCircleIcon } from '../IconComponents';
import { getExpenseStatusInfo } from '../../utils';

interface ExpenseCardProps {
  claims: ExpenseClaim[];
  onAddExpense: () => void;
  theme: 'light' | 'dark';
}

const StatusIcon = ({ status }: { status: ExpenseClaim['status'] }) => {
    switch (status) {
        case 'Approved': return <CheckCircleIcon className="w-5 h-5 text-green-400" />;
        case 'Rejected': return <XCircleIcon className="w-5 h-5 text-red-400" />;
        case 'Submitted': return <InformationCircleIcon className="w-5 h-5 text-yellow-400" />;
        default: return null;
    }
};

const ExpenseCard: React.FC<ExpenseCardProps> = ({ claims, onAddExpense, theme }) => {
  const recentClaims = [...claims].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3);
  
  return (
    <div className={`p-6 rounded-lg shadow-lg flex flex-col h-full bg-[radial-gradient(circle_at_top_left,rgba(74,124,133,0.1),transparent_30%)] transition-all duration-300 hover:border-nexo-teal/50 hover:shadow-xl hover:shadow-nexo-teal/10 ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
      <div className="flex items-center mb-4">
        <CreditCardIcon className="w-6 h-6 text-nexo-teal mr-3" />
        <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Expense Claims</h3>
      </div>
      <div className="flex-grow space-y-3 overflow-y-auto pr-2 mb-4">
        {recentClaims.length > 0 ? recentClaims.map(claim => {
          const statusInfo = getExpenseStatusInfo(claim.status, theme);
          return (
            <div key={claim.id} className={`p-3 rounded-md flex items-center justify-between ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50 border border-slate-200'}`}>
              <div className="flex items-center gap-3">
                <StatusIcon status={claim.status} />
                <div>
                  <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>$ {claim.amount.toFixed(2)} - <span className="font-normal">{claim.category}</span></p>
                  <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{claim.date}</p>
                </div>
              </div>
              <span className={statusInfo.className}>
                {statusInfo.text}
              </span>
            </div>
          );
        }) : (
          <div className="flex-grow flex items-center justify-center h-full">
            <p className={`text-center ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No recent expense claims.</p>
          </div>
        )}
      </div>
      <button onClick={onAddExpense} className="mt-auto w-full px-6 py-2 rounded-lg text-white font-semibold bg-nexo-teal hover:bg-nexo-teal-light transition-all duration-300 shadow-lg">
        Add Expense
      </button>
    </div>
  );
};

export default ExpenseCard;
