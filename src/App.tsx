import { useEffect, useState } from "react";
import TaskApp from "./TaskApp";

type User = { id: number; email: string };

function AuthScreen({ onLoggedIn }: { onLoggedIn: (u: User) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);

    try {
      const endpoint =
        mode === "login"
          ? "http://localhost:8000/api/auth/login"
          : "http://localhost:8000/api/auth/register";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErr(data?.error ?? "Something went wrong");
        return;
      }

      const user = data.user as User;
      localStorage.setItem("user", JSON.stringify(user));
      onLoggedIn(user);
    } catch {
      setErr("Backend not reachable. Is Deno running on :8000?");
    } finally {
      setLoading(false);
    }
  }

  return (
  <div className="authPage">
    <div className="authCard">
      <h2 className="authTitle">{mode === "login" ? "Welcome back" : "Create account"}</h2>
      <p className="authSubtitle">
        {mode === "login" ? "Log in to manage your tasks." : "Register to start using the task manager."}
      </p>

      <form onSubmit={submit} className="authForm">
        <label className="authLabel">
          Email
          <input
            className="authInput"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>

        <label className="authLabel">
          Password
          <input
            className="authInput"
            placeholder="Min 6 characters"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
          />
        </label>

        {err && <div className="authError">{err}</div>}

        <button className="authPrimary" disabled={loading}>
          {loading ? "Please wait…" : mode === "login" ? "Login" : "Create account"}
        </button>
      </form>

      <button
        type="button"
        className="authLink"
        onClick={() => setMode(mode === "login" ? "register" : "login")}
      >
        {mode === "login" ? "Need an account? Register" : "Already have an account? Login"}
      </button>
    </div>
  </div>
);
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("user");
    if (saved) setUser(JSON.parse(saved));
  }, []);

  async function logout() {
    await fetch("http://localhost:8000/api/auth/logout", { method: "POST" }).catch(() => {});
    localStorage.removeItem("user");
    setUser(null);
  }

  if (!user) return <AuthScreen onLoggedIn={setUser} />;

  return (
    <div>
      <div style={{ display: "flex", gap: 12, alignItems: "center", padding: 12 }}>
        <div>
          Logged in as <b>{user.email}</b>
        </div>
        <button onClick={logout}>Logout</button>
      </div>

      <TaskApp />
    </div>
  );
}
