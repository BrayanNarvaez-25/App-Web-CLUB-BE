import { ArrowRight, Award, BarChart3, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { BRAND_LOGOS, ROLE_META } from '../../constants';
import { RoleId } from '../../types';

interface LoginScreenProps {
  onLogin: (role: RoleId) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<RoleId>('administrador');
  const [correo, setCorreo] = useState(ROLE_META.administrador.correoDemo);
  const [clave, setClave] = useState('••••••••••••');
  const [error, setError] = useState('');

  const handleRoleSelect = (r: RoleId) => {
    setSelectedRole(r);
    setCorreo(ROLE_META[r].correoDemo);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo.trim() || !clave.trim()) {
      setError('Ingresa tu correo institucional y contraseña para continuar.');
      return;
    }
    onLogin(selectedRole);
  };

  return (
    <div className="min-h-screen w-full bg-[#F4F5F7] flex flex-col lg:flex-row">
      {/* Panel izquierdo rojo de marca */}
      <section className="relative bg-[#E30613] text-white lg:w-[46%] xl:w-[44%] flex flex-col justify-between p-8 sm:p-12 overflow-hidden be-stripe-pattern-light shrink-0">
        <div className="relative z-10">
          {/* Desktop: logo cuadrado oficial */}
          <div className="hidden lg:block mb-8">
            <img
              src={BRAND_LOGOS.cuadrado}
              alt="Baterías Ecuador"
              className="w-40 h-auto object-contain rounded-[10px]"
            />
          </div>
          {/* Móvil / Tablet: logo horizontal oficial */}
          <div className="lg:hidden mb-6">
            <img
              src={BRAND_LOGOS.horizontalColor}
              alt="Baterías Ecuador"
              className="h-14 w-auto object-contain"
            />
          </div>

          <p className="font-extrabold text-[18px] sm:text-[22px] tracking-tight text-white/95 mb-2">
            La potencia del Ecuador
          </p>
          <h1 className="font-display text-[36px] sm:text-[44px] leading-[1.02] font-extrabold text-white max-w-md">
            Backoffice Club de la Energía
          </h1>
          <p className="text-[16px] text-white/95 mt-4 max-w-md leading-relaxed">
            Administración integral de participantes, garantías, puntos, aceleradores, catálogo de premios y reportes comerciales.
          </p>
        </div>

        <div className="relative z-10 mt-10 pt-8 border-t border-white/25 grid grid-cols-1 gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#FDB71A] text-black flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-sans text-[16px] font-bold text-white leading-snug">
                Control total de puntos y reglas
              </h2>
              <p className="text-[14px] text-white/90 mt-0.5">
                Ajusta factores por línea de batería, categorías y aceleradores en tiempo real.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#FDB71A] text-black flex items-center justify-center shrink-0">
              <BarChart3 className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-sans text-[16px] font-bold text-white leading-snug">
                Metas y analítica comercial
              </h2>
              <p className="text-[14px] text-white/90 mt-0.5">
                Seguimiento de activaciones, viajes anuales y comportamiento de canje.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-[8px] bg-[#FDB71A] text-black flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-sans text-[16px] font-bold text-white leading-snug">
                Roles y auditoría completa
              </h2>
              <p className="text-[14px] text-white/90 mt-0.5">
                Permisos diferenciados por perfil y registro histórico de cada cambio.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Panel derecho: formulario de ingreso */}
      <section className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14 be-stripe-pattern">
        <div className="w-full max-w-md bg-white rounded-[14px] border border-[#C7C9C8]/70 shadow-sm p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-[13px] font-semibold text-[#55585E]">Acceso interno · Entorno de demostración</p>
            <h2 className="font-display text-[32px] font-extrabold text-black leading-tight mt-1">
              Iniciar sesión
            </h2>
            <p className="text-[14px] text-[#55585E] mt-1">
              Selecciona un rol de prueba o ingresa con las credenciales precargadas.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[13px] font-semibold text-black mb-1.5">
                Rol de demostración
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(ROLE_META) as RoleId[]).map((r) => {
                  const active = selectedRole === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleRoleSelect(r)}
                      className={`min-h-[44px] px-3 rounded-[8px] border text-[14px] font-semibold transition-colors cursor-pointer text-left ${
                        active
                          ? 'bg-black text-white border-black'
                          : 'bg-white text-black border-[#C7C9C8] hover:bg-[#F4F5F7]'
                      }`}
                    >
                      {ROLE_META[r].label}
                    </button>
                  );
                })}
              </div>
              <p className="text-[12px] text-[#55585E] mt-2 leading-snug">
                {ROLE_META[selectedRole].description}
              </p>
            </div>

            <div>
              <label htmlFor="login-email" className="block text-[13px] font-semibold text-black mb-1">
                Correo institucional
              </label>
              <input
                id="login-email"
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px] text-black focus:border-black"
                placeholder="usuario@baterias-demo.ec"
              />
            </div>

            <div>
              <label htmlFor="login-pass" className="block text-[13px] font-semibold text-black mb-1">
                Contraseña
              </label>
              <input
                id="login-pass"
                type="password"
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-[8px] border border-[#C7C9C8] bg-white text-[16px] text-black focus:border-black"
              />
            </div>

            {error && (
              <p role="alert" className="text-[13px] font-semibold text-[#B91C1C]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] px-5 rounded-[8px] bg-[#E30613] hover:bg-[#BC0510] text-white text-[16px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Ingresar al panel</span>
              <ArrowRight className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </form>

          <p className="text-[12px] text-[#55585E] mt-6 pt-4 border-t border-[#C7C9C8]/60 text-center">
            Prototipo sin backend · Todos los datos mostrados son ficticios.
          </p>
        </div>
      </section>
    </div>
  );
}
