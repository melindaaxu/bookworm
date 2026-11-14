import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import './login.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Already logged in: skip the login form
  if (localStorage.getItem('token')) return <Navigate to="/" replace />;

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    try {
      const { token } = await api('/login', { method: 'POST', body: { email, password } });
      localStorage.setItem('token', token);
      setError('');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      <form className="form-container" onSubmit={handleLogin}>
        <h1 className="logo-text">Welcome to Bookworm!</h1>
        <p className="subtitle-text">Please log in to continue</p>

        <input
          className="input"
          type="email"
          placeholder="Email"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="input"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="error-text">{error}</p>}

        <button onClick={() => navigate('/resetPassword')} type="button" className="text-button forgot-password">
          Forgot Password?
        </button>

        <button type="submit" className="login-button">
          Login
        </button>

        <div className="footer-row">
          <span className="footer-text">Don't have an account?</span>
          <button onClick={() => navigate('/signup')} type="button" className="text-button">Sign Up</button>
        </div>
      </form>
    </div>
  );
}