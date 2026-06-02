/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { HardDrive, BookOpen, Layers, User, Calendar, LogOut, Users } from 'lucide-react';
import { ActivePage } from '../types';

interface NavbarProps {
  activePage: ActivePage;
  onPageChange: (page: ActivePage) => void;
  totalStorageSize: number;
  totalFilesCount: number;
  totalNotesCount: number;
  totalMembersCount: number;
  userEmail: string | null;
  onLogout: () => void;
}

export default function Navbar({
  activePage,
  onPageChange,
  totalStorageSize,
  totalFilesCount,
  totalNotesCount,
  totalMembersCount,
  userEmail,
  onLogout,
}: NavbarProps) {
  // Format storage size elegantly
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Get current date string
  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo and Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-100 transition-transform hover:scale-105">
            <Layers className="h-5 w-5" />
            <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div>
            <h1 className="font-sans text-base font-bold tracking-tight text-slate-800 sm:text-lg">
              Personal Cloud
            </h1>
            <p className="hidden text-2xs text-slate-400 sm:block">
              Vault & Notes Workspace
            </p>
          </div>
        </div>

        {/* Navigation Tabs with Framer Motion Layout Pill */}
        <nav className="flex space-x-1 rounded-xl bg-slate-100/80 p-1">
          <button
            onClick={() => onPageChange('files')}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors duration-200 outline-none select-none cursor-pointer ${
              activePage === 'files' ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            {activePage === 'files' && (
              <motion.div
                layoutId="active-tab"
                className="absolute inset-0 rounded-lg bg-white shadow-sm"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <HardDrive className="h-3.8 w-3.8" />
              File Vault
              {totalFilesCount > 0 && (
                <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-3xs font-bold text-slate-600 sm:inline-block">
                  {totalFilesCount}
                </span>
              )}
            </span>
          </button>

          <button
            onClick={() => onPageChange('notes')}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors duration-200 outline-none select-none cursor-pointer ${
              activePage === 'notes' ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            {activePage === 'notes' && (
              <motion.div
                layoutId="active-tab"
                className="absolute inset-0 rounded-lg bg-white shadow-sm"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <BookOpen className="h-3.8 w-3.8" />
              My Notes
              {totalNotesCount > 0 && (
                <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-3xs font-bold text-slate-600 sm:inline-block">
                  {totalNotesCount}
                </span>
              )}
            </span>
          </button>

          <button
            onClick={() => onPageChange('members')}
            className={`relative flex items-center gap-2 rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors duration-200 outline-none select-none cursor-pointer ${
              activePage === 'members' ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-850'
            }`}
          >
            {activePage === 'members' && (
              <motion.div
                layoutId="active-tab"
                className="absolute inset-0 rounded-lg bg-white shadow-sm"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              <Users className="h-3.8 w-3.8" />
              Team Members
              {totalMembersCount > 0 && (
                <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-3xs font-bold text-slate-600 sm:inline-block">
                  {totalMembersCount}
                </span>
              )}
            </span>
          </button>
        </nav>

        {/* User Info & Quick Storage Overview */}
        <div className="flex items-center gap-4">
          
          {/* Calendar badge (Hidden on smallest mobile) */}
          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-100 bg-slate-50 py-1.5 px-2.5 text-2xs font-medium text-slate-500 md:flex">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>{getFormattedDate()}</span>
          </div>

          {/* Quick Storage Meter (Hidden on mobile) */}
          <div className="hidden flex-col items-end text-right sm:flex">
            <span className="text-2xs font-bold text-slate-700">
              {formatSize(totalStorageSize)} Used
            </span>
            <div className="mt-1 h-1.5 w-24 rounded-full bg-slate-100 overflow-hidden">
              <div 
                className="h-full bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.3)] transition-all duration-300"
                style={{ width: `${Math.min(100, (totalStorageSize / (52428800)) * 100)}%` }} // Percent of 50MB budget
              />
            </div>
          </div>

          {/* User Profile Badge */}
          <div className="group relative flex items-center gap-2.5 rounded-lg border border-slate-100 p-1 pr-2.5 transition-all hover:bg-slate-50">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-indigo-500 font-sans text-xs font-bold text-white shadow-sm uppercase">
              {userEmail ? userEmail.charAt(0) : 'U'}
            </div>
            <div className="hidden flex-col text-left leading-none md:flex">
              <span className="text-2xs font-semibold text-slate-800">Personal Vault</span>
              <span className="text-3xs text-slate-400 truncate max-w-28">{userEmail}</span>
            </div>
          </div>

          {/* Log Out Button */}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white py-1.5 px-3 text-2xs font-bold text-slate-600 hover:text-rose-600 hover:border-rose-100 hover:bg-rose-50/60 transition-all cursor-pointer outline-none active:scale-95"
            id="navbar-logout-btn"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>

        </div>
      </div>
    </header>
  );
}
