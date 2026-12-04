import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Code2,
  FolderKanban,
  GitBranch,
  Link2,
  LogOut,
  Menu,
  X,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../modules/auth/context/AuthContext";
import { logoutRequest } from "../../api/auth.api";

export default function SideBarDev() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [githubError, setGithubError] = useState("");

  useEffect(() => {
    if (!mobileOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [mobileOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);

    try {
      await logoutRequest();
    } catch (error) {
      console.error("Error al cerrar sesión en el servidor:", error);
    } finally {
      localStorage.removeItem("token");
      setUser(null);
      setMobileOpen(false);
      navigate("/login", { replace: true });
      setLoggingOut(false);
    }
  };

  const connectGithub = () => {
    setGithubError("");

    const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID?.trim();
    if (!clientId) {
      setGithubError("Configura VITE_GITHUB_CLIENT_ID para conectar GitHub.");
      return;
    }

    try {
      const redirectUri =
        import.meta.env.VITE_GITHUB_REDIRECT_URI?.trim() ||
        new URL("/github/callback", window.location.origin).toString();

      // El callback debe comparar el parámetro state con este valor guardado.
      const stateBytes = new Uint8Array(24);
      window.crypto.getRandomValues(stateBytes);
      const state = Array.from(stateBytes, (byte) =>
        byte.toString(16).padStart(2, "0"),
      ).join("");
      sessionStorage.setItem("github_oauth_state", state);

      const authorizationUrl = new URL(
        "https://github.com/login/oauth/authorize",
      );
      authorizationUrl.search = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        scope: "read:user user:email",
        state,
      }).toString();

      window.location.assign(authorizationUrl.toString());
    } catch (error) {
      console.error("Error al iniciar la conexión con GitHub:", error);
      setGithubError("No se pudo iniciar la conexión con GitHub.");
    }
  };

  return (
    <>
      {/* Acceso al menú en pantallas pequeñas. */}
      {!mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Abrir menú del desarrollador"
          aria-controls="developer-sidebar"
          aria-expanded={false}
          className="fixed left-4 top-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 lg:hidden"
        >
          <Menu size={21} strokeWidth={1.8} />
        </button>
      )}

      {mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Cerrar menú"
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
        />
      )}

      <aside
        id="developer-sidebar"
        aria-label="Panel de navegación del desarrollador"
        className={`fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-slate-200 bg-white shadow-xl shadow-slate-900/5 transition-transform duration-200 ease-out lg:translate-x-0 lg:shadow-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Marca */}
        <div className="flex min-h-24 items-center justify-between gap-2 border-b border-slate-100 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-100">
              <Code2 size={22} strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold tracking-tight text-slate-900">
                DevInsight <span className="text-emerald-600">AI</span>
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Developer workspace
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Cerrar navegación"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navegación */}
        <nav
          className="flex flex-1 flex-col px-3 py-5"
          aria-label="Navegación principal"
        >
          <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[0.17em] text-slate-400">
            Espacio de trabajo
          </p>

          <NavLink
            to="/projectsDeveloper"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <FolderKanban
                  size={19}
                  strokeWidth={1.9}
                  className={
                    isActive
                      ? "text-emerald-600"
                      : "text-slate-400 group-hover:text-emerald-600"
                  }
                  aria-hidden="true"
                />
                <span className="flex-1">Mis proyectos</span>
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                )}
              </>
            )}
          </NavLink>

          <NavLink
            to="/recommendationsDeveloper"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors ${
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Sparkles
                  size={19}
                  strokeWidth={1.9}
                  className={
                    isActive
                      ? "text-emerald-600"
                      : "text-slate-400 group-hover:text-emerald-600"
                  }
                  aria-hidden="true"
                />
                <span className="flex-1">Recomendaciones IA</span>
                {isActive && (
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                )}
              </>
            )}
          </NavLink>

          {/* Herramientas */}
          <div className="mt-auto space-y-3 pt-6">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-700 ring-1 ring-slate-200">
                  <GitBranch size={17} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Integración GitHub
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Vincula tu cuenta
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={connectGithub}
                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
              >
                <span className="inline-flex items-center gap-2">
                  <Link2 size={15} aria-hidden="true" /> Conectar GitHub
                </span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
              {githubError && (
                <p
                  role="alert"
                  className="mt-2 text-xs leading-relaxed text-rose-600"
                >
                  {githubError}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut size={19} strokeWidth={1.9} aria-hidden="true" />
              {loggingOut ? "Cerrando sesión..." : "Cerrar sesión"}
            </button>
          </div>
        </nav>

        <div className="border-t border-slate-100 px-6 py-4">
          <p className="text-[11px] font-medium text-slate-400">
            DevInsight AI <span className="px-1">·</span> Developer Panel
          </p>
        </div>
      </aside>
    </>
  );
}
