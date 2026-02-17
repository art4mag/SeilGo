import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./lib/auth";
import { AppProvider } from "./lib/context";

// Layouts
import { AppLayout } from "./layouts/AppLayout";
import { AuthLayout } from "./layouts/AuthLayout";

// Landing
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Features } from "./components/Features";
import { HowItWorks } from "./components/HowItWorks";
import { Pricing } from "./components/Pricing";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { useTheme } from "./hooks/useTheme";

// Pages
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Products } from "./pages/Products";
import { ProductDetail } from "./pages/ProductDetail";
import { Orders } from "./pages/Orders";
import { Finance } from "./pages/Finance";
import { Warehouse } from "./pages/Warehouse";
import { SalesPlan } from "./pages/SalesPlan";
import { Sandbox } from "./pages/Sandbox";
import { Kanban } from "./pages/Kanban";
import { Notifications } from "./pages/Notifications";
import { Connections } from "./pages/Connections";
import { Settings } from "./pages/Settings";
import { Owner } from "./pages/Owner";

function Landing() {
  const { theme, toggle } = useTheme();
  return (
    <div className="min-h-screen">
      <Header theme={theme} onToggleTheme={toggle} />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppProvider>
          <Routes>
            {/* Лендинг */}
            <Route path="/" element={<Landing />} />

            {/* Авторизация */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
            </Route>

            {/* Приложение (защищённые маршруты) */}
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/connections" element={<Connections />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:id" element={<ProductDetail />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/finance" element={<Finance />} />
              <Route path="/warehouse" element={<Warehouse />} />
              <Route path="/plan" element={<SalesPlan />} />
              <Route path="/sandbox" element={<Sandbox />} />
              <Route path="/kanban" element={<Kanban />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/owner" element={<Owner />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
