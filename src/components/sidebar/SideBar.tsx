import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import {
  AlertCircle,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  Layers3,
  LogOut,
  Menu,
  ShieldCheck,
  UsersRound,
  X,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../modules/auth/context/AuthContext";
import { logoutRequest } from "../../api/auth.api";

type SidebarItemProps = {
  to: string;
  label: string;
  icon: LucideIcon;
  onNavigate: () => void;
};

const mainLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Proyectos", icon: FolderKanban },
  { to: "/developers", label: "Desarrolladores", icon: UsersRound },
  { to: "/reports", label: "Reportes diarios", icon: ClipboardList },
  { to: "/recommendations", label: "Recomendaciones IA", icon: Sparkles },
  { to: "/incidents", label: "Incidencias", icon: AlertCircle },
];

function SidebarItem({ to, label, icon: Icon, onNavigate }: SidebarItemProps) {
  return (
    <NavLink
      to={to}
      onClick={onNavigate}
      className={({ isActive }) =>
        [
          "group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5",
          "text-sm font-medium transition-colors duration-150",
          isActive
            ? "bg-emerald-50 text-emerald-700"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        ].join(" ")
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={19}
            strokeWidth={isActive ? 2 : 1.8}
            className={isActive ? "text-emerald-600" : "text-slate-400 group-hover:text-slate-600"}
            aria-hidden="true"
          />
          <span className="flex-1">{label}</span>
          {isActive && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar() {
  const { setUser } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await logoutRequest();
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      closeMenu();
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      {/* Barra superior solo para dispositivos móviles */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <Layers3 size={19} strokeWidth={1.9} />
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900">
            DevInsight <span className="text-emerald-600">AI</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú de navegación"
          aria-expanded={menuOpen}
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100"
        >
          <Menu size={22} />
        </button>
      </header>

      {menuOpen && (
        <button
          type="button"
          onClick={closeMenu}
          aria-label="Cerrar menú de navegación"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        aria-label="Menú principal"
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-200",
          "bg-white shadow-xl transition-transform duration-200 lg:translate-x-0 lg:shadow-none",
          menuOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="flex h-24 items-center justify-between border-b border-slate-100 px-5">
          <NavLink to="/dashboard" onClick={closeMenu} className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-200">
              <Layers3 size={22} strokeWidth={1.85} />
            </span>
            <span>
              <span className="block text-[15px] font-bold tracking-tight text-slate-900">
                DevInsight <span className="text-emerald-600">AI</span>
              </span>
              <span className="mt-0.5 block text-[11px] text-slate-400">Gestión de proyectos</span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={closeMenu}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        <nav aria-label="Secciones" className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Espacio de trabajo
          </p>
          {mainLinks.map(({ to, label, icon }) => (
            <SidebarItem key={to} to={to} label={label} icon={icon} onNavigate={closeMenu} />
          ))}
        </nav>

        <div className="space-y-1 border-t border-slate-100 px-3 pb-5 pt-4">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Administración
          </p>
          <SidebarItem to="/admin" label="Panel Admin" icon={ShieldCheck} onNavigate={closeMenu} />

          <div className="pt-2">
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <LogOut size={19} strokeWidth={1.8} aria-hidden="true" />
              {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}