import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "./AuthProvider";
import { FormField } from "../../components/forms/FormField";
import { Alert } from "../../components/common/Alert";

export function LoginPage() {
  const { user, loading, loginUser, error: sessionError } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (loading)
    return (
      <p className="page-loading" role="status">
        Oturum kontrol ediliyor…
      </p>
    );
  if (user) return <Navigate to="/hastalar" replace />;
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await loginUser(form);
      setForm({ username: "", password: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="login-shell">
      <section className="login-intro">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            +
          </span>
          <span>Hastalık Teşhis Sistemi</span>
        </div>
        <div>
          <p className="eyebrow">HASTA VE MUAYENE YÖNETİMİ</p>
          <h1>
            Her başvuru,
            <br />
            kendi kaydında.
          </h1>
          <p>
            Hasta bilgilerine ve muayene geçmişine tek bir çalışma alanından
            ulaşın.
          </p>
        </div>
        <p className="login-footnote">İnternet Programlama · Eren Ersoy</p>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <span className="pill">Doktor hesabı</span>
          <h2>Çalışma alanınıza giriş yapın</h2>
          <p className="muted">
            Devam etmek için kullanıcı bilgilerinizi girin.
          </p>
          <Alert message={error || sessionError} />
          <form onSubmit={submit}>
            <FormField
              label="Kullanıcı adı"
              name="username"
              value={form.username}
              autoComplete="username"
              required
              maxLength={80}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />
            <FormField
              label="Parola"
              name="password"
              type="password"
              value={form.password}
              autoComplete="current-password"
              required
              maxLength={256}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            <button className="button primary full" disabled={busy}>
              {busy ? "Giriş yapılıyor…" : "Giriş yap"}
            </button>
          </form>
          <p className="login-note">
            Bu alan doktor kullanımına ayrılmıştır. Hasta hesabı oluşturulmaz.
          </p>
        </div>
      </section>
    </main>
  );
}
