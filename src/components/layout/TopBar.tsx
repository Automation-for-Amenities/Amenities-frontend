import { Button } from "@/components/ui/button";
import { Menu, Home } from "lucide-react";
import { useStore } from "@/hooks/useStore";

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const { setActiveSection } = useStore();
  return (
    <header className="sticky top-0 z-30 bg-navy/90 backdrop-blur-xl border-b border-gold/25">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onMenuClick} className="md:hidden text-gold-light"><Menu className="w-5 h-5" /></Button>
          <div>
            <div className="text-[10px] text-gold font-extrabold tracking-widest">CAMPUS AMENITIES SYSTEM</div>
            <h2 className="text-base md:text-lg font-bold text-white">Automation for Amenities</h2>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={() => setActiveSection("dashboard")} className="border-gold/30 text-gold-light hover:bg-gold/10">
          <Home className="w-4 h-4 mr-2" /> Dashboard
        </Button>
      </div>
    </header>
  );
}
