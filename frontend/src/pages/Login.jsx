
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Orbit,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Login() {

  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const namePattern = /^[A-Za-z]+(?: +[A-Za-z]+)*$/;

  function handleNameChange(e) {

    const value = e.target.value;

    if (/^[A-Za-z ]*$/.test(value)) {
      setName(value);
      setMessage("");
    } else {
      setMessage("Name must contain letters and spaces only.");
    }
  }

  async function handleSubmit(e) {

    e.preventDefault();
    setMessage("");

    const cleanName = name.trim();

    if (isRegister) {

      if (cleanName.length < 2 || cleanName.length > 60) {
        setMessage("Name must be between 2 and 60 characters.");
        return;
      }

      if (!namePattern.test(cleanName)) {
        setMessage("Please enter a valid name using letters only.");
        return;
      }
    }

    setSubmitting(true);

    try {

      if (isRegister) {

        await register(cleanName, email.trim(), password);

        setMessage("Account created! Please login.");
        setIsRegister(false);
        setPassword("");
        setName("");

      } else {

        await login(email.trim(), password);

        navigate("/dashboard");
      }

    } catch (error) {

      setMessage(
        error.response?.data?.message ||
        "Unable to connect to the server."
      );

    } finally {
      setSubmitting(false);
    }
  }

  function switchMode() {
    setIsRegister(!isRegister);
    setMessage("");
    setPassword("");
    setName("");
  }

  return (

    <section className="auth-page">

      <div className="auth-card">

        <div className="auth-logo">
          <Orbit size={45} />
        </div>

        <h1>
          {isRegister ? "Join COSMOS 3D" : "Welcome Back"}
        </h1>

        <p>
          {isRegister
            ? "Start your journey through the universe."
            : "Continue exploring the universe."}
        </p>

        <form onSubmit={handleSubmit}>

          {isRegister && (

            <div className="auth-field">

              <label>Full Name</label>

              <div className="auth-input">

                <User size={18} />

                <input
                  type="text"
                  placeholder="Enter your name"
                  value={name}
                  onChange={handleNameChange}
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  required
                />

              </div>
            </div>
          )}

          <div className="auth-field">

            <label>Email Address</label>

            <div className="auth-input">

              <Mail size={18} />

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

            </div>
          </div>

          <div className="auth-field">

            <label>Password</label>

            <div className="auth-input">

              <Lock size={18} />

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />

              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
              >

                {showPassword
                  ? <EyeOff size={18} />
                  : <Eye size={18} />}

              </button>

            </div>
          </div>

          {message && (
            <div className="auth-message" role="status">
              {message}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={submitting}
          >

            {submitting
              ? "Please wait..."
              : isRegister
                ? "Create Account"
                : "Login"}

          </button>

        </form>

        <div className="auth-switch">

          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          <button
            type="button"
            onClick={switchMode}
            disabled={submitting}
          >

            {isRegister ? "Login" : "Register"}

          </button>

        </div>

      </div>

    </section>
  );
}
