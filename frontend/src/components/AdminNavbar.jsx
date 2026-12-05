import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import { LogOut } from "lucide-react";

export default function AdminNavbar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <nav className="sticky top-0 z-50 bg-[#0B1F33] px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3 min-w-0">
          <div className="rounded-lg bg-white px-2 py-1 shrink-0">
            <BrandLogo
              variant="full"
              className="h-7 w-auto object-contain"
            />
          </div>
          <span className="text-slate-600 font-thin hidden sm:inline">|</span>
          <span className="text-teal-300 font-bold text-[10px] tracking-widest uppercase">
            Admin Panel
          </span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="anim-press flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/15 text-slate-200 rounded-lg font-bold text-[10px] uppercase tracking-widest cursor-pointer"
        >
          <LogOut size={12} aria-hidden="true" /> Logout
        </button>
      </div>
    </nav>
  );
}
