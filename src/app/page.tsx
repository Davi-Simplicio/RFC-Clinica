'use client';

import React, { useState, useEffect } from 'react';
import { Role, Patient, Appointment, AppointmentStatus } from '../types';
import { initialPatients, initialAppointments } from '../data/mockData';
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

  // Main data states
  const [patients, setPatients] = useState<Patient[]>(initialPatients);
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);

  // Modals and Drawers
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState<boolean>(false);
  const [isEncaixeOpen, setIsEncaixeOpen] = useState<boolean>(false);
  const [isAtribuirOpen, setIsAtribuirOpen] = useState<boolean>(false);
  const [isHelpOpen, setIsHelpOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);

  // Query params for direct deep-linking
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam === 'pacientes') setCurrentTab('pacientes');
    if (tabParam === 'agenda') setCurrentTab('agenda');

    const openParam = params.get('open');
    if (openParam) {
      const app = appointments.find((a) => a.id === openParam || a.pacienteId === openParam) || appointments[0];
      const pat = patients.find((p) => p.id === app.pacienteId) || patients[0];
      setSelectedPatient(pat);
      setSelectedAppointment(app);
      setIsDrawerOpen(true);
    }

    const whatsParam = params.get('whatsapp');
    if (whatsParam) {
      const app = appointments[0];
      const pat = patients[0];
      setSelectedPatient(pat);
      setSelectedAppointment(app);
      setIsWhatsAppOpen(true);
    }

    if (params.get('encaixe')) setIsEncaixeOpen(true);
    if (params.get('atribuir')) setIsAtribuirOpen(true);
    if (params.get('help')) setIsHelpOpen(true);
    if (params.get('settings')) setIsSettingsOpen(true);
  }, [appointments, patients]);

  // Save to localStorage
  const savePatientsData = (updated: Patient[]) => {
    setPatients(updated);
    try {
      localStorage.setItem('rfcc_patients', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const saveAppointmentsData = (updated: Appointment[]) => {
    setAppointments(updated);
    try {
      localStorage.setItem('rfcc_appointments', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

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
    const pat = patients.find((p) => p.id === app.pacienteId) || {
      id: app.pacienteId,
      nomeCompleto: app.pacienteNome,
      tratamento: 'Sra.',
      genero: 'Feminino',
      dataNascimento: '1985-06-14',
      estadoCivil: 'Casada',
      cutis: 'Parda',
      naturalidade: 'Goiânia, GO',
      escolaridade: 'Ensino Superior',
      cpf: '892.341.076-15',
      cns: '700 0000 0000 0000',
      endereco: {
        cep: '74215-010',
        logradouro: 'Rua das Flores',
        numero: '142',
        complemento: 'Apto 302',
        bairro: 'Setor Bueno',
        cidade: 'Goiânia',
        estado: 'GO',
        codigoIbge: '5208707',
      },
      telefones: [
        {
          id: 'tel-1',
          numero: '(62) 9 8821-4537',
          tipo: 'Celular',
          hasWhatsApp: true,
        },
      ],
      recepcao: {
        dum: '2026-08-05',
        planoSaude: 'Particular',
        observacoes: 'Observações adicionais para a equipe de recepção...',
      },
      anamnese: {
        primeiraRelacao: '16',
        primeiraMenstruacao: '13',
        anoUltimaMenstruacao: '2026',
        anoUltimoParto: '2018',
        partosNormais: 0,
        partosCesaria: 0,
        curetagemAno: '2020',
        cauterizacaoAno: '2022',
        dejaAborto: false,
        tomaAnticoncepcional: false,
        cancerFamilia: 'Histórico de câncer na família relatado.',
        mamas: 'Exame de mama realizado.',
        sintomas: 'Sintomas ginecológicos de rotina.',
      },
    };
    setSelectedPatient(pat);
    setSelectedAppointment(app);
    setIsDrawerOpen(true);
  };

  // Open drawer for patient directly
  const handleSelectPatient = (patient: Patient) => {
    // find if patient has appointment today
    const app = appointments.find((a) => a.pacienteId === patient.id) || null;
    setSelectedPatient(patient);
    setSelectedAppointment(app);
    setIsDrawerOpen(true);
  };

  // Register new patient
  const handleNewPatient = () => {
    const newPat: Patient = {
      id: `pac-${Date.now()}`,
      nomeCompleto: 'Nova Paciente',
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

  const handleSavePatient = (updatedPatient: Patient) => {
    const exists = patients.some((p) => p.id === updatedPatient.id);
    let updatedList: Patient[];
    if (exists) {
      updatedList = patients.map((p) =>
        p.id === updatedPatient.id ? updatedPatient : p
      );
    } else {
      updatedList = [updatedPatient, ...patients];
    }
    savePatientsData(updatedList);

    // Update appointment patient name if changed
    const updatedApps = appointments.map((a) =>
      a.pacienteId === updatedPatient.id
        ? { ...a, pacienteNome: updatedPatient.nomeCompleto }
        : a
    );
    saveAppointmentsData(updatedApps);
    setSelectedPatient(updatedPatient);
  };

  const handleUpdateStatus = (
    appointmentId: string,
    status: AppointmentStatus
  ) => {
    const updated = appointments.map((a) =>
      a.id === appointmentId ? { ...a, status } : a
    );
    saveAppointmentsData(updated);
    if (selectedAppointment && selectedAppointment.id === appointmentId) {
      setSelectedAppointment({ ...selectedAppointment, status });
    }
  };

  const handleAddAppointment = (newApp: Appointment) => {
    const updated = [newApp, ...appointments];
    saveAppointmentsData(updated);
  };

  const handleResetData = () => {
    savePatientsData(initialPatients);
    saveAppointmentsData(initialAppointments);
  };

  // If not logged in, show faithful Login View (01 - Login.svg)
  if (!isAuthenticated) {
    return <LoginView onLogin={handleLogin} />;
  }

  // Dashboard View (02 - Agenda Dashboard + Drawers and Modals)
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

        {/* Dynamic Views */}
        <main className="flex-1 overflow-y-auto">
          {currentTab === 'agenda' ? (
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
            />
          )}
        </main>
      </div>

      {/* Patient Drawer (03, 03a, 03b, 03c, 03d) */}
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

      {/* WhatsApp Modal (04 - Modal WhatsApp.svg) */}
      <WhatsAppModal
        isOpen={isWhatsAppOpen}
        onClose={() => setIsWhatsAppOpen(false)}
        patient={selectedPatient}
        appointment={selectedAppointment}
      />

      {/* Encaixe Modal (+ Encaixe) */}
      <EncaixeModal
        isOpen={isEncaixeOpen}
        onClose={() => setIsEncaixeOpen(false)}
        patients={patients}
        onAddAppointment={handleAddAppointment}
      />

      {/* Atribuir Modal (Atribuir Paciente) */}
      <AtribuirModal
        isOpen={isAtribuirOpen}
        onClose={() => setIsAtribuirOpen(false)}
        patients={patients}
        onAddAppointment={handleAddAppointment}
      />

      {/* Help Modal */}
      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onResetData={handleResetData}
      />
    </div>
  );
}
