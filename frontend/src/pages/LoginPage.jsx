import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";
import Input from "../components/common/Input";
import { clearAuthError, loginUser } from "../features/auth/authSlice";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await dispatch(loginUser(form)).unwrap();
      navigate("/dashboard", { replace: true });
    } catch (submitError) {
      // Errors are managed in Redux state for UI display.
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Login</h1>
        <p className="auth-subtitle">Sign in to access your dashboard.</p>
        <ErrorMessage message={error} />

        <Input
          id="login-email"
          label="Email"
          type="email"
          value={form.email}
          onChange={handleChange("email")}
          autoComplete="email"
          placeholder="john@example.com"
          disabled={loading}
        />

        <Input
          id="login-password"
          label="Password"
          type="password"
          value={form.password}
          onChange={handleChange("password")}
          autoComplete="current-password"
          placeholder="Enter password"
          disabled={loading}
        />

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Signing in..." : "Login"}
        </Button>

        <p className="auth-switch">
          No account? <Link to="/register">Create one</Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;

