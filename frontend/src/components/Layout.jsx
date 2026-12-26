import React from 'react';
import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout({
  title,
  subtitle,
  deviceStatus,
  onRefresh,
  isRefreshing,
  children,
}) {
  return (
    <div className="min-h-screen bg-[#0B1018] text-[#F1F5F9] flex">
      <Sidebar deviceStatus={deviceStatus} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={title}
          subtitle={subtitle}
          deviceStatus={deviceStatus}
          onRefresh={onRefresh}
          isRefreshing={isRefreshing}
        />
        <main className="flex-1 p-6 max-w-[1440px] w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}
