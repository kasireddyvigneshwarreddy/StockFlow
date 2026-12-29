
import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import AuthPage from "./components/AuthPage";
import { expireSessionIfActive } from "./utils/session";
import "./App.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("stockflow-token"));
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function verifySession() {
      if (!token) {
        if (active) setCheckingSession(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error("Session expired");
        }

        if (active) setUser(result.data);
      } catch {
        expireSessionIfActive(active, localStorage, () => {
          setToken(null);
          setUser(null);
        });
      } finally {
        if (active) setCheckingSession(false);
      }
    }

    verifySession();

    return () => {
      active = false;
      controller.abort();
    };
  }, [token]);

  function handleLogin(authToken, authUser) {
    localStorage.setItem("stockflow-token", authToken);
    setToken(authToken);
    setUser(authUser);
  }

  function handleLogout() {
    localStorage.removeItem("stockflow-token");
    setToken(null);
    setUser(null);
  }

  if (checkingSession) {
    return (
      <div className="auth-loading">
        <h2>StockFlow</h2>
        <p>Checking your session...</p>
      </div>
    );
  }

  if (!token || !user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <Sidebar />

      <main className="main-content">
        <div className="auth-user-bar">
          <div>
            <strong>{user.name}</strong>
            <span>{user.role}</span>
          </div>

          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <Header />
        <Dashboard />
      </main>
    </div>
  );
}

export default App;
