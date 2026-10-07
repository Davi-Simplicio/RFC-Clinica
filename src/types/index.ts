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
  data: string; // e.g. "01/09/2026"
  pacienteId: string;
  pacienteNome: string;
  procedimento: string;
  medica: string;
  status: AppointmentStatus;
}
