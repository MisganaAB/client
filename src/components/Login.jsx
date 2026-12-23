import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getRoleHome } from "../utils/roleRoutes";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login, user, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) navigate(getRoleHome(user.role), { replace: true });
  }, [loading, navigate, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await login(email, password);
      navigate(getRoleHome(response.data.employee.role), { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-form-container">
      <form id="login-form" onSubmit={handleSubmit}>
        <h3 className="login-title">Login</h3>
        <input
          id="login-name"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          id="login-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        {error && <div className="error">{error}</div>}
        <button className="login-submit-btn" type="submit">Login</button>
      </form>
    </div>
  );
}
