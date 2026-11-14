import React from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import './login.css';

export default function SignUp(){
    const [email, setEmail] = React.useState('');
    const [username, setUsername] = React.useState('');
    const [firstName, setFirstName] = React.useState('');
    const [lastName, setLastName] = React.useState('');
    const [dateOfBirth, setDateOfBirth] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [error, setError] = React.useState('');
    const navigate = useNavigate();

    // Already logged in: skip the sign-up form
    if (localStorage.getItem('token')) return <Navigate to="/" replace />;

    const handleSignUp = async (e) => {
      e.preventDefault(); // stops the page from reloading on submit

      if (!username || !password || !firstName || !lastName || !dateOfBirth || !email) {
          setError('Please enter all fields.');
          return;
      }

      try {
        const { token } = await api('/signup', {
          method: 'POST',
          body: { username, email, password },
        });
    
        localStorage.setItem('token', token);
        navigate('/', { replace: true });
        
      } catch (err) {
        setError(err.message);
      }
    };

    return (
    <div className="auth-page">
      <form className="form-container" onSubmit={handleSignUp}>
        <h1 className="logo-text">Welcome to Bookworm!</h1>
        <p className="subtitle-text">Please sign up to continue</p>

        
        <input
          className="input"
          type="text"
          placeholder="First name"
          autoComplete="given-name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <input
          className="input"
          type="text"
          placeholder="Last name"
          autoComplete="family-name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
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
          placeholder="Password (8+ characters)"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          className="input"
          type="email"
          placeholder="Email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label className="field-label" htmlFor="signup-dob">Date of birth</label>
        <input
          id="signup-dob"
          className="input"
          type="date"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="login-button">
          Sign Up
        </button>

        <div className="footer-row">
          <span className="footer-text">Have an account?</span>
          <button onClick={() => navigate('/login')} type="button" className="text-button">Log in</button>
        </div>
      </form>
    </div>
  );
}
