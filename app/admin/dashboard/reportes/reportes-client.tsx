'use client';

import { useState, useEffect, useCallback, useTransition } from 'react';
import { getReportesData, ReporteDatos } from '@/lib/actions/reportes';
import { GRADOS, SECCIONES, getAllHorarios } from '@/lib/schedule';
import { startOfWeek, endOfWeek, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { AdminShell } from '@/components/admin-shell';

function StatCard({
  icon,
  label,
  value,
  color = 'primary',
}: {
  icon: string;
  label: string;
  value: number | string;
  color?: string;
}) {
  const colorMap: Record<string, string> = {
    primary: 'bg-primary-container/30 text-primary',
    green: 'bg-[#DCFCE7] text-[#065F46]',
    orange: 'bg-[#FFF7ED] text-[#9A3412]',
    blue: 'bg-[#EFF6FF] text-[#1D4ED8]',
  };

  return (
    <div className="bg-surface rounded-xl border border-outline-variant p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorMap[color]}`}>
        <span className="material-symbols-outlined text-[20px]">{icon}</span>
      </div>
      <div>
        <p className="text-headline-md font-bold text-on-surface">{value}</p>
        <p className="text-label-sm text-secondary">{label}</p>
      </div>
    </div>
  );
}

function BarChart({
  data,
  keys,
  total,
}: {
  data: Record<string, number>;
  keys: readonly string[];
  total: number;
}) {
  if (total === 0) {
    return <p className="text-label-md text-secondary py-2">Sin datos para este periodo</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {keys.map((key) => {
        const count = data[key] || 0;
        const pct = total > 0 ? (count / total) * 100 : 0;
        return (
          <div key={key} className="flex items-center gap-2">
            <span className="text-label-sm text-secondary w-8 text-right shrink-0">{key}</span>
            <div className="flex-1 bg-surface-container rounded-full h-2">
              <div
                className="bg-primary-container rounded-full h-2 transition-all duration-500"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-label-sm text-on-surface-variant w-4 shrink-0">{count}</span>
          </div>
        );
      })}
    </div>
  );
}

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export function ReportesClient() {
  const hoy = new Date();
  const [mesActual, setMesActual] = useState(hoy.getMonth() + 1);
  const [anioActual, setAnioActual] = useState(hoy.getFullYear());
  const [semanaActual, setSemanaActual] = useState(hoy);
  
  const [data, setData] = useState<ReporteDatos | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadData = useCallback(() => {
    startTransition(async () => {
      const inicioSemana = startOfWeek(semanaActual, { weekStartsOn: 1 });
      const finSemana = endOfWeek(semanaActual, { weekStartsOn: 1 });
      
      const res = await getReportesData(
        mesActual, 
        anioActual, 
        format(inicioSemana, 'yyyy-MM-dd'),
        format(finSemana, 'yyyy-MM-dd')
      );
      if (res.success && res.data) {
        setData(res.data);
      }
    });
  }, [mesActual, anioActual, semanaActual]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePrevWeek = () => {
    const nueva = new Date(semanaActual);
    nueva.setDate(nueva.getDate() - 7);
    setSemanaActual(nueva);
    setMesActual(nueva.getMonth() + 1);
    setAnioActual(nueva.getFullYear());
  };

  const handleNextWeek = () => {
    const nueva = new Date(semanaActual);
    nueva.setDate(nueva.getDate() + 7);
    setSemanaActual(nueva);
    setMesActual(nueva.getMonth() + 1);
    setAnioActual(nueva.getFullYear());
  };

  const exportToExcel = () => {
    if (!data || !data.reservasDetalle) return;
    
    // Hoja 1: Detalle de Reservas
    const formattedData = data.reservasDetalle.map(r => ({
      'Fecha': r.fecha,
      'Hora': getAllHorarios().find(h => h.hora === r.hora)?.label || `${r.hora}:00`,
      'Aula': `Aula AIP ${r.aula_id}`,
      'Docente': r.docente,
      'Grado': r.grado,
      'Sección': r.seccion
    }));
    const wsDetalle = XLSX.utils.json_to_sheet(formattedData);

    // Hoja 2: Resumen por Grado (Listo para gráfico)
    const resumenGrados = GRADOS.map(g => ({ 'Grado': g, 'Total Reservas': data.porGrado[g] || 0 }));
    const wsGrados = XLSX.utils.json_to_sheet(resumenGrados);

    // Hoja 3: Resumen por Sección (Listo para gráfico)
    const resumenSecciones = SECCIONES.map(s => ({ 'Sección': s, 'Total Reservas': data.porSeccion[s] || 0 }));
    const wsSecciones = XLSX.utils.json_to_sheet(resumenSecciones);

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, wsDetalle, "Detalle Reservas");
    XLSX.utils.book_append_sheet(workbook, wsGrados, "Grafico_Grados");
    XLSX.utils.book_append_sheet(workbook, wsSecciones, "Grafico_Secciones");
    
    XLSX.writeFile(workbook, `Reporte_AIP_${MESES[mesActual - 1]}_${anioActual}.xlsx`);
  };

  const exportToPDF = () => {
    if (!data || !data.reservasDetalle) return;

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    
    // Header
    doc.setFillColor(79, 70, 229); // Indigo #4F46E5
    doc.rect(0, 0, pageWidth, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("Reporte de Aulas AIP", 14, 20);
    
    doc.setFontSize(12);
    doc.text(`Periodo: ${MESES[mesActual - 1]} ${anioActual}`, 14, 30);
    doc.text(`Total de reservas: ${data.totalMes}`, pageWidth - 14, 30, { align: 'right' });

    // --- GRÁFICOS DIBUJADOS MANUALMENTE ---
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(14);
    
    // Títulos de Gráficos
    doc.text("Uso por Grado", 14, 50);
    doc.text("Uso por Sección", pageWidth / 2 + 5, 50);
    
    let currentY = 60;
    const maxGrado = Math.max(...GRADOS.map(g => data.porGrado[g] || 0), 1);
    const maxSecc = Math.max(...SECCIONES.map(s => data.porSeccion[s] || 0), 1);
    const barMaxWidth = (pageWidth / 2) - 40; // Ancho máximo de la barra
    
    doc.setFontSize(10);
    
    // Como Grados y Secciones no tienen la misma longitud, iteramos sobre el máximo
    const rowsCount = Math.max(GRADOS.length, SECCIONES.length);
    
    for (let i = 0; i < rowsCount; i++) {
      // Dibujar Grado (Izquierda)
      if (i < GRADOS.length) {
        const g = GRADOS[i];
        const count = data.porGrado[g] || 0;
        const barWidth = (count / maxGrado) * barMaxWidth;
        
        doc.text(g, 14, currentY + 4);
        
        // Fondo gris claro
        doc.setFillColor(237, 237, 249);
        doc.rect(30, currentY, barMaxWidth, 6, 'F');
        
        // Barra de color
        if (barWidth > 0) {
          doc.setFillColor(79, 70, 229);
          doc.rect(30, currentY, barWidth, 6, 'F');
        }
        
        doc.text(count.toString(), 30 + barMaxWidth + 3, currentY + 4);
      }
      
      // Dibujar Sección (Derecha)
      if (i < SECCIONES.length) {
        const s = SECCIONES[i];
        const count = data.porSeccion[s] || 0;
        const barWidth = (count / maxSecc) * barMaxWidth;
        const xOffset = pageWidth / 2 + 5;
        
        doc.text(s, xOffset, currentY + 4);
        
        // Fondo gris claro
        doc.setFillColor(237, 237, 249);
        doc.rect(xOffset + 15, currentY, barMaxWidth, 6, 'F');
        
        // Barra de color
        if (barWidth > 0) {
          doc.setFillColor(11, 122, 62); // Verde para las secciones
          doc.rect(xOffset + 15, currentY, barWidth, 6, 'F');
        }
        
        doc.text(count.toString(), xOffset + 15 + barMaxWidth + 3, currentY + 4);
      }
      
      currentY += 8;
    }

    // Subheader Tabla
    const tableStartY = currentY + 10;
    doc.setFontSize(14);
    doc.text("Detalle de Reservas", 14, tableStartY);

    // Table Data
    const tableData = data.reservasDetalle.map(r => [
      r.fecha,
      getAllHorarios().find(h => h.hora === r.hora)?.label || `${r.hora}:00`,
      `Aula ${r.aula_id}`,
      r.docente,
      `${r.grado} "${r.seccion}"`
    ]);

    autoTable(doc, {
      startY: tableStartY + 5,
      head: [['Fecha', 'Hora', 'Aula', 'Docente', 'Grado/Secc']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }, // Indigo #4F46E5
      alternateRowStyles: { fillColor: [248, 248, 246] },
      styles: { fontSize: 10, cellPadding: 3 }
    });

    doc.save(`Reporte_AIP_${MESES[mesActual - 1]}_${anioActual}.pdf`);
  };

  return (
    <AdminShell
      title="Reportes"
      description="Analiza el uso de aulas y exporta reportes en Excel o PDF."
      eyebrow="Indicadores"
    >
      {/*
      <header className="hidden">
        <div className="max-w-[1200px] mx-auto flex items-center gap-3">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h1 className="text-headline-lg-mobile font-bold text-on-surface">Reportes</h1>
            <p className="text-label-sm text-secondary">Estadísticas mensuales y semanales</p>
          </div>
        </div>
      </header>
      */}

      <div className="flex flex-col gap-stack-lg lg:gap-8 pb-12">
        
        {/* Controles y Exportación */}
        <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row gap-6 justify-between items-center">
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <select 
                value={mesActual} 
                onChange={(e) => setMesActual(Number(e.target.value))}
                className="h-10 px-3 bg-[#F3F4F6] rounded-lg text-body-md focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer flex-1 lg:w-48"
              >
                {MESES.map((mes, index) => (
                  <option key={index} value={index + 1}>{mes}</option>
                ))}
              </select>
              <select 
                value={anioActual} 
                onChange={(e) => setAnioActual(Number(e.target.value))}
                className="h-10 px-3 bg-[#F3F4F6] rounded-lg text-body-md focus:ring-2 focus:ring-primary focus:outline-none cursor-pointer w-24"
              >
                {[2024, 2025, 2026].map(a => <option key={a} value={a}>{a}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end bg-[#F3F4F6] p-1 rounded-xl">
              <button 
                onClick={handlePrevWeek}
                className="p-2 rounded-lg hover:bg-white text-secondary transition-colors"
                aria-label="Ver semana anterior"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_left</span>
              </button>
              <span className="text-label-md font-medium text-on-surface whitespace-nowrap px-2">
                Semana del {format(startOfWeek(semanaActual, { weekStartsOn: 1 }), "d 'de' MMM", { locale: es })}
              </span>
              <button 
                onClick={handleNextWeek}
                className="p-2 rounded-lg hover:bg-white text-secondary transition-colors"
                aria-label="Ver semana siguiente"
              >
                <span className="material-symbols-outlined text-[20px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Botones de Exportación */}
          <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/30">
            <button
              onClick={exportToExcel}
              disabled={isPending || !data || data.totalMes === 0}
              className="flex items-center gap-2 px-4 py-2 bg-[#107C41] text-white rounded-lg text-label-md font-medium hover:bg-[#0c5c30] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">table</span>
              Exportar Excel
            </button>
            <button
              onClick={exportToPDF}
              disabled={isPending || !data || data.totalMes === 0}
              className="flex items-center gap-2 px-4 py-2 bg-[#D92D20] text-white rounded-lg text-label-md font-medium hover:bg-[#b01e14] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">picture_as_pdf</span>
              Exportar PDF
            </button>
          </div>
        </div>

        {isPending || !data ? (
          <div className="flex justify-center py-20">
            <span className="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
          </div>
        ) : (
          <div className="flex flex-col gap-stack-lg lg:gap-8">
            {/* ====== SECCIÓN MES ====== */}
            <div>
              <h2 className="text-headline-md font-semibold text-on-surface mb-4 border-b border-outline-variant/50 pb-2">
                Resumen del Mes ({MESES[mesActual - 1]})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4 mb-6">
                <StatCard icon="calendar_month" label="Total mes" value={data.totalMes} color="primary" />
                <StatCard icon="meeting_room" label="Aula AIP 1" value={data.totalAula1} color="green" />
                <StatCard icon="meeting_room" label="Aula AIP 2" value={data.totalAula2} color="orange" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por grado (Mes)</h3>
                  <BarChart data={data.porGrado} keys={GRADOS} total={data.totalMes} />
                </div>
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por sección (Mes)</h3>
                  <BarChart data={data.porSeccion} keys={SECCIONES} total={data.totalMes} />
                </div>
              </div>
            </div>

            {/* ====== SECCIÓN SEMANA ====== */}
            <div className="mt-4">
              <h2 className="text-headline-md font-semibold text-on-surface mb-4 border-b border-outline-variant/50 pb-2">
                Resumen de la Semana
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4 mb-6">
                <StatCard icon="event" label="Total semana" value={data.totalSemana} color="blue" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 lg:gap-6">
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por grado (Semana)</h3>
                  <BarChart data={data.porGradoSemana} keys={GRADOS} total={data.totalSemana} />
                </div>
                <div className="bg-surface border border-outline-variant rounded-xl p-4 lg:p-6">
                  <h3 className="text-body-lg font-semibold text-on-surface mb-4">Uso por sección (Semana)</h3>
                  <BarChart data={data.porSeccionSemana} keys={SECCIONES} total={data.totalSemana} />
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </AdminShell>
  );
}
