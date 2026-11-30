'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Heart, Mail, Lock, Eye, EyeOff } from 'lucide-react';
import { Role } from '../types';
import { loginApi, mapRoleFromApi } from '../services/api';

interface LoginViewProps {
  onLogin: (role: Role, userEmail: string) => void;
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [selectedRole, setSelectedRole] = useState<Role>('recepcionista');
  const [email, setEmail] = useState('recepcao@rfcc.org.br');
  const [password, setPassword] = useState('rfcc2026');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const roles = [
    {
      id: 'recepcionista' as Role,
      letter: 'R',
      title: 'Recepcionista',
      desc: 'Agenda e cadastro',
      color: 'text-[#E11D48]',
      letterBg: 'bg-[#FFE4E6] text-[#E11D48]',
    },
    {
      id: 'medica' as Role,
      letter: 'M',
      title: 'Médica',
      desc: 'Consulta e anamnese',
      color: 'text-[#0284C7]',
      letterBg: 'bg-[#E0F2FE] text-[#0284C7]',
    },
    {
      id: 'enfermeira' as Role,
      letter: 'E',
      title: 'Enfermeira',
      desc: 'Procedimentos',
      color: 'text-[#0D9488]',
      letterBg: 'bg-[#CCFBF1] text-[#0D9488]',
    },
  ];

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role);
    if (role === 'recepcionista') {
      setEmail('recepcao@rfcc.org.br');
    } else if (role === 'medica') {
      setEmail('dra.anabeatriz@rfcc.org.br');
    } else {
      setEmail('enfermagem@rfcc.org.br');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const user = await loginApi(email, password);
      onLogin(mapRoleFromApi(user.perfil), user.email);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Não foi possível conectar à API. Verifique se o back-end está em execução.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#F8FAFC]">
      {/* Left Banner: Vibrant Pink Gradient & RFCC Official Logo */}
      <div className="relative w-full md:w-[50%] lg:w-[48%] bg-gradient-to-br from-[#E11D48] via-[#E93D7D] to-[#FB7185] p-8 md:p-12 flex flex-col justify-between overflow-hidden shadow-2xl">
        {/* Subtle decorative circles */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/10 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-pink-900/10 blur-2xl pointer-events-none" />

        {/* Top brand badge */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
            <Heart className="w-6 h-6 fill-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg tracking-tight">SaúdeFem</h1>
            <p className="text-white/80 text-xs font-medium">Sistema Clínico</p>
          </div>
        </div>

        {/* Center: Official RFCC Jaraguá do Sul Logo */}
        <div className="relative z-10 my-auto py-12 flex flex-col items-center justify-center text-center">
          <div className="relative w-72 h-72 md:w-84 md:h-84 drop-shadow-xl flex items-center justify-center p-4">
            <Image
              src="/rfcc-logo.png"
              alt="Rede Feminina de Combate ao Câncer - Jaraguá do Sul - SC"
              width={340}
              height={340}
              className="object-contain filter contrast-105"
              priority
            />
          </div>
        </div>

        {/* Bottom Banner footnote */}
        <div className="relative z-10 text-white/70 text-xs">
          Rede Feminina de Combate ao Câncer · Jaraguá do Sul - SC
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="w-full md:w-[50%] lg:w-[52%] flex flex-col justify-center items-center px-6 py-12 md:px-16 lg:px-24 bg-white">
        <div className="w-full max-w-md">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-bold text-[#1E293B] tracking-tight">
              Bem-vinda de volta
            </h2>
            <p className="text-[#64748B] text-sm mt-1">
              Faça login para acessar o sistema
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Perfil de Acesso */}
            <div>
              <label className="block text-xs font-semibold text-[#64748B] uppercase tracking-wider mb-2.5">
                PERFIL DE ACESSO
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                {roles.map((r) => {
                  const isSelected = selectedRole === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => handleRoleSelect(r.id)}
                      className={`relative flex flex-col items-center text-center p-3 rounded-2xl border transition-all ${
                        isSelected
                          ? 'border-[#E11D48] bg-[#FFF1F2]/50 shadow-sm ring-1 ring-[#E11D48]/30'
                          : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm mb-1.5 ${
                          isSelected
                            ? 'bg-[#E11D48] text-white shadow-sm'
                            : r.letterBg
                        }`}
                      >
                        {r.letter}
                      </div>
                      <span className={`text-xs font-semibold ${isSelected ? 'text-[#E11D48]' : 'text-[#334155]'}`}>
                        {r.title}
                      </span>
                      <span className="text-[10px] text-[#94A3B8] leading-tight mt-0.5">
                        {r.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Email Field */}
            <div>
              <label className="block text-xs font-medium text-[#475569] mb-1.5">
                E-mail
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94A3B8]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com.br"
                  required
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48] transition-all"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-[#475569]">
                  Senha
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgotModal(true)}
                  className="text-xs text-[#E11D48] hover:text-[#BE123C] font-medium transition-colors"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94A3B8]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-10 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm text-[#1E293B] placeholder-[#94A3B8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#E11D48]/20 focus:border-[#E11D48] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#94A3B8] hover:text-[#475569]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                {errorMessage}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 px-4 bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-60 active:scale-[0.99] text-white font-semibold rounded-xl text-sm shadow-md shadow-[#E11D48]/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? 'Autenticando...' : 'Entrar no Sistema'}
            </button>
          </form>

          {/* Footer note */}
          <p className="mt-8 text-center text-xs text-[#94A3B8]">
            Acesso restrito a profissionais autorizados · SaúdeFem © 2026
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-100">
            <h3 className="font-bold text-[#1E293B] text-lg mb-2">Recuperar Senha</h3>
            <p className="text-sm text-[#64748B] mb-4">
              Um link de redefinição de acesso será enviado para o e-mail: <strong className="text-[#1E293B]">{email}</strong>
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  alert(`Link de recuperação enviado com sucesso para ${email}!`);
                  setShowForgotModal(false);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#E11D48] hover:bg-[#BE123C] rounded-lg"
              >
                Enviar link
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
