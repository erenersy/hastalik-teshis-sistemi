import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../features/auth/AuthProvider";
import { Alert } from "../common/Alert";

export function AppLayout() {
  const { user, logoutUser } = useAuth();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    if (!window.dispatchEvent(new Event("before-logout", { cancelable: true })))
      return;
    setBusy(true);
    try {
      await logoutUser();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "is-open" : ""}`}>
        <Link className="brand" to="/hastalar" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            +
          </span>
          <span>
            Hastalık Teşhis<span className="brand-subtitle">Sistemi</span>
          </span>
        </Link>
        <p className="nav-caption">ÇALIŞMA ALANI</p>
        <nav aria-label="Ana menü">
          <NavLink to="/hastalar" end onClick={() => setOpen(false)}>
            <span aria-hidden="true">▤</span>Hastalar
          </NavLink>
          <NavLink to="/hastalar/yeni" onClick={() => setOpen(false)}>
            <span aria-hidden="true">＋</span>Yeni Hasta
          </NavLink>
        </nav>
        <div className="sidebar-bottom">
          <span className="pill">Doktor hesabı</span>
          <button
            className="button secondary full"
            disabled={busy}
            onClick={logout}
          >
            {busy ? "Çıkış yapılıyor…" : "Çıkış yap"}
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              aria-label="Menüyü aç veya kapat"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              ☰
            </button>
            <span className="muted">Hasta ve muayene yönetimi</span>
          </div>
          <span className="doctor-name">{user.display_name}</span>
        </header>
        <main id="main-content" className="page-content">
          <Alert message={error} />
          <Outlet key={location.pathname} />
        </main>
        <footer className="workspace-footer">
          Hastalık Teşhis Sistemi · Eğitim amaçlı uygulama
        </footer>
      </div>
    </div>
  );
}
