'use client';

import React, { useState } from 'react';
import './globals.css';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { CommandSearchModal } from '@/components/layout/CommandSearchModal';
import { CopilotDrawer } from '@/components/ai/CopilotDrawer';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCopilotOpen, setIsCopilotOpen] = useState(false);

  return (
    <html lang="en" className="dark">
      <head>
        <title>AcadOptima | AI Academic Scheduling & Workload Optimization</title>
        <meta name="description" content="AI-Powered Academic Scheduling, Faculty Workload Optimization & Dynamic Absence Management" />
      </head>
      <body className="min-h-screen bg-slate-950 text-slate-100 flex overflow-x-hidden antialiased">
        {/* Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          <Topbar
            onOpenSearch={() => setIsSearchOpen(true)}
            onToggleCopilot={() => setIsCopilotOpen(!isCopilotOpen)}
          />

          <main className="flex-1 p-6 max-w-7xl w-full mx-auto space-y-6">
            {children}
          </main>
        </div>

        {/* Global Modals & Drawers */}
        <CommandSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
        />

        <CopilotDrawer
          isOpen={isCopilotOpen}
          onClose={() => setIsCopilotOpen(false)}
        />
      </body>
    </html>
  );
}
