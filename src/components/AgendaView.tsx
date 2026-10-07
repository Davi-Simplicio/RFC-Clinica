'use client';

import React, { useState } from 'react';
import {
  Plus,
  UserPlus,
  MessageSquare,
  Clock,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Filter,
} from 'lucide-react';
import { Appointment, AppointmentStatus } from '../types';
import { getStatusConfig } from '../utils/helpers';

interface AgendaViewProps {
  appointments: Appointment[];
  searchQuery: string;
  onSelectAppointment: (appointment: Appointment) => void;
  onOpenWhatsApp: (appointment: Appointment) => void;
  onOpenEncaixe: () => void;
  onOpenAtribuir: () => void;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
}

export function AgendaView({
  appointments,
  searchQuery,
  onSelectAppointment,
  onOpenWhatsApp,
  onOpenEncaixe,
  onOpenAtribuir,
  onUpdateStatus,
}: AgendaViewProps) {
  const [selectedView, setSelectedView] = useState<'dia' | 'semana' | 'mes'>('dia');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'todos'>('todos');

  // Filter appointments
  const filtered = appointments.filter((app) => {
    const matchesSearch =
      app.pacienteNome.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.protocolo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.procedimento.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'todos' ? true : app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate status counts
  const totalCount = appointments.length;
  const marcadosCount = appointments.filter((a) => a.status === 'marcado').length;
  const emAndamentoCount = appointments.filter((a) => a.status === 'em_andamento').length;
  const atendidosCount = appointments.filter((a) => a.status === 'atendido').length;
  const faltouCount = appointments.filter((a) => a.status === 'faltou').length;

  const manhaList = filtered.filter((a) => a.periodo === 'MANHÃ');
  const tardeList = filtered.filter((a) => a.periodo === 'TARDE' || a.periodo === 'NOITE');

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header of Agenda */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1E293B] tracking-tight">
            Agenda do Dia
          </h2>
          <p className="text-xs text-[#64748B] font-medium mt-1">
            Segunda-feira, 1 de setembro de 2026 · <strong className="text-[#334155]">Dra. Ana Beatriz</strong>
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* View toggle (Dia / Semana / Mês) */}
          <div className="p-1 bg-[#F1F5F9] rounded-xl flex items-center gap-1 border border-[#E2E8F0]">
            <button
              type="button"
              onClick={() => setSelectedView('dia')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedView === 'dia'
                  ? 'bg-white text-[#1E293B] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Dia
            </button>
            <button
              type="button"
              onClick={() => setSelectedView('semana')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedView === 'semana'
                  ? 'bg-white text-[#1E293B] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Semana
            </button>
            <button
              type="button"
              onClick={() => setSelectedView('mes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                selectedView === 'mes'
                  ? 'bg-white text-[#1E293B] shadow-xs'
                  : 'text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              Mês
            </button>
          </div>

          {/* + Encaixe button */}
          <button
            type="button"
            onClick={onOpenEncaixe}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#FECDD3] bg-white hover:bg-[#FFF1F2] text-[#E11D48] text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-[0.98]"
          >
            <Plus className="w-4 h-4 text-[#E11D48]" />
            + Encaixe
          </button>

          {/* Atribuir Paciente button */}
          <button
            type="button"
            onClick={onOpenAtribuir}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition-all cursor-pointer shadow-md shadow-[#E11D48]/25 active:scale-[0.98]"
          >
            <UserPlus className="w-4 h-4" />
            Atribuir Paciente
          </button>
        </div>
      </div>

      {/* Status metrics filter pills matching SVG */}
      <div className="flex items-center gap-3 flex-wrap py-1 text-xs">
        <button
          type="button"
          onClick={() => setStatusFilter('todos')}
          className={`font-semibold px-3 py-1 rounded-full transition-all cursor-pointer ${
            statusFilter === 'todos'
              ? 'bg-[#1E293B] text-white'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          {totalCount} consultas hoje
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'marcado' ? 'todos' : 'marcado')}
          className={`flex items-center gap-2 px-3 py-1 rounded-full transition-all cursor-pointer ${
            statusFilter === 'marcado'
              ? 'bg-[#FFF1F2] ring-1 ring-[#E11D48] text-[#E11D48] font-semibold'
              : 'text-[#64748B] hover:bg-[#FFF1F2]/60'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#E11D48]" />
          <span>{marcadosCount} marcados</span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'em_andamento' ? 'todos' : 'em_andamento')}
          className={`flex items-center gap-2 px-3 py-1 rounded-full transition-all cursor-pointer ${
            statusFilter === 'em_andamento'
              ? 'bg-[#FEF3C7] ring-1 ring-[#F59E0B] text-[#D97706] font-semibold'
              : 'text-[#64748B] hover:bg-[#FEF3C7]/60'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
          <span>{emAndamentoCount} em andamento</span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'atendido' ? 'todos' : 'atendido')}
          className={`flex items-center gap-2 px-3 py-1 rounded-full transition-all cursor-pointer ${
            statusFilter === 'atendido'
              ? 'bg-[#ECFDF5] ring-1 ring-[#10B981] text-[#059669] font-semibold'
              : 'text-[#64748B] hover:bg-[#ECFDF5]/60'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          <span>{atendidosCount} atendidos</span>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter(statusFilter === 'faltou' ? 'todos' : 'faltou')}
          className={`flex items-center gap-2 px-3 py-1 rounded-full transition-all cursor-pointer ${
            statusFilter === 'faltou'
              ? 'bg-[#F1F5F9] ring-1 ring-[#94A3B8] text-[#475569] font-semibold'
              : 'text-[#64748B] hover:bg-[#F1F5F9]'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#94A3B8]" />
          <span>{faltouCount} faltou</span>
        </button>
      </div>

      {/* Week / Month Placeholder Banner if switched */}
      {selectedView !== 'dia' && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-amber-600" />
            <span>
              Exibindo visualização de <strong>{selectedView === 'semana' ? 'Semana (1 a 5 de Setembro)' : 'Mês de Setembro de 2026'}</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedView('dia')}
            className="font-bold underline hover:text-amber-950"
          >
            Voltar para visualização do Dia
          </button>
        </div>
      )}

      {/* Timeline List */}
      <div className="space-y-8">
        {/* MANHÃ */}
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
            <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              MANHÃ
            </h3>
            <span className="text-xs text-[#94A3B8] font-medium">
              {manhaList.length} consultas
            </span>
          </div>

          <div className="divide-y divide-transparent space-y-3 mt-4">
            {manhaList.map((app) => (
              <AppointmentRow
                key={app.id}
                appointment={app}
                onSelect={() => onSelectAppointment(app)}
                onWhatsApp={() => onOpenWhatsApp(app)}
                onUpdateStatus={(st) => onUpdateStatus(app.id, st)}
              />
            ))}
            {manhaList.length === 0 && (
              <p className="text-xs text-slate-400 py-4 text-center">
                Nenhuma consulta encontrada no período da manhã.
              </p>
            )}
          </div>
        </div>

        {/* Intervalo · Almoço */}
        <div className="relative py-2 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-dashed border-[#E2E8F0]" />
          </div>
          <div className="relative px-5 py-1.5 rounded-full bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] font-semibold text-[#64748B] shadow-2xs">
            Intervalo · Almoço
          </div>
        </div>

        {/* TARDE */}
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-[#F1F5F9]">
            <h3 className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
              TARDE
            </h3>
            <span className="text-xs text-[#94A3B8] font-medium">
              {tardeList.length} consultas
            </span>
          </div>

          <div className="divide-y divide-transparent space-y-3 mt-4">
            {tardeList.map((app) => (
              <AppointmentRow
                key={app.id}
                appointment={app}
                onSelect={() => onSelectAppointment(app)}
                onWhatsApp={() => onOpenWhatsApp(app)}
                onUpdateStatus={(st) => onUpdateStatus(app.id, st)}
              />
            ))}
            {tardeList.length === 0 && (
              <p className="text-xs text-slate-400 py-4 text-center">
                Nenhuma consulta encontrada no período da tarde.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface AppointmentRowProps {
  appointment: Appointment;
  onSelect: () => void;
  onWhatsApp: () => void;
  onUpdateStatus: (status: AppointmentStatus) => void;
}

function AppointmentRow({
  appointment,
  onSelect,
  onWhatsApp,
  onUpdateStatus,
}: AppointmentRowProps) {
  const statusCfg = getStatusConfig(appointment.status);

  return (
    <div className="flex items-center gap-4 group">
      {/* Time Slot on left */}
      <div className="w-14 text-xs font-semibold text-[#64748B] shrink-0 text-right">
        {appointment.horario}
      </div>

      {/* Appointment Card */}
      <div
        onClick={onSelect}
        className="flex-1 bg-white hover:bg-[#FAFBFD] border border-[#E2E8F0] hover:border-[#CBD5E1] rounded-2xl p-4 transition-all duration-150 shadow-xs hover:shadow-md cursor-pointer flex items-center justify-between gap-4"
      >
        <div className="space-y-1">
          <h4 className="text-sm font-bold text-[#1E293B] group-hover:text-[#E11D48] transition-colors leading-tight">
            {appointment.pacienteNome}
          </h4>
          <p className="text-xs text-[#64748B] font-medium">
            {appointment.procedimento}
          </p>

          <div className="flex items-center gap-2 pt-1 flex-wrap">
            {/* Status Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${statusCfg.bg} ${statusCfg.text} ${statusCfg.border}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dot}`} />
              {statusCfg.label}
            </span>

            {/* Protocol Badge */}
            <span className="text-[11px] font-medium text-[#94A3B8]">
              {appointment.protocolo}
            </span>
          </div>
        </div>

        {/* Quick action controls on right */}
        <div
          className="flex items-center gap-2 opacity-90 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={onWhatsApp}
            title="Enviar mensagem WhatsApp"
            className="p-2 rounded-xl text-[#059669] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 fill-[#059669]/20" />
          </button>

          {/* Quick status selector */}
          <select
            value={appointment.status}
            onChange={(e) => onUpdateStatus(e.target.value as AppointmentStatus)}
            className="text-[11px] font-semibold text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-2.5 py-1.5 hover:bg-white focus:outline-none focus:border-[#E11D48] transition-colors cursor-pointer"
          >
            <option value="marcado">Marcado</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="atendido">Atendido</option>
            <option value="faltou">Faltou</option>
          </select>
        </div>
      </div>
    </div>
  );
}
