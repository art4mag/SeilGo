import { createContext, useContext, useState, ReactNode } from "react";

type Marketplace = "WB" | "OZON" | "YM" | null;

interface AppContextType {
  companyId: string;
  setCompanyId: (id: string) => void;
  marketplace: Marketplace;
  setMarketplace: (mp: Marketplace) => void;
  period: { from: string; to: string };
  setPeriod: (p: { from: string; to: string }) => void;
}

const AppContext = createContext<AppContextType | null>(null);

function defaultPeriod() {
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - 30);
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [companyId, setCompanyIdState] = useState(() => localStorage.getItem("companyId") || "");
  const [marketplace, setMarketplace] = useState<Marketplace>(null);
  const [period, setPeriod] = useState(defaultPeriod);

  const setCompanyId = (id: string) => {
    localStorage.setItem("companyId", id);
    setCompanyIdState(id);
  };

  return (
    <AppContext.Provider
      value={{ companyId, setCompanyId, marketplace, setMarketplace, period, setPeriod }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppContext must be used within AppProvider");
  return ctx;
}
