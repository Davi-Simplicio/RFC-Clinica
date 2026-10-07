'use client';

import React from 'react';
import { Heart, Calendar, Users, Settings, LogOut } from 'lucide-react';
import { Role } from '../types';

interface SidebarProps {
  currentTab: 'agenda' | 'pacientes';
  onSelectTab: (tab: 'agenda' | 'pacientes') => void;
  userRole: Role;
  userEmail: string;
  onLogout: () => void;
  onOpenSettings?: () => void;
}

export function Sidebar({
  currentTab,
  onSelectTab,
  userRole,
  userEmail,
  onLogout,
  onOpenSettings,
}: SidebarProps) {
  const getRoleDisplay = () => {
    switch (userRole) {
      case 'recepcionista':
        return { name: 'Emília', role: 'Recepcionista', initial: 'E' };
      case 'medica':
        return { name: 'Dra. Ana Beatriz', role: 'Médica Ginecologista', initial: 'A' };
      case 'enfermeira':
        return { name: 'Carla Silva', role: 'Enfermeira Chefe', initial: 'C' };
    }
  };

  const user = getRoleDisplay();

  return (
    <aside className="w-64 bg-white border-r border-[#F1F5F9] flex flex-col justify-between shrink-0 h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div>
        <div className="p-6 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#E11D48] flex items-center justify-center text-white shadow-sm shadow-[#E11D48]/30">
            <Heart className="w-5 h-5 fill-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-[#1E293B] leading-none tracking-tight">
              SaúdeFem
            </h1>
            <p className="text-[11px] font-medium text-[#94A3B8] mt-1">
              Sistema Clínico
            </p>
          </div>
        </div>

        {/* Menu Navigation */}
        <div className="px-4 py-2">
          <span className="block px-3 text-[11px] font-bold text-[#94A3B8] uppercase tracking-wider mb-2">
            MENU
          </span>
          <nav className="space-y-1.5">
            <button
              type="button"
              onClick={() => onSelectTab('agenda')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'agenda'
                  ? 'bg-[#E11D48] text-white shadow-md shadow-[#E11D48]/25'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Agenda
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('pacientes')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                currentTab === 'pacientes'
                  ? 'bg-[#E11D48] text-white shadow-md shadow-[#E11D48]/25'
                  : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#1E293B]'
              }`}
            >
              <Users className="w-4 h-4" />
              Pacientes
            </button>
          </nav>
        </div>
      </div>

      {/* Bottom Area: Configurações & User Profile */}
      <div className="p-4 border-t border-[#F1F5F9] space-y-3">
        <button
          type="button"
          onClick={onOpenSettings}
          className="w-full flex items-center gap-3 px-3 py-2 text-xs font-medium text-[#64748B] hover:text-[#1E293B] hover:bg-[#F8FAFC] rounded-xl transition-colors cursor-pointer"
        >
          <Settings className="w-4 h-4" />
          Configurações
        </button>

        <div className="p-3 bg-[#F8FAFC] rounded-2xl border border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#FB7185] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {user.initial}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-[#1E293B] truncate leading-tight">
                {user.name}
              </p>
              <p className="text-[10px] text-[#64748B] truncate mt-0.5">
                {user.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Sair do sistema"
            className="p-1.5 rounded-lg text-[#94A3B8] hover:text-[#E11D48] hover:bg-white transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
