import { useCallback, useEffect, useState } from 'react';
import { createBenefitsSeedState } from '../data/benefitsPlanSeed';
import { useApp } from './AppContext';
import type {
  AccionSaldoCierre,
  BenefitsBackofficeState,
  Campana,
  Ejecucion,
  MontoPorNivel,
  PlanBeneficios,
} from '../types/benefitsContract';

const BENEFITS_STORAGE_KEY = 'be_club_benefits_backoffice_v1';

function loadBenefitsState(): BenefitsBackofficeState {
  try {
    const raw = window.localStorage.getItem(BENEFITS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BenefitsBackofficeState;
      if (parsed && Array.isArray(parsed.clientes) && Array.isArray(parsed.ejecuciones)) {
        return parsed;
      }
    }
  } catch {
    // Fallback a semilla
  }
  return createBenefitsSeedState();
}

export function useBenefitsStore() {
  const { addAudit, showToast, usuarioActual } = useApp();
  const [data, setData] = useState<BenefitsBackofficeState>(() => loadBenefitsState());

  useEffect(() => {
    try {
      window.localStorage.setItem(BENEFITS_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignorar cuota
    }
  }, [data]);

  const updateMontoNivel = useCallback(
    (nivel: MontoPorNivel['nivel'], perfil: MontoPorNivel['perfil'], montoMensual: number) => {
      const prev = data.montosPorNivel.find((m) => m.nivel === nivel && m.perfil === perfil);
      setData((cur) => ({
        ...cur,
        montosPorNivel: cur.montosPorNivel.map((m) =>
          m.nivel === nivel && m.perfil === perfil ? { ...m, montoMensual } : m
        ),
        planes: cur.planes.map((p) => {
          const cli = cur.clientes.find((c) => c.id === p.clienteId);
          if (cli && cli.nivel === nivel && cli.perfil === perfil && p.origen === 'nivel') {
            return { ...p, montoMensual };
          }
          return p;
        }),
      }));
      addAudit(
        'Beneficios · Plan y montos',
        'Edición monto por nivel',
        `${perfil} ${nivel}: USD ${prev?.montoMensual ?? 0} -> USD ${montoMensual}.`
      );
      showToast('exito', 'Monto por nivel actualizado', `${perfil} ${nivel}: USD ${montoMensual}`);
    },
    [data.montosPorNivel, addAudit, showToast]
  );

  const savePlan = useCallback(
    (nextPlan: PlanBeneficios) => {
      const prev = data.planes.find((p) => p.clienteId === nextPlan.clienteId);
      const cli = data.clientes.find((c) => c.id === nextPlan.clienteId);
      setData((cur) => ({
        ...cur,
        planes: cur.planes.map((p) => (p.clienteId === nextPlan.clienteId ? nextPlan : p)),
      }));
      addAudit(
        'Beneficios · Plan y montos',
        'Edición de plan',
        `${cli?.nombre ?? nextPlan.clienteId}: modo ${prev?.modo} -> ${nextPlan.modo}, USD ${prev?.montoMensual} -> USD ${nextPlan.montoMensual} (${nextPlan.origen}).`
      );
      showToast('exito', 'Plan guardado', cli?.nombre ?? nextPlan.clienteId);
    },
    [data.planes, data.clientes, addAudit, showToast]
  );

  const addExecution = useCallback(
    (payload: Omit<Ejecucion, 'id' | 'estado' | 'registradoPor'>, overrideReason?: string) => {
      const created: Ejecucion = {
        ...payload,
        id: `ej-${Date.now()}`,
        estado: 'registrada',
        registradoPor: usuarioActual,
      };
      setData((cur) => ({ ...cur, ejecuciones: [created, ...cur.ejecuciones] }));
      const extra = overrideReason ? ` [Sobregiro autorizado: ${overrideReason}]` : '';
      addAudit(
        'Beneficios · Ejecución',
        'Registro de ejecución',
        `Cliente ${payload.clienteId}, local ${payload.localId}, USD ${payload.monto} (${payload.categoria}).${extra}`
      );
      showToast('exito', 'Ejecución registrada', `USD ${payload.monto} descontados del saldo`);
    },
    [usuarioActual, addAudit, showToast]
  );

  const annulExecution = useCallback(
    (executionId: string, motivo: string) => {
      const target = data.ejecuciones.find((e) => e.id === executionId);
      if (!target) return;
      setData((cur) => ({
        ...cur,
        ejecuciones: cur.ejecuciones.map((e) =>
          e.id === executionId ? { ...e, estado: 'anulada', motivoAnulacion: motivo.trim() } : e
        ),
      }));
      addAudit(
        'Beneficios · Ejecución',
        'Anulación de ejecución',
        `Ejecución ${executionId} (${target.estado} -> anulada, USD ${target.monto} devueltos). Motivo: ${motivo.trim()}`
      );
      showToast('info', 'Ejecución anulada', `USD ${target.monto} devueltos al saldo`);
    },
    [data.ejecuciones, addAudit, showToast]
  );

  const saveCampaign = useCallback(
    (camp: Campana) => {
      const exists = data.campanas.some((c) => c.id === camp.id);
      setData((cur) => ({
        ...cur,
        campanas: exists
          ? cur.campanas.map((c) => (c.id === camp.id ? camp : c))
          : [camp, ...cur.campanas],
      }));
      addAudit(
        'Beneficios · Campañas',
        exists ? 'Edición de campaña' : 'Alta de campaña',
        `${camp.nombre} (${camp.categoria}, USD ${camp.montoPlanificado}, periodo ${camp.periodoId}).`
      );
      showToast('exito', exists ? 'Campaña actualizada' : 'Campaña creada', camp.nombre);
    },
    [data.campanas, addAudit, showToast]
  );

  const updatePeriodState = useCallback(
    (
      periodoId: string,
      nextEstado: 'abierto' | 'en_ajuste' | 'cerrado',
      detalle: string,
      carryover?: Record<string, AccionSaldoCierre>
    ) => {
      const prev = data.periodos.find((p) => p.id === periodoId);
      setData((cur) => ({
        ...cur,
        periodos: cur.periodos.map((p) => (p.id === periodoId ? { ...p, estado: nextEstado } : p)),
        saldoCierrePorPeriodo: carryover
          ? { ...cur.saldoCierrePorPeriodo, [periodoId]: carryover }
          : cur.saldoCierrePorPeriodo,
      }));
      addAudit(
        'Beneficios · Cierre de periodo',
        `Cambio de estado (${prev?.estado} -> ${nextEstado})`,
        `${prev?.nombre ?? periodoId}: ${detalle}`
      );
      showToast('exito', 'Estado de periodo actualizado', `${prev?.nombre}: ${nextEstado}`);
    },
    [data.periodos, addAudit, showToast]
  );

  return {
    data,
    updateMontoNivel,
    savePlan,
    addExecution,
    annulExecution,
    saveCampaign,
    updatePeriodState,
  };
}
