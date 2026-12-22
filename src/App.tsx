import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useStore } from "@/hooks/useStore";
import { AmbientBackdrop } from "@/components/layout/AmbientBackdrop";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { LoginPage } from "@/components/auth/LoginPage";
import { DashboardHome } from "@/components/features/DashboardHome";
import { PrintOrder } from "@/components/features/PrintOrder";
import { QrCollectionPass } from "@/components/features/QrCollectionPass";
import { StatusRoute } from "@/routes/StatusRoute";
import { useState } from "react";
import { Orders } from "./components/features/Orders";
import { Feedback } from "./components/features/Feedback";

function DashboardShell() {
  const { activeSection, user } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user && activeSection === "auth") {
    return <LoginPage />;
  }
  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 md:p-8 max-w-[1500px] w-full mx-auto">
          {activeSection === "dashboard" && <DashboardHome />}
          {activeSection === "orders" && <Orders />}
          {activeSection === "print" && <PrintOrder />}
          {activeSection === "qr" && <QrCollectionPass />}
          {activeSection === "feedback" && <Feedback />}
          {/* other feature sections ... */}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AmbientBackdrop />
      <Routes>
        {/* Public status page — no auth, no sidebar, works on shared links */}
        <Route path="/status/:statusToken" element={<StatusRoute />} />
        {/* Everything else lives inside the dashboard shell */}
        <Route path="/*" element={<DashboardShell />} />
      </Routes>
    </BrowserRouter>
  );
}
