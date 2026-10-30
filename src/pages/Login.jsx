import { supabase } from '../supabaseClient'

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './login.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); // stops the page from reloading on submit

    if (!username || !password) {
      setError('Please enter both username and password.');
      return;
    }

    // Backend authentication logic
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      setError(error.message);
      return;
    }

    setError('');
    navigate('/home');
  };

  return (
    <div className="page">
      <form className="form-container" onSubmit={handleLogin}>
        <h1 style={{ marginBottom: '16px' }}className="logo-text">Welcome to Bookworm!</h1>
        <p className="subtitle-text">Please log in to continue</p>

        <input
          className="input"
          type="text"
          placeholder="Username"
          autoCapitalize="none"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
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

        <button onClick={() => navigate('/resetPassword')} type="button" className="forgot-password">
          Forgot Password?
        </button>

        <button type="submit" className="login-button">
          Login
        </button>

        <div className="footer-row">
          <span className="footer-text">Don't have an account?</span>
          <button onClick={() => navigate('/signup')} type="button" className="sign-up">Sign Up</button>
        </div>
      </form>
    </div>
  );
}