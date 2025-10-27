import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Employee, LeaveBalance, LeaveType, CheckIn, ExpenseClaim } from '../types';
import { DownloadIcon } from './IconComponents';

interface ReportsPageProps {
  employees: Employee[];
  leaveBalances: LeaveBalance[];
  leaveTypes: LeaveType[];
  attendanceRecords: CheckIn[];
  expenseClaims: ExpenseClaim[];
  theme: 'light' | 'dark';
}

const ReportsPage: React.FC<ReportsPageProps> = ({
  employees,
  leaveBalances,
  leaveTypes,
  attendanceRecords,
  expenseClaims,
  theme,
}) => {
  // State for expense report filters
  const [expenseFilters, setExpenseFilters] = useState({
    employeeId: 'all',
    status: 'all' as 'all' | ExpenseClaim['status'],
    startDate: '',
    endDate: '',
  });

  // Derived data for Leave Balance Report
  const leaveBalanceReportData = useMemo(() => {
    return employees.map(employee => {
        const employeeBalances = leaveBalances.filter(b => b.employeeId === employee.id);
        const balances = leaveTypes.map(lt => {
            const balance = employeeBalances.find(b => b.leaveTypeId === lt.id);
            const total = balance ? balance.total : 0;
            const used = balance ? balance.used : 0;
            return {
                leaveTypeName: lt.name,
                total,
                used,
                remaining: total - used
            };
        });
        return {
            employeeName: employee.name,
            balances,
        };
    });
  }, [employees, leaveBalances, leaveTypes]);


  // Derived data for Monthly Attendance Summary
  const monthlyAttendanceData = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const monthlyRecords = attendanceRecords.filter(r => {
        const recordDate = new Date(r.date + 'T00:00:00');
        return recordDate >= startOfMonth && recordDate <= endOfMonth;
    });
    
    const summary = { present: 0, absent: 0, onLeave: 0 };
    monthlyRecords.forEach(r => {
        if (r.status === 'Present') summary.present++;
        else if (r.status === 'Absent') summary.absent++;
        else if (r.status === 'On Leave') summary.onLeave++;
    });

    return [
        { name: 'Present', days: summary.present, fill: theme === 'dark' ? '#22c55e' : '#16a34a' },
        { name: 'Absent', days: summary.absent, fill: theme === 'dark' ? '#f87171' : '#dc2626' },
        { name: 'On Leave', days: summary.onLeave, fill: theme === 'dark' ? '#60a5fa' : '#2563eb' },
    ];
  }, [attendanceRecords, theme]);
  
  // Logic for filtering expense claims
  const filteredExpenseClaims = useMemo(() => {
    return expenseClaims.filter(claim => {
        const { employeeId, status, startDate, endDate } = expenseFilters;
        if (employeeId !== 'all' && claim.employeeId !== employeeId) return false;
        if (status !== 'all' && claim.status !== status) return false;
        const claimDate = new Date(claim.date + 'T00:00:00');
        if (startDate && claimDate < new Date(startDate + 'T00:00:00')) return false;
        if (endDate && claimDate > new Date(endDate + 'T00:00:00')) return false;
        return true;
    });
  }, [expenseClaims, expenseFilters]);

  const handleExpenseFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    setExpenseFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleExportExpenses = () => {
    if (filteredExpenseClaims.length === 0) {
        alert('No data to export.');
        return;
    }

    const headers = ['Claim ID', 'Employee Name', 'Date', 'Category', 'Amount', 'Status', 'Description'];
    const csvContent = [
        headers.join(','),
        ...filteredExpenseClaims.map(claim => {
            const employeeName = employees.find(e => e.id === claim.employeeId)?.name || 'Unknown';
            return [
                claim.id,
                `"${employeeName}"`,
                claim.date,
                claim.category,
                claim.amount,
                claim.status,
                `"${claim.description.replace(/"/g, '""')}"`
            ].join(',');
        })
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'expense_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const cardClasses = theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200';
  const headingClasses = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textClasses = theme === 'dark' ? 'text-gray-300' : 'text-gray-700';
  const inputClasses = `w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`;
  
  return (
    <div className="space-y-6">
      {/* Leave Balance Report */}
      <div className={`p-6 rounded-lg shadow-lg ${cardClasses}`}>
        <h3 className={`text-xl font-bold mb-4 ${headingClasses}`}>Leave Balance Report (All Employees)</h3>
        <div className="max-h-96 overflow-y-auto pr-2">
           <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
             <thead className={theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50'}>
               <tr>
                 <th scope="col" className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Employee</th>
                 <th scope="col" className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Leave Type</th>
                 <th scope="col" className={`px-4 py-3 text-center text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Total</th>
                 <th scope="col" className={`px-4 py-3 text-center text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Used</th>
                 <th scope="col" className={`px-4 py-3 text-center text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>Remaining</th>
               </tr>
             </thead>
             <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-200'}`}>
                {leaveBalanceReportData.flatMap(empData => 
                    empData.balances.map((balance, index) => (
                        <tr key={`${empData.employeeName}-${balance.leaveTypeName}`} className={theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}>
                            {index === 0 && (
                                <td rowSpan={empData.balances.length} className={`px-4 py-3 whitespace-nowrap text-sm font-medium align-top border-r ${theme === 'dark' ? 'border-slate-700 text-white' : 'border-slate-200 text-slate-900'}`}>{empData.employeeName}</td>
                            )}
                            <td className="px-4 py-3 whitespace-nowrap text-sm">{balance.leaveTypeName}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{balance.total}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-center">{balance.used}</td>
                            <td className={`px-4 py-3 whitespace-nowrap text-sm text-center font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>{balance.remaining}</td>
                        </tr>
                    ))
                )}
             </tbody>
           </table>
        </div>
      </div>

      {/* Monthly Attendance Summary */}
      <div className={`p-6 rounded-lg shadow-lg ${cardClasses}`}>
        <h3 className={`text-xl font-bold mb-4 ${headingClasses}`}>This Month's Attendance Summary</h3>
         <div className="w-full h-72">
            <ResponsiveContainer>
                <BarChart data={monthlyAttendanceData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={theme === 'dark' ? '#334155' : '#e2e8f0'} />
                    <XAxis dataKey="name" tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b' }} />
                    <YAxis tick={{ fill: theme === 'dark' ? '#94a3b8' : '#64748b' }} />
                    <Tooltip
                        contentStyle={theme === 'dark' ? { backgroundColor: '#1e293b', border: '1px solid #334155' } : {}}
                        cursor={{ fill: theme === 'dark' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(100, 116, 139, 0.1)' }}
                    />
                    <Legend formatter={(value) => <span className={theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}>{value}</span>} />
                    <Bar dataKey="days" />
                </BarChart>
            </ResponsiveContainer>
        </div>
      </div>

      {/* Expense Report */}
      <div className={`p-6 rounded-lg shadow-lg ${cardClasses}`}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
            <h3 className={`text-xl font-bold ${headingClasses}`}>Expense Claim Report</h3>
            <button onClick={handleExportExpenses} className={`px-4 py-2 rounded-md text-sm font-semibold flex items-center gap-2 transition ${theme === 'dark' ? 'bg-slate-600 text-white hover:bg-slate-500' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>
                <DownloadIcon className="w-4 h-4" />
                Export CSV
            </button>
        </div>
        
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <select name="employeeId" value={expenseFilters.employeeId} onChange={handleExpenseFilterChange} className={inputClasses}>
                <option value="all">All Employees</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <select name="status" value={expenseFilters.status} onChange={handleExpenseFilterChange} className={inputClasses}>
                <option value="all">All Statuses</option>
                <option value="Submitted">Submitted</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
            </select>
            <input type="date" name="startDate" value={expenseFilters.startDate} onChange={handleExpenseFilterChange} className={inputClasses} placeholder="Start Date" />
            <input type="date" name="endDate" value={expenseFilters.endDate} onChange={handleExpenseFilterChange} className={inputClasses} placeholder="End Date" />
        </div>

        {/* Table */}
        <div className="max-h-96 overflow-y-auto pr-2">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                <thead className={theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50'}>
                    <tr>
                        {['Employee', 'Date', 'Category', 'Amount', 'Status'].map(h => (
                             <th key={h} scope="col" className={`px-4 py-3 text-left text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>{h}</th>
                        ))}
                    </tr>
                </thead>
                 <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-200'}`}>
                    {filteredExpenseClaims.map(claim => (
                        <tr key={claim.id} className={theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">{employees.find(e => e.id === claim.employeeId)?.name}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">{claim.date}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">{claim.category}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">${claim.amount.toFixed(2)}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">{claim.status}</td>
                        </tr>
                    ))}
                 </tbody>
            </table>
            {filteredExpenseClaims.length === 0 && <p className={`text-center py-8 ${textClasses}`}>No claims match the current filters.</p>}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;