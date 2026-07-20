import React, { ReactNode } from 'react';
import Sidebar from '../components/layout/Sidebar';
import Topbar from '../components/layout/Topbar';
import { SidebarProvider } from '../context/SidebarContext';

interface MainLayoutProps {
  children: ReactNode;
  searchPlaceholder?: string;
  darkSidebar?: boolean; // kept for backward compat, ignored — sidebar is always dark themed
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, searchPlaceholder }) => {
  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <Topbar searchPlaceholder={searchPlaceholder} />
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default MainLayout;