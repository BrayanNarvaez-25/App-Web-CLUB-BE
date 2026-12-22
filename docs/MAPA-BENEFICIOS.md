# Mapa de Beneficios · App-Web-CLUB-BE

## Estado previo a Fase B1
- **Módulo actual:** `src/modules/BeneficiosModule.tsx` bajo el grupo `Maestros` (`src/constants.ts`, accesible a `administrador`, `marketing` y `solo_lectura`).
- **Pestañas actuales:** Catálogo, Matriz beneficios x perfiles, Asignación por usuario y Solicitudes (`BenefitRequestsTab.tsx`).
- **Estado global:** `src/store/AppContext.tsx` (`state`, `updateState`, `addAudit`, `showToast`, `guardWrite`, `role`).

## Arquitectura objetivo (Fases B1–B4, B7)
- **Contrato y dominio:** `src/types/benefitsContract.ts`, `src/domain/benefitsRules.ts`, `src/data/benefitsSeed.ts`.
- **Pestañas modulares (`src/components/benefits/`):**
  - `PlanMontosTab.tsx` + `PlanEditorModal.tsx` (B1, B2)
  - `EjecucionTab.tsx` + `EjecucionFormModal.tsx` + `AnularEjecucionModal.tsx` (B3, B4, B5)
  - `CampanasTab.tsx` (B6)
  - `CierrePeriodoTab.tsx` (B7)
  - `ReporteBeneficiosTab.tsx` (B8)
  - `BenefitRequestsTab.tsx` (conservada)
