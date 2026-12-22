import { Award, BatteryCharging, Download, FileSpreadsheet, GraduationCap, Package, Users } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { exportToCsv, formatNumber } from '../constants';
import { useApp } from '../store/AppContext';
import { exportToXlsx } from '../utils/spreadsheet';

export function ReportesModule() {
  const { state, addAudit, showToast } = useApp();

  const downloadReport = (key: string, format: 'csv' | 'xlsx' = 'csv') => {
    const exporter = format === 'xlsx' ? exportToXlsx : exportToCsv;
    const ext = format === 'xlsx' ? 'xlsx' : 'csv';
    const label = format === 'xlsx' ? 'Excel' : 'CSV';

    if (key === 'participantes') {
      exporter(
        `reporte-participantes-saldos.${ext}`,
        ['Cédula', 'Nombre', 'Correo', 'Tipo', 'Estado', 'Saldo', 'Puntos periodo', 'Activaciones', 'Último ingreso'],
        state.dependents.map((d) => [
          d.cedula, d.nombre, d.correo, d.tipo, d.estado, d.saldo, d.puntosPeriodo, d.activaciones, d.ultimoIngreso,
        ])
      );
      addAudit('Reportes', `Descarga ${label}`, `Exportado reporte de participantes y saldos (.${ext}).`);
      showToast('exito', `${label} generado`, `Se descargó reporte-participantes-saldos.${ext}`);
    } else if (key === 'garantias') {
      exporter(
        `reporte-garantias.${ext}`,
        ['Código', 'Fecha', 'Serie', 'Tipo batería', 'Participante', 'Negocio', 'Puntos', 'Estado'],
        state.warranties.map((w) => [
          w.codigo, w.fecha, w.serieBateria, w.tipoBateria, w.dependienteNombre, w.negocioNombre, w.puntosOtorgados, w.estado,
        ])
      );
      addAudit('Reportes', `Descarga ${label}`, `Exportado reporte de garantías (.${ext}).`);
      showToast('exito', `${label} generado`, `Se descargó reporte-garantias.${ext}`);
    } else if (key === 'puntos') {
      exporter(
        `reporte-puntos-ajustes.${ext}`,
        ['Fecha', 'Participante', 'Puntos', 'Motivo', 'Responsable'],
        state.adjustments.map((a) => [a.fecha, a.dependienteNombre, a.puntos, a.motivo, a.usuario])
      );
      addAudit('Reportes', `Descarga ${label}`, `Exportado reporte de ajustes y movimientos de puntos (.${ext}).`);
      showToast('exito', `${label} generado`, `Se descargó reporte-puntos-ajustes.${ext}`);
    } else if (key === 'canjes') {
      exporter(
        `reporte-canjes.${ext}`,
        ['Pedido', 'Fecha', 'Dependiente', 'Premio', 'Puntos', 'Estado', 'Guía'],
        state.redemptions.map((c) => [c.pedido, c.fecha, c.dependienteNombre, c.premio, c.puntos, c.estado, c.guia])
      );
      addAudit('Reportes', `Descarga ${label}`, `Exportado reporte de canjes (.${ext}).`);
      showToast('exito', `${label} generado`, `Se descargó reporte-canjes.${ext}`);
    } else if (key === 'examenes') {
      exporter(
        `reporte-examenes.${ext}`,
        ['Título', 'Mes', 'Inscritos', 'Aprobados', 'Puntaje mínimo', 'Estado'],
        state.trainings.map((t) => [t.titulo, t.mes, t.inscritos, t.aprobados, t.puntajeMinimo, t.estado])
      );
      addAudit('Reportes', `Descarga ${label}`, `Exportado reporte de exámenes y capacitaciones (.${ext}).`);
      showToast('exito', `${label} generado`, `Se descargó reporte-examenes.${ext}`);
    }
  };

  const reports = [
    {
      key: 'participantes',
      titulo: 'Participantes',
      descripcion: 'Listado completo de dependientes y subdistribuidores con saldos, activaciones y último ingreso.',
      registros: state.dependents.length,
      icon: Users,
    },
    {
      key: 'garantias',
      titulo: 'Garantías registradas',
      descripcion: 'Detalle por serie, línea de batería, distribuidor, estado y puntos otorgados o revertidos.',
      registros: state.warranties.length,
      icon: BatteryCharging,
    },
    {
      key: 'puntos',
      titulo: 'Movimientos y ajustes de puntos',
      descripcion: 'Auditoría de ajustes manuales con participante, monto, motivo y usuario responsable.',
      registros: state.adjustments.length,
      icon: Award,
    },
    {
      key: 'canjes',
      titulo: 'Canjes del catálogo',
      descripcion: 'Histórico de pedidos recibidos por API del proveedor con premios, puntos y guías de envío.',
      registros: state.redemptions.length,
      icon: Package,
    },
    {
      key: 'examenes',
      titulo: 'Exámenes y capacitaciones',
      descripcion: 'Avance mensual de inscritos, aprobados y certificados emitidos por módulo.',
      registros: state.trainings.length,
      icon: GraduationCap,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Centro de reportes CSV"
        meta="Análisis"
        description="Descarga archivos CSV compatibles con Excel (UTF-8) con los datos actualizados en tiempo real de tu sesión."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {reports.map((rep) => {
          const Icon = rep.icon;
          return (
            <article
              key={rep.key}
              className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="w-10 h-10 rounded-[8px] bg-[#F4F5F7] text-[#E30613] flex items-center justify-center">
                    <Icon className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <span className="text-[12px] font-bold text-[#55585E] tabular-nums">
                    {formatNumber(rep.registros)} registros
                  </span>
                </div>
                <h3 className="font-display text-[24px] font-bold text-black mt-3 leading-tight">
                  {rep.titulo}
                </h3>
                <p className="text-[14px] text-[#55585E] mt-1.5 leading-relaxed">{rep.descripcion}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => downloadReport(rep.key, 'csv')}
                  className="min-h-[44px] rounded-[8px] bg-black hover:bg-[#1C1C20] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#FDB71A]" strokeWidth={1.75} />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadReport(rep.key, 'xlsx')}
                  className="min-h-[44px] rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-black text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#15803D]" strokeWidth={1.75} />
                  <span>Excel (.xlsx)</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
