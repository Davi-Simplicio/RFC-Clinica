'use client';

import React, { useState } from 'react';
import {
  X,
  MessageSquare,
  Check,
  Plus,
  Trash2,
  Bold,
  Italic,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Patient,
  Appointment,
  AppointmentStatus,
  PhoneContact,
} from '../types';
import {
  calculateAge,
  formatCPF,
  formatCEP,
  formatPhone,
  fetchCepAddress,
  isValidCpf,
  todayIso,
} from '../utils/helpers';

/**
 * Gaveta da paciente. O estado do formulario e inicializado a partir das props:
 * o componente pai deve renderiza-lo com `key` da paciente/agendamento para reiniciar o formulario.
 */
interface PatientModalDrawerProps {
  onClose: () => void;
  patient: Patient;
  appointment?: Appointment | null;
  /** Retorna true quando a API confirmou a gravacao. */
  onSavePatient: (updatedPatient: Patient) => Promise<boolean>;
  onUpdateStatus?: (appointmentId: string, status: AppointmentStatus) => void;
  onOpenWhatsApp: () => void;
}

type TabType = 'dados_pessoais' | 'endereco' | 'contatos' | 'recepcao' | 'anamnese';

export function PatientModalDrawer({
  onClose,
  patient,
  appointment,
  onSavePatient,
  onUpdateStatus,
  onOpenWhatsApp,
}: PatientModalDrawerProps) {
  const [activeTab, setActiveTab] = useState<TabType>('dados_pessoais');
  const [formData, setFormData] = useState<Patient>(() => structuredClone(patient));
  const [currentStatus, setCurrentStatus] = useState<AppointmentStatus>(
    appointment?.status ?? 'marcado'
  );
  const [cepLoading, setCepLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleStatusChange = (newStatus: AppointmentStatus) => {
    setCurrentStatus(newStatus);
    if (appointment && onUpdateStatus) {
      onUpdateStatus(appointment.id, newStatus);
    }
  };

  const handleCepSearch = async () => {
    if (!formData.endereco.cep) return;
    setCepLoading(true);
    const data = await fetchCepAddress(formData.endereco.cep);
    setCepLoading(false);
    if (data) {
      setFormData({
        ...formData,
        endereco: {
          ...formData.endereco,
          logradouro: data.logradouro || formData.endereco.logradouro,
          bairro: data.bairro || formData.endereco.bairro,
          cidade: data.cidade || formData.endereco.cidade,
          estado: data.estado || formData.endereco.estado,
          codigoIbge: data.codigoIbge || formData.endereco.codigoIbge,
        },
      });
    }
  };

  const handleAddPhone = () => {
    const newPhone: PhoneContact = {
      id: `tel-${Date.now()}`,
      numero: '',
      tipo: 'Celular',
      hasWhatsApp: false,
    };
    setFormData({
      ...formData,
      telefones: [...formData.telefones, newPhone],
    });
  };

  const handleRemovePhone = (id: string) => {
    if (formData.telefones.length <= 1) return;
    setFormData({
      ...formData,
      telefones: formData.telefones.filter((t) => t.id !== id),
    });
  };

  const validate = (): string | null => {
    if (!formData.nomeCompleto.trim()) return 'Informe o nome completo da paciente.';
    if (!formData.dataNascimento) return 'Informe a data de nascimento.';
    if (formData.dataNascimento >= todayIso()) return 'A data de nascimento deve estar no passado.';
    if (!isValidCpf(formData.cpf)) return 'CPF inválido. Verifique os dígitos informados.';
    if (formData.recepcao.dum && formData.recepcao.dum > todayIso()) {
      return 'A D.U.M. não pode estar no futuro.';
    }
    return null;
  };

  const handleSave = async () => {
    const error = validate();
    setValidationError(error);
    if (error) return;
    setIsSaving(true);
    const ok = await onSavePatient(formData);
    setIsSaving(false);
    if (!ok) return;
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      onClose();
    }, 600);
  };

  const calculatedAge = calculateAge(formData.dataNascimento);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header matching SVG */}
        <div className="px-8 py-5 border-b border-[#F1F5F9] bg-white flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#FB7185] flex items-center justify-center text-white font-bold text-lg shadow-sm">
              {formData.nomeCompleto.charAt(0) || 'P'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#1E293B] leading-none">
                  {formData.nomeCompleto}
                </h2>
              </div>
              {appointment ? (
                <>
                  <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#475569] text-[11px] font-medium border border-[#E2E8F0]">
                      {appointment.protocolo}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#475569] text-[11px] font-medium border border-[#E2E8F0]">
                      {appointment.data} · {appointment.duracao}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 font-medium">
                    {appointment.procedimento}
                  </p>
                </>
              ) : (
                <p className="text-xs text-[#64748B] mt-1.5 font-medium">
                  {patient.id === 'new' ? 'Novo cadastro' : 'Sem agendamento selecionado'}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenWhatsApp}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] hover:bg-[#D1FAE5] text-xs font-semibold transition-colors cursor-pointer shadow-xs"
            >
              <MessageSquare className="w-3.5 h-3.5 fill-[#059669]/20" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-[#475569] hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Status Selector Bar */}
        <div className="px-8 py-3.5 bg-[#FAFBFD] border-b border-[#F1F5F9] flex items-center gap-3">
          <span className="text-xs font-semibold text-[#64748B]">
            Status da consulta:
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleStatusChange('marcado')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                currentStatus === 'marcado'
                  ? 'bg-[#FFF1F2] text-[#E11D48] border border-[#FECDD3] shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-slate-50'
              }`}
            >
              Marcado
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange('em_andamento')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                currentStatus === 'em_andamento'
                  ? 'bg-[#FEF3C7] text-[#D97706] border border-[#FDE68A] shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-slate-50'
              }`}
            >
              Em Andamento
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange('atendido')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                currentStatus === 'atendido'
                  ? 'bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-slate-50'
              }`}
            >
              Atendido
            </button>
            <button
              type="button"
              onClick={() => handleStatusChange('faltou')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                currentStatus === 'faltou'
                  ? 'bg-[#F1F5F9] text-[#475569] border border-[#CBD5E1] shadow-xs'
                  : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:bg-slate-50'
              }`}
            >
              Faltou
            </button>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="px-8 border-b border-[#F1F5F9] bg-white flex items-center gap-6 overflow-x-auto no-scrollbar">
          {[
            { id: 'dados_pessoais' as TabType, label: 'Dados Pessoais' },
            { id: 'endereco' as TabType, label: 'Endereço' },
            { id: 'contatos' as TabType, label: 'Contatos' },
            { id: 'recepcao' as TabType, label: 'Recepção' },
            { id: 'anamnese' as TabType, label: 'Anamnese' },
          ].map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 text-xs font-semibold whitespace-nowrap transition-all relative ${
                  isActive
                    ? 'text-[#E11D48]'
                    : 'text-[#64748B] hover:text-[#334155]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#E11D48] rounded-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Drawer Body - Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 bg-white">
          {/* TAB 1: DADOS PESSOAIS */}
          {activeTab === 'dados_pessoais' && (
            <div className="space-y-6">
              {/* IDENTIFICAÇÃO */}
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  IDENTIFICAÇÃO
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      value={formData.nomeCompleto}
                      onChange={(e) =>
                        setFormData({ ...formData, nomeCompleto: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Tratamento
                      </label>
                      <select
                        value={formData.tratamento}
                        onChange={(e) =>
                          setFormData({ ...formData, tratamento: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      >
                        <option value="Sra.">Sra.</option>
                        <option value="Srta.">Srta.</option>
                        <option value="Dra.">Dra.</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Gênero
                      </label>
                      <select
                        value={formData.genero}
                        onChange={(e) =>
                          setFormData({ ...formData, genero: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      >
                        <option value="Feminino">Feminino</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Outro">Outro</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* DADOS PESSOAIS */}
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  DADOS PESSOAIS
                </h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Data de Nascimento
                      </label>
                      <input
                        type="date"
                        value={formData.dataNascimento}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            dataNascimento: e.target.value,
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      >
                      </input>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Idade calculada
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={calculatedAge}
                        className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-xs text-[#64748B] cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Estado Civil
                      </label>
                      <select
                        value={formData.estadoCivil}
                        onChange={(e) =>
                          setFormData({ ...formData, estadoCivil: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      >
                        <option value="Casada">Casada</option>
                        <option value="Solteira">Solteira</option>
                        <option value="Divorciada">Divorciada</option>
                        <option value="Viúva">Viúva</option>
                        <option value="União Estável">União Estável</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Cútis
                      </label>
                      <select
                        value={formData.cutis}
                        onChange={(e) =>
                          setFormData({ ...formData, cutis: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      >
                        <option value="Parda">Parda</option>
                        <option value="Branca">Branca</option>
                        <option value="Negra">Negra</option>
                        <option value="Amarela">Amarela</option>
                        <option value="Indígena">Indígena</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Naturalidade
                      </label>
                      <input
                        type="text"
                        value={formData.naturalidade}
                        onChange={(e) =>
                          setFormData({ ...formData, naturalidade: e.target.value })
                        }
                        placeholder="Ex: Goiânia, GO"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Escolaridade
                      </label>
                      <select
                        value={formData.escolaridade}
                        onChange={(e) =>
                          setFormData({ ...formData, escolaridade: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      >
                        <option value="Ensino Fundamental">Ensino Fundamental</option>
                        <option value="Ensino Médio">Ensino Médio</option>
                        <option value="Ensino Superior">Ensino Superior</option>
                        <option value="Pós-graduação">Pós-graduação</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* DOCUMENTOS */}
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  DOCUMENTOS
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">
                      CPF
                    </label>
                    <input
                      type="text"
                      value={formData.cpf}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          cpf: formatCPF(e.target.value),
                        })
                      }
                      placeholder="000.000.000-00"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">
                      CNS (Cartão Nacional de Saúde)
                    </label>
                    <input
                      type="text"
                      value={formData.cns}
                      onChange={(e) =>
                        setFormData({ ...formData, cns: e.target.value })
                      }
                      placeholder="700 0000 0000 0000"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ENDEREÇO */}
          {activeTab === 'endereco' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  LOCALIZAÇÃO
                </h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">
                      CEP
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.endereco.cep}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            endereco: {
                              ...formData.endereco,
                              cep: formatCEP(e.target.value),
                            },
                          })
                        }
                        onBlur={handleCepSearch}
                        placeholder="00000-000"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                      <button
                        type="button"
                        onClick={handleCepSearch}
                        disabled={cepLoading}
                        className="px-3.5 py-2.5 bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#334155] rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        {cepLoading ? '...' : 'Buscar'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">
                      Logradouro
                    </label>
                    <input
                      type="text"
                      value={formData.endereco.logradouro}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          endereco: {
                            ...formData.endereco,
                            logradouro: e.target.value,
                          },
                        })
                      }
                      placeholder="Rua, Avenida, Alameda..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Número
                      </label>
                      <input
                        type="text"
                        value={formData.endereco.numero}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            endereco: {
                              ...formData.endereco,
                              numero: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Complemento
                      </label>
                      <input
                        type="text"
                        value={formData.endereco.complemento}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            endereco: {
                              ...formData.endereco,
                              complemento: e.target.value,
                            },
                          })
                        }
                        placeholder="Apto, Bloco..."
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">
                      Bairro
                    </label>
                    <input
                      type="text"
                      value={formData.endereco.bairro}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          endereco: {
                            ...formData.endereco,
                            bairro: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Cidade
                      </label>
                      <input
                        type="text"
                        value={formData.endereco.cidade}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            endereco: {
                              ...formData.endereco,
                              cidade: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Estado
                      </label>
                      <input
                        type="text"
                        value={formData.endereco.estado}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            endereco: {
                              ...formData.endereco,
                              estado: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1">
                      Código IBGE
                    </label>
                    <input
                      type="text"
                      value={formData.endereco.codigoIbge}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          endereco: {
                            ...formData.endereco,
                            codigoIbge: e.target.value,
                          },
                        })
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CONTATOS */}
          {activeTab === 'contatos' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  TELEFONES
                </h4>
                <div className="space-y-4">
                  {formData.telefones.map((tel, index) => (
                    <div
                      key={tel.id}
                      className="p-4 rounded-2xl border border-[#E2E8F0] bg-white relative space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#1E293B]">
                          Telefone {index + 1}
                        </span>
                        {formData.telefones.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemovePhone(tel.id)}
                            className="text-red-500 hover:text-red-700 p-1 rounded-md"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-[#475569] mb-1">
                            Número
                          </label>
                          <input
                            type="text"
                            value={tel.numero}
                            onChange={(e) => {
                              const updated = formData.telefones.map((t) =>
                                t.id === tel.id
                                  ? { ...t, numero: formatPhone(e.target.value) }
                                  : t
                              );
                              setFormData({ ...formData, telefones: updated });
                            }}
                            placeholder="(00) 0 0000-0000"
                            className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[#475569] mb-1">
                            Tipo
                          </label>
                          <select
                            value={tel.tipo}
                            onChange={(e) => {
                              const updated = formData.telefones.map((t) =>
                                t.id === tel.id
                                  ? { ...t, tipo: e.target.value as PhoneContact['tipo'] }
                                  : t
                              );
                              setFormData({ ...formData, telefones: updated });
                            }}
                            className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                          >
                            <option value="Celular">Celular</option>
                            <option value="Fixo">Fixo</option>
                            <option value="Recado">Recado</option>
                            <option value="Trabalho">Trabalho</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tel.hasWhatsApp}
                            onChange={(e) => {
                              const updated = formData.telefones.map((t) =>
                                t.id === tel.id
                                  ? { ...t, hasWhatsApp: e.target.checked }
                                  : t
                              );
                              setFormData({ ...formData, telefones: updated });
                            }}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#E11D48]"></div>
                        </label>
                        <span className="text-xs font-medium text-[#475569]">
                          Número com WhatsApp
                        </span>
                      </div>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={handleAddPhone}
                    className="w-full py-3 border border-[#CBD5E1] rounded-2xl text-xs font-semibold text-[#475569] hover:bg-slate-50 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#E11D48]" />
                    Adicionar Telefone
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: RECEPÇÃO */}
          {activeTab === 'recepcao' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  DADOS GINECOLÓGICOS
                </h4>
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    D.U.M. — Data da Última Menstruação
                  </label>
                  <input
                    type="date"
                    value={formData.recepcao.dum}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        recepcao: {
                          ...formData.recepcao,
                          dum: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                  />
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  CONVÊNIO
                </h4>
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    Plano de Saúde
                  </label>
                  <select
                    value={formData.recepcao.planoSaude}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        recepcao: {
                          ...formData.recepcao,
                          planoSaude: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                  >
                    <option value="Particular">Particular</option>
                    <option value="SUS">SUS</option>
                    <option value="Unimed">Unimed</option>
                    <option value="Bradesco Saúde">Bradesco Saúde</option>
                    <option value="Amil">Amil</option>
                  </select>
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  OBSERVAÇÕES
                </h4>
                <div>
                  <label className="block text-xs font-medium text-[#475569] mb-1">
                    Observações adicionais para a equipe de recepção...
                  </label>
                  <textarea
                    rows={4}
                    value={formData.recepcao.observacoes}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        recepcao: {
                          ...formData.recepcao,
                          observacoes: e.target.value,
                        },
                      })
                    }
                    className="w-full p-3.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48] resize-none"
                    placeholder="Observações da recepção..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: ANAMNESE */}
          {activeTab === 'anamnese' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  REPRODUÇÃO & SAÚDE
                </h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        1ª Relação (anos)
                      </label>
                      <input
                        type="text"
                        value={formData.anamnese.primeiraRelacao}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              primeiraRelacao: e.target.value,
                            },
                          })
                        }
                        placeholder="Ex: 16"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        1ª Menstruação (anos)
                      </label>
                      <input
                        type="text"
                        value={formData.anamnese.primeiraMenstruacao}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              primeiraMenstruacao: e.target.value,
                            },
                          })
                        }
                        placeholder="Ex: 13"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Ano Última Menstruação
                      </label>
                      <input
                        type="text"
                        value={formData.anamnese.anoUltimaMenstruacao}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              anoUltimaMenstruacao: e.target.value,
                            },
                          })
                        }
                        placeholder="Ex: 2026"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Ano Último Parto
                      </label>
                      <input
                        type="text"
                        value={formData.anamnese.anoUltimoParto}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              anoUltimoParto: e.target.value,
                            },
                          })
                        }
                        placeholder="Ex: 2018"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Partos Normais
                      </label>
                      <input
                        type="number"
                        value={formData.anamnese.partosNormais}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              partosNormais: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Partos Cesária
                      </label>
                      <input
                        type="number"
                        value={formData.anamnese.partosCesaria}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              partosCesaria: parseInt(e.target.value) || 0,
                            },
                          })
                        }
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Curetagem (Ano)
                      </label>
                      <input
                        type="text"
                        value={formData.anamnese.curetagemAno}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              curetagemAno: e.target.value,
                            },
                          })
                        }
                        placeholder="Ex: 2020"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[#475569] mb-1">
                        Cauterização (Ano)
                      </label>
                      <input
                        type="text"
                        value={formData.anamnese.cauterizacaoAno}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              cauterizacaoAno: e.target.value,
                            },
                          })
                        }
                        placeholder="Ex: 2022"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#475569] mb-1.5">
                      Déjà Aborto
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.anamnese.dejaAborto}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              anamnese: {
                                ...formData.anamnese,
                                dejaAborto: e.target.checked,
                              },
                            })
                          }
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#E11D48]"></div>
                      </label>
                      <span className="text-xs font-semibold text-[#1E293B]">
                        {formData.anamnese.dejaAborto ? 'Sim' : 'Não'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-xs font-medium text-[#1E293B]">
                      Toma Anticoncepcional
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.anamnese.tomaAnticoncepcional}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            anamnese: {
                              ...formData.anamnese,
                              tomaAnticoncepcional: e.target.checked,
                            },
                          })
                        }
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#E11D48]"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* AVALIAÇÃO CLÍNICA */}
              <div>
                <h4 className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-3">
                  AVALIAÇÃO CLÍNICA
                </h4>
                <div className="space-y-4">
                  {/* Câncer na Família */}
                  <div className="border border-[#CBD5E1] rounded-2xl overflow-hidden focus-within:border-[#E11D48] focus-within:ring-2 focus-within:ring-[#E11D48]/20 transition-all">
                    <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1E293B]">
                        Câncer na Família
                      </span>
                      <div className="flex items-center gap-1 text-[#64748B]">
                        <button
                          type="button"
                          className="p-1 hover:bg-slate-200 rounded text-xs font-bold"
                          title="Negrito"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          className="p-1 hover:bg-slate-200 rounded text-xs italic"
                          title="Itálico"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={formData.anamnese.cancerFamilia}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          anamnese: {
                            ...formData.anamnese,
                            cancerFamilia: e.target.value,
                          },
                        })
                      }
                      placeholder="Descreva histórico de câncer na família da paciente..."
                      className="w-full p-3.5 text-xs text-[#1E293B] focus:outline-none resize-none"
                    />
                  </div>

                  {/* Mamas */}
                  <div className="border border-[#CBD5E1] rounded-2xl overflow-hidden focus-within:border-[#E11D48] focus-within:ring-2 focus-within:ring-[#E11D48]/20 transition-all">
                    <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1E293B]">
                        Mamas
                      </span>
                      <div className="flex items-center gap-1 text-[#64748B]">
                        <button
                          type="button"
                          className="p-1 hover:bg-slate-200 rounded text-xs font-bold"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          className="p-1 hover:bg-slate-200 rounded text-xs italic"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={formData.anamnese.mamas}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          anamnese: {
                            ...formData.anamnese,
                            mamas: e.target.value,
                          },
                        })
                      }
                      placeholder="Observações sobre o exame de mamas..."
                      className="w-full p-3.5 text-xs text-[#1E293B] focus:outline-none resize-none"
                    />
                  </div>

                  {/* Sintomas */}
                  <div className="border border-[#CBD5E1] rounded-2xl overflow-hidden focus-within:border-[#E11D48] focus-within:ring-2 focus-within:ring-[#E11D48]/20 transition-all">
                    <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#1E293B]">
                        Sintomas
                      </span>
                      <div className="flex items-center gap-1 text-[#64748B]">
                        <button
                          type="button"
                          className="p-1 hover:bg-slate-200 rounded text-xs font-bold"
                        >
                          <Bold className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          className="p-1 hover:bg-slate-200 rounded text-xs italic"
                        >
                          <Italic className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={3}
                      value={formData.anamnese.sintomas}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          anamnese: {
                            ...formData.anamnese,
                            sintomas: e.target.value,
                          },
                        })
                      }
                      placeholder="Sintomas relatados pela paciente na consulta..."
                      className="w-full p-3.5 text-xs text-[#1E293B] focus:outline-none resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-8 py-4 bg-white border-t border-[#F1F5F9] flex items-center justify-end gap-3">
          {validationError && (
            <p role="alert" className="mr-auto text-xs font-medium text-rose-700">
              {validationError}
            </p>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-60 text-white text-xs font-semibold shadow-md shadow-[#E11D48]/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            {isSaving ? (
              'Gravando...'
            ) : saveSuccess ? (
              <>
                <Check className="w-4 h-4" />
                Gravado com sucesso!
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Gravar alterações
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
