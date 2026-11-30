import { describe, expect, it } from 'vitest';
import {
  addDaysIso,
  calculateAge,
  formatAgendaRangeLabel,
  formatCPF,
  getAgendaRange,
  getInitial,
  isValidCpf,
  isoToBr,
  periodoFromHorario,
  todayIso,
} from './helpers';

describe('datas', () => {
  it('todayIso usa a data local no formato aaaa-mm-dd', () => {
    expect(todayIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('addDaysIso atravessa meses e anos', () => {
    expect(addDaysIso('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysIso('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('isoToBr converte para dd/mm/aaaa', () => {
    expect(isoToBr('2026-09-01')).toBe('01/09/2026');
    expect(isoToBr('')).toBe('');
  });

  it('getAgendaRange calcula semana (seg-dom) e mes', () => {
    // 2026-09-03 e quinta-feira
    expect(getAgendaRange('2026-09-03', 'semana')).toEqual({ start: '2026-08-31', end: '2026-09-06' });
    expect(getAgendaRange('2026-02-10', 'mes')).toEqual({ start: '2026-02-01', end: '2026-02-28' });
    expect(getAgendaRange('2026-02-10', 'dia')).toEqual({ start: '2026-02-10', end: '2026-02-10' });
  });

  it('formatAgendaRangeLabel gera rotulo em portugues', () => {
    expect(formatAgendaRangeLabel('2026-09-01', 'dia')).toMatch(/^Terça-feira, 1 de setembro de 2026$/);
    expect(formatAgendaRangeLabel('2026-09-01', 'mes')).toMatch(/^Setembro de 2026$/);
  });

  it('periodoFromHorario separa manha e tarde ao meio-dia', () => {
    expect(periodoFromHorario('11:59')).toBe('MANHÃ');
    expect(periodoFromHorario('12:00')).toBe('TARDE');
  });

  it('calculateAge considera se o aniversario ja passou', () => {
    const hoje = new Date(2026, 5, 14);
    expect(calculateAge('1985-06-14', hoje)).toBe('41 anos');
    expect(calculateAge('1985-06-15', hoje)).toBe('40 anos');
    expect(calculateAge('', hoje)).toBe('');
  });
});

describe('CPF', () => {
  it('valida digitos verificadores', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('52998224725')).toBe(true);
    expect(isValidCpf('529.982.247-26')).toBe(false);
    expect(isValidCpf('111.111.111-11')).toBe(false);
    expect(isValidCpf('abc')).toBe(false);
  });

  it('formatCPF aplica mascara', () => {
    expect(formatCPF('52998224725')).toBe('529.982.247-25');
  });
});

describe('getInitial', () => {
  it('ignora pronomes de tratamento', () => {
    expect(getInitial('Dra. Ana Beatriz')).toBe('A');
    expect(getInitial('Enf. Carla Mendes')).toBe('C');
    expect(getInitial('recepção RFCC')).toBe('R');
  });
});
