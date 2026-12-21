import {
  Bell,
  ChevronDown,
  Menu,
  PlayCircle,
  Search,
  UserCheck,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { NAV_ITEMS, ROLE_META } from '../../constants';
import { useApp } from '../../store/AppContext';
import { RoleId } from '../../types';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onStartTour: () => void;
}

export function Header({ onOpenMobileMenu, onStartTour }: HeaderProps) {
  const { role, setRole, activeModule, setActiveModule, state } = useApp();
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const currentNav = useMemo(
    () => NAV_ITEMS.find((n) => n.id === activeModule),
    [activeModule]
  );

  const pendingSub = state.dependents.filter((d) => d.estado === 'Pendiente').length;
  const revWarranties = state.warranties.filter((w) => w.estado === 'En revisión').length;
  const totalAlerts = pendingSub + revWarranties;

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    const mods = NAV_ITEMS.filter(
      (n) => n.roles.includes(role) && n.label.toLowerCase().includes(q)
    ).map((n) => ({ id: `mod-${n.id}`, label: n.label, meta: `Módulo · ${n.group}`, mod: n.id }));

    const deps = state.dependents
      .filter((d) => d.nombre.toLowerCase().includes(q) || d.cedula.includes(q))
      .slice(0, 4)
      .map((d) => ({
        id: d.id,
        label: d.nombre,
        meta: `Dependiente · ${d.cedula}`,
        mod: 'dependientes' as const,
      }));

    return [...mods, ...deps].slice(0, 7);
  }, [search, role, state.dependents]);

  const closeAllMenus = () => {
    setNotifOpen(false);
    setRoleMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#C7C9C8]/70 h-[68px] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 shrink-0">
      {/* Izquierda: botón menú + título módulo */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Abrir menú de navegación"
          className="lg:hidden w-11 h-11 rounded-[8px] border border-[#C7C9C8]/80 flex items-center justify-center text-black hover:bg-[#F4F5F7] shrink-0 cursor-pointer"
        >
          <Menu className="w-5 h-5" strokeWidth={1.75} />
        </button>
        <div className="min-w-0">
          <p className="hidden sm:block text-[11px] font-bold text-[#55585E] leading-none truncate">
            {currentNav?.group ?? 'General'}
          </p>
          <h1 className="font-display text-[22px] sm:text-[26px] font-extrabold text-black leading-tight truncate">
            {currentNav?.label ?? 'Dashboard'}
          </h1>
        </div>
      </div>

      {/* Centro: buscador global (escritorio) */}
      <div ref={searchRef} className="hidden xl:block relative w-72 2xl:w-80">
        <Search
          className="w-4 h-4 text-[#55585E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onFocus={() => {
            closeAllMenus();
            setSearchOpen(true);
          }}
          onBlur={() => window.setTimeout(() => setSearchOpen(false), 160)}
          onChange={(e) => {
            setSearch(e.target.value);
            setSearchOpen(true);
          }}
          placeholder="Buscar módulo o dependiente..."
          aria-label="Buscar módulo o dependiente"
          className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[#C7C9C8] bg-[#F4F5F7] text-[14px] text-black placeholder:text-[#55585E] focus:bg-white focus:border-black"
        />
        {searchOpen && search.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-white border border-[#C7C9C8] rounded-[12px] shadow-lg overflow-hidden z-50">
            {searchResults.length === 0 ? (
              <p className="p-3 text-[13px] text-[#55585E]">Sin coincidencias para "{search}".</p>
            ) : (
              <ul>
                {searchResults.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onMouseDown={() => {
                        setActiveModule(r.mod);
                        setSearch('');
                        setSearchOpen(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-[#F4F5F7] transition-colors cursor-pointer"
                    >
                      <p className="text-[14px] font-semibold text-black truncate">{r.label}</p>
                      <p className="text-[12px] text-[#55585E] truncate">{r.meta}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Derecha: controles */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        {/* Recorrido demo */}
        <button
          type="button"
          onClick={() => {
            closeAllMenus();
            onStartTour();
          }}
          className="min-h-[44px] sm:min-h-[40px] px-2.5 sm:px-3.5 rounded-[8px] bg-[#FDB71A] hover:bg-[#e7a716] text-black text-[14px] font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          title="Recorrido demo"
        >
          <PlayCircle className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
          <span className="hidden md:inline">Recorrido demo</span>
        </button>

        {/* Notificaciones */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const next = !notifOpen;
              closeAllMenus();
              setNotifOpen(next);
            }}
            aria-label={`Notificaciones pendientes: ${totalAlerts}`}
            className="relative w-11 h-11 sm:w-10 sm:h-10 rounded-[8px] border border-[#C7C9C8]/80 bg-white hover:bg-[#F4F5F7] flex items-center justify-center text-black cursor-pointer"
          >
            <Bell className="w-5 h-5" strokeWidth={1.75} />
            {totalAlerts > 0 && (
              <span className="w-5 h-5 rounded-full bg-[#E30613] text-white text-[11px] font-bold flex items-center justify-center absolute -top-1 -right-1 tabular-nums">
                {totalAlerts}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 sm:w-80 bg-white border border-[#C7C9C8] rounded-[14px] shadow-xl p-3 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#C7C9C8]/50">
                <p className="text-[14px] font-bold text-black">Atención requerida</p>
                <span className="text-[12px] font-semibold text-[#55585E] tabular-nums">
                  {totalAlerts} alertas
                </span>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setActiveModule('dependientes');
                    setNotifOpen(false);
                  }}
                  className="w-full p-2.5 rounded-[8px] hover:bg-[#F4F5F7] text-left cursor-pointer"
                >
                  <p className="text-[13px] font-semibold text-black">
                    {pendingSub} subdistribuidores pendientes
                  </p>
                  <p className="text-[12px] text-[#55585E]">Requieren revisión y aprobación en Dependientes.</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModule('garantias');
                    setNotifOpen(false);
                  }}
                  className="w-full p-2.5 rounded-[8px] hover:bg-[#F4F5F7] text-left cursor-pointer"
                >
                  <p className="text-[13px] font-semibold text-black">
                    {revWarranties} garantías en revisión
                  </p>
                  <p className="text-[12px] text-[#55585E]">Validar series o anular con reversión de puntos.</p>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Selector de rol (demo) */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              const next = !roleMenuOpen;
              closeAllMenus();
              setRoleMenuOpen(next);
            }}
            className="min-h-[44px] sm:min-h-[40px] px-2.5 sm:px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold text-black inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            title="Cambiar rol demo"
          >
            <UserCheck className="w-4 h-4 text-[#E30613] shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span className="hidden sm:inline">{ROLE_META[role].shortLabel}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#55585E] shrink-0" strokeWidth={1.75} aria-hidden="true" />
          </button>

          {roleMenuOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-[#C7C9C8] rounded-[14px] shadow-xl p-2 z-50">
              <p className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#55585E]">
                Selector de rol (demo)
              </p>
              {(Object.keys(ROLE_META) as RoleId[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setRoleMenuOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 rounded-[8px] text-left transition-colors cursor-pointer ${
                    r === role ? 'bg-black text-white' : 'hover:bg-[#F4F5F7] text-black'
                  }`}
                >
                  <p className="text-[14px] font-semibold">{ROLE_META[r].label}</p>
                  <p className={`text-[12px] leading-snug ${r === role ? 'text-white/80' : 'text-[#55585E]'}`}>
                    {ROLE_META[r].usuarioDemo}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
