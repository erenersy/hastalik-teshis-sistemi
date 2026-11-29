import { createBrowserRouter, Navigate, Outlet, Link } from "react-router-dom";
import { AuthProvider, useAuth } from "../features/auth/AuthProvider";
import { LoginPage } from "../features/auth/LoginPage";
import { AppLayout } from "../components/layout/AppLayout";
import { PatientListPage } from "../features/patients/PatientListPage";
import { PatientFormPage } from "../features/patients/PatientFormPage";
import { PatientDetailPage } from "../features/patients/PatientDetailPage";
import { ExaminationFormPage } from "../features/examinations/ExaminationFormPage";
import { ExaminationDetailPage } from "../features/examinations/ExaminationDetailPage";

function Root() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}
function Protected() {
  const { user, loading, error, checkSession } = useAuth();
  if (loading)
    return (
      <p className="page-loading" role="status">
        Oturum kontrol ediliyor…
      </p>
    );
  if (!user && error && !error.startsWith("Oturumunuz"))
    return (
      <main className="page-loading">
        <p role="alert">{error}</p>
        <button className="button primary" onClick={checkSession}>
          Yeniden dene
        </button>
      </main>
    );
  return user ? <AppLayout key={user.id} /> : <Navigate to="/giris" replace />;
}
function NotFound() {
  return (
    <main className="page-loading">
      <h1>Sayfa bulunamadı</h1>
      <Link to="/hastalar">Hasta listesine dön</Link>
    </main>
  );
}
export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: "/giris", element: <LoginPage /> },
      {
        element: <Protected />,
        children: [
          { path: "/hastalar", element: <PatientListPage /> },
          { path: "/hastalar/yeni", element: <PatientFormPage /> },
          { path: "/hastalar/:hastaId", element: <PatientDetailPage /> },
          { path: "/hastalar/:hastaId/duzenle", element: <PatientFormPage /> },
          {
  path: "/hastalar/:hastaId/muayeneler/yeni",
  element: <ExaminationFormPage />,
},
{
  path: "/hastalar/:hastaId/muayeneler/:muayeneId",
  element: <ExaminationDetailPage />,
},
        ],
      },
      { path: "/", element: <Navigate to="/hastalar" replace /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
