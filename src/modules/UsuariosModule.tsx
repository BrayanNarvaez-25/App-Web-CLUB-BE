import { Check, Minus, Plus, Power } from 'lucide-react';
import { useState } from 'react';
import { NAV_ITEMS, ROLE_META } from '../constants';
import { useApp } from '../store/AppContext';
import { PanelUser, RoleId } from '../types';
import { Modal } from '../components/ui/Modal';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusLabel } from '../components/ui/StatusLabel';

const ALL_ROLES: RoleId[] = ['administrador', 'marketing', 'soporte', 'solo_lectura'];

export function UsuariosModule() {
  const { state, updateState, addAudit, showToast, guardWrite } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    nombre: '',
    correo: '',
    cargo: '',
    rol: 'marketing' as RoleId,
  });

  const handleCreate = () => {
    if (!form.nombre.trim() || !form.correo.includes('@')) return;
    const nuevo: PanelUser = {
      id: `usr-${Date.now()}`,
      nombre: form.nombre.trim(),
      correo: form.correo.trim(),
      cargo: form.cargo.trim() || 'Operaciones del programa',
      rol: form.rol,
      estado: 'Activo',
      ultimoAcceso: 'Pendiente',
    };
    updateState((prev) => ({ ...prev, panelUsers: [nuevo, ...prev.panelUsers] }));
    addAudit('Usuarios y roles', 'Alta usuario', `Creado ${nuevo.nombre} con rol ${ROLE_META[nuevo.rol].label}.`);
    showToast('exito', 'Usuario agregado', nuevo.nombre);
    setModalOpen(false);
    setForm({ nombre: '', correo: '', cargo: '', rol: 'marketing' });
  };

  const toggleEstado = (u: PanelUser) => {
    if (!guardWrite('cambiar el estado del usuario')) return;
    const next = u.estado === 'Activo' ? 'Inactivo' : 'Activo';
    updateState((prev) => ({
      ...prev,
      panelUsers: prev.panelUsers.map((x) => (x.id === u.id ? { ...x, estado: next } : x)),
    }));
    addAudit('Usuarios y roles', next === 'Activo' ? 'Activación' : 'Desactivación', `${u.nombre} pasó a ${next}.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios del panel y matriz de roles"
        meta="Sistema · Solo Administrador"
        description="Administración de cuentas internas y referencia de permisos por rol en los 22 módulos del backoffice."
        actions={
          <button
            type="button"
            onClick={() => {
              if (!guardWrite('crear un usuario del panel')) return;
              setModalOpen(true);
            }}
            className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5" strokeWidth={1.75} />
            <span>Nuevo usuario</span>
          </button>
        }
      />

      {/* Usuarios */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-3">Usuario</th>
                <th className="px-4 py-3">Cargo</th>
                <th className="px-4 py-3">Rol</th>
                <th className="px-4 py-3">Último acceso</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/50">
              {state.panelUsers.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-black">{u.nombre}</p>
                    <p className="text-[12px] text-[#55585E]">{u.correo}</p>
                  </td>
                  <td className="px-4 py-3 text-[#55585E]">{u.cargo}</td>
                  <td className="px-4 py-3 font-bold text-black">{ROLE_META[u.rol].label}</td>
                  <td className="px-4 py-3 tabular-nums text-[#55585E] whitespace-nowrap">{u.ultimoAcceso}</td>
                  <td className="px-4 py-3"><StatusLabel label={u.estado} /></td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleEstado(u)}
                      className="min-h-[36px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white hover:bg-[#F4F5F7] text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Power className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>{u.estado === 'Activo' ? 'Desactivar' : 'Activar'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Matriz de permisos */}
      <section className="bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-[#C7C9C8]/60">
          <h3 className="font-display text-[24px] font-bold text-black">
            Matriz de permisos por módulo
          </h3>
          <p className="text-[13px] text-[#55585E]">
            El rol Solo lectura consulta módulos habilitados sin capacidad de guardar cambios.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr className="bg-[#F4F5F7] border-b border-[#C7C9C8]/60 text-[12px] font-bold text-[#55585E]">
                <th className="px-4 py-2.5">Módulo</th>
                <th className="px-4 py-2.5">Grupo</th>
                {ALL_ROLES.map((r) => (
                  <th key={r} className="px-3 py-2.5 text-center whitespace-nowrap">
                    {ROLE_META[r].label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C7C9C8]/40">
              {NAV_ITEMS.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-2 font-semibold text-black">{item.label}</td>
                  <td className="px-4 py-2 text-[#55585E]">{item.group}</td>
                  {ALL_ROLES.map((r) => {
                    const allowed = item.roles.includes(r);
                    return (
                      <td key={r} className="px-3 py-2 text-center">
                        {allowed ? (
                          <Check className="w-4 h-4 text-[#15803D] mx-auto" strokeWidth={2} aria-label="Permitido" />
                        ) : (
                          <Minus className="w-4 h-4 text-[#C7C9C8] mx-auto" strokeWidth={2} aria-label="Sin acceso" />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nuevo usuario del panel"
        footer={
          <>
            <button type="button" onClick={() => setModalOpen(false)} className="min-h-[44px] px-4 rounded-[8px] border border-[#C7C9C8] bg-white text-[14px] font-semibold cursor-pointer">
              Cancelar
            </button>
            <button type="button" onClick={handleCreate} className="min-h-[44px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold cursor-pointer">
              Crear usuario
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Nombre completo</label>
            <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]" />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-black mb-1">Correo institucional</label>
            <input type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Cargo</label>
              <input value={form.cargo} onChange={(e) => setForm({ ...form, cargo: e.target.value })} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] text-[16px]" />
            </div>
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1">Rol asignado</label>
              <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value as RoleId })} className="w-full min-h-[44px] px-3 rounded-[8px] border border-[#C7C9C8] bg-white text-[15px]">
                {ALL_ROLES.map((r) => (
                  <option key={r} value={r}>{ROLE_META[r].label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
