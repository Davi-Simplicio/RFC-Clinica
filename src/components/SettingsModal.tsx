'use client';

import React, { useState } from 'react';
import { X, Settings, RotateCcw, Building2, Bell, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetData: () => void;
}

export function SettingsModal({
  isOpen,
  onClose,
  onResetData,
}: SettingsModalProps) {
  const [unidade, setUnidade] = useState('Rede Feminina de Combate ao Câncer - Jaraguá do Sul');
  const [cnes, setCnes] = useState('2548901');
  const [whatsappAuto, setWhatsappAuto] = useState(true);
  const [saved, setSaved] = useState(false);

  if (!isOpen) return null;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onClose();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-100 text-[#1E293B] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#1E293B]">
                Configurações da Clínica
              </h3>
              <p className="text-xs text-[#64748B]">
                Parâmetros operacionais da unidade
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

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Unidade Assistencial
            </label>
            <input
              type="text"
              value={unidade}
              onChange={(e) => setUnidade(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Número CNES
            </label>
            <input
              type="text"
              value={cnes}
              onChange={(e) => setCnes(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#CBD5E1] rounded-xl text-xs text-[#1E293B] focus:outline-none focus:border-[#E11D48]"
            />
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-[#1E293B]">
                Notificações WhatsApp
              </p>
              <p className="text-[11px] text-[#64748B]">
                Pré-carregar mensagens com modelo oficial
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappAuto}
                onChange={(e) => setWhatsappAuto(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#E11D48]"></div>
            </label>
          </div>

          <div className="pt-2 border-t border-[#F1F5F9]">
            <button
              type="button"
              onClick={() => {
                if (confirm('Deseja restaurar todos os dados e agendamentos de exemplo do Figma?')) {
                  onResetData();
                  alert('Dados restaurados com sucesso!');
                  onClose();
                }
              }}
              className="w-full py-2.5 px-3 rounded-xl border border-dashed border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restaurar dados originais de demonstração
            </button>
          </div>
        </div>

        <div className="p-4 bg-white border-t border-[#F1F5F9] flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 rounded-xl bg-[#E11D48] hover:bg-[#BE123C] text-white text-xs font-semibold shadow-md shadow-[#E11D48]/25 flex items-center gap-1.5"
          >
            {saved ? <Check className="w-4 h-4" /> : null}
            {saved ? 'Salvo!' : 'Salvar Alterações'}
          </button>
        </div>
      </div>
    </div>
  );
}
