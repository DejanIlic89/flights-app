import { useState } from "react";
import { loginRequest } from "../../services/authApi";
import { useAuthContext } from "../../context/useAuthContext";
import { useNavigate } from "react-router-dom";
import styles from "./LoginPage.module.css";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuthContext();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email || !password) {
      setError("Email and password are required");
      return;
    }

    setError("");

    try {
      setIsLoading(true);
      const result = await loginRequest({ email, password });

      login(result.token, result.user);

      navigate("/flights");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <h1 className={styles.loginTitle}>Welcome to Perk!</h1>

        {error && <p className={styles.loginError}>{error}</p>}

        <form className={styles.loginForm} onSubmit={handleSubmit}>
          <div className={styles.formField}>
            <label htmlFor="email">Email<span>*</span></label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className={styles.formField}>
            <label htmlFor="password">Password<span>*</span></label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" disabled={isLoading}>
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
