import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Loader2, Shield } from "lucide-react";

import * as authApi from "../api/authApi";
import { useAuthStore } from "../store/authStore";

const pageStyle = {
  minHeight: "100vh",
  height: "100%",
  maxHeight: "100vh",
  overflowY: "auto",
  background: "#0a1628",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "1.25rem",
  boxSizing: "border-box",
};

const cardStyle = {
  width: "100%",
  maxWidth: "26rem",
  background: "#fff",
  borderRadius: "12px",
  boxShadow: "0 12px 40px rgba(0, 0, 0, 0.35)",
  padding: "2rem 1.75rem",
  boxSizing: "border-box",
};

const titleStyle = {
  margin: "0.5rem 0 0",
  fontSize: "clamp(1.35rem, 4vw, 1.6rem)",
  fontWeight: 700,
  color: "#0a1628",
  textAlign: "center",
};

const subtitleStyle = {
  margin: "0.35rem 0 0",
  fontSize: "0.9rem",
  color: "#5c6578",
  textAlign: "center",
};

const labelStyle = {
  display: "block",
  fontSize: "0.8rem",
  fontWeight: 600,
  color: "#0a1628",
  marginBottom: "0.35rem",
};

const inputStyle = {
  width: "100%",
  padding: "0.65rem 0.75rem",
  fontSize: "1rem",
  borderRadius: "8px",
  border: "1px solid #c5cad6",
  boxSizing: "border-box",
};

const buttonStyle = {
  width: "100%",
  marginTop: "0.25rem",
  padding: "0.75rem 1rem",
  fontSize: "1rem",
  fontWeight: 600,
  color: "#fff",
  background: "#0a1628",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.5rem",
};

const errorStyle = {
  marginTop: "0.85rem",
  fontSize: "0.875rem",
  color: "#c62828",
  textAlign: "center",
};

export default function LoginPage() {
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const login = useAuthStore((s) => s.login);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { access_token, officer } = await authApi.login(username, password);
      localStorage.setItem("patrol_token", access_token);
      login(officer, access_token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      const detail = err.response?.data?.detail;
      const message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((d) => d.msg || d).join(", ")
            : "Login failed. Check your credentials.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.35rem",
            marginBottom: "1.5rem",
          }}
        >
          <Shield
            size={40}
            strokeWidth={1.75}
            color="#0a1628"
            aria-hidden
          />
          <h1 style={titleStyle}>Election Patrol</h1>
          <p style={subtitleStyle}>Control Room Access</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div style={{ marginBottom: "1rem" }}>
            <label htmlFor="patrol-username" style={labelStyle}>
              Username
            </label>
            <input
              id="patrol-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              disabled={loading}
              required
            />
          </div>
          <div style={{ marginBottom: "1.25rem" }}>
            <label htmlFor="patrol-password" style={labelStyle}>
              Password
            </label>
            <input
              id="patrol-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              disabled={loading}
              required
            />
          </div>
          <button
            type="submit"
            style={{
              ...buttonStyle,
              opacity: loading ? 0.85 : 1,
              cursor: loading ? "wait" : "pointer",
            }}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2
                  size={20}
                  aria-hidden
                  style={{ animation: "patrol-spin 0.8s linear infinite" }}
                />
                Signing in…
              </>
            ) : (
              "Login"
            )}
          </button>
        </form>

        {error ? <p style={errorStyle}>{error}</p> : null}
      </div>
      <style>{`
        @keyframes patrol-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
