'use client';

import React, { useState } from 'react';
import {
  Plus,
  UserPlus,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Appointment, AppointmentStatus } from '../types';
import {
  AgendaRange,
  addDaysIso,
  formatAgendaRangeLabel,
  getAgendaRange,
  getStatusConfig,
  todayIso,
} from '../utils/helpers';

interface AgendaViewProps {
  appointments: Appointment[];
  searchQuery: string;
  /** Data de referencia da agenda (aaaa-mm-dd). */
  selectedDate: string;
  onChangeDate: (isoDate: string) => void;
  onSelectAppointment: (appointment: Appointment) => void;
  onOpenWhatsApp: (appointment: Appointment) => void;
  onOpenEncaixe: () => void;
  onOpenAtribuir: () => void;
  onUpdateStatus: (appointmentId: string, status: AppointmentStatus) => void;
}

const RANGE_STEP: Record<AgendaRange, (iso: string, dir: 1 | -1) => string> = {
  dia: (iso, dir) => addDaysIso(iso, dir),
  semana: (iso, dir) => addDaysIso(iso, 7 * dir),
  mes: (iso, dir) => {
    const [y, m] = iso.split('-').map(Number);
    const target = new Date(y, m - 1 + dir, 1);
    return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-01`;
  },
};

const RANGE_NOUN: Record<AgendaRange, string> = {
  dia: 'no dia',
  semana: 'na semana',
  mes: 'no mês',
};

export function AgendaView({
  appointments,
  searchQuery,
  selectedDate,
  onChangeDate,
  onSelectAppointment,
  onOpenWhatsApp,
  onOpenEncaixe,
  onOpenAtribuir,
  onUpdateStatus,
}: AgendaViewProps) {
  const [selectedView, setSelectedView] = useState<AgendaRange>('dia');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'todos'>('todos');

  // Agendamentos do periodo selecionado (dia / semana / mes)
  const { start, end } = getAgendaRange(selectedDate, selectedView);
  const inRange = appointments
    .filter((app) => app.dataIso >= start && app.dataIso <= end)
    .sort((a, b) => (a.dataIso + a.horario).localeCompare(b.dataIso + b.horario));
  const isToday = selectedDate === todayIso();

  // Filter appointments
  const filtered = inRange.filter((app) => {
    const matchesSearch =
      app.pacienteNome.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.protocolo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.procedimento.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === 'todos' ? true : app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate status counts
  const totalCount = inRange.length;
  const marcadosCount = inRange.filter((a) => a.status === 'marcado').length;
  const emAndamentoCount = inRange.filter((a) => a.status === 'em_andamento').length;
  const atendidosCount = inRange.filter((a) => a.status === 'atendido').length;
  const faltouCount = inRange.filter((a) => a.status === 'faltou').length;

  const manhaList = filtered.filter((a) => a.periodo === 'MANHÃ');
  const tardeList = filtered.filter((a) => a.periodo === 'TARDE' || a.periodo === 'NOITE');

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Header of Agenda */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1E293B] tracking-tight">
            {selectedView === 'dia' ? (isToday ? 'Agenda do Dia' : 'Agenda') : selectedView === 'semana' ? 'Agenda da Semana' : 'Agenda do Mês'}
          </h2>
          <div className="flex items-center gap-2 mt-1">
            <button
              type="button"
              onClick={() => onChangeDate(RANGE_STEP[selectedView](selectedDate, -1))}
              aria-label="Período anterior"
              className="p-1 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <p className="text-xs text-[#64748B] font-medium">
              {formatAgendaRangeLabel(selectedDate, selectedView)}
            </p>
            <button
              type="button"
              onClick={() => onChangeDate(RANGE_STEP[selectedView](selectedDate, 1))}
              aria-label="Próximo período"
              className="p-1 rounded-lg text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <input
              type="date"
              aria-label="Selecionar data"
              value={selectedDate}
              onChange={(e) => e.target.value && onChangeDate(e.target.value)}
              className="text-[11px] text-[#475569] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-2 py-1 focus:outline-none focus:border-[#E11D48]"
            />
            {!isToday && (
              <button
                type="button"
                onClick={() => onChangeDate(todayIso())}
                className="text-[11px] font-semibold text-[#E11D48] hover:underline cursor-pointer"
              >
                Hoje
              </button>
            )}
          </div>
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
          {totalCount} consultas {selectedView === 'dia' && isToday ? 'hoje' : RANGE_NOUN[selectedView]}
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
                showDate={selectedView !== 'dia'}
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
                showDate={selectedView !== 'dia'}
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
  showDate: boolean;
  onSelect: () => void;
  onWhatsApp: () => void;
  onUpdateStatus: (status: AppointmentStatus) => void;
}

function AppointmentRow({
  appointment,
  showDate,
  onSelect,
  onWhatsApp,
  onUpdateStatus,
}: AppointmentRowProps) {
  const statusCfg = getStatusConfig(appointment.status);

  return (
    <div className="flex items-center gap-4 group">
      {/* Time Slot on left */}
      <div className="w-14 text-xs font-semibold text-[#64748B] shrink-0 text-right">
        {showDate && (
          <span className="block text-[10px] font-medium text-[#94A3B8]">
            {appointment.data.slice(0, 5)}
          </span>
        )}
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
