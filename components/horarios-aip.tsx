import React from 'react';
import { Sun, BookOpen, User, Phone, Info, Sparkles, Lightbulb, Rocket } from 'lucide-react';

export function HorariosAIP() {
  return (
    <div className="relative w-full max-w-6xl mx-auto p-4 md:p-8 bg-white overflow-hidden font-sans">
      {/* Decorative background elements */}
      <div className="absolute top-8 left-8 text-yellow-400 opacity-50 hidden md:block">
        <Sparkles size={32} />
      </div>
      <div className="absolute top-12 left-40 text-green-500 opacity-40 hidden md:block">
        <Lightbulb size={32} />
      </div>
      <div className="absolute top-4 right-10 w-24 h-24 bg-yellow-100 rounded-full flex items-center justify-center opacity-60 hidden md:flex">
        <Rocket size={48} className="text-red-500 rotate-12" />
      </div>
      <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-green-50 rounded-full opacity-60 pointer-events-none"></div>
      
      {/* Dashed lines (simulated with SVG) */}
      <svg className="absolute top-10 left-10 w-64 h-32 text-yellow-300 opacity-40 hidden md:block" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6">
        <path d="M0 100 Q 100 0, 250 50" />
      </svg>
      <svg className="absolute top-10 right-32 w-64 h-32 text-green-300 opacity-40 hidden md:block" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6">
        <path d="M0 50 Q 100 100, 250 0" />
      </svg>

      {/* Header section */}
      <div className="text-center mb-10 relative z-10">
        <h2 className="text-4xl md:text-5xl font-extrabold text-[#0e5c20] mb-4 inline-block border-b-4 border-green-600 pb-2">
          Horarios del Aula AIP
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto text-sm md:text-base">
          Conoce la disponibilidad y organización del Aula de Innovación Pedagógica en los turnos de mañana y tarde.
        </p>
      </div>

      <div className="space-y-8 relative z-10">
        {/* Turno Mañana */}
        <div className="bg-[#f2fbf4] rounded-2xl border border-green-100 shadow-sm overflow-hidden">
          {/* Header Info */}
          <div className="flex flex-col md:flex-row items-center justify-between p-4 md:p-6 gap-4 border-b border-green-100 bg-white/50">
            
            {/* Title & Time */}
            <div className="flex items-center gap-3">
              <Sun className="text-yellow-400 w-8 h-8" />
              <h3 className="text-xl font-bold text-[#0e5c20]">Turno Mañana</h3>
              <span className="bg-[#dcfce7] text-[#166534] px-3 py-1 rounded-full text-xs font-semibold ml-2">
                7:00 AM - 12:45 PM
              </span>
            </div>

            {/* Docente */}
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-green-50">
              <div className="bg-[#16a34a] p-2 rounded-full text-white">
                <User size={20} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 font-medium">Docente a cargo</span>
                <span className="text-sm font-bold text-[#0e5c20] leading-tight">VALENZUELA TORRES</span>
                <span className="text-[10px] text-gray-600 font-medium leading-tight">NOMBRES: JOHN ROBERTDH</span>
              </div>
            </div>

            {/* Contacto */}
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-green-50">
              <div className="border-2 border-[#16a34a] p-1.5 rounded-full text-[#16a34a]">
                <Phone size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 font-medium">Contacto</span>
                <span className="text-sm font-bold text-gray-800 leading-tight">9999999999</span>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-[#0e5c20] text-white">
                  <th className="py-3 px-4 text-center text-sm font-semibold border-r border-green-700 w-[180px]">Hora</th>
                  <th className="py-3 px-4 text-center text-sm font-semibold border-r border-green-700">Lunes</th>
                  <th className="py-3 px-4 text-center text-sm font-semibold border-r border-green-700">Martes</th>
                  <th className="py-3 px-4 text-center text-sm font-semibold border-r border-green-700">Miércoles</th>
                  <th className="py-3 px-4 text-center text-sm font-semibold border-r border-green-700">Jueves</th>
                  <th className="py-3 px-4 text-center text-sm font-semibold">Viernes</th>
                </tr>
              </thead>
              <tbody className="bg-[#f2fbf4]">
                {[
                  "7:00 AM - 8:30 AM",
                  "8:30 AM - 10:00 AM",
                  "10:15 AM - 11:45 AM",
                  "11:45 AM - 12:45 PM"
                ].map((time, idx) => (
                  <tr key={idx} className="border-b border-green-100 last:border-0 hover:bg-white transition-colors">
                    <td className="py-3 px-4 text-center text-xs font-bold text-gray-700 border-r border-green-100 bg-white/60">
                      {time}
                    </td>
                    {Array.from({ length: 5 }).map((_, colIdx) => (
                      <td key={colIdx} className="py-3 px-4 text-center border-r border-green-100 last:border-r-0">
                        <div className="flex items-center justify-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-green-500"></div>
                          <span className="text-xs font-medium text-gray-600">Disponible</span>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Turno Tarde */}
        <div className="bg-[#fffdf2] rounded-2xl border border-yellow-200 shadow-sm overflow-hidden">
          {/* Header Info */}
          <div className="flex flex-col md:flex-row items-center justify-between p-4 md:p-6 gap-4 border-b border-yellow-200 bg-white/50">
            
            {/* Title & Time */}
            <div className="flex items-center gap-3">
              <BookOpen className="text-[#f59e0b] w-8 h-8" />
              <h3 className="text-xl font-bold text-gray-800">Turno Tarde</h3>
              <span className="bg-[#fef3c7] text-[#b45309] px-3 py-1 rounded-full text-xs font-semibold ml-2">
                1:15 PM - 6:00 PM
              </span>
            </div>

            {/* Docente */}
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-yellow-100">
              <div className="bg-[#eab308] p-2 rounded-full text-white">
                <User size={20} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 font-medium">Docente a cargo</span>
                <span className="text-sm font-bold text-gray-800 leading-tight">-</span>
              </div>
            </div>

            {/* Contacto */}
            <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-yellow-100">
              <div className="border-2 border-[#eab308] p-1.5 rounded-full text-[#eab308]">
                <Phone size={18} />
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-gray-500 font-medium">Contacto</span>
                <span className="text-sm font-bold text-gray-800 leading-tight">9999999999</span>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-[#f59e0b] text-gray-900">
                  <th className="py-3 px-4 text-center text-sm font-bold border-r border-yellow-500/30 w-[180px]">Hora</th>
                  <th className="py-3 px-4 text-center text-sm font-bold border-r border-yellow-500/30">Lunes</th>
                  <th className="py-3 px-4 text-center text-sm font-bold border-r border-yellow-500/30">Martes</th>
                  <th className="py-3 px-4 text-center text-sm font-bold border-r border-yellow-500/30">Miércoles</th>
                  <th className="py-3 px-4 text-center text-sm font-bold border-r border-yellow-500/30">Jueves</th>
                  <th className="py-3 px-4 text-center text-sm font-bold">Viernes</th>
                </tr>
              </thead>
              <tbody className="bg-[#fffdf2]">
                {[
                  "1:15 PM - 2:45 PM",
                  "2:45 PM - 4:15 PM",
                  "4:30 PM - 6:00 PM"
                ].map((time, idx) => (
                  <tr key={idx} className="border-b border-yellow-100 last:border-0 hover:bg-white transition-colors">
                    <td className="py-3 px-4 text-center text-xs font-bold text-gray-700 border-r border-yellow-100 bg-white/60">
                      {time}
                    </td>
                    {Array.from({ length: 5 }).map((_, colIdx) => (
                      <td key={colIdx} className="py-3 px-4 text-center border-r border-yellow-100 last:border-r-0">
                        <div className="flex items-center justify-center gap-1.5">
                          <div className="w-2 h-2 rounded-full bg-yellow-500"></div>
                          <span className="text-xs font-medium text-gray-600">Disponible</span>
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="mt-8 mb-4">
        <div className="bg-[#f3fbf4] border border-green-100 rounded-full py-3 px-6 max-w-3xl mx-auto flex items-center justify-center gap-3">
          <div className="bg-green-700 p-1 rounded-full text-white shrink-0">
            <Info size={14} />
          </div>
          <p className="text-xs md:text-sm text-gray-700 font-medium text-center">
            Los horarios pueden estar sujetos a cambios. Para reservar el aula, asegúrate de verificar la disponibilidad en tiempo real.
          </p>
        </div>
      </div>
    </div>
  );
}
