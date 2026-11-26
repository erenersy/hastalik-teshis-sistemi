import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authService } from "../../services/authService";
import { setCsrfToken } from "../../services/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const accept = useCallback((data) => {
    setCsrfToken(data.csrf_token);
    setUser(data.user);
    setError("");
  }, []);
  const checkSession = useCallback(
    async (background = false) => {
      if (!background) setLoading(true);
      try {
        accept(await authService.getSession());
      } catch (err) {
        setUser(null);
        setCsrfToken(null);
        setError(err.status === 401 ? "" : err.message);
      } finally {
        setLoading(false);
      }
    },
    [accept],
  );
  useEffect(() => {
    checkSession();
  }, [checkSession]);
  useEffect(() => {
    const expired = () => {
      setUser(null);
      setCsrfToken(null);
      setError(
        "Oturumunuz sona erdi. Yeniden giriş yapın. Kaydedilmemiş bilgiler kaybolmuş olabilir.",
      );
    };
    const visible = () => {
      if (document.visibilityState === "visible") checkSession(true);
    };
    window.addEventListener("session-expired", expired);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.removeEventListener("session-expired", expired);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [checkSession]);
  async function loginUser(data) {
    accept(await authService.loginUser(data));
  }
  async function logoutUser() {
    try {
      await authService.logoutUser();
    } catch (err) {
      if (err.status !== 401) throw err;
    }
    setCsrfToken(null);
    setUser(null);
    setError("");
  }
  return (
    <AuthContext.Provider
      value={{ user, loading, error, loginUser, logoutUser, checkSession }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth() {
  return useContext(AuthContext);
}
