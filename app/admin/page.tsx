'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, LockKeyhole, LogIn } from 'lucide-react';
import { loginAdmin } from '@/lib/actions/admin';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!password) {
      setError('Ingresa la contraseña.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const result = await loginAdmin(password);
      if (result.success) {
        router.push('/admin/dashboard');
        router.refresh();
      } else {
        setError(result.error || 'Contraseña incorrecta.');
        setIsLoading(false);
      }
    } catch {
      setError('No se pudo conectar. Intenta nuevamente.');
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh place-items-center bg-[#F7F8FA] p-4">
      <div className="w-full max-w-[420px]">
        <div className="mb-5 flex items-center gap-3">
          <img src="/logopl.png" alt="Logo AIP" className="size-12 rounded-2xl border border-slate-200 bg-white p-1" />
          <div>
            <h1 className="text-xl font-bold text-slate-950">Panel AIP</h1>
            <p className="text-sm text-slate-500">Acceso de administración</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex size-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
            <LockKeyhole size={22} />
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-slate-700">Contraseña</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              className="h-12 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition-colors focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
            />
          </label>

          {error && <div className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</div>}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-slate-950 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : <LogIn size={18} />}
            {isLoading ? 'Verificando...' : 'Ingresar'}
          </button>
        </form>

        <button
          onClick={() => router.push('/')}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-950"
        >
          <ArrowLeft size={17} />
          Volver a reservas
        </button>
      </div>
    </div>
  );
}
