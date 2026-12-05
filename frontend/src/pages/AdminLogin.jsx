import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { adminAPI } from "../services/api";
import AuthShell from "../components/AuthShell";
import { Loader2, ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  async function handleAdminLogin(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please enter email and password");
      return;
    }
    setLoading(true);
    try {
      const response = await adminAPI.login(email.trim(), password);
      login(response.data.token, response.data.admin);
      const from = location.state?.from;
      navigate(from && from.startsWith("/admin") ? from : "/admin");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      subtitle={
        <span className="inline-flex items-center justify-center gap-1.5">
          <ShieldCheck size={12} aria-hidden="true" /> Admin Portal
        </span>
      }
    >
      <form onSubmit={handleAdminLogin} className="space-y-5">
        <div>
          <label
            htmlFor="email"
            className="block text-[10px] font-bold text-white/85 uppercase tracking-widest mb-2"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="admin@nxtwave.in"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
            autoFocus
            className="w-full px-4 py-3 rounded-xl border border-white/30 bg-white/15 text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-teal-300/70 focus:border-transparent transition-all placeholder:text-white/60 disabled:opacity-50"
          />
        </div>
        <div>
          <label
            htmlFor="password"
            className="block text-[10px] font-bold text-white/85 uppercase tracking-widest mb-2"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-3 rounded-xl border border-white/30 bg-white/15 text-white font-semibold text-sm focus:outline-none focus:ring-2 focus:ring-teal-300/70 focus:border-transparent transition-all placeholder:text-white/60 disabled:opacity-50"
          />
        </div>

        {error && (
          <div
            role="alert"
            className="glass-panel rounded-xl px-4 py-3 text-sm font-semibold text-rose-50 border-rose-200/40 bg-rose-500/25"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="anim-press w-full bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm uppercase tracking-widest py-3.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Authenticating...
            </>
          ) : (
            "Access Admin Panel"
          )}
        </button>
      </form>
    </AuthShell>
  );
}
