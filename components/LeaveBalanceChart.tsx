import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LeaveBalance, LeaveType } from '../types';

interface LeaveBalanceChartProps {
  balances: LeaveBalance[];
  leaveTypes: LeaveType[];
  theme: 'light' | 'dark';
}

const LeaveBalanceChart: React.FC<LeaveBalanceChartProps> = ({ balances, leaveTypes, theme }) => {
  const chartData = balances.map(balance => {
    const leaveType = leaveTypes.find(lt => lt.id === balance.leaveTypeId);
    return {
      name: leaveType ? leaveType.name : 'Unknown',
      total: balance.total,
      used: balance.used,
      remaining: balance.total - balance.used,
    };
  });

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

  return (
    <div style={{ width: '100%', height: 250 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            innerRadius={60}
            fill="#8884d8"
            dataKey="remaining"
            nameKey="name"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={theme === 'dark' ? {
              backgroundColor: '#1e293b',
              borderColor: '#334155',
              color: '#cbd5e1',
            } : {
              backgroundColor: '#ffffff',
              borderColor: '#e2e8f0',
              color: '#334155',
            }}
            formatter={(value, name, props) => [`${value} days remaining`, `Used: ${props.payload.used}`, `Total: ${props.payload.total}`]}
          />
          <Legend
             formatter={(value) => <span className={theme === 'dark' ? "text-gray-300" : "text-gray-600"}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LeaveBalanceChart;