'use client';

import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Search,
  MessageSquare,
  FileText,
  MapPin,
  Phone,
  ChevronRight,
  Filter,
  Trash2,
} from 'lucide-react';
import { Patient } from '../types';
import { calculateAge } from '../utils/helpers';

interface PatientsViewProps {
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  onNewPatient: () => void;
  onOpenWhatsApp: (patient: Patient) => void;
  onDeletePatient?: (patient: Patient) => void;
}

export function PatientsView({
  patients,
  onSelectPatient,
  onNewPatient,
  onOpenWhatsApp,
  onDeletePatient,
}: PatientsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [planFilter, setPlanFilter] = useState('todos');

  const filtered = patients.filter((p) => {
    const matchesSearch =
      p.nomeCompleto.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.cpf.includes(searchTerm) ||
      p.endereco.cidade.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan =
      planFilter === 'todos' ? true : p.recepcao.planoSaude === planFilter;
    return matchesSearch && matchesPlan;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#1E293B] tracking-tight">
            Cadastro de Pacientes
          </h2>
          <p className="text-xs text-[#64748B] font-medium mt-1">
            {patients.length} pacientes cadastradas no sistema SaúdeFem · RFCC Jaraguá do Sul
          </p>
        </div>

        <button
          type="button"
          onClick={onNewPatient}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold transition-all cursor-pointer shadow-md shadow-[#E11D48]/25"
        >
          <UserPlus className="w-4 h-4" />
          + Novo Paciente
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div className="relative w-full sm:w-80">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94A3B8]">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nome, CPF ou cidade..."
            className="w-full pl-10 pr-4 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-[#94A3B8]" />
          <span className="text-xs font-semibold text-[#64748B]">Convênio:</span>
          <select
            value={planFilter}
            onChange={(e) => setPlanFilter(e.target.value)}
            className="px-3 py-1.5 bg-[#F8FAFC] border border-[#CBD5E1] rounded-xl text-xs text-[#334155] focus:outline-none focus:border-[#E11D48]"
          >
            <option value="todos">Todos os Convênios</option>
            <option value="Particular">Particular</option>
            <option value="SUS">SUS</option>
            <option value="Unimed">Unimed</option>
            <option value="Bradesco Saúde">Bradesco Saúde</option>
          </select>
        </div>
      </div>

      {/* Patients Table / Cards */}
      <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFBFD] border-b border-[#F1F5F9] text-[11px] font-bold text-[#64748B] uppercase tracking-wider">
                <th className="py-4 px-6">Paciente</th>
                <th className="py-4 px-4">CPF</th>
                <th className="py-4 px-4">Idade</th>
                <th className="py-4 px-4">Telefone Principal</th>
                <th className="py-4 px-4">Cidade / UF</th>
                <th className="py-4 px-4">Convênio</th>
                <th className="py-4 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-xs">
              {filtered.map((patient) => {
                const phone =
                  patient.telefones[0]?.numero || 'Não informado';
                const age = calculateAge(patient.dataNascimento) || '—';

                return (
                  <tr
                    key={patient.id}
                    onClick={() => onSelectPatient(patient)}
                    className="hover:bg-[#FAFBFD] transition-colors cursor-pointer group"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center font-bold text-sm shadow-2xs group-hover:bg-[#E11D48] group-hover:text-white transition-colors">
                          {patient.nomeCompleto.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-[#1E293B] group-hover:text-[#E11D48] transition-colors">
                            {patient.nomeCompleto}
                          </p>
                          <p className="text-[11px] text-[#94A3B8]">
                            CNS: {patient.cns || 'Não cadastrado'}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-medium text-[#475569]">
                      {patient.cpf}
                    </td>

                    <td className="py-4 px-4 text-[#475569]">{age}</td>

                    <td className="py-4 px-4 text-[#475569]">
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#94A3B8]" />
                        <span>{phone}</span>
                      </div>
                    </td>

                    <td className="py-4 px-4 text-[#475569]">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#94A3B8]" />
                        <span>
                          {patient.endereco.cidade} - {patient.endereco.estado}
                        </span>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0]">
                        {patient.recepcao.planoSaude || 'Particular'}
                      </span>
                    </td>

                    <td
                      className="py-4 px-6 text-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenWhatsApp(patient)}
                          className="p-2 rounded-xl text-[#059669] hover:bg-[#ECFDF5] border border-transparent hover:border-[#A7F3D0] transition-colors cursor-pointer"
                          title="WhatsApp"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectPatient(patient)}
                          className="p-2 rounded-xl text-[#E11D48] hover:bg-[#FFF1F2] border border-transparent hover:border-[#FECDD3] transition-colors cursor-pointer"
                          title="Ver Prontuário"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        {onDeletePatient && (
                          <button
                            type="button"
                            onClick={() => onDeletePatient(patient)}
                            className="p-2 rounded-xl text-[#64748B] hover:text-[#DC2626] hover:bg-[#FEF2F2] border border-transparent hover:border-[#FECACA] transition-colors cursor-pointer"
                            title="Excluir Paciente"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-[#94A3B8]">
                    Nenhuma paciente encontrada com os critérios informados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
