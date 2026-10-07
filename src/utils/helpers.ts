import { AppointmentStatus } from '../types';

export function calculateAge(birthDateStr: string): string {
  if (!birthDateStr) return '';
  const birth = new Date(birthDateStr);
  if (isNaN(birth.getTime())) return '';
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return `${age} anos`;
}

export function formatCPF(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function formatCEP(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  return digits.replace(/(\d{5})(\d{1,3})$/, '$1-$2');
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 10) {
    return digits
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  }
  return digits
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2');
}

export async function fetchCepAddress(cep: string) {
  const clean = cep.replace(/\D/g, '');
  if (clean.length !== 8) return null;
  try {
    const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.erro) return null;
    return {
      logradouro: data.logradouro || '',
      bairro: data.bairro || '',
      cidade: data.localidade || '',
      estado: data.uf || '',
      codigoIbge: data.ibge || '',
    };
  } catch {
    return null;
  }
}

export function getStatusConfig(status: AppointmentStatus) {
  switch (status) {
    case 'marcado':
      return {
        label: 'Marcado',
        bg: 'bg-[#FFF1F2]',
        text: 'text-[#E11D48]',
        border: 'border-[#FFE4E6]',
        dot: 'bg-[#E11D48]',
        activeBorder: 'border-[#E11D48]',
      };
    case 'em_andamento':
      return {
        label: 'Em Andamento',
        bg: 'bg-[#FEF3C7]',
        text: 'text-[#D97706]',
        border: 'border-[#FDE68A]',
        dot: 'bg-[#F59E0B]',
        activeBorder: 'border-[#F59E0B]',
      };
    case 'atendido':
      return {
        label: 'Atendido',
        bg: 'bg-[#ECFDF5]',
        text: 'text-[#059669]',
        border: 'border-[#A7F3D0]',
        dot: 'bg-[#10B981]',
        activeBorder: 'border-[#10B981]',
      };
    case 'faltou':
      return {
        label: 'Faltou',
        bg: 'bg-[#F1F5F9]',
        text: 'text-[#64748B]',
        border: 'border-[#E2E8F0]',
        dot: 'bg-[#94A3B8]',
        activeBorder: 'border-[#64748B]',
      };
  }
}
