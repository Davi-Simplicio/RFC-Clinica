export type Role = 'recepcionista' | 'medica' | 'enfermeira';

export type AppointmentStatus = 'marcado' | 'em_andamento' | 'atendido' | 'faltou';

export interface PhoneContact {
  id: string;
  numero: string;
  tipo: 'Celular' | 'Fixo' | 'Recado' | 'Trabalho';
  hasWhatsApp: boolean;
}

export interface Address {
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
  codigoIbge: string;
}

export interface ReceptionData {
  dum: string; // Data da Última Menstruação
  planoSaude: string;
  observacoes: string;
}

export interface AnamnesisData {
  primeiraRelacao: string;
  primeiraMenstruacao: string;
  anoUltimaMenstruacao: string;
  anoUltimoParto: string;
  partosNormais: number;
  partosCesaria: number;
  curetagemAno: string;
  cauterizacaoAno: string;
  dejaAborto: boolean;
  tomaAnticoncepcional: boolean;
  cancerFamilia: string;
  mamas: string;
  sintomas: string;
}

export interface Patient {
  id: string;
  nomeCompleto: string;
  tratamento: string; // Sra., Srta., etc.
  genero: string;
  dataNascimento: string;
  idadeCalculada?: string;
  estadoCivil: string;
  cutis: string;
  naturalidade: string;
  escolaridade: string;
  cpf: string;
  cns: string;
  endereco: Address;
  telefones: PhoneContact[];
  recepcao: ReceptionData;
  anamnese: AnamnesisData;
}

export interface Appointment {
  id: string;
  protocolo: string;
  horario: string; // e.g. "07:40"
  periodo: 'MANHÃ' | 'TARDE' | 'NOITE';
  duracao: string; // e.g. "20 min"
  data: string; // dd/mm/aaaa (exibicao)
  dataIso: string; // aaaa-mm-dd (filtros)
  pacienteId: string;
  pacienteNome: string;
  procedimento: string;
  medica: string;
  profissionalId: string;
  status: AppointmentStatus;
}

export interface Procedure {
  id: number;
  codigo: string;
  nome: string;
  duracaoPadraoMinutos: number;
  ativo: boolean;
}

export interface Professional {
  id: number;
  nomeCompleto: string;
  perfil: 'MEDICA' | 'ENFERMEIRA' | 'RECEPCIONISTA';
  especialidade: string | null;
}

/** Dados para criar um agendamento ou encaixe (o protocolo e gerado pelo back-end). */
export interface NewAppointmentInput {
  pacienteId: string;
  dataIso: string; // aaaa-mm-dd
  horario: string; // HH:mm
  duracaoMinutos: number;
  profissionalId: number;
  procedimentoId: number;
  encaixe: boolean;
}
