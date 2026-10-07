'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, X, Send } from 'lucide-react';
import { Patient, Appointment } from '../types';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient | null;
  appointment?: Appointment | null;
}

export function WhatsAppModal({
  isOpen,
  onClose,
  patient,
  appointment,
}: WhatsAppModalProps) {
  const [customMessage, setCustomMessage] = useState('');

  // Default phone and patient first name
  const phone =
    patient?.telefones.find((t) => t.hasWhatsApp)?.numero ||
    patient?.telefones[0]?.numero ||
    '(62) 9 8821-4537';
  const firstName = patient?.nomeCompleto.split(' ')[0] || 'Maria';
  const dateStr = appointment?.data || '01/09/2026';
  const timeStr = appointment?.horario || '08:00';
  const procedure = appointment?.procedimento || 'Exame de Mama e Preventivo';
  const protocol = appointment?.protocolo || 'PROT-2026-0847';

  const defaultMessage = `Olá, ${firstName}! 👋\n\nSua consulta está confirmada para:\n📅 ${dateStr} às ${timeStr}\n🩺 ${procedure}\n📋 Protocolo: ${protocol}`;

  useEffect(() => {
    setCustomMessage(defaultMessage);
  }, [patient, appointment]);

  if (!isOpen) return null;

  const handleSendWhatsApp = () => {
    const rawDigits = phone.replace(/\D/g, '');
    const cleanNumber = rawDigits.startsWith('55') ? rawDigits : `55${rawDigits}`;
    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(customMessage)}`;
    window.open(url, '_blank');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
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
              <h3 className="text-base font-bold text-[#1E293B]">
                Confirmar e Enviar WhatsApp
              </h3>
              <p className="text-xs text-[#64748B]">
                {phone} · {firstName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#94A3B8] hover:text-[#475569] hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Preview section */}
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-2">
              Prévia da mensagem:
            </label>
            <div className="bg-[#ECFDF5]/80 border border-[#A7F3D0]/60 rounded-2xl p-4 text-xs text-[#1E293B] leading-relaxed whitespace-pre-line shadow-xs font-sans">
              {defaultMessage}
            </div>
          </div>

          {/* Edit section */}
          <div>
            <label className="block text-xs font-semibold text-[#64748B] mb-2">
              Editar mensagem antes de enviar:
            </label>
            <textarea
              rows={4}
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              className="w-full p-3 bg-white border border-[#CBD5E1] rounded-2xl text-xs text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#10B981]/20 focus:border-[#10B981] resize-none transition-all"
              placeholder="Digite sua mensagem personalizada..."
            />
          </div>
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
            className="px-5 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-white text-xs font-semibold shadow-md shadow-[#10B981]/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Abrir WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}
