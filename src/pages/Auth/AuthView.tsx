import { useAuthViewModel } from "./useAuthViewModel";
import "./Auth.css";

export default function AuthView() {
  const { email, setEmail, password, setPassword, mode, loading, error, handleSubmit, toggleMode } =
    useAuthViewModel();

  return (
    <div className="auth-view">
      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <h1>{mode === "login" ? "Login" : "Create Account"}</h1>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Please wait…" : mode === "login" ? "Login" : "Create Account"}
        </button>

        <button type="button" className="auth-toggle" onClick={toggleMode}>
          {mode === "login" ? "Need an account? Register" : "Already have an account? Login"}
        </button>
      </form>
    </div>
  );
}
