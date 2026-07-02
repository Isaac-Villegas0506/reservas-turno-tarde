'use client';

import { ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  CalendarCheck2,
  CalendarOff,
  ClipboardList,
  LogOut,
  Settings,
  Trash2,
} from 'lucide-react';
import { logoutAdmin } from '@/lib/actions/admin';
import { cn } from '@/lib/utils';

const navItems = [
  {
    href: '/admin/dashboard',
    label: 'Resumen',
    description: 'Actividad general',
    icon: CalendarCheck2,
  },
  {
    href: '/admin/dashboard/reservas',
    label: 'Reservas',
    description: 'Buscar y editar',
    icon: ClipboardList,
  },
  {
    href: '/admin/dashboard/bloqueos',
    label: 'Bloqueos',
    description: 'Fechas cerradas',
    icon: CalendarOff,
  },
  {
    href: '/admin/dashboard/reportes',
    label: 'Reportes',
    description: 'Excel y PDF',
    icon: BarChart3,
  },
  {
    href: '/admin/dashboard/solicitudes',
    label: 'Solicitudes',
    description: 'Eliminar reservas',
    icon: Trash2,
  },
  {
    href: '/admin/dashboard/configuracion',
    label: 'Configuración',
    description: 'Turno y WhatsApp',
    icon: Settings,
  },
];

interface AdminShellProps {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  eyebrow?: string;
}

export function AdminShell({ title, description, children, actions, eyebrow }: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await logoutAdmin();
    router.push('/admin');
    router.refresh();
  };

  return (
    <div className="min-h-dvh bg-[#F7F8FA] text-on-surface">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="flex min-w-0 items-center gap-3 rounded-2xl text-left"
          >
            <img
              src="/logopl.png"
              alt="Logo AIP"
              className="size-10 rounded-xl border border-slate-200 bg-white p-1"
            />
            <span className="min-w-0">
              <span className="block text-sm font-bold text-slate-950">Panel AIP</span>
              <span className="block truncate text-xs font-medium text-slate-500">Administración de reservas</span>
            </span>
          </button>

          <button
            onClick={handleLogout}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <LogOut size={17} />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>

        <nav className="mx-auto max-w-[1280px] overflow-x-auto px-4 pb-3 lg:px-6">
          <div className="flex min-w-max gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin/dashboard'
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors',
                    isActive
                      ? 'border-slate-900 bg-slate-950 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  )}
                >
                  <Icon size={17} />
                  <span>
                    <span className="block text-sm font-semibold leading-4">{item.label}</span>
                    <span className={cn('hidden text-[11px] leading-4 lg:block', isActive ? 'text-slate-300' : 'text-slate-400')}>
                      {item.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto flex max-w-[1280px] flex-col gap-5 px-4 py-5 lg:px-6 lg:py-7">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            {eyebrow && <p className="text-xs font-semibold uppercase text-slate-500">{eyebrow}</p>}
            <h1 className="mt-1 text-2xl font-bold text-slate-950 text-balance lg:text-3xl">{title}</h1>
            {description && <p className="mt-1 max-w-2xl text-sm text-slate-600 text-pretty">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>

        {children}
      </main>
    </div>
  );
}

export function AdminSection({
  title,
  description,
  children,
  actions,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:p-5">
      {(title || description || actions) && (
        <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
          <div>
            {title && <h2 className="text-base font-bold text-slate-950">{title}</h2>}
            {description && <p className="mt-1 text-sm text-slate-500 text-pretty">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
