'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Role, Patient, Appointment, AppointmentStatus } from '../types';
import {
  fetchPatientsApi,
  createPatientApi,
  updatePatientApi,
  deletePatientApi,
  fetchAppointmentsApi,
  createAppointmentApi,
  updateAppointmentStatusApi,
} from '../services/api';
import { LoginView } from '../components/LoginView';
import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import { AgendaView } from '../components/AgendaView';
import { PatientsView } from '../components/PatientsView';
import { PatientModalDrawer } from '../components/PatientModalDrawer';
import { WhatsAppModal } from '../components/WhatsAppModal';
import { EncaixeModal } from '../components/EncaixeModal';
import { AtribuirModal } from '../components/AtribuirModal';
import { HelpModal } from '../components/HelpModal';
import { SettingsModal } from '../components/SettingsModal';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [userRole, setUserRole] = useState<Role>('recepcionista');
  const [userEmail, setUserEmail] = useState<string>('recepcao@rfcc.org.br');
  const [currentTab, setCurrentTab] = useState<'agenda' | 'pacientes'>('agenda');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Main data states loaded from REST API
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoadingData, setIsLoadingData] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Modals and Drawers
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState<boolean>(false);
  const [isEncaixeOpen, setIsEncaixeOpen] = useState<boolean>(false);
  const [isAtribuirOpen, setIsAtribuirOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  const loadDataFromApi = useCallback(async () => {
    setIsLoadingData(true);
    setApiError(null);
    try {
      const [patientsData, appointmentsData] = await Promise.all([
        fetchPatientsApi(),
        fetchAppointmentsApi(),
      ]);
      setPatients(patientsData);
      setAppointments(appointmentsData);
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : 'Erro ao conectar à API REST (http://localhost:8080/api).'
      );
    } finally {
      setIsLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      loadDataFromApi();
    }
  }, [isAuthenticated, loadDataFromApi]);

  // Query params for direct deep-linking
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'pacientes') setCurrentTab('pacientes');
    if (tabParam === 'agenda') setCurrentTab('agenda');

    const openParam = params.get('open');
    if (openParam && appointments.length > 0 && patients.length > 0) {
      const app =
        appointments.find((a) => a.id === openParam || a.pacienteId === openParam) ||
        appointments[0];
      const pat = patients.find((p) => p.id === app.pacienteId) || patients[0];
      setSelectedPatient(pat);
      setSelectedAppointment(app);
      setIsDrawerOpen(true);
    }

    const whatsParam = params.get('whatsapp');
    if (whatsParam && appointments.length > 0 && patients.length > 0) {
      setSelectedPatient(patients[0]);
      setSelectedAppointment(appointments[0]);
      setIsWhatsAppOpen(true);
    }

    if (params.get('encaixe')) setIsEncaixeOpen(true);
    if (params.get('atribuir')) setIsAtribuirOpen(true);
    if (params.get('help')) setIsHelpOpen(true);
    if (params.get('settings')) setIsSettingsOpen(true);
  }, [appointments, patients]);

  const handleLogin = (role: Role, email: string) => {
    setUserRole(role);
    setUserEmail(email);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
  };

  // Open drawer for appointment
  const handleSelectAppointment = (app: Appointment) => {
    const pat = patients.find((p) => p.id === app.pacienteId) || null;
    if (!pat) return;
    setSelectedPatient(pat);
    setSelectedAppointment(app);
    setIsDrawerOpen(true);
  };

  // Open drawer for patient directly
  const handleSelectPatient = (patient: Patient) => {
    const app = appointments.find((a) => a.pacienteId === patient.id) || null;
    setSelectedPatient(patient);
    setSelectedAppointment(app);
    setIsDrawerOpen(true);
  };

  // Register new patient
  const handleNewPatient = () => {
    const newPat: Patient = {
      id: 'new',
      nomeCompleto: '',
      tratamento: 'Sra.',
      genero: 'Feminino',
      dataNascimento: '1990-01-01',
      estadoCivil: 'Solteira',
      cutis: 'Branca',
      naturalidade: 'Jaraguá do Sul, SC',
      escolaridade: 'Ensino Médio',
      cpf: '',
      cns: '',
      endereco: {
        cep: '89251-000',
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
    setSelectedPatient(newPat);
    setSelectedAppointment(null);
    setIsDrawerOpen(true);
  };

  // Open WhatsApp Modal
  const handleOpenWhatsAppFromAppointment = (app: Appointment) => {
    const pat = patients.find((p) => p.id === app.pacienteId) || null;
    setSelectedPatient(pat);
    setSelectedAppointment(app);
    setIsWhatsAppOpen(true);
  };

  const handleOpenWhatsAppFromPatient = (patient: Patient) => {
    const app = appointments.find((a) => a.pacienteId === patient.id) || null;
    setSelectedPatient(patient);
    setSelectedAppointment(app);
    setIsWhatsAppOpen(true);
  };

  const handleSavePatient = async (updatedPatient: Patient) => {
    setApiError(null);
    try {
      const isNew =
        updatedPatient.id === 'new' ||
        !patients.some((p) => p.id === updatedPatient.id);

      const saved = isNew
        ? await createPatientApi(updatedPatient)
        : await updatePatientApi(updatedPatient.id, updatedPatient);

      setPatients((prev) =>
        isNew
          ? [saved, ...prev]
          : prev.map((p) => (p.id === saved.id ? saved : p))
      );

      setAppointments((prev) =>
        prev.map((a) =>
          a.pacienteId === saved.id
            ? { ...a, pacienteNome: saved.nomeCompleto }
            : a
        )
      );
      setSelectedPatient(saved);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao salvar paciente na API.';
      setApiError(msg);
      alert(msg);
    }
  };

  const handleDeletePatient = async (patient: Patient) => {
    if (
      !window.confirm(
        `Deseja realmente excluir a paciente "${patient.nomeCompleto}"?`
      )
    ) {
      return;
    }
    setApiError(null);
    try {
      await deletePatientApi(patient.id);
      setPatients((prev) => prev.filter((p) => p.id !== patient.id));
      setAppointments((prev) =>
        prev.filter((a) => a.pacienteId !== patient.id)
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao excluir paciente na API.';
      setApiError(msg);
      alert(msg);
    }
  };

  const handleUpdateStatus = async (
    appointmentId: string,
    status: AppointmentStatus
  ) => {
    setApiError(null);
    try {
      const updated = await updateAppointmentStatusApi(appointmentId, status);
      setAppointments((prev) =>
        prev.map((a) => (a.id === updated.id ? updated : a))
      );
      if (selectedAppointment && selectedAppointment.id === updated.id) {
        setSelectedAppointment(updated);
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Erro ao atualizar status do agendamento.';
      setApiError(msg);
      alert(msg);
    }
  };

  const handleAddAppointment = async (newApp: Appointment) => {
    setApiError(null);
    try {
      const created = await createAppointmentApi(newApp, isEncaixeOpen);
      setAppointments((prev) => [...prev, created]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao criar agendamento na API.';
      setApiError(msg);
      alert(msg);
    }
  };

  const handleResetData = () => {
    loadDataFromApi();
  };

  // If not logged in, show Login View
  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC] overflow-hidden text-[#1E293B]">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        userRole={userRole}
        userEmail={userEmail}
        onLogout={handleLogout}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* TopBar */}
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          userRole={userRole}
          onOpenHelp={() => setIsHelpOpen(true)}
        />

        {/* API status / error banner */}
        {apiError && (
          <div className="mx-8 mt-4 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-4 text-xs text-rose-800">
            <span>
              <strong>Falha na comunicação com a API REST:</strong> {apiError}
            </span>
            <button
              type="button"
              onClick={loadDataFromApi}
              className="px-3 py-1.5 rounded-lg bg-[#E11D48] text-white font-semibold hover:bg-[#BE123C] cursor-pointer shrink-0"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Dynamic Views */}
        <main className="flex-1 overflow-y-auto">
          {isLoadingData ? (
            <div className="p-12 text-center text-sm text-[#64748B]">
              Carregando dados da API REST...
            </div>
          ) : currentTab === 'agenda' ? (
            <AgendaView
              appointments={appointments}
              searchQuery={searchQuery}
              onSelectAppointment={handleSelectAppointment}
              onOpenWhatsApp={handleOpenWhatsAppFromAppointment}
              onOpenEncaixe={() => setIsEncaixeOpen(true)}
              onOpenAtribuir={() => setIsAtribuirOpen(true)}
              onUpdateStatus={handleUpdateStatus}
            />
          ) : (
            <PatientsView
              patients={patients}
              onSelectPatient={handleSelectPatient}
              onNewPatient={handleNewPatient}
              onOpenWhatsApp={handleOpenWhatsAppFromPatient}
              onDeletePatient={handleDeletePatient}
            />
          )}
        </main>
      </div>

      {/* Patient Drawer */}
      <PatientModalDrawer
        isOpen={isDrawerOpen}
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

      {/* WhatsApp Modal */}
      <WhatsAppModal
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        patient={selectedPatient}
        appointment={selectedAppointment}
      />

      {/* Encaixe Modal */}
      <EncaixeModal
        isOpen={isEncaixeOpen}
        onClose={() => setIsEncaixeOpen(false)}
        patients={patients}
        onAddAppointment={handleAddAppointment}
      />

      {/* Atribuir Modal */}
      <AtribuirModal
        isOpen={isAtribuirOpen}
        onClose={() => setIsAtribuirOpen(false)}
        patients={patients}
        onAddAppointment={handleAddAppointment}
      />

      {/* Help Modal */}
      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onResetData={handleResetData}
      />
    </div>
  );
}
