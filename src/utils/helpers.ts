import { AppointmentStatus, Role } from '../types';

export function getRoleLabel(role: Role): string {
  switch (role) {
    case 'recepcionista':
      return 'Recepcionista';
    case 'medica':
      return 'Médica';
    case 'enfermeira':
      return 'Enfermeira';
  }
}

export function getInitial(name: string): string {
  const clean = name.replace(/^(Dra?\.|Enf\.|Sra?\.|Srta\.)\s*/i, '').trim();
  return (clean.charAt(0) || '?').toUpperCase();
}

// ---- Datas (sempre no fuso local, formato ISO aaaa-mm-dd) ----

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Converte 'aaaa-mm-dd' em Date local (sem deslocamento de fuso). */
export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map((v) => Number.parseInt(v, 10));
  return new Date(y, (m || 1) - 1, d || 1);
}

export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now);
}

export function addDaysIso(iso: string, days: number): string {
  const date = parseIsoDate(iso);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

export function isoToBr(iso: string): string {
  if (!iso) return '';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/** Ex.: "Segunda-feira, 1 de setembro de 2026" */
export function formatLongDatePtBr(iso: string): string {
  const text = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parseIsoDate(iso));
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export type AgendaRange = 'dia' | 'semana' | 'mes';

/** Intervalo [inicio, fim] (inclusive, ISO) da visualizacao a partir da data selecionada. */
export function getAgendaRange(iso: string, range: AgendaRange): { start: string; end: string } {
  if (range === 'dia') return { start: iso, end: iso };
  const date = parseIsoDate(iso);
  if (range === 'semana') {
    const diffToMonday = (date.getDay() + 6) % 7; // segunda = 0
    const start = addDaysIso(iso, -diffToMonday);
    return { start, end: addDaysIso(start, 6) };
  }
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  return { start: toIsoDate(start), end: toIsoDate(end) };
}

export function formatAgendaRangeLabel(iso: string, range: AgendaRange): string {
  if (range === 'dia') return formatLongDatePtBr(iso);
  const { start, end } = getAgendaRange(iso, range);
  if (range === 'semana') {
    const fmt = new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' });
    return `Semana de ${fmt.format(parseIsoDate(start))} a ${fmt.format(parseIsoDate(end))}`;
  }
  const text = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(
    parseIsoDate(start)
  );
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Periodo do turno pelo horario (antes do meio-dia = manha). */
export function periodoFromHorario(horario: string): 'MANHÃ' | 'TARDE' {
  const hour = Number.parseInt(horario.split(':')[0] ?? '', 10);
  return Number.isNaN(hour) || hour < 12 ? 'MANHÃ' : 'TARDE';
}

export function calculateAge(birthDateStr: string, today: Date = new Date()): string {
  if (!birthDateStr) return '';
  const birth = /^\d{4}-\d{2}-\d{2}$/.test(birthDateStr)
    ? parseIsoDate(birthDateStr)
    : new Date(birthDateStr);
  if (isNaN(birth.getTime())) return '';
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

/** Valida CPF pelos digitos verificadores (aceita com ou sem mascara). */
export function isValidCpf(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  const nums = digits.split('').map(Number);
  for (const len of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += nums[i] * (len + 1 - i);
    const check = ((sum * 10) % 11) % 10;
    if (check !== nums[len]) return false;
  }
  return true;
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
