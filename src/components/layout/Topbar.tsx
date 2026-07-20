import React from 'react';
import { Search, Bell, HelpCircle, Grid3X3, Menu } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useSidebar } from '../../context/SidebarContext';

interface TopbarProps {
  searchPlaceholder?: string;
}

const Topbar: React.FC<TopbarProps> = ({ searchPlaceholder = 'Search patients, medical records, or staff...' }) => {
  const { user } = useAuth();
  const { toggle } = useSidebar();

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center px-3 sm:px-6 gap-2 sm:gap-4 flex-shrink-0">
      {/* Hamburger — mobile only */}
      <button
        onClick={toggle}
        className="lg:hidden p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all flex-shrink-0"
        aria-label="Open menu"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:border-transparent transition-all placeholder:text-gray-400"
            style={{ '--tw-ring-color': '#6FFBBE40' } as React.CSSProperties}
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 sm:gap-3 ml-auto">
        <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <button className="hidden sm:block p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
          <HelpCircle className="w-5 h-5" />
        </button>
        <button className="hidden sm:block p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-all">
          <Grid3X3 className="w-5 h-5" />
        </button>

        {/* User */}
        <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l border-gray-200">
          <div className="text-right hidden md:block">
            <p className="text-sm font-semibold text-gray-800 leading-tight">{user?.name ?? 'Dr. Smith'}</p>
            <p className="text-xs text-gray-500 leading-tight">{user?.title ?? 'Chief Medical Officer'}</p>
          </div>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0"
            style={{ backgroundColor: '#6FFBBE22' }}
          >
            <span className="text-sm font-bold" style={{ color: '#010211' }}>
              {(user?.name ?? 'D').charAt(0)}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;