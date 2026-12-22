import { useState } from 'react';
import { NIVEL_LABELS } from '../../constants';
import { BENEFIT_CATEGORIES } from '../../domain/masters';
import { useApp } from '../../store/AppContext';

export function BenefitMatrixTab() {
  const { state, updateState, addAudit, guardWrite } = useApp();
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  const visibleBenefits =
    categoryFilter === 'Todas'
      ? state.benefits
      : state.benefits.filter((b) => b.categoria === categoryFilter);

  const toggleBenefitForProfile = (benefitId: string, profileId: string) => {
    if (!guardWrite('actualizar la matriz de beneficios por perfil')) return;
    const benefit = state.benefits.find((b) => b.id === benefitId);
    const profile = state.profiles.find((p) => p.id === profileId);
    if (!benefit || !profile) return;

    const hadBenefit = benefit.perfilesIds.includes(profileId);
    const nextProfiles = hadBenefit
      ? benefit.perfilesIds.filter((id) => id !== profileId)
      : [...benefit.perfilesIds, profileId];

    updateState((prev) => ({
      ...prev,
      benefits: prev.benefits.map((b) =>
        b.id === benefitId ? { ...b, perfilesIds: nextProfiles } : b
      ),
    }));

    addAudit(
      'Maestros · Beneficios',
      'Matriz beneficios x perfiles',
      `"${benefit.nombre}" en perfil "${profile.nombre}": previo ${hadBenefit ? 'Incluido' : 'No incluido'} -> nuevo ${hadBenefit ? 'No incluido' : 'Incluido'}.`
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-[14px] border border-[#C7C9C8]/70 p-4">
        <p className="text-[13px] text-[#55585E]">
          Activa o desactiva cada beneficio por perfil. Los cambios aplican a la asignación base del perfil.
        </p>
        <select
          aria-label="Filtrar matriz por categoría"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-medium"
        >
          <option value="Todas">Todas las categorías ({state.benefits.length})</option>
          {BENEFIT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat} ({state.benefits.filter((b) => b.categoria === cat).length})
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3 min-w-[240px]">Beneficio</th>
                <th className="px-3 py-3">Nivel</th>
                {state.profiles.map((p) => (
                  <th key={p.id} className="px-3 py-3 text-center whitespace-nowrap">
                    {p.nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50">
              {visibleBenefits.map((b) => (
                <tr key={b.id} className="hover:bg-[#F4F5F7]/50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-black">{b.nombre}</p>
                    <p className="text-[11px] text-[#55585E]">{b.categoria}</p>
                  </td>
                  <td className="px-3 py-3 font-semibold text-black whitespace-nowrap">
                    {NIVEL_LABELS[b.nivelMinimo]}
                  </td>
                  {state.profiles.map((p) => {
                    const active = b.perfilesIds.includes(p.id);
                    return (
                      <td key={p.id} className="px-3 py-3 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={active}
                          aria-label={`${b.nombre} para ${p.nombre}`}
                          onClick={() => toggleBenefitForProfile(b.id, p.id)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                            active ? 'bg-[#E30613]' : 'bg-[#C7C9C8]'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                              active ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
