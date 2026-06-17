'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAdmin } from '@/lib/actions/admin';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Ingresa la contraseña');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await loginAdmin(password);
      if (result.success) {
        router.push('/admin/dashboard');
        router.refresh();
        // No cambiamos isLoading a false para que se mantenga cargando mientras redirige
      } else {
        setError(result.error || 'Contraseña incorrecta');
        setIsLoading(false);
      }
    } catch {
      setError('Error de conexión');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-white border border-outline-variant flex items-center justify-center mx-auto mb-4 overflow-hidden">
            <img 
              src="/logopl.png" 
              alt="Logo AIP" 
              className="w-16 h-16 object-contain" 
            />
          </div>
          <h1 className="text-headline-lg font-bold text-on-surface">Panel Admin</h1>
          <p className="text-body-md text-secondary mt-1">Reserva de Aulas AIP</p>
        </div>

        {/* Form */}
        <div className="bg-surface rounded-2xl border border-outline-variant shadow-sm p-6">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-label-md text-on-surface-variant mb-1.5">
                Contraseña de administrador
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full h-11 px-3 bg-[#F3F4F6] border-none rounded-lg text-body-md focus:bg-white focus:ring-2 focus:ring-primary focus:outline-none transition-colors"
              />
            </div>

            {error && (
              <div className="bg-error-container text-on-error-container rounded-lg px-3 py-2 text-body-md flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">error</span>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full h-11 bg-primary-container text-on-primary font-medium text-body-lg rounded-xl hover:bg-primary-container/90 transition-all flex justify-center items-center gap-2 shadow-sm disabled:opacity-60 mt-2"
            >
              {isLoading ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[18px]">
                    progress_activity
                  </span>
                  Verificando...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">login</span>
                  Ingresar
                </>
              )}
            </button>
          </form>
        </div>

        <button
          onClick={() => router.push('/')}
          className="mt-4 w-full text-center text-label-md text-secondary hover:text-on-surface transition-colors"
        >
          ← Volver a reservas
        </button>
      </div>
    </div>
  );
}
