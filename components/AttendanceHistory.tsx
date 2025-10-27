
import React, { useState, useMemo } from 'react';
import { CheckIn } from '../types';
import { LocationMarkerIcon, DownloadIcon, MapIcon } from './IconComponents';
import LocationMapModal from './modals/LocationMapModal';

interface AttendanceHistoryProps {
  records: CheckIn[];
  theme: 'light' | 'dark';
}

const AttendanceHistory: React.FC<AttendanceHistoryProps> = ({ records, theme }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [mapRecord, setMapRecord] = useState<CheckIn | null>(null);

  const filteredRecords = useMemo(() => {
    return records
      .filter(record => {
        if (!startDate && !endDate) return true;
        const recordDate = new Date(record.date + 'T00:00:00');
        if (startDate && recordDate < new Date(startDate + 'T00:00:00')) return false;
        if (endDate && recordDate > new Date(endDate + 'T00:00:00')) return false;
        return true;
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [records, startDate, endDate]);

  const hasActiveFilters = startDate || endDate;

  const handleExport = () => {
    if (filteredRecords.length === 0) {
        alert('No data to export.');
        return;
    }

    const headers = ['Date', 'Status', 'Check-in', 'Check-out', 'Shift', 'Check-in Location Name', 'Check-in Coords', 'Check-out Location Name', 'Check-out Coords'];
    const csvContent = [
        headers.join(','),
        ...filteredRecords.map(rec => [
            rec.date,
            rec.status,
            rec.status === 'Present' ? rec.checkInTime.toLocaleTimeString() : 'N/A',
            rec.status === 'Present' && rec.checkOutTime ? rec.checkOutTime.toLocaleTimeString() : 'N/A',
            rec.shift || 'N/A',
            `"${rec.checkInLocationName || 'N/A'}"`,
            `"${rec.checkInLocation || 'N/A'}"`,
            `"${rec.checkOutLocationName || 'N/A'}"`,
            `"${rec.checkOutLocation || 'N/A'}"`
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'attendance_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const StatusBadge = ({ status }: { status: CheckIn['status'] }) => {
    const baseClasses = 'px-2 py-0.5 rounded-full text-xs font-semibold inline-block';
    switch (status) {
        case 'Present': return <span className={`${baseClasses} ${theme === 'dark' ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-800'}`}>{status}</span>;
        case 'Absent': return <span className={`${baseClasses} ${theme === 'dark' ? 'bg-red-500/20 text-red-300' : 'bg-red-100 text-red-800'}`}>{status}</span>;
        case 'On Leave': return <span className={`${baseClasses} ${theme === 'dark' ? 'bg-nexo-teal/20 text-nexo-teal-light' : 'bg-teal-100 text-teal-800'}`}>{status}</span>;
        default: return <span>{status}</span>;
    }
  };

  return (
    <>
      <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
        <div className="flex flex-col sm:flex-row gap-4 mb-6 justify-between items-start">
          <div className="flex flex-col sm:flex-row gap-4">
              <div>
                  <label htmlFor="start-date" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Start Date</label>
                  <input
                      type="date"
                      id="start-date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}
                  />
              </div>
              <div>
                  <label htmlFor="end-date" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>End Date</label>
                  <input
                      type="date"
                      id="end-date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}
                  />
              </div>
          </div>
          <button onClick={handleExport} className={`mt-2 sm:mt-6 px-4 py-2 rounded-md text-sm font-semibold flex items-center gap-2 transition ${theme === 'dark' ? 'bg-slate-600 text-white hover:bg-slate-500' : 'bg-slate-200 text-slate-700 hover:bg-slate-300'}`}>
              <DownloadIcon className="w-4 h-4" />
              Export CSV
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
            <thead className={theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50'}>
              <tr>
                {['Date', 'Status', 'Check-in', 'Check-out', 'Location In', 'Location Out', 'Shift', 'Map'].map(header => (
                  <th key={header} scope="col" className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider ${theme === 'dark' ? 'text-gray-300' : 'text-gray-500'}`}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${theme === 'dark' ? 'divide-slate-700' : 'divide-slate-200'}`}>
              {filteredRecords.length > 0 ? filteredRecords.map((record, index) => (
                <tr key={`${record.date}-${index}`} className={theme === 'dark' ? 'hover:bg-slate-700/50' : 'hover:bg-slate-50'}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{new Date(record.date + 'T00:00:00').toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm"><StatusBadge status={record.status} /></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{record.status === 'Present' ? record.checkInTime.toLocaleTimeString() : 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{record.status === 'Present' && record.checkOutTime ? record.checkOutTime.toLocaleTimeString() : 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {record.checkInLocationName ? <span className="flex items-center"><LocationMarkerIcon className="w-4 h-4 mr-1"/>{record.checkInLocationName}</span> : 'N/A'}
                  </td>
                   <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {record.checkOutLocationName ? <span className="flex items-center"><LocationMarkerIcon className="w-4 h-4 mr-1"/>{record.checkOutLocationName}</span> : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">{record.shift || 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    {(record.checkInLocation && record.checkInLocation !== 'N/A') || (record.checkOutLocation && record.checkOutLocation !== 'N/A') ? (
                      <button 
                        onClick={() => setMapRecord(record)} 
                        className={`p-2 rounded-full transition ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-slate-600' : 'text-gray-500 hover:text-gray-700 hover:bg-slate-200'}`}
                        aria-label="View on map"
                      >
                        <MapIcon className="w-5 h-5" />
                      </button>
                    ) : (
                      'N/A'
                    )}
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={8} className="text-center py-10 text-gray-400">
                    {hasActiveFilters
                      ? 'No records match the selected filters. Try adjusting or clearing them.'
                      : 'No attendance records found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <LocationMapModal
        isOpen={!!mapRecord}
        onClose={() => setMapRecord(null)}
        record={mapRecord}
        theme={theme}
      />
    </>
  );
};

export default AttendanceHistory;