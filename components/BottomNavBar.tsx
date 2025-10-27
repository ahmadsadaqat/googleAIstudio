

import React from 'react';
import { ActiveTab } from '../App';
import { HomeIcon, ClipboardListIcon, ShieldCheckIcon, BriefcaseIcon, CogIcon, ChartBarIcon } from './IconComponents';

interface BottomNavBarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  theme: 'light' | 'dark';
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, setActiveTab, theme }) => {
  const navItems: { tab: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { tab: 'dashboard', label: 'Dashboard', icon: <HomeIcon className="w-6 h-6" /> },
    { tab: 'history', label: 'History', icon: <ClipboardListIcon className="w-6 h-6" /> },
    { tab: 'reports', label: 'Reports', icon: <ChartBarIcon className="w-6 h-6" /> },
    { tab: 'admin', label: 'Admin', icon: <ShieldCheckIcon className="w-6 h-6" /> },
    { tab: 'hr', label: 'HR', icon: <BriefcaseIcon className="w-6 h-6" /> },
    { tab: 'settings', label: 'Settings', icon: <CogIcon className="w-6 h-6" /> },
  ];

  return (
    <nav className={`fixed bottom-0 left-0 right-0 z-20 border-t ${theme === 'dark' ? 'bg-nexo-dark-card border-slate-800' : 'bg-white border-slate-200'}`}>
      <div className="flex justify-around max-w-screen-md mx-auto">
        {navItems.map(({ tab, label, icon }) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex flex-col items-center justify-center w-full pt-2 pb-1 text-xs font-medium transition-colors duration-200 ${
              activeTab === tab
                ? 'text-nexo-teal'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-white'
                : 'text-gray-500 hover:text-nexo-teal'
            }`}
            aria-current={activeTab === tab ? 'page' : undefined}
          >
            {icon}
            <span className="mt-1">{label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default BottomNavBar;