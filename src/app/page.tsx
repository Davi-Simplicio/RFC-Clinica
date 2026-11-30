'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Appointment,
  AppointmentStatus,
  NewAppointmentInput,
  Patient,
  Procedure,
  Professional,
} from '../types';
import {
  fetchPatientsApi,
  createPatientApi,
  updatePatientApi,
  deletePatientApi,
  fetchAppointmentsApi,
  fetchProceduresApi,
  fetchProfessionalsApi,
  createAppointmentApi,
  updateAppointmentStatusApi,
} from '../services/api';
import { Session, clearSession } from '../services/session';
import { useIsClient, useSession } from '../services/useSession';
import { todayIso } from '../utils/helpers';
import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import { AgendaView } from '../components/AgendaView';
import { PatientsView } from '../components/PatientsView';
import { PatientModalDrawer } from '../components/PatientModalDrawer';
import { WhatsAppModal } from '../components/WhatsAppModal';
import { AppointmentFormModal, AppointmentFormMode } from '../components/AppointmentFormModal';
import { HelpModal } from '../components/HelpModal';
import { SettingsModal } from '../components/SettingsModal';

export default function Home() {
  const router = useRouter();
  const session = useSession();
  const isClient = useIsClient();

  // Sem sessao valida: redireciona para o login
  useEffect(() => {
    if (isClient && !session) router.replace('/login');
  }, [isClient, session, router]);

  if (!session) {
    return (
      <div className="flex h-screen items-center justify-center text-sm text-[#64748B]">
        Verificando sessão...
      </div>
    );
  }

  return <Dashboard key={session.user.id} session={session} />;
}

interface DashboardData {
  patients: Patient[];
  appointments: Appointment[];
  procedures: Procedure[];
  professionals: Professional[];
}

async function loadDashboardData(): Promise<DashboardData> {
  const [patients, appointments, procedures, professionals] = await Promise.all([
    fetchPatientsApi(),
    fetchAppointmentsApi(),
    fetchProceduresApi(),
    fetchProfessionalsApi(),
  ]);
  return { patients, appointments, procedures, professionals };
}

function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

function createEmptyPatient(): Patient {
  return {
    id: 'new',
    nomeCompleto: '',
    tratamento: 'Sra.',
    genero: 'Feminino',
    dataNascimento: '',
    estadoCivil: '',
    cutis: '',
    naturalidade: '',
    escolaridade: '',
    cpf: '',
    cns: '',
    endereco: {
      cep: '',
      logradouro: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: 'Jaraguá do Sul',
      estado: 'SC',
      codigoIbge: '4208905',
    },
    telefones: [
      {
        id: `tel-${Date.now()}`,
        numero: '',
        tipo: 'Celular',
        hasWhatsApp: true,
      },
    ],
    recepcao: {
      dum: '',
      planoSaude: 'Particular',
      observacoes: '',
    },
    anamnese: {
      primeiraRelacao: '',
      primeiraMenstruacao: '',
      anoUltimaMenstruacao: '',
      anoUltimoParto: '',
      partosNormais: 0,
      partosCesaria: 0,
      curetagemAno: '',
      cauterizacaoAno: '',
      dejaAborto: false,
      tomaAnticoncepcional: false,
      cancerFamilia: '',
      mamas: '',
      sintomas: '',
    },
  };
}

function Dashboard({ session }: { session: Session }) {
  const { user } = session;
  const [currentTab, setCurrentTab] = useState<'agenda' | 'pacientes'>('agenda');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(() => todayIso());

  // Dados carregados da API REST
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Modais e gaveta
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState<boolean>(false);
  const [appointmentFormMode, setAppointmentFormMode] = useState<AppointmentFormMode | null>(null);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const applyData = (data: DashboardData) => {
    setPatients(data.patients);
    setAppointments(data.appointments);
    setProcedures(data.procedures);
    setProfessionals(data.professionals);
  };

  /** Deep-link (?tab=pacientes, ?open=<id>, ?whatsapp=1, ?encaixe=1, ...) aplicado apos a 1a carga. */
  const applyDeepLink = (data: DashboardData) => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'pacientes' || tabParam === 'agenda') setCurrentTab(tabParam);

    const openParam = params.get('open');
    if (openParam) {
      const app = data.appointments.find((a) => a.id === openParam || a.pacienteId === openParam);
      const pat = data.patients.find((p) => p.id === (app?.pacienteId ?? openParam));
      if (pat) {
        setSelectedPatient(pat);
        setSelectedAppointment(app ?? null);
        setIsDrawerOpen(true);
      }
    }
    if (params.get('encaixe')) setAppointmentFormMode('encaixe');
    if (params.get('atribuir')) setAppointmentFormMode('atribuir');
    if (params.get('help')) setIsHelpOpen(true);
    if (params.get('settings')) setIsSettingsOpen(true);
  };

  // Carga inicial (o estado so e alterado nos callbacks da Promise)
  useEffect(() => {
    let cancelled = false;
    loadDashboardData()
      .then((data) => {
        if (cancelled) return;
        applyData(data);
        applyDeepLink(data);
      })
      .catch((err) => {
        if (!cancelled) setApiError(errorMessage(err, 'Erro ao carregar dados da API.'));
      })
      .finally(() => {
        if (!cancelled) setIsLoadingData(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const reloadData = async () => {
    setIsLoadingData(true);
    setApiError(null);
    try {
      applyData(await loadDashboardData());
    } catch (err) {
      setApiError(errorMessage(err, 'Erro ao carregar dados da API.'));
    } finally {
      setIsLoadingData(false);
    }
  };

  const handleLogout = () => {
    clearSession();
  };

  const handleSelectAppointment = (app: Appointment) => {
    const pat = patients.find((p) => p.id === app.pacienteId);
    if (!pat) return;
    setSelectedPatient(pat);
    setSelectedAppointment(app);
    setIsDrawerOpen(true);
  };

  const handleSelectPatient = (patient: Patient) => {
    const app = appointments.find((a) => a.pacienteId === patient.id) || null;
    setSelectedPatient(patient);
    setSelectedAppointment(app);
    setIsDrawerOpen(true);
  };

  const handleNewPatient = () => {
    setSelectedPatient(createEmptyPatient());
    setSelectedAppointment(null);
    setIsDrawerOpen(true);
  };

  const openWhatsApp = (patient: Patient | null, app: Appointment | null) => {
    if (!patient) return;
    setSelectedPatient(patient);
    setSelectedAppointment(app);
    setIsWhatsAppOpen(true);
  };

  const handleSavePatient = async (updatedPatient: Patient): Promise<boolean> => {
    setApiError(null);
    try {
      const isNew = updatedPatient.id === 'new';
      const saved = isNew
        ? await createPatientApi(updatedPatient)
        : await updatePatientApi(updatedPatient.id, updatedPatient);

      setPatients((prev) =>
        isNew ? [saved, ...prev] : prev.map((p) => (p.id === saved.id ? saved : p))
      );
      setAppointments((prev) =>
        prev.map((a) => (a.pacienteId === saved.id ? { ...a, pacienteNome: saved.nomeCompleto } : a))
      );
      setSelectedPatient(saved);
      return true;
    } catch (err) {
      const msg = errorMessage(err, 'Erro ao salvar paciente na API.');
      setApiError(msg);
      alert(msg);
      return false;
    }
  };

  const handleDeletePatient = async (patient: Patient) => {
    if (!window.confirm(`Deseja realmente excluir a paciente "${patient.nomeCompleto}"?`)) {
      return;
    }
    setApiError(null);
    try {
      await deletePatientApi(patient.id);
      setPatients((prev) => prev.filter((p) => p.id !== patient.id));
      setAppointments((prev) => prev.filter((a) => a.pacienteId !== patient.id));
    } catch (err) {
      const msg = errorMessage(err, 'Erro ao excluir paciente na API.');
      setApiError(msg);
      alert(msg);
    }
  };

  const handleUpdateStatus = async (appointmentId: string, status: AppointmentStatus) => {
    setApiError(null);
    try {
      const updated = await updateAppointmentStatusApi(appointmentId, status);
      setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
      if (selectedAppointment && selectedAppointment.id === updated.id) {
        setSelectedAppointment(updated);
      }
    } catch (err) {
      const msg = errorMessage(err, 'Erro ao atualizar status do agendamento.');
      setApiError(msg);
      alert(msg);
    }
  };

  const handleAddAppointment = async (input: NewAppointmentInput): Promise<boolean> => {
    setApiError(null);
    try {
      const created = await createAppointmentApi(input);
      setAppointments((prev) => [...prev, created]);
      setSelectedDate(created.dataIso);
      return true;
    } catch (err) {
      const msg = errorMessage(err, 'Erro ao criar agendamento na API.');
      setApiError(msg);
      alert(msg);
      return false;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC] overflow-hidden text-[#1E293B]">
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        userRole={user.role}
        userName={user.nomeCompleto}
        userEmail={user.email}
        onLogout={handleLogout}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          userRole={user.role}
          userName={user.nomeCompleto}
          onOpenHelp={() => setIsHelpOpen(true)}
        />

        {apiError && (
          <div
            role="alert"
            className="mx-8 mt-4 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-4 text-xs text-rose-800"
          >
            <span>
              <strong>Falha na comunicação com a API REST:</strong> {apiError}
            </span>
            <button
              type="button"
              onClick={reloadData}
              className="px-3 py-1.5 rounded-lg bg-[#E11D48] text-white font-semibold hover:bg-[#BE123C] cursor-pointer shrink-0"
            >
              Tentar novamente
            </button>
          </div>
        )}

        <main className="flex-1 overflow-y-auto">
          {isLoadingData ? (
            <div className="p-12 text-center text-sm text-[#64748B]">
              Carregando dados da API REST...
            </div>
          ) : currentTab === 'agenda' ? (
            <AgendaView
              appointments={appointments}
              searchQuery={searchQuery}
              selectedDate={selectedDate}
              onChangeDate={setSelectedDate}
              onSelectAppointment={handleSelectAppointment}
              onOpenWhatsApp={(app) =>
                openWhatsApp(patients.find((p) => p.id === app.pacienteId) || null, app)
              }
              onOpenEncaixe={() => setAppointmentFormMode('encaixe')}
              onOpenAtribuir={() => setAppointmentFormMode('atribuir')}
              onUpdateStatus={handleUpdateStatus}
            />
          ) : (
            <PatientsView
              patients={patients}
              onSelectPatient={handleSelectPatient}
              onNewPatient={handleNewPatient}
              onOpenWhatsApp={(patient) =>
                openWhatsApp(patient, appointments.find((a) => a.pacienteId === patient.id) || null)
              }
              onDeletePatient={handleDeletePatient}
            />
          )}
        </main>
      </div>

      {isDrawerOpen && selectedPatient && (
        <PatientModalDrawer
          key={`${selectedPatient.id}-${selectedAppointment?.id ?? 'sem-agendamento'}`}
          onClose={() => setIsDrawerOpen(false)}
          patient={selectedPatient}
          appointment={selectedAppointment}
          onSavePatient={handleSavePatient}
          onUpdateStatus={handleUpdateStatus}
          onOpenWhatsApp={() => {
            setIsDrawerOpen(false);
            setIsWhatsAppOpen(true);
          }}
        />
      )}

      {isWhatsAppOpen && selectedPatient && (
        <WhatsAppModal
          key={`${selectedPatient.id}-${selectedAppointment?.id ?? 'sem-agendamento'}`}
          onClose={() => setIsWhatsAppOpen(false)}
          patient={selectedPatient}
          appointment={selectedAppointment}
        />
      )}

      {appointmentFormMode && (
        <AppointmentFormModal
          key={appointmentFormMode}
          mode={appointmentFormMode}
          onClose={() => setAppointmentFormMode(null)}
          patients={patients}
          procedures={procedures}
          professionals={professionals}
          defaultDateIso={selectedDate}
          onSubmit={handleAddAppointment}
        />
      )}

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onResetData={reloadData}
      />
    </div>
  );
}
