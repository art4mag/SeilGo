import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Features } from "./components/Features";
import { HowItWorks } from "./components/HowItWorks";
import { Pricing } from "./components/Pricing";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { useTheme } from "./hooks/useTheme";

export function App() {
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
