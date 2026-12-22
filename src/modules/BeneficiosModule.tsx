import { useState } from 'react';
import { BenefitRequestsTab } from '../components/benefits/BenefitRequestsTab';
import { CampanasTab } from '../components/benefits/CampanasTab';
import { CierrePeriodoTab } from '../components/benefits/CierrePeriodoTab';
import { EjecucionTab } from '../components/benefits/EjecucionTab';
import { PlanMontosTab } from '../components/benefits/PlanMontosTab';
import { ReporteBeneficiosTab } from '../components/benefits/ReporteBeneficiosTab';
import { PageHeader } from '../components/ui/PageHeader';
import { canAccessBenefitsOperations } from '../domain/benefitsRules';
import { useApp } from '../store/AppContext';
import { useBenefitsStore } from '../store/useBenefitsStore';

type BenefitTab = 'plan' | 'ejecucion' | 'campanas' | 'cierre' | 'reporte' | 'solicitudes';

export function BeneficiosModule() {
  const { state, role } = useApp();
  const store = useBenefitsStore();
  const canSeeOps = canAccessBenefitsOperations(role);
  const [activeTab, setActiveTab] = useState<BenefitTab>(canSeeOps ? 'plan' : 'solicitudes');

  const tabs: { id: BenefitTab; label: string; visible: boolean }[] = [
    { id: 'plan', label: 'Plan y montos', visible: canSeeOps },
    { id: 'ejecucion', label: 'Ejecución', visible: canSeeOps },
    { id: 'campanas', label: `Campañas (${store.data.campanas.length})`, visible: canSeeOps },
    { id: 'cierre', label: 'Cierre de periodo', visible: canSeeOps },
    { id: 'reporte', label: 'Reporte', visible: canSeeOps },
    { id: 'solicitudes', label: `Solicitudes (${state.benefitRequests.length})`, visible: true },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Beneficios de clientes"
        meta={`Maestros · ${store.data.clientes.length} clientes · ${store.data.locales.length} locales`}
        description="Asigna montos mensuales por nivel o cliente, registra ejecuciones por local, administra campañas, cierra periodos y exporta reportes."
      />

      <div data-tour="beneficios-tabs" className="flex flex-wrap gap-2 border-b border-[#C7C9C8]/70 pb-3">
        {tabs
          .filter((t) => t.visible)
          .map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-4 rounded-[8px] text-[14px] font-semibold transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-black text-white'
                  : 'bg-white border border-[#C7C9C8] text-black hover:bg-[#F4F5F7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
      </div>

      {activeTab === 'plan' && (
        <PlanMontosTab
          data={store.data}
          onUpdateMontoNivel={store.updateMontoNivel}
          onSavePlan={store.savePlan}
        />
      )}
      {activeTab === 'ejecucion' && (
        <EjecucionTab
          data={store.data}
          onAddExecution={store.addExecution}
          onAnnulExecution={store.annulExecution}
        />
      )}
      {activeTab === 'campanas' && (
        <CampanasTab data={store.data} onSaveCampaign={store.saveCampaign} />
      )}
      {activeTab === 'cierre' && (
        <CierrePeriodoTab data={store.data} onUpdatePeriodState={store.updatePeriodState} />
      )}
      {activeTab === 'reporte' && <ReporteBeneficiosTab data={store.data} />}
      {activeTab === 'solicitudes' && <BenefitRequestsTab />}
    </div>
  );
}
