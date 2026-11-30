'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LoginView } from '@/components/LoginView';
import { AuthUserResponse, mapRoleFromApi } from '@/services/api';
import { saveSession } from '@/services/session';
import { useSession } from '@/services/useSession';

export default function LoginPage() {
  const router = useRouter();
  const session = useSession();

  // Ja autenticado: volta para a agenda
  useEffect(() => {
    if (session) router.replace('/');
  }, [session, router]);

  const handleLogin = (user: AuthUserResponse) => {
    saveSession({
      token: user.token as string,
      expiraEm: user.expiraEm ?? new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
      user: {
        id: user.id,
        nomeCompleto: user.nomeCompleto,
        email: user.email,
        role: mapRoleFromApi(user.perfil),
        registroProfissional: user.registroProfissional,
        especialidade: user.especialidade,
      },
    });
    router.replace('/');
  };

  return <LoginView onLogin={handleLogin} />;
}
