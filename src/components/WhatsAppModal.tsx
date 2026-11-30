'use client';

import React, { useState } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { Patient, Appointment } from '../types';

interface WhatsAppModalProps {
  onClose: () => void;
  patient: Patient;
  appointment?: Appointment | null;
}

export function buildWhatsAppMessage(patient: Patient, appointment?: Appointment | null): string {
  const firstName = patient.nomeCompleto.split(' ')[0] || patient.nomeCompleto;
  if (!appointment) {
    return `Olá, ${firstName}! 👋\n\nAqui é da Rede Feminina de Combate ao Câncer de Jaraguá do Sul.`;
  }
  return `Olá, ${firstName}! 👋\n\nSua consulta está confirmada para:\n📅 ${appointment.data} às ${appointment.horario}\n🩺 ${appointment.procedimento}\n📋 Protocolo: ${appointment.protocolo}`;
}

/**
 * Modal de confirmacao via WhatsApp. Deve ser montado apenas quando aberto,
 * com `key` da paciente/agendamento, para que a mensagem inicial seja recalculada.
 */
export function WhatsAppModal({ onClose, patient, appointment }: WhatsAppModalProps) {
  const defaultMessage = buildWhatsAppMessage(patient, appointment);
  const [customMessage, setCustomMessage] = useState(defaultMessage);

  const phone =
    patient.telefones.find((t) => t.hasWhatsApp && t.numero.trim())?.numero ||
    patient.telefones.find((t) => t.numero.trim())?.numero ||
    '';
  const firstName = patient.nomeCompleto.split(' ')[0] || patient.nomeCompleto;

  const handleSendWhatsApp = () => {
    if (!phone) return;
    const rawDigits = phone.replace(/\D/g, '');
    const cleanNumber = rawDigits.startsWith('55') ? rawDigits : `55${rawDigits}`;
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(customMessage)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="whatsapp-title"
        className="bg-white rounded-3xl w-full max-w-[460px] shadow-2xl border border-slate-100 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-6 border-b border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center justify-center text-[#059669]">
              <MessageSquare className="w-5 h-5 fill-[#059669]/20" />
            </div>
            <div>
              <h3 id="whatsapp-title" className="text-base font-bold text-[#1E293B]">
                Confirmar e Enviar WhatsApp
              </h3>
              <p className="text-xs text-[#64748B]">
                {phone || 'Sem telefone cadastrado'} · {firstName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-[#475569] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-2">
              Prévia da mensagem:
            </label>
            <div className="bg-[#ECFDF5]/80 border border-[#A7F3D0]/60 rounded-2xl p-4 text-xs text-[#1E293B] leading-relaxed whitespace-pre-line shadow-xs font-sans">
              {customMessage}
            </div>
          </div>

          <div>
            <label htmlFor="whatsapp-message" className="block text-xs font-semibold text-[#64748B] mb-2">
              Editar mensagem antes de enviar:
            </label>
            <textarea
              id="whatsapp-message"
              rows={4}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full p-3 bg-white border border-[#CBD5E1] rounded-2xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981] resize-none transition-all"
              placeholder="Digite sua mensagem personalizada..."
            />
          </div>

          {!phone && (
            <p role="alert" className="text-xs text-rose-700">
              Cadastre um telefone na aba Contatos da paciente para enviar a mensagem.
            </p>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 pt-2 bg-white flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-[#E2E8F0] text-xs font-semibold text-[#64748B] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSendWhatsApp}
            disabled={!phone}
            className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold shadow-md shadow-[#10B981]/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Abrir WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
