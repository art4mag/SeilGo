import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { api } from "./api";

interface Account {
  id: string;
  email: string;
  displayName: string | null;
  phone: string | null;
  isOwner: boolean;
  status: string;
  companyRoles?: Array<{
    role: string;
    company: { id: string; title: string; inn: string | null; currency: string; isActive: boolean };
  }>;
}

interface AuthContextType {
  account: Account | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    api<{ account: Account }>("/auth/me")
      .then((res) => {
        setAccount(res.account);
        // Устанавливаем первую компанию по умолчанию
        if (res.account.companyRoles?.[0] && !localStorage.getItem("companyId")) {
          localStorage.setItem("companyId", res.account.companyRoles[0].company.id);
        }
      })
      .catch(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("companyId");
        setToken(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api<{ token: string; account: Account }>("/auth/login", {
      method: "POST",
      body: { email, password },
    });
    localStorage.setItem("token", res.token);
    setToken(res.token);
    setAccount(res.account);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("companyId");
    setToken(null);
    setAccount(null);
  };

  return (
    <AuthContext.Provider value={{ account, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
