import {
  Appointment,
  AppointmentStatus,
  Patient,
  PhoneContact,
  Role,
} from '../types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

// ---- Backend DTO types ----

interface ApiEndereco {
  cep: string | null;
  logradouro: string | null;
  numero: string | null;
  complemento: string | null;
  bairro: string | null;
  cidade: string | null;
  estado: string | null;
  codigoIbge: string | null;
}

interface ApiTelefone {
  id?: number | null;
  numero: string;
  tipo: 'CELULAR' | 'FIXO' | 'RECADO' | 'TRABALHO';
  possuiWhatsapp: boolean;
}

interface ApiDadosRecepcao {
  dum: string | null;
  planoSaude: string | null;
  observacoes: string | null;
}

interface ApiAnamnese {
  idadePrimeiraRelacao: number | null;
  idadePrimeiraMenstruacao: number | null;
  anoUltimaMenstruacao: number | null;
  anoUltimoParto: number | null;
  partosNormais: number | null;
  partosCesaria: number | null;
  anoCuretagem: number | null;
  anoCauterizacao: number | null;
  teveAborto: boolean | null;
  tomaAnticoncepcional: boolean | null;
  cancerFamilia: string | null;
  mamas: string | null;
  sintomas: string | null;
}

interface ApiPacienteResponse {
  id: number;
  nomeCompleto: string;
  tratamento: string | null;
  genero: string | null;
  dataNascimento: string;
  idade: number | null;
  estadoCivil: string | null;
  cutis: string | null;
  naturalidade: string | null;
  escolaridade: string | null;
  cpf: string;
  cns: string | null;
  endereco: ApiEndereco | null;
  telefones: ApiTelefone[];
  dadosRecepcao: ApiDadosRecepcao | null;
  anamnese: ApiAnamnese | null;
}

interface ApiAgendamentoResponse {
  id: number;
  protocolo: string;
  dataAtendimento: string; // YYYY-MM-DD
  horario: string; // HH:mm:ss or HH:mm
  periodo: 'MANHA' | 'TARDE';
  duracaoMinutos: number;
  status: 'MARCADO' | 'EM_ANDAMENTO' | 'ATENDIDO' | 'FALTOU';
  encaixe: boolean;
  notificadoWhatsapp: boolean;
  pacienteId: number;
  pacienteNome: string;
  profissionalId: number;
  profissionalNome: string;
  procedimentoResumo: string;
}

export interface AuthUserResponse {
  id: number;
  nomeCompleto: string;
  email: string;
  perfil: 'RECEPCIONISTA' | 'MEDICA' | 'ENFERMEIRA';
  registroProfissional: string | null;
  especialidade: string | null;
}

// ---- Mappers ----

function mapPhoneTypeFromApi(
  tipo: ApiTelefone['tipo']
): PhoneContact['tipo'] {
  switch (tipo) {
    case 'FIXO':
      return 'Fixo';
    case 'RECADO':
      return 'Recado';
    case 'TRABALHO':
      return 'Trabalho';
    default:
      return 'Celular';
  }
}

function mapPhoneTypeToApi(
  tipo: PhoneContact['tipo']
): ApiTelefone['tipo'] {
  switch (tipo) {
    case 'Fixo':
      return 'FIXO';
    case 'Recado':
      return 'RECADO';
    case 'Trabalho':
      return 'TRABALHO';
    default:
      return 'CELULAR';
  }
}

function parseOptionalInt(value: string): number | null {
  if (!value || !value.trim()) return null;
  const n = Number.parseInt(value.trim(), 10);
  return Number.isNaN(n) ? null : n;
}

function formatDateBr(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function parseDateIso(brOrIsoDate: string): string {
  if (!brOrIsoDate) return '2026-09-01';
  if (/^\d{4}-\d{2}-\d{2}$/.test(brOrIsoDate)) return brOrIsoDate;
  const parts = brOrIsoDate.split('/');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
  }
  return '2026-09-01';
}

function mapStatusFromApi(
  status: ApiAgendamentoResponse['status']
): AppointmentStatus {
  return status.toLowerCase() as AppointmentStatus;
}

function mapStatusToApi(
  status: AppointmentStatus
): ApiAgendamentoResponse['status'] {
  return status.toUpperCase() as ApiAgendamentoResponse['status'];
}

export function mapRoleFromApi(perfil: AuthUserResponse['perfil']): Role {
  return perfil.toLowerCase() as Role;
}

function mapPatientFromApi(p: ApiPacienteResponse): Patient {
  return {
    id: String(p.id),
    nomeCompleto: p.nomeCompleto,
    tratamento: p.tratamento || 'Sra.',
    genero: p.genero || 'Feminino',
    dataNascimento: p.dataNascimento || '1990-01-01',
    idadeCalculada: p.idade != null ? `${p.idade} anos` : undefined,
    estadoCivil: p.estadoCivil || '',
    cutis: p.cutis || '',
    naturalidade: p.naturalidade || '',
    escolaridade: p.escolaridade || '',
    cpf: p.cpf,
    cns: p.cns || '',
    endereco: {
      cep: p.endereco?.cep || '',
      logradouro: p.endereco?.logradouro || '',
      numero: p.endereco?.numero || '',
      complemento: p.endereco?.complemento || '',
      bairro: p.endereco?.bairro || '',
      cidade: p.endereco?.cidade || '',
      estado: p.endereco?.estado || '',
      codigoIbge: p.endereco?.codigoIbge || '',
    },
    telefones: (p.telefones || []).map((t, idx) => ({
      id: t.id != null ? String(t.id) : `tel-${idx}`,
      numero: t.numero,
      tipo: mapPhoneTypeFromApi(t.tipo),
      hasWhatsApp: Boolean(t.possuiWhatsapp),
    })),
    recepcao: {
      dum: p.dadosRecepcao?.dum || '',
      planoSaude: p.dadosRecepcao?.planoSaude || 'Particular',
      observacoes: p.dadosRecepcao?.observacoes || '',
    },
    anamnese: {
      primeiraRelacao:
        p.anamnese?.idadePrimeiraRelacao != null
          ? String(p.anamnese.idadePrimeiraRelacao)
          : '',
      primeiraMenstruacao:
        p.anamnese?.idadePrimeiraMenstruacao != null
          ? String(p.anamnese.idadePrimeiraMenstruacao)
          : '',
      anoUltimaMenstruacao:
        p.anamnese?.anoUltimaMenstruacao != null
          ? String(p.anamnese.anoUltimaMenstruacao)
          : '',
      anoUltimoParto:
        p.anamnese?.anoUltimoParto != null
          ? String(p.anamnese.anoUltimoParto)
          : '',
      partosNormais: p.anamnese?.partosNormais ?? 0,
      partosCesaria: p.anamnese?.partosCesaria ?? 0,
      curetagemAno:
        p.anamnese?.anoCuretagem != null ? String(p.anamnese.anoCuretagem) : '',
      cauterizacaoAno:
        p.anamnese?.anoCauterizacao != null
          ? String(p.anamnese.anoCauterizacao)
          : '',
      dejaAborto: Boolean(p.anamnese?.teveAborto),
      tomaAnticoncepcional: Boolean(p.anamnese?.tomaAnticoncepcional),
      cancerFamilia: p.anamnese?.cancerFamilia || '',
      mamas: p.anamnese?.mamas || '',
      sintomas: p.anamnese?.sintomas || '',
    },
  };
}

function mapPatientToApi(patient: Patient) {
  return {
    nomeCompleto: patient.nomeCompleto,
    tratamento: patient.tratamento,
    genero: patient.genero,
    dataNascimento: patient.dataNascimento || '1990-01-01',
    estadoCivil: patient.estadoCivil,
    cutis: patient.cutis,
    naturalidade: patient.naturalidade,
    escolaridade: patient.escolaridade,
    cpf: patient.cpf,
    cns: patient.cns,
    endereco: {
      cep: patient.endereco.cep,
      logradouro: patient.endereco.logradouro,
      numero: patient.endereco.numero,
      complemento: patient.endereco.complemento,
      bairro: patient.endereco.bairro,
      cidade: patient.endereco.cidade,
      estado: patient.endereco.estado,
      codigoIbge: patient.endereco.codigoIbge,
    },
    telefones: patient.telefones
      .filter((t) => t.numero && t.numero.trim().length > 0)
      .map((t) => ({
        numero: t.numero,
        tipo: mapPhoneTypeToApi(t.tipo),
        possuiWhatsapp: t.hasWhatsApp,
      })),
    dadosRecepcao: {
      dum: patient.recepcao.dum ? patient.recepcao.dum : null,
      planoSaude: patient.recepcao.planoSaude || 'Particular',
      observacoes: patient.recepcao.observacoes,
    },
    anamnese: {
      idadePrimeiraRelacao: parseOptionalInt(patient.anamnese.primeiraRelacao),
      idadePrimeiraMenstruacao: parseOptionalInt(
        patient.anamnese.primeiraMenstruacao
      ),
      anoUltimaMenstruacao: parseOptionalInt(
        patient.anamnese.anoUltimaMenstruacao
      ),
      anoUltimoParto: parseOptionalInt(patient.anamnese.anoUltimoParto),
      partosNormais: patient.anamnese.partosNormais || 0,
      partosCesaria: patient.anamnese.partosCesaria || 0,
      anoCuretagem: parseOptionalInt(patient.anamnese.curetagemAno),
      anoCauterizacao: parseOptionalInt(patient.anamnese.cauterizacaoAno),
      teveAborto: patient.anamnese.dejaAborto,
      tomaAnticoncepcional: patient.anamnese.tomaAnticoncepcional,
      cancerFamilia: patient.anamnese.cancerFamilia,
      mamas: patient.anamnese.mamas,
      sintomas: patient.anamnese.sintomas,
    },
  };
}

function mapAppointmentFromApi(a: ApiAgendamentoResponse): Appointment {
  return {
    id: String(a.id),
    protocolo: a.protocolo,
    horario: a.horario ? a.horario.slice(0, 5) : '08:00',
    periodo: a.periodo === 'MANHA' ? 'MANHÃ' : 'TARDE',
    duracao: `${a.duracaoMinutos} min`,
    data: formatDateBr(a.dataAtendimento),
    pacienteId: String(a.pacienteId),
    pacienteNome: a.pacienteNome,
    procedimento: a.procedimentoResumo || 'Consulta Clínica',
    medica: a.profissionalNome || 'Dra. Ana Beatriz',
    status: mapStatusFromApi(a.status),
  };
}

// ---- HTTP helper ----

async function requestJson<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });

  if (!response.ok) {
    let message = `Erro HTTP ${response.status}`;
    try {
      const errBody = await response.json();
      if (errBody?.message) {
        message = errBody.message;
      }
    } catch {
      // ignore non-json error body
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// ---- API Functions ----

export async function loginApi(
  email: string,
  senha: string
): Promise<AuthUserResponse> {
  return requestJson<AuthUserResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, senha }),
  });
}

export async function fetchPatientsApi(): Promise<Patient[]> {
  const data = await requestJson<ApiPacienteResponse[]>('/pacientes');
  return data.map(mapPatientFromApi);
}

export async function createPatientApi(patient: Patient): Promise<Patient> {
  const data = await requestJson<ApiPacienteResponse>('/pacientes', {
    method: 'POST',
    body: JSON.stringify(mapPatientToApi(patient)),
  });
  return mapPatientFromApi(data);
}

export async function updatePatientApi(
  id: string,
  patient: Patient
): Promise<Patient> {
  const data = await requestJson<ApiPacienteResponse>(`/pacientes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(mapPatientToApi(patient)),
  });
  return mapPatientFromApi(data);
}

export async function deletePatientApi(id: string): Promise<void> {
  await requestJson<void>(`/pacientes/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchAppointmentsApi(): Promise<Appointment[]> {
  const data = await requestJson<ApiAgendamentoResponse[]>('/agendamentos');
  return data.map(mapAppointmentFromApi);
}

export async function createAppointmentApi(
  appointment: Appointment,
  encaixe = false
): Promise<Appointment> {
  const duracaoMin =
    Number.parseInt(appointment.duracao.replace(/\D/g, ''), 10) || 20;

  const data = await requestJson<ApiAgendamentoResponse>('/agendamentos', {
    method: 'POST',
    body: JSON.stringify({
      protocolo: appointment.protocolo,
      dataAtendimento: parseDateIso(appointment.data),
      horario: appointment.horario,
      periodo: appointment.periodo === 'MANHÃ' ? 'MANHA' : 'TARDE',
      duracaoMinutos: duracaoMin,
      status: mapStatusToApi(appointment.status),
      encaixe,
      pacienteId: Number(appointment.pacienteId),
      profissionalNome: appointment.medica,
      procedimentoNome: appointment.procedimento,
    }),
  });
  return mapAppointmentFromApi(data);
}

export async function updateAppointmentStatusApi(
  id: string,
  status: AppointmentStatus
): Promise<Appointment> {
  const data = await requestJson<ApiAgendamentoResponse>(
    `/agendamentos/${id}/status`,
    {
      method: 'PUT',
      body: JSON.stringify({ status: mapStatusToApi(status) }),
    }
  );
  return mapAppointmentFromApi(data);
}

export async function deleteAppointmentApi(id: string): Promise<void> {
  await requestJson<void>(`/agendamentos/${id}`, {
    method: 'DELETE',
  });
}
