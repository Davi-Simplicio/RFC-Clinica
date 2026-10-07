'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LoginView } from '@/components/LoginView';
import { Role } from '@/types';

export default function LoginPage() {
  const router = useRouter();

  const handleLogin = (role: Role, email: string) => {
    // Navigate back to main dashboard
    router.push('/');
  };

  return <LoginView onLogin={handleLogin} />;
}
