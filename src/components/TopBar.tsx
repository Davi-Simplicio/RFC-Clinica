'use client';

import React from 'react';
import { Search, HelpCircle, Bell, X } from 'lucide-react';
import { Role } from '../types';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  userRole: Role;
  onOpenHelp: () => void;
}

export function TopBar({
  searchQuery,
  onSearchChange,
  userRole,
  onOpenHelp,
}: TopBarProps) {
  const getRoleDisplay = () => {
    switch (userRole) {
      case 'recepcionista':
        return { name: 'Emília', role: 'Recepcionista', initial: 'E' };
      case 'medica':
        return { name: 'Dra. Ana Beatriz', role: 'Médica', initial: 'A' };
      case 'enfermeira':
        return { name: 'Carla Silva', role: 'Enfermeira', initial: 'C' };
    }
  };

  const user = getRoleDisplay();

  return (
    <header className="h-16 px-8 bg-white border-b border-[#F1F5F9] flex items-center justify-between gap-4 sticky top-0 z-30">
      {/* Search Bar */}
      <div className="relative w-full max-w-md">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94A3B8]">
          <Search className="w-4 h-4" />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar paciente, CPF ou protocolo..."
          className="w-full pl-10 pr-9 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full text-xs text-[#1E293B] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48] transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#94A3B8] hover:text-[#475569]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onOpenHelp}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] transition-colors cursor-pointer border border-transparent hover:border-[#E2E8F0]"
        >
          <HelpCircle className="w-4 h-4 text-[#94A3B8]" />
          Ajuda
        </button>

        {/* User Badge */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-[#F1F5F9]">
          <div className="w-8 h-8 rounded-full bg-[#FB7185] text-white flex items-center justify-center font-bold text-xs shadow-xs">
            {user.initial}
          </div>
          <div className="hidden sm:block text-left">
            <span className="block text-xs font-bold text-[#1E293B] leading-none">
              {user.name}
            </span>
            <span className="block text-[10px] text-[#94A3B8] mt-0.5">
              {user.role}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
