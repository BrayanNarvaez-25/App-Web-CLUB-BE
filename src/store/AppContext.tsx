import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { canWrite, ROLE_META } from '../constants';
import { createSeedState } from '../data/seed';
import { AppState, AuditEntry, ModuleId, RoleId, ToastMessage } from '../types';

const STORAGE_KEY = 'be_club_energia_backoffice_v5';

interface AppContextValue {
  state: AppState;
  updateState: (updater: (prev: AppState) => AppState) => void;
  role: RoleId;
  setRole: (role: RoleId) => void;
  isReadOnly: boolean;
  guardWrite: (actionLabel?: string) => boolean;
  activeModule: ModuleId;
  setActiveModule: (mod: ModuleId) => void;
  addAudit: (modulo: string, accion: string, detalle: string) => void;
  toasts: ToastMessage[];
  showToast: (tipo: ToastMessage['tipo'], titulo: string, detalle?: string) => void;
  dismissToast: (id: string) => void;
  resetDemo: () => void;
  usuarioActual: string;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (
        parsed &&
        Array.isArray(parsed.dependents) &&
        Array.isArray(parsed.businesses) &&
        Array.isArray(parsed.benefitRequests) &&
        Array.isArray(parsed.tripApplications) &&
        Array.isArray(parsed.automatedMessages) &&
        typeof parsed.settings?.valorPuntoUsd === 'number' &&
        Array.isArray(parsed.tripQuotas) &&
        Array.isArray(parsed.appModules) &&
        parsed.appModules.length >= 19
      ) {
        return parsed;
      }
    }
  } catch {
    // Fallback a semilla en memoria
  }
  return createSeedState();
}

function formatNow(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [role, setRoleState] = useState<RoleId>('administrador');
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar si localStorage no está disponible o se llena
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (tipo: ToastMessage['tipo'], titulo: string, detalle?: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, tipo, titulo, detalle }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const isReadOnly = !canWrite(role);
  const usuarioActual = ROLE_META[role].usuarioDemo;

  const addAudit = useCallback(
    (modulo: string, accion: string, detalle: string) => {
      const entry: AuditEntry = {
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fecha: formatNow(),
        usuario: ROLE_META[role].usuarioDemo,
        rol: role,
        modulo,
        accion,
        detalle,
      };
      setState((prev) => ({
        ...prev,
        auditLogs: [entry, ...prev.auditLogs],
      }));
    },
    [role]
  );

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => updater(prev));
  }, []);

  const guardWrite = useCallback(
    (actionLabel?: string) => {
      if (isReadOnly) {
        showToast(
          'advertencia',
          'Acción no permitida en Solo lectura',
          actionLabel
            ? `Cambia de rol en la cabecera para ${actionLabel.toLowerCase()}.`
            : 'Este perfil solo permite consultar información.'
        );
        return false;
      }
      return true;
    },
    [isReadOnly, showToast]
  );

  const setRole = useCallback(
    (nextRole: RoleId) => {
      setRoleState(nextRole);
      showToast('info', `Vista cambiada a ${ROLE_META[nextRole].label}`, ROLE_META[nextRole].description);
    },
    [showToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignorar errores de almacenamiento
    }
    setActiveModule('dashboard');
    showToast('exito', 'Demo reiniciada', 'Se restauraron todos los datos de ejemplo iniciales.');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        state,
        updateState,
        role,
        setRole,
        isReadOnly,
        guardWrite,
        activeModule,
        setActiveModule,
        addAudit,
        toasts,
        showToast,
        dismissToast,
        resetDemo,
        usuarioActual,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp debe usarse dentro de AppProvider');
  return ctx;
}
