'use client';

import React, { useState } from 'react';
import { X, Plus, UserPlus } from 'lucide-react';
import { NewAppointmentInput, Patient, Procedure, Professional } from '../types';
import { formatLongDatePtBr, periodoFromHorario } from '../utils/helpers';

export type AppointmentFormMode = 'encaixe' | 'atribuir';

interface AppointmentFormModalProps {
  mode: AppointmentFormMode;
  onClose: () => void;
  patients: Patient[];
  procedures: Procedure[];
  professionals: Professional[];
  /** Data inicial do agendamento (aaaa-mm-dd), normalmente a data selecionada na agenda. */
  defaultDateIso: string;
  /** Retorna true quando a API confirmou a criacao. */
  onSubmit: (input: NewAppointmentInput) => Promise<boolean>;
}

const DURACOES = [20, 30, 40, 60];

const inputClass =
  'w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]';

/**
 * Formulario de novo agendamento. "encaixe" = atendimento extra; "atribuir" = agendamento regular.
 * O protocolo e gerado pelo back-end. Deve ser montado apenas quando aberto (estado inicial vem das props).
 */
export function AppointmentFormModal({
  mode,
  onClose,
  patients,
  procedures,
  professionals,
  defaultDateIso,
  onSubmit,
}: AppointmentFormModalProps) {
  const medicas = professionals.filter((p) => p.perfil === 'MEDICA');
  const responsaveis = medicas.length > 0 ? medicas : professionals;

  const [selectedPatientId, setSelectedPatientId] = useState(patients[0]?.id ?? '');
  const [profissionalId, setProfissionalId] = useState<number | ''>(responsaveis[0]?.id ?? '');
  const [procedimentoId, setProcedimentoId] = useState<number | ''>(procedures[0]?.id ?? '');
  const [dataIso, setDataIso] = useState(defaultDateIso);
  const [horario, setHorario] = useState('');
  const [duracao, setDuracao] = useState<number>(procedures[0]?.duracaoPadraoMinutos ?? 20);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEncaixe = mode === 'encaixe';
  const canSubmit =
    !!selectedPatientId && profissionalId !== '' && procedimentoId !== '' && !!dataIso && !!horario;

  const handleProcedureChange = (id: number) => {
    setProcedimentoId(id);
    const proc = procedures.find((p) => p.id === id);
    if (proc) setDuracao(proc.duracaoPadraoMinutos);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || typeof profissionalId !== 'number' || typeof procedimentoId !== 'number') {
      return;
    }
    setIsSubmitting(true);
    const ok = await onSubmit({
      pacienteId: selectedPatientId,
      dataIso,
      horario,
      duracaoMinutos: duracao,
      profissionalId,
      procedimentoId,
      encaixe: isEncaixe,
    });
    setIsSubmitting(false);
    if (ok) onClose();
  };

  const missingData =
    patients.length === 0
      ? 'Cadastre uma paciente antes de agendar.'
      : procedures.length === 0
        ? 'Nenhum procedimento ativo cadastrado na API.'
        : professionals.length === 0
          ? 'Nenhum profissional ativo cadastrado na API.'
          : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-form-title"
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isEncaixe ? (
              <div className="w-10 h-10 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] flex items-center justify-center text-[#E11D48]">
                <Plus className="w-5 h-5" />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-[#E11D48] text-white flex items-center justify-center shadow-sm">
                <UserPlus className="w-5 h-5" />
              </div>
            )}
            <div>
              <h3 id="appointment-form-title" className="text-base font-bold text-[#1E293B]">
                {isEncaixe ? 'Novo Encaixe na Agenda' : 'Atribuir Paciente à Médica'}
              </h3>
              <p className="text-xs text-[#64748B]">
                {isEncaixe ? 'Atendimento extra' : 'Agendamento regular'} ·{' '}
                {dataIso ? formatLongDatePtBr(dataIso) : 'selecione a data'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-[#475569] hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {missingData ? (
          <div className="p-6 text-xs text-rose-700">{missingData}</div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label htmlFor="ag-paciente" className="block text-xs font-semibold text-[#475569] mb-1.5">
                Paciente
              </label>
              <select
                id="ag-paciente"
                value={selectedPatientId}
                onChange={(e) => setSelectedPatientId(e.target.value)}
                className={inputClass}
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nomeCompleto} - CPF: {p.cpf}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ag-profissional" className="block text-xs font-semibold text-[#475569] mb-1.5">
                Profissional Responsável
              </label>
              <select
                id="ag-profissional"
                value={profissionalId}
                onChange={(e) => setProfissionalId(Number(e.target.value))}
                className={inputClass}
              >
                {professionals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nomeCompleto}
                    {p.especialidade ? ` (${p.especialidade})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ag-procedimento" className="block text-xs font-semibold text-[#475569] mb-1.5">
                Procedimento / Exame
              </label>
              <select
                id="ag-procedimento"
                value={procedimentoId}
                onChange={(e) => handleProcedureChange(Number(e.target.value))}
                className={inputClass}
              >
                {procedures.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="ag-data" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Data
                </label>
                <input
                  id="ag-data"
                  type="date"
                  value={dataIso}
                  onChange={(e) => setDataIso(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ag-horario" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Horário
                </label>
                <input
                  id="ag-horario"
                  type="time"
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="ag-duracao" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Duração
                </label>
                <select
                  id="ag-duracao"
                  value={duracao}
                  onChange={(e) => setDuracao(Number(e.target.value))}
                  className={inputClass}
                >
                  {Array.from(new Set([...DURACOES, duracao]))
                    .sort((a, b) => a - b)
                    .map((d) => (
                      <option key={d} value={d}>
                        {d} min
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {horario && (
              <p className="text-[11px] text-[#64748B]">
                Período: <strong>{periodoFromHorario(horario)}</strong>
              </p>
            )}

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
                disabled={!canSubmit || isSubmitting}
                className="px-5 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-60 text-white text-xs font-semibold shadow-md shadow-[#E11D48]/25"
              >
                {isSubmitting ? 'Salvando...' : isEncaixe ? 'Confirmar Encaixe' : 'Atribuir à Agenda'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
