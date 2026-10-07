'use client';

import React, { useState } from 'react';
import { X, UserPlus, Stethoscope, Calendar, Clock } from 'lucide-react';
import { Patient, Appointment } from '../types';

interface AtribuirModalProps {
  isOpen: boolean;
  onClose: () => void;
  patients: Patient[];
  onAddAppointment: (appointment: Appointment) => void;
}

export function AtribuirModal({
  isOpen,
  onClose,
  patients,
  onAddAppointment,
}: AtribuirModalProps) {
  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id || '');
  const [medica, setMedica] = useState('Dra. Ana Beatriz');
  const [procedimento, setProcedimento] = useState('Consulta Ginecológica');
  const [horario, setHorario] = useState('17:20');
  const [duracao, setDuracao] = useState('20 min');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient = patients.find((p) => p.id === selectedPatientId) || patients[0];
    const newAppointment: Appointment = {
      id: `app-${Date.now()}`,
      protocolo: `PROT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      horario,
      periodo: 'TARDE',
      duracao,
      data: '01/09/2026',
      pacienteId: patient.id,
      pacienteNome: patient.nomeCompleto,
      procedimento,
      medica,
      status: 'marcado',
    };
    onAddAppointment(newAppointment);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E11D48] text-white flex items-center justify-center shadow-sm">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">
                Atribuir Paciente à Médica
              </h3>
              <p className="text-xs text-[#64748B]">
                Vincular atendimento para hoje
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-[#475569] hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Selecione a Paciente
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nomeCompleto} - CPF: {p.cpf}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Médica Responsável
            </label>
            <select
              value={medica}
              onChange={(e) => setMedica(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]"
            >
              <option value="Dra. Ana Beatriz">Dra. Ana Beatriz (Ginecologista / Mastologista)</option>
              <option value="Dra. Camila Duarte">Dra. Camila Duarte (Ginecologista Geral)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Procedimento
            </label>
            <select
              value={procedimento}
              onChange={(e) => setProcedimento(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]"
            >
              <option value="Consulta Ginecológica">Consulta Ginecológica</option>
              <option value="Exame de Mama e Preventivo">Exame de Mama e Preventivo</option>
              <option value="Ultrassom Pélvico">Ultrassom Pélvico</option>
              <option value="Colposcopia">Colposcopia</option>
              <option value="Anamnese Completa">Anamnese Completa</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Horário Agendado
              </label>
              <input
                type="text"
                value={horario}
                onChange={(e) => setHorario(e.target.value)}
                placeholder="Ex: 17:20"
                required
                className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Duração Prevista
              </label>
              <select
                value={duracao}
                onChange={(e) => setDuracao(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]"
              >
                <option value="20 min">20 min</option>
                <option value="30 min">30 min</option>
                <option value="40 min">40 min</option>
                <option value="60 min">60 min</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold shadow-md shadow-[#E11D48]/25"
            >
              Atribuir à Agenda
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
