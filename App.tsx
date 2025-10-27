// Fix: Corrected the import statement for React hooks. It was likely malformed, causing `useState` and `useEffect` to not be imported.
import React, { useState, useEffect, useMemo } from 'react';
import { Employee, CheckIn, LeaveType, LeaveBalance, LeaveApplication, SalarySlip, HRActionLog, Notification, ExpenseClaim } from './types';
import AttendanceCard from './components/cards/AttendanceCard';
import LeaveCard from './components/cards/LeaveCard';
import SalaryCard from './components/cards/SalaryCard';
import ExpenseCard from './components/cards/ExpenseCard';
import LeaveApplicationModal from './components/modals/LeaveApplicationModal';
import SalarySlipModal from './components/modals/SalarySlipModal';
import ProfileModal from './components/modals/ProfileModal';
import CheckInOutModal from './components/modals/CheckInOutModal';
import ExpenseClaimModal from './components/modals/ExpenseClaimModal';
import AttendanceHistory from './components/AttendanceHistory';
import BottomNavBar from './components/BottomNavBar';
import NotificationPanel from './components/NotificationPanel';
import LoginPage from './components/LoginPage';
import ReportsPage from './components/ReportsPage';
import { LogoutIcon, CheckCircleIcon, XCircleIcon, SunIcon, MoonIcon, InformationCircleIcon, ClipboardListIcon, SwitchHorizontalIcon, DocumentTextIcon, BellIcon, CreditCardIcon } from './components/IconComponents';
import { NexoLogo } from './components/NexoLogo';
import { getLeaveStatusInfo, getExpenseStatusInfo } from './utils';

// --- MOCK DATA ---
const MOCK_EMPLOYEE: Employee = { id: 'EMP-001', name: 'John Doe', email: 'john.doe@nexo.corp', role: 'Frontend Engineer' };
const MOCK_EMPLOYEES: Employee[] = [
    MOCK_EMPLOYEE,
    { id: 'EMP-002', name: 'Jane Smith', email: 'jane.smith@nexo.corp', role: 'Backend Engineer' },
    { id: 'EMP-003', name: 'Peter Jones', email: 'peter.jones@nexo.corp', role: 'UI/UX Designer' },
];
const MOCK_USERS = {
    'john.doe@nexo.corp': 'password123',
};
const MOCK_ATTENDANCE_HISTORY: CheckIn[] = [
  { employeeId: 'EMP-001', date: '2024-07-28', checkInTime: new Date('2024-07-28T09:05:00'), checkOutTime: new Date('2024-07-28T17:35:00'), checkInLocation: '40.7128, -74.0060', checkOutLocation: '40.7128, -74.0060', checkInLocationName: 'NEXO HQ', checkOutLocationName: 'NEXO HQ', status: 'Present', shift: 'Day Shift (9AM-5PM)' },
  { employeeId: 'EMP-001', date: '2024-07-29', checkInTime: new Date('2024-07-29T08:58:00'), checkOutTime: new Date('2024-07-29T17:31:00'), checkInLocation: '40.7128, -74.0060', checkOutLocation: '40.7128, -74.0060', checkInLocationName: 'NEXO HQ', checkOutLocationName: 'NEXO HQ', status: 'Present', shift: 'Day Shift (9AM-5PM)' },
  { employeeId: 'EMP-001', date: '2024-07-30', checkInTime: new Date('2024-07-30T09:01:00'), checkOutTime: new Date('2024-07-30T17:29:00'), checkInLocation: '40.7128, -74.0060', checkOutLocation: '40.7128, -74.0060', checkInLocationName: 'NEXO HQ', checkOutLocationName: 'NEXO HQ', status: 'Present', shift: 'Day Shift (9AM-5PM)' },
  { employeeId: 'EMP-001', date: '2024-07-27', status: 'On Leave', checkInTime: new Date(), shift: 'Day Shift (9AM-5PM)' },
  { employeeId: 'EMP-001', date: '2024-07-26', status: 'Absent', checkInTime: new Date(), shift: 'Day Shift (9AM-5PM)' },
];
const MOCK_LEAVE_TYPES: LeaveType[] = [
  { id: 'LT-001', name: 'Annual Leave' },
  { id: 'LT-002', name: 'Sick Leave' },
  { id: 'LT-003', name: 'Casual Leave' },
];
const MOCK_LEAVE_BALANCES: LeaveBalance[] = [
  // John Doe
  { employeeId: 'EMP-001', leaveTypeId: 'LT-001', total: 20, used: 5 },
  { employeeId: 'EMP-001', leaveTypeId: 'LT-002', total: 10, used: 2 },
  { employeeId: 'EMP-001', leaveTypeId: 'LT-003', total: 7, used: 3 },
  // Jane Smith
  { employeeId: 'EMP-002', leaveTypeId: 'LT-001', total: 20, used: 10 },
  { employeeId: 'EMP-002', leaveTypeId: 'LT-002', total: 10, used: 1 },
  { employeeId: 'EMP-002', leaveTypeId: 'LT-003', total: 7, used: 0 },
  // Peter Jones
  { employeeId: 'EMP-003', leaveTypeId: 'LT-001', total: 20, used: 2 },
  { employeeId: 'EMP-003', leaveTypeId: 'LT-002', total: 10, used: 8 },
  { employeeId: 'EMP-003', leaveTypeId: 'LT-003', total: 7, used: 7 },
];
const MOCK_LEAVE_APPLICATIONS: LeaveApplication[] = [
    { id: 1, employeeId: 'EMP-001', leaveTypeId: 'LT-001', fromDate: '2024-07-20', toDate: '2024-07-22', reason: 'Vacation', status: 'Approved' },
    { id: 2, employeeId: 'EMP-001', leaveTypeId: 'LT-002', fromDate: '2024-06-15', toDate: '2024-06-15', reason: 'Fever', status: 'Approved' },
    { id: 3, employeeId: 'EMP-001', leaveTypeId: 'LT-003', fromDate: '2024-08-01', toDate: '2024-08-01', reason: 'Personal work', status: 'Applied' },
    { id: 4, employeeId: 'EMP-002', leaveTypeId: 'LT-001', fromDate: '2024-08-05', toDate: '2024-08-10', reason: 'Family trip', status: 'Applied' },
    { id: 5, employeeId: 'EMP-003', leaveTypeId: 'LT-002', fromDate: '2024-08-02', toDate: '2024-08-02', reason: 'Doctor appointment', status: 'Applied' },
];
const MOCK_SALARY_SLIPS: SalarySlip[] = [
  { id: 'SS-001', employeeId: 'EMP-001', month: 'June', year: 2024, grossPay: 6000, netPay: 5250, components: { earnings: [{name: 'Basic', amount: 4000}, {name: 'HRA', amount: 2000}], deductions: [{name: 'Tax', amount: 500}, {name: 'Provident Fund', amount: 250}] } },
  { id: 'SS-002', employeeId: 'EMP-001', month: 'May', year: 2024, grossPay: 6000, netPay: 5250, components: { earnings: [{name: 'Basic', amount: 4000}, {name: 'HRA', amount: 2000}], deductions: [{name: 'Tax', amount: 500}, {name: 'Provident Fund', amount: 250}] } },
];
const MOCK_EXPENSE_CLAIMS: ExpenseClaim[] = [
    { id: 1, employeeId: 'EMP-001', date: '2024-07-25', category: 'Travel', amount: 150.75, description: 'Client meeting taxi fare', status: 'Approved' },
    { id: 2, employeeId: 'EMP-001', date: '2024-07-28', category: 'Food', amount: 45.50, description: 'Team lunch', status: 'Submitted' },
    { id: 3, employeeId: 'EMP-002', date: '2024-07-29', category: 'Supplies', amount: 89.99, description: 'New keyboard and mouse', status: 'Submitted' },
    { id: 4, employeeId: 'EMP-003', date: '2024-07-30', category: 'Other', amount: 250.00, description: 'Software subscription', status: 'Rejected' },
    { id: 5, employeeId: 'EMP-001', date: '2024-08-01', category: 'Travel', amount: 300.00, description: 'Flight tickets for conference', status: 'Submitted' },
];
const MOCK_SHIFTS = ['Day Shift (9AM-5PM)', 'Night Shift (9PM-5AM)', 'Off Day'];
// --- END MOCK DATA ---

const getTodayDateString = () => new Date().toISOString().split('T')[0];

export type ActiveTab = 'dashboard' | 'history' | 'reports' | 'admin' | 'hr' | 'settings';

const App: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const storedTheme = localStorage.getItem('nexo-hr-theme');
    if (storedTheme === 'light' || storedTheme === 'dark') {
      return storedTheme;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'dark'; // Default theme
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [currentUser] = useState<Employee>(MOCK_EMPLOYEE);
  const [attendanceRecords, setAttendanceRecords] = useState<CheckIn[]>(MOCK_ATTENDANCE_HISTORY);
  const [leaveTypes] = useState<LeaveType[]>(MOCK_LEAVE_TYPES);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>(MOCK_LEAVE_BALANCES);
  const [leaveApplications, setLeaveApplications] = useState<LeaveApplication[]>(MOCK_LEAVE_APPLICATIONS);
  const [salarySlips] = useState<SalarySlip[]>(MOCK_SALARY_SLIPS);
  const [expenseClaims, setExpenseClaims] = useState<ExpenseClaim[]>(MOCK_EXPENSE_CLAIMS);
  const [hrActionLog, setHrActionLog] = useState<HRActionLog[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  const [selectedLeaveApps, setSelectedLeaveApps] = useState<number[]>([]);
  const [selectedExpenseClaims, setSelectedExpenseClaims] = useState<number[]>([]);

  const [isLeaveModalOpen, setLeaveModalOpen] = useState(false);
  const [isSalaryModalOpen, setSalaryModalOpen] = useState(false);
  const [isProfileModalOpen, setProfileModalOpen] = useState(false);
  const [isExpenseModalOpen, setExpenseModalOpen] = useState(false);
  const [selectedSlip, setSelectedSlip] = useState<SalarySlip | null>(null);
  const [isNotificationPanelOpen, setNotificationPanelOpen] = useState(false);
  
  const [isCheckInOutModalOpen, setCheckInOutModalOpen] = useState(false);
  const [checkInOutAction, setCheckInOutAction] = useState<'in' | 'out' | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  
  const [shiftAssignment, setShiftAssignment] = useState({
    employeeId: '',
    shift: MOCK_SHIFTS[0],
    startDate: '',
    endDate: '',
  });

  const [leaveFilter, setLeaveFilter] = useState({
    employeeId: 'all',
    status: 'all' as 'all' | LeaveApplication['status'],
    startDate: '',
    endDate: ''
  });
  
  const [toast, setToast] = useState<{ message: string; visible: boolean } | null>(null);

  useEffect(() => {
    const body = document.body;
    if (theme === 'light') {
      body.classList.add('bg-slate-100');
      body.classList.remove('bg-nexo-dark');
    } else {
      body.classList.add('bg-nexo-dark');
      body.classList.remove('bg-slate-100');
    }
    localStorage.setItem('nexo-hr-theme', theme);
  }, [theme]);
  
    // Close notification panel if clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (isNotificationPanelOpen && !target.closest('.notification-panel') && !target.closest('.notification-button')) {
        setNotificationPanelOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isNotificationPanelOpen]);
  
  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'dark' ? 'light' : 'dark'));
  };

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => {
        setToast(prev => prev ? { ...prev, visible: false } : null);
        setTimeout(() => setToast(null), 300); // Allow fade out
    }, 3000);
  };
  
  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      id: Date.now(),
      timestamp: new Date(),
      read: false,
      ...notification,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const handleMarkAsRead = (id: number) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const todayCheckIn = attendanceRecords.find(
    record => record.employeeId === currentUser.id && record.date === getTodayDateString()
  );

  const handleOpenCheckInModal = () => {
    if (todayCheckIn) {
      alert("You have already checked in today.");
      return;
    }
    setCheckInOutAction('in');
    setCheckInOutModalOpen(true);
  };

  const handleOpenCheckOutModal = () => {
    if (!todayCheckIn || todayCheckIn.checkOutTime) {
      alert("Invalid action. You are not currently checked in.");
      return;
    }
    setCheckInOutAction('out');
    setCheckInOutModalOpen(true);
  };

  const handleConfirmCheckInOut = (location: string, locationName: string) => {
    if (checkInOutAction === 'in') {
      setIsCheckingIn(true);
      const newCheckIn: CheckIn = {
        employeeId: currentUser.id,
        date: getTodayDateString(),
        checkInTime: new Date(),
        checkInLocation: location,
        checkInLocationName: locationName,
        status: 'Present',
        shift: 'Day Shift (9AM-5PM)',
      };
      setTimeout(() => {
        setAttendanceRecords(prev => [...prev, newCheckIn]);
        showToast(`Checked in successfully at ${locationName}.`);
        setIsCheckingIn(false);
        setCheckInOutModalOpen(false);
        setCheckInOutAction(null);
      }, 500);
    } else if (checkInOutAction === 'out') {
      setIsCheckingOut(true);
      setTimeout(() => {
        setAttendanceRecords(prev => prev.map(record =>
          record.date === getTodayDateString() && record.employeeId === currentUser.id
            ? { ...record, checkOutTime: new Date(), checkOutLocation: location, checkOutLocationName: locationName }
                        : record
        ));
        showToast(`Checked out successfully from ${locationName}.`);
        setIsCheckingOut(false);
        setCheckInOutModalOpen(false);
        setCheckInOutAction(null);
      }, 500);
    }
  };

  const handleApplyLeave = (leaveTypeId: string, fromDate: string, toDate: string, reason: string) => {
    const balance = leaveBalances.find(b => b.employeeId === currentUser.id && b.leaveTypeId === leaveTypeId);
    const from = new Date(fromDate + 'T00:00:00');
    const to = new Date(toDate + 'T00:00:00');
    const duration = (to.getTime() - from.getTime()) / (1000 * 3600 * 24) + 1;

    if (balance && (balance.total - balance.used) < duration) {
        alert("Action failed: Insufficient leave balance.");
        return;
    }

    const newApplication: LeaveApplication = {
        id: Date.now(),
        employeeId: currentUser.id,
        leaveTypeId,
        fromDate,
        toDate,
        reason,
        status: 'Applied'
    };
    setLeaveApplications(prev => [newApplication, ...prev]);
    setLeaveModalOpen(false);
    
    const leaveTypeName = leaveTypes.find(lt => lt.id === leaveTypeId)?.name || 'Leave';
    addNotification({
        recipientId: 'ADMIN',
        title: 'New Leave Application',
        message: `${currentUser.name} has applied for ${leaveTypeName} from ${fromDate} to ${toDate}.`,
    });
  };

  const addToActionLog = (action: string, performedBy: string) => {
    const newLog: HRActionLog = {
        id: Date.now(),
        action,
        employeeName: performedBy,
        timestamp: new Date(),
    };
    setHrActionLog(prev => [newLog, ...prev]);
  };

  const handleApproveLeave = (applicationId: number) => {
    const application = leaveApplications.find(app => app.id === applicationId);
    if (!application) return;

    const employee = MOCK_EMPLOYEES.find(emp => emp.id === application.employeeId);
    if (!employee) return;

    const from = new Date(application.fromDate + 'T00:00:00');
    const to = new Date(application.toDate + 'T00:00:00');
    const duration = (to.getTime() - from.getTime()) / (1000 * 3600 * 24) + 1;

    const balance = leaveBalances.find(b => b.employeeId === application.employeeId && b.leaveTypeId === application.leaveTypeId);
    if (balance && (balance.total - balance.used) < duration) {
        alert("Employee has insufficient leave balance for this request.");
        return;
    }

    setLeaveApplications(prev =>
      prev.map(app => app.id === applicationId ? { ...app, status: 'Approved' } : app)
    );
    setLeaveBalances(prev =>
      prev.map(b => (b.employeeId === application.employeeId && b.leaveTypeId === application.leaveTypeId) ? { ...b, used: b.used + duration } : b)
    );
    addToActionLog(`Approved leave for ${employee.name} (req #${applicationId})`, currentUser.name);
    
    addNotification({
        recipientId: application.employeeId,
        title: 'Leave Request Approved',
        message: `Your leave request from ${application.fromDate} to ${application.toDate} has been approved.`
    });
  };

  const handleRejectLeave = (applicationId: number) => {
    const application = leaveApplications.find(app => app.id === applicationId);
    if (!application) return;

    const employee = MOCK_EMPLOYEES.find(emp => emp.id === application.employeeId);
    if (!employee) return;

    setLeaveApplications(prev =>
      prev.map(app => app.id === applicationId ? { ...app, status: 'Rejected' } : app)
    );
    addToActionLog(`Rejected leave for ${employee.name} (req #${applicationId})`, currentUser.name);

    addNotification({
        recipientId: application.employeeId,
        title: 'Leave Request Rejected',
        message: `Your leave request from ${application.fromDate} to ${application.toDate} has been rejected.`
    });
  };

  const handleViewSlip = (slip: SalarySlip) => {
    setSelectedSlip(slip);
    setSalaryModalOpen(true);
  };
  
  const handleAddExpense = (data: Omit<ExpenseClaim, 'id' | 'employeeId' | 'status'>) => {
    const newClaim: ExpenseClaim = {
        id: Date.now(),
        employeeId: currentUser.id,
        status: 'Submitted',
        ...data
    };
    setExpenseClaims(prev => [newClaim, ...prev]);
    setExpenseModalOpen(false);
    
    addNotification({
        recipientId: 'ADMIN',
        title: 'New Expense Claim',
        message: `${currentUser.name} submitted an expense claim for $${data.amount.toFixed(2)}.`,
    });
    showToast('Expense claim submitted successfully.');
  };

  const handleApproveExpense = (claimId: number) => {
      const claim = expenseClaims.find(c => c.id === claimId);
      if (!claim) return;
      
      const employee = MOCK_EMPLOYEES.find(e => e.id === claim.employeeId);
      if (!employee) return;
      
      setExpenseClaims(prev => prev.map(c => c.id === claimId ? { ...c, status: 'Approved' } : c));
      addToActionLog(`Approved expense claim for ${employee.name} ($${claim.amount.toFixed(2)})`, currentUser.name);
      
      addNotification({
          recipientId: claim.employeeId,
          title: 'Expense Claim Approved',
          message: `Your expense claim for "${claim.description}" ($${claim.amount.toFixed(2)}) has been approved.`
      });
  };

  const handleRejectExpense = (claimId: number) => {
      const claim = expenseClaims.find(c => c.id === claimId);
      if (!claim) return;

      const employee = MOCK_EMPLOYEES.find(e => e.id === claim.employeeId);
      if (!employee) return;

      setExpenseClaims(prev => prev.map(c => c.id === claimId ? { ...c, status: 'Rejected' } : c));
      addToActionLog(`Rejected expense claim for ${employee.name} ($${claim.amount.toFixed(2)})`, currentUser.name);

      addNotification({
          recipientId: claim.employeeId,
          title: 'Expense Claim Rejected',
          message: `Your expense claim for "${claim.description}" ($${claim.amount.toFixed(2)}) has been rejected.`
      });
  };


  const sortedApplications = [...leaveApplications].sort(
    (a, b) => new Date(b.fromDate).getTime() - new Date(a.fromDate).getTime()
  );
  
  const sortedExpenseClaims = [...expenseClaims].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleShiftAssignmentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setShiftAssignment(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAssignShift = (e: React.FormEvent) => {
      e.preventDefault();
      const { employeeId, shift, startDate, endDate } = shiftAssignment;
      
      if (!employeeId) {
        alert('Please select an employee.');
        return;
      }

      if (!startDate || !endDate) {
          alert('Please select a start and end date.');
          return;
      }

      const start = new Date(startDate + 'T00:00:00');
      const end = new Date(endDate + 'T00:00:00');

      if (start > end) {
          alert('Start date cannot be after end date.');
          return;
      }
      
      const employee = MOCK_EMPLOYEES.find(emp => emp.id === employeeId);
      if (!employee) return;

      setAttendanceRecords(prevRecords =>
          prevRecords.map(record => {
              const recordDate = new Date(record.date + 'T00:00:00');
              if (record.employeeId === employeeId && recordDate >= start && recordDate <= end) {
                  return { ...record, shift: shift };
              }
              return record;
          })
      );
      
      addToActionLog(`Assigned shift "${shift}" to ${employee.name} from ${startDate} to ${endDate}`, currentUser.name);
      alert(`Shift assigned successfully to ${employee.name}.`);
      setShiftAssignment({ employeeId: '', shift: MOCK_SHIFTS[0], startDate: '', endDate: '' });
      
      addNotification({
          recipientId: employee.id,
          title: 'Shift Assigned',
          message: `You have been assigned the "${shift}" from ${startDate} to ${endDate}.`
      });
  };
  
  const handleLogin = (email: string, pass: string) => {
    if (MOCK_USERS[email.toLowerCase()] === pass) {
        setIsAuthenticated(true);
        setLoginError(null);
    } else {
        setLoginError('Invalid email or password.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };
  
  const handleLeaveFilterChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    setLeaveFilter(prev => ({...prev, [e.target.name]: e.target.value}));
  };

  const filteredLeaveApplications = useMemo(() => {
    return sortedApplications.filter(app => {
      const { employeeId, status, startDate, endDate } = leaveFilter;
      if (employeeId !== 'all' && app.employeeId !== employeeId) return false;
      if (status !== 'all' && app.status !== status) return false;
      
      const appDate = new Date(app.fromDate);
      if (startDate && appDate < new Date(startDate)) return false;
      if (endDate && appDate > new Date(endDate)) return false;
      
      return true;
    });
  }, [sortedApplications, leaveFilter]);


    // --- BULK ACTION HANDLERS ---
    const handleToggleSelectLeaveApp = (appId: number) => {
        setSelectedLeaveApps(prev => prev.includes(appId) ? prev.filter(id => id !== appId) : [...prev, appId]);
    };

    const handleToggleSelectAllLeaveApps = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            const allAppliedIds = filteredLeaveApplications.filter(app => app.status === 'Applied').map(app => app.id);
            setSelectedLeaveApps(allAppliedIds);
        } else {
            setSelectedLeaveApps([]);
        }
    };

    const handleBulkApproveLeave = () => {
        let updatedApplications = [...leaveApplications];
        let updatedBalances = [...leaveBalances];
        const approvedDetails = [];
        selectedLeaveApps.forEach(appId => {
            const app = updatedApplications.find(a => a.id === appId);
            if (!app || app.status !== 'Applied') return;
            const duration = (new Date(app.toDate).getTime() - new Date(app.fromDate).getTime()) / (1000 * 3600 * 24) + 1;
            const balanceIndex = updatedBalances.findIndex(b => b.employeeId === app.employeeId && b.leaveTypeId === app.leaveTypeId);
            if (balanceIndex !== -1 && (updatedBalances[balanceIndex].total - updatedBalances[balanceIndex].used) >= duration) {
                updatedBalances[balanceIndex].used += duration;
                const appIndex = updatedApplications.findIndex(a => a.id === appId);
                updatedApplications[appIndex].status = 'Approved';
                approvedDetails.push(app);
            }
        });
        setLeaveApplications(updatedApplications);
        setLeaveBalances(updatedBalances);
        approvedDetails.forEach(app => addNotification({ recipientId: app.employeeId, title: 'Leave Request Approved', message: `Your leave from ${app.fromDate} to ${app.toDate} has been approved.`}));
        if (approvedDetails.length > 0) {
            addToActionLog(`Bulk approved ${approvedDetails.length} leave application(s).`, currentUser.name);
            showToast(`Approved ${approvedDetails.length} application(s).`);
        }
        setSelectedLeaveApps([]);
    };

    const handleBulkRejectLeave = () => {
        const rejectedDetails: LeaveApplication[] = [];
        const updatedApplications = leaveApplications.map(app => {
            if (selectedLeaveApps.includes(app.id) && app.status === 'Applied') {
                rejectedDetails.push(app);
                return { ...app, status: 'Rejected' };
            }
            return app;
        });
        setLeaveApplications(updatedApplications);
        rejectedDetails.forEach(app => addNotification({ recipientId: app.employeeId, title: 'Leave Request Rejected', message: `Your leave from ${app.fromDate} to ${app.toDate} has been rejected.` }));
        if (rejectedDetails.length > 0) {
            addToActionLog(`Bulk rejected ${rejectedDetails.length} leave application(s).`, currentUser.name);
            showToast(`Rejected ${rejectedDetails.length} application(s).`);
        }
        setSelectedLeaveApps([]);
    };
    
    const handleToggleSelectExpenseClaim = (claimId: number) => {
        setSelectedExpenseClaims(prev => prev.includes(claimId) ? prev.filter(id => id !== claimId) : [...prev, claimId]);
    };

    const handleToggleSelectAllExpenseClaims = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            const allSubmittedIds = sortedExpenseClaims.filter(c => c.status === 'Submitted').map(c => c.id);
            setSelectedExpenseClaims(allSubmittedIds);
        } else {
            setSelectedExpenseClaims([]);
        }
    };
    
    const handleBulkApproveExpense = () => {
        const approvedDetails: ExpenseClaim[] = [];
        const updatedClaims = expenseClaims.map(c => {
            if (selectedExpenseClaims.includes(c.id) && c.status === 'Submitted') {
                approvedDetails.push(c);
                return { ...c, status: 'Approved' };
            }
            return c;
        });
        setExpenseClaims(updatedClaims);
        approvedDetails.forEach(c => addNotification({ recipientId: c.employeeId, title: 'Expense Claim Approved', message: `Your expense claim for $${c.amount.toFixed(2)} on ${c.date} has been approved.` }));
        if (approvedDetails.length > 0) {
            addToActionLog(`Bulk approved ${approvedDetails.length} expense claim(s).`, currentUser.name);
            showToast(`Approved ${approvedDetails.length} claim(s).`);
        }
        setSelectedExpenseClaims([]);
    };
    
    const handleBulkRejectExpense = () => {
        const rejectedDetails: ExpenseClaim[] = [];
        const updatedClaims = expenseClaims.map(c => {
            if (selectedExpenseClaims.includes(c.id) && c.status === 'Submitted') {
                rejectedDetails.push(c);
                return { ...c, status: 'Rejected' };
            }
            return c;
        });
        setExpenseClaims(updatedClaims);
        rejectedDetails.forEach(c => addNotification({ recipientId: c.employeeId, title: 'Expense Claim Rejected', message: `Your expense claim for $${c.amount.toFixed(2)} on ${c.date} has been rejected.` }));
        if (rejectedDetails.length > 0) {
            addToActionLog(`Bulk rejected ${rejectedDetails.length} expense claim(s).`, currentUser.name);
            showToast(`Rejected ${rejectedDetails.length} claim(s).`);
        }
        setSelectedExpenseClaims([]);
    };


  const PageTitle: React.FC = () => {
    const titles: Record<ActiveTab, string> = {
        dashboard: 'My Self-Service Dashboard',
        history: 'My Attendance History',
        reports: 'Company Reports',
        admin: 'Admin Panel',
        hr: 'HR Tools',
        settings: 'Settings & Profile'
    };
    return <h2 className="text-3xl font-bold text-nexo-teal-light">{titles[activeTab]}</h2>;
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!isAuthenticated) {
    return <LoginPage onLogin={handleLogin} loginError={loginError} theme={theme} />;
  }

  return (
    <div className={`min-h-screen font-sans ${theme === 'dark' ? 'text-gray-200' : 'text-slate-800'}`}>
      <header className={`backdrop-blur-sm p-4 shadow-md flex justify-between items-center sticky top-0 z-10 ${theme === 'dark' ? 'bg-nexo-dark-card/50 border-slate-800' : 'bg-white/50 border-slate-200'}`}>
          <div className="flex items-center gap-3">
            <NexoLogo className="h-8 w-auto" />
            <h1 className="text-2xl font-bold tracking-wider text-nexo-teal-light">
              NEXO 4 HR
            </h1>
          </div>
          <div className="flex items-center space-x-4">
              <div className="flex items-baseline">
                  <span className={`hidden sm:inline text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Welcome </span>
                  <button 
                      onClick={() => setProfileModalOpen(true)}
                      className={`ml-1 font-semibold hover:text-nexo-teal-light transition ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}
                  >
                      {currentUser.name}
                  </button>
              </div>
              <button 
                onClick={() => setNotificationPanelOpen(prev => !prev)}
                className={`relative p-2 rounded-full notification-button ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-slate-700' : 'text-gray-500 hover:text-gray-800 hover:bg-slate-200'} transition`}
                aria-label="Toggle notifications"
              >
                <BellIcon className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                  </span>
                )}
              </button>
              <button onClick={handleLogout} className={`flex items-center space-x-2 ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-800'} transition`}>
                  <LogoutIcon className="w-5 h-5"/>
                  <span className="hidden sm:inline">Logout</span>
              </button>
          </div>
      </header>
      
      <div className="relative">
        <NotificationPanel
          isOpen={isNotificationPanelOpen}
          onClose={() => setNotificationPanelOpen(false)}
          notifications={notifications}
          onMarkAsRead={handleMarkAsRead}
          onMarkAllAsRead={handleMarkAllAsRead}
          theme={theme}
        />
      </div>

      <main className="p-4 sm:p-6 lg:p-8 pb-24">
        <div className="mb-6">
            <PageTitle />
        </div>

        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AttendanceCard 
              todayCheckIn={todayCheckIn}
              onCheckIn={handleOpenCheckInModal}
              onCheckOut={handleOpenCheckOutModal}
              theme={theme}
            />
            <SalaryCard 
              slips={salarySlips}
              onViewSlip={handleViewSlip}
              theme={theme}
            />
            <LeaveCard
              balances={leaveBalances.filter(b => b.employeeId === currentUser.id)}
              leaveTypes={leaveTypes}
              applications={leaveApplications.filter(app => app.employeeId === currentUser.id)}
              onApplyLeave={() => setLeaveModalOpen(true)}
              theme={theme}
            />
            <ExpenseCard
                claims={expenseClaims.filter(c => c.employeeId === currentUser.id)}
                onAddExpense={() => setExpenseModalOpen(true)}
                theme={theme}
             />
          </div>
        )}

        {activeTab === 'history' && (
           <AttendanceHistory records={attendanceRecords} theme={theme} />
        )}
        
        {activeTab === 'reports' && (
            <ReportsPage 
                employees={MOCK_EMPLOYEES}
                leaveBalances={leaveBalances}
                leaveTypes={leaveTypes}
                attendanceRecords={attendanceRecords}
                expenseClaims={expenseClaims}
                theme={theme}
            />
        )}

        {activeTab === 'admin' && (
             <div className="grid grid-cols-1 gap-6">
                {/* Leave Management */}
                <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
                    <h3 className={`text-xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Leave Application Management</h3>

                    <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 mb-4 rounded-md ${theme === 'dark' ? 'bg-slate-800/50' : 'bg-slate-50 border'}`}>
                        <select name="employeeId" value={leaveFilter.employeeId} onChange={handleLeaveFilterChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}>
                            <option value="all">All Employees</option>
                            {MOCK_EMPLOYEES.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                        </select>
                        <select name="status" value={leaveFilter.status} onChange={handleLeaveFilterChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}>
                            <option value="all">All Statuses</option>
                            <option value="Applied">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                        <input type="date" name="startDate" value={leaveFilter.startDate} onChange={handleLeaveFilterChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`} />
                        <input type="date" name="endDate" value={leaveFilter.endDate} onChange={handleLeaveFilterChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`} />
                    </div>
                    
                    {selectedLeaveApps.length > 0 && (
                        <div className={`flex items-center justify-between p-3 mb-4 rounded-md ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100 border'}`}>
                            <span className="font-semibold">{selectedLeaveApps.length} item(s) selected</span>
                            <div className="flex gap-2">
                                <button onClick={handleBulkApproveLeave} className="px-3 py-1 text-sm rounded-md text-white bg-green-600 hover:bg-green-700 transition flex items-center gap-1">
                                    <CheckCircleIcon className="w-4 h-4" /> Approve
                                </button>
                                <button onClick={handleBulkRejectLeave} className="px-3 py-1 text-sm rounded-md text-white bg-red-600 hover:bg-red-700 transition flex items-center gap-1">
                                    <XCircleIcon className="w-4 h-4" /> Reject
                                </button>
                            </div>
                        </div>
                    )}
                    
                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                        {filteredLeaveApplications.length > 0 ? filteredLeaveApplications.map(app => {
                            const employee = MOCK_EMPLOYEES.find(e => e.id === app.employeeId);
                            const statusInfo = getLeaveStatusInfo(app.status, theme);
                            const iconBaseClasses = "w-3.5 h-3.5";

                            return (
                              <div key={app.id} className={`p-4 rounded-md flex items-start sm:items-center gap-4 ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50 border border-slate-200'}`}>
                                  {app.status === 'Applied' ? (
                                    <input 
                                        type="checkbox"
                                        className="mt-1 h-4 w-4 rounded border-gray-300 text-nexo-teal focus:ring-nexo-teal"
                                        checked={selectedLeaveApps.includes(app.id)}
                                        onChange={() => handleToggleSelectLeaveApp(app.id)}
                                        aria-label={`Select leave application from ${employee?.name}`}
                                    />
                                  ) : (<div className="w-4 flex-shrink-0" />)}
                                  
                                  <div className='flex-grow'>
                                      <div className='flex items-center gap-3 mb-2'>
                                          <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{employee?.name || 'Unknown Employee'}</p>
                                          <span className={`${statusInfo.className} inline-flex items-center gap-1.5`}>
                                              {app.status === 'Applied' && <InformationCircleIcon className={iconBaseClasses} />}
                                              {app.status === 'Approved' && <CheckCircleIcon className={iconBaseClasses} />}
                                              {app.status === 'Rejected' && <XCircleIcon className={iconBaseClasses} />}
                                              {statusInfo.text}
                                          </span>
                                      </div>
                                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                          <strong>{leaveTypes.find(lt => lt.id === app.leaveTypeId)?.name}:</strong> {app.fromDate} to {app.toDate}
                                      </p>
                                      <p className={`text-xs mt-1 italic ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>"{app.reason}"</p>
                                  </div>
                                  <div className="flex-shrink-0 flex gap-2">
                                      {app.status === 'Applied' ? (
                                          <>
                                              <button onClick={() => handleApproveLeave(app.id)} className="px-3 py-1 text-sm rounded-md text-white bg-green-600 hover:bg-green-700 transition flex items-center gap-1" aria-label={`Approve leave for ${employee?.name || 'Unknown'}`}> <CheckCircleIcon className="w-4 h-4" /> Approve </button>
                                              <button onClick={() => handleRejectLeave(app.id)} className="px-3 py-1 text-sm rounded-md text-white bg-red-600 hover:bg-red-700 transition flex items-center gap-1" aria-label={`Reject leave for ${employee?.name || 'Unknown'}`}> <XCircleIcon className="w-4 h-4" /> Reject </button>
                                          </>
                                      ) : ( <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Action Taken</p> )}
                                  </div>
                              </div>
                            );
                        }) : ( <p className={`text-center py-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No leave applications match the current filters.</p> )}
                    </div>
                </div>
                 {/* Expense Claims */}
                <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
                     <div className="flex items-center mb-4">
                        <CreditCardIcon className="w-6 h-6 text-nexo-teal mr-3" />
                        <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Expense Claim Approvals</h3>
                    </div>

                    {selectedExpenseClaims.length > 0 && (
                        <div className={`flex items-center justify-between p-3 mb-4 rounded-md ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100 border'}`}>
                            <span className="font-semibold">{selectedExpenseClaims.length} item(s) selected</span>
                            <div className="flex gap-2">
                                <button onClick={handleBulkApproveExpense} className="px-3 py-1 text-sm rounded-md text-white bg-green-600 hover:bg-green-700 transition flex items-center gap-1">
                                    <CheckCircleIcon className="w-4 h-4" /> Approve
                                </button>
                                <button onClick={handleBulkRejectExpense} className="px-3 py-1 text-sm rounded-md text-white bg-red-600 hover:bg-red-700 transition flex items-center gap-1">
                                    <XCircleIcon className="w-4 h-4" /> Reject
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                         {sortedExpenseClaims.length > 0 ? sortedExpenseClaims.map(claim => {
                            const employee = MOCK_EMPLOYEES.find(e => e.id === claim.employeeId);
                            const statusInfo = getExpenseStatusInfo(claim.status, theme);
                            return (
                              <div key={claim.id} className={`p-4 rounded-md flex items-start sm:items-center gap-4 ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50 border border-slate-200'}`}>
                                  {claim.status === 'Submitted' ? (
                                      <input
                                          type="checkbox"
                                          className="mt-1 h-4 w-4 rounded border-gray-300 text-nexo-teal focus:ring-nexo-teal"
                                          checked={selectedExpenseClaims.includes(claim.id)}
                                          onChange={() => handleToggleSelectExpenseClaim(claim.id)}
                                          aria-label={`Select expense claim from ${employee?.name}`}
                                      />
                                  ) : (<div className="w-4 flex-shrink-0" />)}

                                  <div className='flex-grow'>
                                      <div className='flex items-center gap-3 mb-2'>
                                          <p className={`font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{employee?.name || 'Unknown'}</p>
                                           <span className={`${statusInfo.className} inline-flex items-center gap-1.5`}>
                                                {claim.status === 'Submitted' && <InformationCircleIcon className="w-3.5 h-3.5" />}
                                                {claim.status === 'Approved' && <CheckCircleIcon className="w-3.5 h-3.5" />}
                                                {claim.status === 'Rejected' && <XCircleIcon className="w-3.5 h-3.5" />}
                                                {statusInfo.text}
                                           </span>
                                      </div>
                                      <p className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                          <strong>${claim.amount.toFixed(2)} ({claim.category})</strong> on {claim.date}
                                      </p>
                                      <p className={`text-xs mt-1 italic ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>"{claim.description}"</p>
                                  </div>
                                  <div className="flex-shrink-0 flex gap-2">
                                      {claim.status === 'Submitted' ? (
                                          <>
                                              <button onClick={() => handleApproveExpense(claim.id)} className="px-3 py-1 text-sm rounded-md text-white bg-green-600 hover:bg-green-700 transition flex items-center gap-1"> <CheckCircleIcon className="w-4 h-4" /> Approve </button>
                                              <button onClick={() => handleRejectExpense(claim.id)} className="px-3 py-1 text-sm rounded-md text-white bg-red-600 hover:bg-red-700 transition flex items-center gap-1"> <XCircleIcon className="w-4 h-4" /> Reject </button>
                                          </>
                                      ) : ( <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Action Taken</p> )}
                                  </div>
                              </div>
                            );
                        }) : ( <p className={`text-center py-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No expense claims found.</p> )}
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'hr' && (
             <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Shift Management */}
                    <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
                        <div className="flex items-center mb-4">
                            <SwitchHorizontalIcon className="w-6 h-6 text-nexo-teal mr-3" />
                            <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Shift Management</h3>
                        </div>
                        <form onSubmit={handleAssignShift} className="space-y-4">
                            <div>
                                <label htmlFor="employee-select" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Employee</label>
                                <select id="employee-select" name="employeeId" value={shiftAssignment.employeeId} onChange={handleShiftAssignmentChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${ theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}>
                                    <option value="" disabled>Select Employee</option>
                                    {MOCK_EMPLOYEES.map(e => <option key={e.id} value={e.id}>{e.name} ({e.id})</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="shift-select" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Shift</label>
                                <select id="shift-select" name="shift" value={shiftAssignment.shift} onChange={handleShiftAssignmentChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${ theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}>
                                    {MOCK_SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="shift-start-date" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Start Date</label>
                                    <input type="date" id="shift-start-date" name="startDate" value={shiftAssignment.startDate} onChange={handleShiftAssignmentChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${ theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`} />
                                </div>
                                <div>
                                    <label htmlFor="shift-end-date" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>End Date</label>
                                    <input type="date" id="shift-end-date" name="endDate" value={shiftAssignment.endDate} onChange={handleShiftAssignmentChange} className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${ theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`} />
                                </div>
                            </div>
                            <button type="submit" className="w-full px-4 py-2 rounded-md text-white bg-nexo-teal hover:bg-nexo-teal-light transition">Assign Shift</button>
                        </form>
                    </div>
                    {/* HR Action Log */}
                    <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
                        <div className="flex items-center mb-4">
                            <ClipboardListIcon className="w-6 h-6 text-nexo-teal mr-3" />
                            <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>HR Action Log</h3>
                        </div>
                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {hrActionLog.length > 0 ? hrActionLog.map(log => (
                                <div key={log.id} className={`p-3 rounded-md text-sm ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-50 border border-slate-200'}`}>
                                    <p className={`${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
                                        <strong>{log.employeeName}:</strong> {log.action}
                                    </p>
                                    <p className={`text-xs mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{log.timestamp.toLocaleString()}</p>
                                </div>
                            )) : (
                                <p className={`text-center py-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>No actions logged yet.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )}

        {activeTab === 'settings' && (
             <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
                <div className="space-y-6">
                     <div>
                        <h3 className={`text-lg font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Appearance</h3>
                        <div className={`p-4 rounded-md flex justify-between items-center ${theme === 'dark' ? 'bg-slate-700' : 'bg-slate-100 border'}`}>
                            <span className="font-medium">Theme</span>
                            <button onClick={toggleTheme} className={`p-2 rounded-full ${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-slate-600' : 'text-gray-500 hover:text-gray-800 hover:bg-slate-200'} transition`} aria-label="Toggle theme">
                                {theme === 'dark' ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </main>

      <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} theme={theme} />

      {/* Toast Notification */}
      {toast && (
          <div className={`fixed bottom-24 sm:bottom-6 right-6 z-50 transition-all duration-300 ease-out ${toast.visible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-2xl ${theme === 'dark' ? 'bg-nexo-teal text-white' : 'bg-nexo-teal-light text-white'}`}>
                  <CheckCircleIcon className="w-6 h-6" />
                  <span className="font-semibold">{toast.message}</span>
              </div>
          </div>
      )}

      <LeaveApplicationModal isOpen={isLeaveModalOpen} onClose={() => setLeaveModalOpen(false)} onSubmit={handleApplyLeave} leaveTypes={leaveTypes} leaveBalances={leaveBalances.filter(b => b.employeeId === currentUser.id)} theme={theme} />
      <SalarySlipModal isOpen={isSalaryModalOpen} onClose={() => setSalaryModalOpen(false)} slip={selectedSlip} theme={theme} />
      <ProfileModal 
        isOpen={isProfileModalOpen} 
        onClose={() => setProfileModalOpen(false)} 
        employee={currentUser} 
        records={attendanceRecords} 
        leaveBalances={leaveBalances.filter(b => b.employeeId === currentUser.id)}
        leaveTypes={leaveTypes}
        theme={theme} 
      />
      <CheckInOutModal 
        isOpen={isCheckInOutModalOpen}
        onClose={() => setCheckInOutModalOpen(false)}
        onConfirm={handleConfirmCheckInOut}
        action={checkInOutAction!}
        theme={theme}
        isConfirming={isCheckingIn || isCheckingOut}
      />
      <ExpenseClaimModal
        isOpen={isExpenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onSubmit={handleAddExpense}
        theme={theme}
      />
    </div>
  );
};

export default App;