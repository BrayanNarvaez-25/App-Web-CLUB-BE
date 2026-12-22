import { ChevronDown, ChevronRight, LogOut, Pin, PinOff, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND_LOGOS, NAV_GROUPS, NAV_ITEMS } from '../../constants';
import { useApp } from '../../store/AppContext';
import { ModuleId } from '../../types';
import { NavIcon } from '../ui/BrandIcon';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  pinned: boolean;
  onTogglePin: () => void;
  forceExpandForTour?: boolean;
  onLogout: () => void;
}

export function Sidebar({
  mobileOpen,
  onCloseMobile,
  pinned,
  onTogglePin,
  forceExpandForTour = false,
  onLogout,
}: SidebarProps) {
  const { role, activeModule, setActiveModule, state } = useApp();
  const [hovered, setHovered] = useState(false);
  const [focusedWithin, setFocusedWithin] = useState(false);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  const visibleItems = useMemo(
    () => NAV_ITEMS.filter((item) => item.roles.includes(role)),
    [role]
  );

  const pendingSubCount = useMemo(
    () => state.dependents.filter((d) => d.estado === 'Pendiente').length,
    [state.dependents]
  );

  const reviewWarrantyCount = useMemo(
    () => state.warranties.filter((w) => w.estado === 'En revisión').length,
    [state.warranties]
  );

  const activeGroup = useMemo(
    () => NAV_ITEMS.find((i) => i.id === activeModule)?.group ?? 'General',
    [activeModule]
  );

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    NAV_GROUPS.forEach((g) => {
      initial[g] = g === 'General' || g === 'Participantes';
    });
    return initial;
  });

  // Mantener siempre abierto el grupo del módulo activo
  useEffect(() => {
    setOpenGroups((prev) => ({ ...prev, [activeGroup]: true }));
  }, [activeGroup]);

  const isExpanded = pinned || hovered || focusedWithin || forceExpandForTour;

  const clearTimers = () => {
    if (openTimer.current) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  useEffect(() => () => clearTimers(), []);

  const handleMouseEnter = () => {
    clearTimers();
    openTimer.current = window.setTimeout(() => setHovered(true), 80);
  };

  const handleMouseLeave = () => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => {
      setHovered(false);
      setFocusedWithin(false);
    }, 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      clearTimers();
      setHovered(false);
      setFocusedWithin(false);
      if (mobileOpen) onCloseMobile();
    }
  };

  const handleSelect = (id: ModuleId) => {
    setActiveModule(id);
    clearTimers();
    setHovered(false);
    setFocusedWithin(false);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onCloseMobile();
  };

  const getBadgeCount = (id: ModuleId): number => {
    if (id === 'dependientes') return pendingSubCount;
    if (id === 'garantias') return reviewWarrantyCount;
    return 0;
  };

  const renderNavContent = (expanded: boolean, isMobile: boolean) => (
    <div className="flex flex-col h-full bg-black text-white select-none">
      {/* Cabecera de logo */}
      <div
        className={`h-[72px] shrink-0 flex items-center border-b border-[#2A2A2F] ${
          expanded || isMobile ? 'justify-between px-4' : 'justify-center px-2'
        }`}
      >
        {expanded || isMobile ? (
          <img
            src={BRAND_LOGOS.horizontalColor}
            alt="Baterías Ecuador"
            className="h-10 w-auto max-w-[196px] object-contain"
          />
        ) : (
          <img
            src={BRAND_LOGOS.verticalColor}
            alt="Baterías Ecuador"
            className="w-11 h-auto object-contain"
            title="Baterías Ecuador · Club de la Energía"
          />
        )}
        {isMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Cerrar menú"
            className="w-11 h-11 rounded-[8px] flex items-center justify-center text-[#878A8F] hover:text-white hover:bg-[#1C1C20] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Navegación por grupos */}
      <nav
        aria-label="Navegación principal"
        className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 sidebar-scroll space-y-2"
      >
        {NAV_GROUPS.map((group) => {
          const items = visibleItems.filter((i) => i.group === group);
          if (items.length === 0) return null;
          const groupOpen = Boolean(openGroups[group]);

          return (
            <div key={group} className="space-y-0.5">
              {expanded || isMobile ? (
                <button
                  type="button"
                  onClick={() =>
                    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }))
                  }
                  className="w-full flex items-center justify-between px-3 py-1.5 text-[11px] font-bold tracking-wider uppercase text-[#878A8F] hover:text-white transition-colors cursor-pointer"
                  aria-expanded={groupOpen}
                >
                  <span className="truncate">{group}</span>
                  {groupOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />
                  )}
                </button>
              ) : (
                <div className="mx-3 my-1.5 border-t border-[#2A2A2F]" />
              )}

              {(groupOpen || !(expanded || isMobile)) && (
                <ul className="space-y-0.5">
                  {items.map((item) => {
                    const active = item.id === activeModule;
                    const count = getBadgeCount(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          title={!expanded && !isMobile ? item.label : undefined}
                          aria-current={active ? 'page' : undefined}
                          className={`relative w-full min-h-[44px] rounded-[8px] flex items-center transition-colors cursor-pointer ${
                            expanded || isMobile ? 'px-3 gap-3 justify-start' : 'px-0 justify-center'
                          } ${
                            active
                              ? 'bg-[#E30613] text-white font-semibold'
                              : 'text-[#878A8F] hover:text-white hover:bg-[#1C1C20]'
                          }`}
                        >
                          {/* Barra amarilla de 3px a la izquierda en elemento activo */}
                          {active && (
                            <span
                              className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-[#FDB71A]"
                              aria-hidden="true"
                            />
                          )}

                          <span className="relative shrink-0 flex items-center justify-center">
                            <NavIcon name={item.iconName} className="w-5 h-5" />
                            {!expanded && !isMobile && count > 0 && (
                              <span
                                className="w-2.5 h-2.5 rounded-full bg-[#FDB71A] absolute -top-1 -right-1 ring-2 ring-black"
                                aria-label={`${count} pendientes`}
                              />
                            )}
                          </span>

                          {(expanded || isMobile) && (
                            <>
                              <span className="flex-1 text-left text-[15px] leading-snug truncate">
                                {item.label}
                              </span>
                              {count > 0 && (
                                <span className="px-1.5 py-0.5 rounded-[6px] bg-[#FDB71A] text-black text-[12px] font-bold tabular-nums shrink-0">
                                  {count}
                                </span>
                              )}
                            </>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Pie: Fijar navegación (solo escritorio) + Cerrar sesión */}
      <div className="p-2 border-t border-[#2A2A2F] shrink-0 space-y-1">
        {!isMobile && (
          <button
            type="button"
            onClick={onTogglePin}
            title={pinned ? 'Desfijar navegación' : 'Fijar navegación'}
            className={`w-full min-h-[44px] rounded-[8px] flex items-center transition-colors cursor-pointer ${
              expanded ? 'px-3 gap-3 justify-start' : 'justify-center'
            } ${
              pinned
                ? 'bg-[#1C1C20] text-[#FDB71A]'
                : 'text-[#878A8F] hover:text-white hover:bg-[#1C1C20]'
            }`}
          >
            {pinned ? (
              <PinOff className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Pin className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            )}
            {expanded && (
              <span className="text-[14px] font-semibold truncate">
                {pinned ? 'Navegación fija' : 'Fijar navegación'}
              </span>
            )}
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            onCloseMobile();
            onLogout();
          }}
          title={!(expanded || isMobile) ? 'Cerrar sesión' : undefined}
          className={`w-full min-h-[44px] rounded-[8px] flex items-center transition-colors cursor-pointer text-[#878A8F] hover:text-white hover:bg-[#E30613] ${
            expanded || isMobile ? 'px-3 gap-3 justify-start' : 'justify-center'
          }`}
        >
          <LogOut className="w-5 h-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          {(expanded || isMobile) && (
            <span className="text-[14px] font-semibold truncate">Cerrar sesión</span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Espaciador en escritorio: mantiene el contenido sin desplazarse al expandir por hover */}
      <div
        className={`hidden lg:block shrink-0 transition-[width] duration-[220ms] ease-out ${
          pinned ? 'w-[264px]' : 'w-[72px]'
        }`}
        aria-hidden="true"
      />

      {/* Sidebar fijo superpuesto en escritorio */}
      <aside
        data-tour="sidebar"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={(e) => {
          if (e.target instanceof HTMLElement && e.target.matches(':focus-visible')) {
            setFocusedWithin(true);
          }
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            setFocusedWithin(false);
          }
        }}
        onKeyDown={handleKeyDown}
        className={`hidden lg:block fixed top-0 left-0 bottom-0 z-40 transition-[width] duration-[220ms] ease-out shadow-xl ${
          isExpanded ? 'w-[264px]' : 'w-[72px]'
        }`}
      >
        {renderNavContent(isExpanded, false)}
      </aside>

      {/* Panel lateral móvil / táctil (< 1024px) */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Menú de navegación"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full shadow-2xl">
            {renderNavContent(true, true)}
          </aside>
        </div>
      )}
    </>
  );
}
