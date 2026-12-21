/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Eye, Lock, PlayCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { DemoTour } from './components/layout/DemoTour';
import { Header } from './components/layout/Header';
import { LoginScreen } from './components/layout/LoginScreen';
import { Sidebar } from './components/layout/Sidebar';
import { Modal } from './components/ui/Modal';
import { ToastContainer } from './components/ui/ToastContainer';
import { canAccessModule } from './constants';
import { AceleradoresModule } from './modules/AceleradoresModule';
import { AnaliticaCatalogoModule } from './modules/AnaliticaCatalogoModule';
import { AuditoriaModule } from './modules/AuditoriaModule';
import { BeneficiosModule } from './modules/BeneficiosModule';
import { CanjesModule } from './modules/CanjesModule';
import { CapacitacionesModule } from './modules/CapacitacionesModule';
import { ComunicacionesModule } from './modules/ComunicacionesModule';
import { ConfiguracionModule } from './modules/ConfiguracionModule';
import { ContenidosModule } from './modules/ContenidosModule';
import { DashboardModule } from './modules/DashboardModule';
import { DependientesModule } from './modules/DependientesModule';
import { GarantiasModule } from './modules/GarantiasModule';
import { ModulosAppModule } from './modules/ModulosAppModule';
import { NegociosModule } from './modules/NegociosModule';
import { PerfilesModule } from './modules/PerfilesModule';
import { PuntosModule } from './modules/PuntosModule';
import { PushModule } from './modules/PushModule';
import { ReporteMetasModule } from './modules/ReporteMetasModule';
import { ReportesModule } from './modules/ReportesModule';
import { SegmentosModule } from './modules/SegmentosModule';
import { UsuariosModule } from './modules/UsuariosModule';
import { ViajesModule } from './modules/ViajesModule';
import { AppProvider, useApp } from './store/AppContext';
import { RoleId } from './types';

function BackofficeShell() {
  const { role, setRole, activeModule, setActiveModule, isReadOnly } = useApp();
  const [authenticated, setAuthenticated] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [forceExpandTour, setForceExpandTour] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [offerTourModal, setOfferTourModal] = useState(false);

  // Si cambia el rol y pierde acceso al módulo actual, regresar a Dashboard
  useEffect(() => {
    if (!canAccessModule(role, activeModule)) {
      setActiveModule('dashboard');
    }
  }, [role, activeModule, setActiveModule]);

  const handleLogin = (chosenRole: RoleId) => {
    setRole(chosenRole);
    setAuthenticated(true);
    try {
      const seen = window.localStorage.getItem('be_tour_offered');
      if (!seen) {
        setOfferTourModal(true);
        window.localStorage.setItem('be_tour_offered', '1');
      }
    } catch {
      setOfferTourModal(true);
    }
  };

  if (!authenticated) {
    return (
      <>
        <LoginScreen onLogin={handleLogin} />
        <ToastContainer />
      </>
    );
  }

  const renderModule = () => {
    if (!canAccessModule(role, activeModule)) {
      return (
        <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 p-10 text-center">
          <Lock className="w-10 h-10 text-[#B91C1C] mx-auto mb-3" strokeWidth={1.75} />
          <h2 className="font-display text-[26px] font-bold text-black">Acceso restringido</h2>
          <p className="text-[14px] text-[#55585E] mt-1">
            Tu rol actual no tiene permisos para visualizar este módulo.
          </p>
        </div>
      );
    }

    switch (activeModule) {
      case 'dashboard':
        return <DashboardModule />;
      case 'dependientes':
        return <DependientesModule />;
      case 'negocios':
        return <NegociosModule />;
      case 'puntos':
        return <PuntosModule />;
      case 'aceleradores':
        return <AceleradoresModule />;
      case 'viajes':
        return <ViajesModule />;
      case 'capacitaciones':
        return <CapacitacionesModule />;
      case 'canjes':
        return <CanjesModule />;
      case 'analitica_catalogo':
        return <AnaliticaCatalogoModule />;
      case 'garantias':
        return <GarantiasModule />;
      case 'comunicaciones':
        return <ComunicacionesModule />;
      case 'push':
        return <PushModule />;
      case 'contenidos':
        return <ContenidosModule />;
      case 'reportes':
        return <ReportesModule />;
      case 'reporte_metas':
        return <ReporteMetasModule />;
      case 'segmentos':
        return <SegmentosModule />;
      case 'modulos_app':
        return <ModulosAppModule />;
      case 'perfiles':
        return <PerfilesModule />;
      case 'beneficios':
        return <BeneficiosModule />;
      case 'usuarios':
        return <UsuariosModule />;
      case 'auditoria':
        return <AuditoriaModule />;
      case 'configuracion':
        return <ConfiguracionModule />;
      default:
        return <DashboardModule />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F4F5F7] text-black overflow-x-hidden">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        pinned={sidebarPinned}
        onTogglePin={() => setSidebarPinned((p) => !p)}
        forceExpandForTour={forceExpandTour}
        onLogout={() => {
          setTourOpen(false);
          setAuthenticated(false);
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onStartTour={() => {
            if (role !== 'administrador') {
              setRole('administrador');
            }
            setTourOpen(true);
          }}
        />

        {isReadOnly && (
          <div className="bg-[#FDB71A] text-black px-4 sm:px-6 py-2 flex items-center gap-2 text-[13px] font-bold">
            <Eye className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>Modo Solo lectura activo: puedes consultar y exportar, pero no guardar cambios.</span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto min-w-0">
          {renderModule()}
        </main>
      </div>

      {/* Invitación inicial al recorrido demo */}
      <Modal
        open={offerTourModal}
        onClose={() => setOfferTourModal(false)}
        title="Bienvenido al Backoffice Club de la Energía"
        subtitle="Recorrido guiado interactivo de 10 pasos"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setOfferTourModal(false)}
              className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold text-black hover:bg-[#F4F5F7] cursor-pointer"
            >
              Ahora no
            </button>
            <button
              type="button"
              onClick={() => {
                setOfferTourModal(false);
                if (role !== 'administrador') setRole('administrador');
                setTourOpen(true);
              }}
              className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <PlayCircle className="w-5 h-5" strokeWidth={1.75} />
              <span>Iniciar recorrido</span>
            </button>
          </>
        }
      >
        <p className="text-[14px] text-[#55585E] leading-relaxed">
          ¿Deseas realizar un recorrido rápido por la navegación lateral, indicadores, gestión de dependientes, reglas de puntos, aceleradores, garantías y auditoría?
        </p>
      </Modal>

      <DemoTour
        active={tourOpen}
        onClose={() => setTourOpen(false)}
        onForceSidebar={setForceExpandTour}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BackofficeShell />
    </AppProvider>
  );
}
