import React, { useState, useMemo } from 'react';
import { SalarySlip } from '../../types';
import { DocumentTextIcon } from '../IconComponents';

interface SalaryCardProps {
  slips: SalarySlip[];
  onViewSlip: (slip: SalarySlip) => void;
  theme: 'light' | 'dark';
}

const SalaryCard: React.FC<SalaryCardProps> = ({ slips, onViewSlip, theme }) => {
  const [selectedMonth, setSelectedMonth] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');

  const { availableMonths, availableYears } = useMemo(() => {
    const months = new Set<string>();
    const years = new Set<number>();
    slips.forEach(slip => {
        months.add(slip.month);
        years.add(slip.year);
    });
    const sortedMonths = Array.from(months).sort((a, b) => new Date(`1 ${a} 2000`).getMonth() - new Date(`1 ${b} 2000`).getMonth());
    return {
        availableMonths: ['All', ...sortedMonths],
        availableYears: ['All', ...Array.from(years).sort((a, b) => b - a)], // Sort years descending
    };
  }, [slips]);

  const filteredSlips = useMemo(() => {
    return slips.filter(slip => {
        const monthMatch = selectedMonth === 'All' || slip.month === selectedMonth;
        const yearMatch = selectedYear === 'All' || slip.year.toString() === selectedYear;
        return monthMatch && yearMatch;
    });
  }, [slips, selectedMonth, selectedYear]);

  return (
    <div className={`p-6 rounded-lg shadow-lg flex flex-col h-full bg-[radial-gradient(circle_at_top_left,rgba(74,124,133,0.1),transparent_30%)] transition-all duration-300 hover:border-nexo-teal/50 hover:shadow-xl hover:shadow-nexo-teal/10 ${
        theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'
    }`}>
      <div className="flex items-center mb-4">
        <DocumentTextIcon className="w-6 h-6 text-nexo-teal mr-3" />
        <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Salary Slips</h3>
      </div>

      {/* Filter Controls */}
      <div className="flex gap-2 mb-4">
        <div className="flex-1">
          <label htmlFor="month-filter" className="sr-only">Filter by month</label>
          <select
            id="month-filter"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className={`w-full border rounded-md p-2 text-sm focus:ring-2 focus:ring-nexo-teal focus:outline-none ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white border-slate-600'
                  : 'bg-slate-50 text-slate-800 border-slate-300'
            }`}
            aria-label="Filter by month"
          >
            {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="flex-1">
          <label htmlFor="year-filter" className="sr-only">Filter by year</label>
          <select
            id="year-filter"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className={`w-full border rounded-md p-2 text-sm focus:ring-2 focus:ring-nexo-teal focus:outline-none ${
                theme === 'dark'
                  ? 'bg-slate-700 text-white border-slate-600'
                  : 'bg-slate-50 text-slate-800 border-slate-300'
            }`}
            aria-label="Filter by year"
          >
            {availableYears.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="flex-grow space-y-3 overflow-y-auto pr-2">
        {filteredSlips.length > 0 ? filteredSlips.map(slip => (
          <div key={slip.id} className={`p-3 rounded-md flex items-center justify-between ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50 border border-slate-200'}`}>
            <div>
              <p className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{slip.month} {slip.year}</p>
              <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>Net: ${slip.netPay.toFixed(2)}</p>
            </div>
            <button
              onClick={() => onViewSlip(slip)}
              className="px-3 py-1 text-sm rounded-md text-white bg-nexo-teal hover:bg-nexo-teal-light transition"
            >
              View
            </button>
          </div>
        )) : (
            <p className={`text-center mt-8 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {slips.length > 0 ? "No slips match filters." : "No salary slips found."}
            </p>
        )}
      </div>
    </div>
  );
};

export default SalaryCard;