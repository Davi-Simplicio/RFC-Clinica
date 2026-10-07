'use client';

import React from 'react';
import { X, Heart, Calendar, MessageSquare, FileText, CheckCircle2 } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HelpModal({ isOpen, onClose }: HelpModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#E11D48] text-white flex items-center justify-center shadow-sm">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">
                Ajuda e Guia do Sistema
              </h3>
              <p className="text-xs text-[#64748B]">
                SaúdeFem · RFCC Jaraguá do Sul - SC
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

        <div className="p-6 overflow-y-auto space-y-5 text-xs text-[#475569] leading-relaxed">
          <div className="p-4 rounded-2xl bg-[#FFF1F2] border border-[#FECDD3] text-[#9F1239]">
            <h4 className="font-bold text-sm mb-1 flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#E11D48] fill-[#E11D48]" />
              Rede Feminina de Combate ao Câncer
            </h4>
            <p>
              Este sistema foi desenvolvido exclusivamente para a gestão clínica, agendamento de consultas preventivas e acompanhamento de anamnese e exames de mama.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-xl bg-[#F1F5F9] text-[#1E293B] font-bold flex items-center justify-center shrink-0">
                1
              </div>
              <div>
                <h5 className="font-bold text-[#1E293B] text-xs">
                  Agenda do Dia e Filtros
                </h5>
                <p className="text-[#64748B] mt-0.5">
                  Visualize os atendimentos divididos entre Manhã e Tarde com intervalo de almoço. Clique nas pílulas de status no topo (Marcado, Em Andamento, Atendido, Faltou) para filtrar rapidamente.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-xl bg-[#F1F5F9] text-[#1E293B] font-bold flex items-center justify-center shrink-0">
                2
              </div>
              <div>
                <h5 className="font-bold text-[#1E293B] text-xs">
                  Prontuário e Ficha da Paciente
                </h5>
                <p className="text-[#64748B] mt-0.5">
                  Clique em qualquer consulta na agenda para abrir a gaveta lateral (modal) com as 5 abas completas: Dados Pessoais (com cálculo automático de idade), Endereço (com busca de CEP), Contatos, Recepção (DUM e convênio) e Anamnese médica.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-xl bg-[#ECFDF5] text-[#059669] font-bold flex items-center justify-center shrink-0">
                3
              </div>
              <div>
                <h5 className="font-bold text-[#1E293B] text-xs">
                  Confirmação via WhatsApp
                </h5>
                <p className="text-[#64748B] mt-0.5">
                  Clique no botão verde de WhatsApp na ficha ou no card da consulta para abrir a confirmação automatizada com texto pré-formatado com data, hora, protocolo e procedimento.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-xl bg-[#F1F5F9] text-[#1E293B] font-bold flex items-center justify-center shrink-0">
                4
              </div>
              <div>
                <h5 className="font-bold text-[#1E293B] text-xs">
                  Encaixes e Atribuições
                </h5>
                <p className="text-[#64748B] mt-0.5">
                  Utilize os botões <strong>+ Encaixe</strong> para consultas não programadas e <strong>Atribuir Paciente</strong> para alocar novos exames na agenda da médica.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 bg-white border-t border-[#F1F5F9] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
