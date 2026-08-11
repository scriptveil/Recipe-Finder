import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login, register } from "./AuthModel";

type AuthMode = "login" | "register";

export function useAuthViewModel() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    setError(null);
    setLoading(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(email, password);
      }
      setPassword("");
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  function toggleMode() {
    setError(null);
    setMode((prev) => (prev === "login" ? "register" : "login"));
  }

  return { email, setEmail, password, setPassword, mode, loading, error, handleSubmit, toggleMode };
}
