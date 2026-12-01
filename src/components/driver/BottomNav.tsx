import React from 'react';
import { MapPin, CalendarCheck, Wallet, History, User } from 'lucide-react';
import { useParking } from '../../context/ParkingContext';

export type DriverTab = 'explore' | 'active' | 'wallet' | 'history' | 'profile';

interface BottomNavProps {
  activeTab: DriverTab;
  onSelectTab: (tab: DriverTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onSelectTab }) => {
  const { activeBooking } = useParking();

  const tabs: Array<{
    id: DriverTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: boolean;
  }> = [
    { id: 'explore', label: 'Map', icon: MapPin },
    { id: 'active', label: 'Bookings', icon: CalendarCheck, badge: Boolean(activeBooking) },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
    { id: 'history', label: 'History', icon: History },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <nav
      role="navigation"
      aria-label="Bottom Navigation"
      className="w-full bg-white dark:bg-[#1E293B] border-t border-[#DDE5EC] dark:border-[#334155] shadow-sm select-none flex-shrink-0 z-30"
    >
      <div className="max-w-md mx-auto flex items-center justify-between px-2 py-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-selected={isActive}
              className={`flex-1 min-h-[48px] py-1 px-1 flex flex-col items-center justify-center gap-1 transition-colors relative rounded-[12px] ${
                isActive
                  ? 'text-[#0E9F8E] dark:text-[#14B8A6] font-medium'
                  : 'text-[#5B6B7C] dark:text-[#94A3B8] hover:text-[#0B1F3A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <Icon className="w-6 h-6" strokeWidth={isActive ? 2 : 1.75} />
                {tab.badge && (
                  <span
                    className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-[#0E9F8E] dark:bg-[#14B8A6] ring-2 ring-white dark:ring-[#1E293B]"
                    title="Active booking in progress"
                  />
                )}
              </div>
              <span className="text-[12px] leading-none tracking-tight">
                {tab.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-8 h-[2.5px] rounded-full bg-[#0E9F8E] dark:bg-[#14B8A6]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
