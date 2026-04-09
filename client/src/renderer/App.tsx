import React, { useEffect, useState } from 'react';
import { useAuthStore } from './stores/authStore';
import { useSocket } from './hooks/useSocket';
import { LoginScreen } from './components/LoginScreen';
import { MainLayout } from './components/MainLayout';

export function App() {
  const { user, token, checkAuth } = useAuthStore();
  const [checking, setChecking] = useState(true);

  // Initialize socket when authenticated
  useSocket();

  useEffect(() => {
    const init = async () => {
      if (token) {
        await checkAuth();
      }
      setChecking(false);
    };
    init();
  }, []);

  if (checking) {
    return (
      <div className="flex items-center justify-center h-screen bg-yo-bg">
        <div className="text-yo-purple-light text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  return <MainLayout />;
}
