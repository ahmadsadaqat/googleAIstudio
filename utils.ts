import { LeaveApplication, ExpenseClaim } from './types';

type Theme = 'light' | 'dark';

/**
 * Provides consistent display text and styling for leave application statuses.
 * @param status The status of the leave application.
 * @param theme The current UI theme ('light' or 'dark').
 * @returns An object with the display text and the appropriate Tailwind CSS classes.
 */
export const getLeaveStatusInfo = (status: LeaveApplication['status'], theme: Theme) => {
  const baseClasses = 'text-xs font-bold px-2 py-1 rounded-full';

  switch (status) {
    case 'Approved':
      return {
        text: 'Approved',
        className: `${baseClasses} ${theme === 'dark' ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-800'}`
      };
    case 'Rejected':
      return {
        text: 'Rejected',
        className: `${baseClasses} ${theme === 'dark' ? 'bg-red-500/20 text-red-300' : 'bg-red-100 text-red-800'}`
      };
    case 'Applied':
    default:
      return {
        text: 'Pending',
        className: `${baseClasses} ${theme === 'dark' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-yellow-100 text-yellow-800'}`
      };
  }
};

/**
 * Provides consistent display text and styling for expense claim statuses.
 * @param status The status of the expense claim.
 * @param theme The current UI theme ('light' or 'dark').
 * @returns An object with the display text and the appropriate Tailwind CSS classes.
 */
export const getExpenseStatusInfo = (status: ExpenseClaim['status'], theme: Theme) => {
  const baseClasses = 'text-xs font-bold px-2 py-1 rounded-full';

  switch (status) {
    case 'Approved':
      return {
        text: 'Approved',
        className: `${baseClasses} ${theme === 'dark' ? 'bg-green-500/20 text-green-300' : 'bg-green-100 text-green-800'}`
      };
    case 'Rejected':
      return {
        text: 'Rejected',
        className: `${baseClasses} ${theme === 'dark' ? 'bg-red-500/20 text-red-300' : 'bg-red-100 text-red-800'}`
      };
    case 'Submitted':
    default:
      return {
        text: 'Submitted',
        className: `${baseClasses} ${theme === 'dark' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-yellow-100 text-yellow-800'}`
      };
  }
};
