'use client';

interface HolidayBannerProps {
  nombreFeriado: string;
}

export function HolidayBanner({ nombreFeriado }: HolidayBannerProps) {
  return (
    <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-4 flex items-start gap-3">
      <span
        className="material-symbols-outlined text-[#F87171] text-[24px] shrink-0 mt-0.5"
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        celebration
      </span>
      <div>
        <p className="text-body-md font-semibold text-[#991B1B]">
          {nombreFeriado}
        </p>
        <p className="text-label-md text-[#B91C1C] mt-0.5">
          Este día es feriado y no admite reservas
        </p>
      </div>
    </div>
  );
}

interface BlockedBannerProps {
  motivo: string;
}

export function BlockedBanner({ motivo }: BlockedBannerProps) {
  return (
    <div className="bg-[#FFF7ED] border border-[#FED7AA] rounded-xl p-4 flex items-start gap-3">
      <span
        className="material-symbols-outlined text-[#F97316] text-[24px] shrink-0 mt-0.5"
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        block
      </span>
      <div>
        <p className="text-body-md font-semibold text-[#9A3412]">Día bloqueado</p>
        <p className="text-label-md text-[#C2410C] mt-0.5">
          Motivo: {motivo}. No se pueden realizar reservas.
        </p>
      </div>
    </div>
  );
}
