import React from 'react';
import { Notification } from '../types';
import { BellIcon } from './IconComponents';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: Notification[];
  onMarkAsRead: (id: number) => void;
  onMarkAllAsRead: () => void;
  theme: 'light' | 'dark';
}

const NotificationPanel: React.FC<NotificationPanelProps> = ({ isOpen, notifications, onMarkAsRead, onMarkAllAsRead, theme }) => {
  if (!isOpen) return null;

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className={`notification-panel absolute top-16 right-4 w-full max-w-sm rounded-lg shadow-2xl border z-30 ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-700' : 'bg-white border-slate-200'}`}>
      <div className={`flex justify-between items-center p-4 border-b ${theme === 'dark' ? 'border-slate-700' : 'border-slate-200'}`}>
        <h3 className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Notifications</h3>
        {unreadCount > 0 && (
          <button onClick={onMarkAllAsRead} className={`text-xs font-semibold hover:underline ${theme === 'dark' ? 'text-nexo-teal-light' : 'text-nexo-teal'}`}>
            Mark all as read
          </button>
        )}
      </div>
      <div className="max-h-96 overflow-y-auto">
        {notifications.length > 0 ? (
          notifications.map(notification => (
            <div
              key={notification.id}
              onClick={() => onMarkAsRead(notification.id)}
              className={`p-4 border-b cursor-pointer transition-colors ${
                theme === 'dark'
                  ? `border-slate-700 ${notification.read ? 'hover:bg-slate-700/50' : 'bg-nexo-teal/10 hover:bg-nexo-teal/20'}`
                  : `border-slate-200 ${notification.read ? 'hover:bg-slate-50' : 'bg-teal-50 hover:bg-teal-100'}`
              }`}
            >
              <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{notification.title}</p>
              <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>{notification.message}</p>
              <p className={`text-xs mt-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                {new Date(notification.timestamp).toLocaleString()}
              </p>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <BellIcon className={`w-12 h-12 mb-4 ${theme === 'dark' ? 'text-slate-600' : 'text-slate-300'}`} />
            <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>All caught up!</p>
            <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>You have no new notifications.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
