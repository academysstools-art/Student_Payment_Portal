import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ssoAPI } from "../services/api";
import AuthShell from "../components/AuthShell";
import { Loader2, Clock3 } from "lucide-react";

const TOKEN_PARAM_KEYS = [
  "token",
  "auth_token",
  "authToken",
  "auth_code",
  "authCode",
  "code",
];

// Keep resolved promises for the page lifetime so remounts do not burn a
// one-time Neon token twice.
const pendingTokenExchanges = new Map();

function readSsoParam(location, keys) {
  const searchParams = new URLSearchParams(location.search);
  const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));

  for (const key of keys) {
    const value = searchParams.get(key) || hashParams.get(key);
    if (value) return value;
  }

  return null;
}

function cacheKeyForToken(token) {
  return `sso_exchange_v1:${token.slice(0, 24)}:${token.slice(-24)}`;
}

function readCachedExchange(token) {
  try {
    const raw = sessionStorage.getItem(cacheKeyForToken(token));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.student) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeCachedExchange(token, data) {
  try {
    sessionStorage.setItem(cacheKeyForToken(token), JSON.stringify(data));
  } catch {
    // ignore quota / private mode
  }
}

function exchangeTokenOnce(token) {
  const cached = readCachedExchange(token);
  if (cached) {
    return Promise.resolve({ data: cached });
  }

  const pendingExchange = pendingTokenExchanges.get(token);
  if (pendingExchange) return pendingExchange;

  const exchange = ssoAPI
    .validateToken(token)
    .then((response) => {
      writeCachedExchange(token, response.data);
      return response;
    })
    .catch((error) => {
      pendingTokenExchanges.delete(token);
      throw error;
    });

  pendingTokenExchanges.set(token, exchange);
  return exchange;
}

function goToSsoGate(navigate) {
  navigate({ pathname: "/", search: "", hash: "" }, { replace: true });
}

export default function SSOCallback() {
  const location = useLocation();
  const errorParam = readSsoParam(location, ["error"]);
  const authToken = readSsoParam(location, TOKEN_PARAM_KEYS);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(() => Boolean(authToken) && !errorParam);
  const [notInDataset, setNotInDataset] = useState(false);

  useEffect(() => {
    if (errorParam || !authToken) {
      goToSsoGate(navigate);
      return;
    }

    let cancelled = false;

    async function validateAndLogin() {
      try {
        const response = await exchangeTokenOnce(authToken);
        if (cancelled) return;

        if (!response?.data?.token || !response?.data?.student?.userId) {
          setNotInDataset(true);
          return;
        }

        login(response.data.token, response.data.student);
        navigate("/payments", { replace: true });
      } catch (err) {
        if (cancelled) return;
        const code = err.response?.data?.code;
        const status = err.response?.status;
        if (status === 404 || code === "USER_NOT_IN_DATASET") {
          setNotInDataset(true);
          return;
        }
        goToSsoGate(navigate);
      } finally {
        if (!cancelled) setChecking(false);
      }
    }

    validateAndLogin();
    return () => {
      cancelled = true;
    };
  }, [authToken, errorParam, login, navigate]);

  if (notInDataset) {
    return (
      <AuthShell>
        <div className="glass-notice rounded-2xl px-5 py-5 text-center flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-amber-300/25 border border-amber-100/50 flex items-center justify-center text-amber-50">
            <Clock3 size={18} aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold text-white tracking-wide">
              Pilot access only
            </p>
            <p className="text-sm font-medium text-white/90 leading-relaxed">
              The fee details portal is currently in a pilot phase, but we&apos;ll
              notify you as soon as it&apos;s ready for you — thank you for your
              patience!
            </p>
          </div>
        </div>
      </AuthShell>
    );
  }

  if (!checking) {
    return null;
  }

  return (
    <div className="auth-scene min-h-screen flex items-center justify-center px-4 anim-fade-in">
      <div
        className="glass-card rounded-[24px] px-8 py-10 w-full max-w-sm text-center anim-scale-in"
        role="status"
        aria-live="polite"
      >
        <Loader2 className="w-10 h-10 animate-spin mx-auto mb-4 text-teal-100" aria-hidden="true" />
        <p className="font-semibold text-sm tracking-wide uppercase text-white">
          Verifying your identity...
        </p>
        <p className="mt-2 text-xs text-white/80 font-medium leading-relaxed">
          Validating SSO token and loading payment details
        </p>
      </div>
    </div>
  );
}
