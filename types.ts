export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface CheckIn {
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkInTime: Date;
  checkOutTime?: Date;
  checkInLocation?: string; // "latitude, longitude"
  checkOutLocation?: string; // "latitude, longitude"
  checkInLocationName?: string;
  checkOutLocationName?: string;
  status: 'Present' | 'Absent' | 'On Leave';
  shift?: string;
}

export interface LeaveType {
  id: string;
  name: string;
}

export interface LeaveBalance {
  employeeId: string;
  leaveTypeId: string;
  total: number;
  used: number;
}

export interface LeaveApplication {
  id: number;
  employeeId: string;
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: 'Applied' | 'Approved' | 'Rejected';
}

export interface SalarySlip {
  id: string;
  employeeId: string;
  month: string;
  year: number;
  grossPay: number;
  netPay: number;
  components: {
    earnings: SalaryComponent[];
    deductions: SalaryComponent[];
  };
}

export interface SalaryComponent {
  name: string;
  amount: number;
}

export interface ExpenseClaim {
  id: number;
  employeeId: string;
  date: string; // YYYY-MM-DD
  category: 'Travel' | 'Food' | 'Supplies' | 'Other';
  amount: number;
  description: string;
  status: 'Submitted' | 'Approved' | 'Rejected';
}

export interface HRActionLog {
  id: number;
  action: string;
  employeeName: string;
  timestamp: Date;
}

export interface Notification {
  id: number;
  recipientId: string; // 'EMP-001' for employee, 'ADMIN' for admin
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
}