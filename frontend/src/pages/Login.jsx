import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";
import AuthShell from "../components/AuthShell";
import { Loader2, ExternalLink } from "lucide-react";

const SSO_LOGIN_URL = "/api/sso/login";
const DIRECT_LOGIN_ENABLED =
  import.meta.env.VITE_ALLOW_DIRECT_USER_ID_LOGIN === "true";

export default function Login() {
  const [userId, setUserId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleStudentLogin(e) {
    e.preventDefault();
    setError("");
    if (!userId.trim()) {
      setError("Please enter your User ID");
      return;
    }
    setLoading(true);
    try {
      const response = await authAPI.login(userId.trim());
      login(response.data.token, response.data.student);
      navigate("/payments");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      {!DIRECT_LOGIN_ENABLED && (
        <div className="flex flex-col gap-4">
          <a
            href={SSO_LOGIN_URL}
            className="anim-press w-full inline-flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-500 text-white text-sm font-bold no-underline px-5 py-3.5 rounded-xl shadow-lg shadow-teal-950/25"
          >
            <ExternalLink size={15} aria-hidden="true" />
            Login with NxtWave Account
          </a>
          <p className="text-center text-xs text-white/80 font-medium leading-relaxed">
            Sign in with your NxtWave account to view fee details.
          </p>
        </div>
      )}

      {DIRECT_LOGIN_ENABLED && (
        <>
          {SSO_LOGIN_URL && (
            <div className="mb-4">
              <a
                href={SSO_LOGIN_URL}
                className="anim-press w-full bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm uppercase tracking-widest py-3.5 rounded-xl flex items-center justify-center gap-2 no-underline shadow-lg shadow-teal-950/25"
              >
                <ExternalLink size={16} aria-hidden="true" />
                Login with NxtWave Account
              </a>
              <div className="flex items-center gap-3 my-4">
                <div className="flex-1 h-px bg-white/25" />
                <span className="text-[10px] font-bold text-white/70 uppercase tracking-widest">
                  or
                </span>
                <div className="flex-1 h-px bg-white/25" />
              </div>
            </div>
          )}

          <form onSubmit={handleStudentLogin} className="space-y-5">
            <div>
              <label
                htmlFor="userId"
                className="block text-[10px] font-bold text-white/85 uppercase tracking-widest mb-2"
              >
                User ID
              </label>
              <input
                id="userId"
                type="text"
                placeholder="e.g. NXW-2025-STU001"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                disabled={loading}
                autoFocus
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
              className="anim-press w-full bg-white/95 hover:bg-white text-[#0B1F33] font-bold text-sm uppercase tracking-widest py-3.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />{" "}
                  Verifying...
                </>
              ) : (
                "View Payment Status"
              )}
            </button>
          </form>
        </>
      )}
    </AuthShell>
  );
}
