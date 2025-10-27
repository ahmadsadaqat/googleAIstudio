import React, { useState } from 'react';
import { ExpenseClaim } from '../../types';

interface ExpenseClaimModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<ExpenseClaim, 'id' | 'employeeId' | 'status'>) => void;
  theme: 'light' | 'dark';
}

const EXPENSE_CATEGORIES: ExpenseClaim['category'][] = ['Travel', 'Food', 'Supplies', 'Other'];

const ExpenseClaimModal: React.FC<ExpenseClaimModalProps> = ({ isOpen, onClose, onSubmit, theme }) => {
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<ExpenseClaim['category']>(EXPENSE_CATEGORIES[0]);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !category || !amount || !description) {
      setError('All fields are required.');
      return;
    }
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid positive amount.');
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const claimDate = new Date(date + 'T00:00:00');
    if (claimDate > today) {
      setError('Expense date cannot be in the future.');
      return;
    }
    
    setError('');
    onSubmit({ date, category, amount: numAmount, description });
    // Reset form
    setDate('');
    setCategory(EXPENSE_CATEGORIES[0]);
    setAmount('');
    setDescription('');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50">
      <div className={`rounded-lg shadow-xl p-6 w-full max-w-md m-4 border ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-800' : 'bg-white border-slate-200'}`}>
        <h2 className={`text-2xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Submit Expense Claim</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="expenseDate" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Date</label>
              <input type="date" id="expenseDate" value={date} onChange={e => setDate(e.target.value)} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`} />
            </div>
            <div>
              <label htmlFor="expenseCategory" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Category</label>
              <select id="expenseCategory" value={category} onChange={e => setCategory(e.target.value as ExpenseClaim['category'])} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}>
                {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>
          <div className="mb-4">
            <label htmlFor="expenseAmount" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Amount</label>
            <input type="number" id="expenseAmount" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0.00" className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`} min="0.01" step="0.01" />
          </div>
          <div className="mb-4">
            <label htmlFor="expenseDescription" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Description</label>
            <textarea id="expenseDescription" value={description} onChange={e => setDescription(e.target.value)} rows={3} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`} />
          </div>
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <div className="flex justify-end gap-4">
            <button type="button" onClick={onClose} className={`px-4 py-2 rounded-md transition ${theme === 'dark' ? 'text-white bg-slate-600 hover:bg-slate-500' : 'text-slate-700 bg-slate-200 hover:bg-slate-300'}`}>Cancel</button>
            <button type="submit" className="px-4 py-2 rounded-md text-white bg-nexo-teal hover:bg-nexo-teal-light transition">Submit Claim</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExpenseClaimModal;