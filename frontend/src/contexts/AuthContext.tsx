import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authApi, TokenStorage, userApi, type ApiUser } from "@/services/api";

interface AuthContextType {
  user: ApiUser | null;
  loading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updateRole: (role: string) => Promise<{ error: Error | null }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const token = TokenStorage.getAccess();
      if (!token) { setLoading(false); return; }
      try {
        const { data } = await userApi.getMe();
        setUser(data.data);
      } catch {
        TokenStorage.clear();
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    try {
      const { data } = await authApi.login(email, password);
      // Response envelope: { success, data: { access, refresh, user }, message, errors }
      TokenStorage.setTokens(data.data.access, data.data.refresh);
      setUser(data.data.user);
      return { error: null };
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string; detail?: string } } })?.response?.data?.message
        ?? (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
        ?? "Login failed.";
      return { error: new Error(msg) };
    }
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string, fullName: string) => {
    try {
      const { data } = await authApi.register(email, password, fullName);
      TokenStorage.setTokens(data.data.access, data.data.refresh);
      setUser(data.data.user);
      return { error: null };
    } catch (err: unknown) {
      const errData = (err as { response?: { data?: { errors?: { email?: string[] } } } })?.response?.data?.errors;
      const msg = errData?.email?.[0] ?? "Registration failed. Please try again.";
      return { error: new Error(msg) };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const refresh = TokenStorage.getRefresh();
      if (refresh) await authApi.logout(refresh);
    } catch { /* ignore */ } finally {
      TokenStorage.clear();
      setUser(null);
    }
  }, []);

  const updateRole = useCallback(async (role: string) => {
    try {
      const { data } = await userApi.updateMe({ role } as never);
      setUser(data.data);
      return { error: null };
    } catch {
      return { error: new Error("Failed to update role.") };
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await userApi.getMe();
      setUser(data.data);
    } catch { /* ignore */ }
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, signInWithEmail, signUpWithEmail, signOut, updateRole, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
