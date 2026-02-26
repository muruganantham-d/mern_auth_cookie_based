import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/common/Button";
import ErrorMessage from "../components/common/ErrorMessage";
import Input from "../components/common/Input";
import { clearAuthError, registerUser } from "../features/auth/authSlice";

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    name: "",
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
      await dispatch(registerUser(form)).unwrap();
      navigate("/dashboard", { replace: true });
    } catch (submitError) {
      // Errors are managed in Redux state for UI display.
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Register</h1>
        <p className="auth-subtitle">Create your account to start managing items.</p>
        <ErrorMessage message={error} />

        <Input
          id="register-name"
          label="Name"
          value={form.name}
          onChange={handleChange("name")}
          autoComplete="name"
          placeholder="John Doe"
          disabled={loading}
        />

        <Input
          id="register-email"
          label="Email"
          type="email"
          value={form.email}
          onChange={handleChange("email")}
          autoComplete="email"
          placeholder="john@example.com"
          disabled={loading}
        />

        <Input
          id="register-password"
          label="Password"
          type="password"
          value={form.password}
          onChange={handleChange("password")}
          autoComplete="new-password"
          placeholder="At least 6 characters"
          disabled={loading}
        />

        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Creating account..." : "Register"}
        </Button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;

