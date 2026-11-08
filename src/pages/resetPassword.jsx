import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import './login.css';

export default function ResetPassword() {
  const [step, setStep] = useState(1); // 1 = enter email, 2 = code + new password
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleEmail = async (e) => {
    e.preventDefault();
    if (!email) return setError('Please enter your email.');
    try {
      await api('/reset/request', { method: 'POST', body: { email } });
      setError('');
      setStep(2); // the code is printed in the server terminal
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetPassword = async (e) => {
    e.preventDefault();
    try {
      await api('/reset/confirm', { method: 'POST', body: { email, code, password } });
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      {step === 1 ? (
        /* STEP 1 FORM: enter email */
        <form className="form-container" onSubmit={handleEmail}>
          <h1 className="logo-text" style={{ marginBottom: '16px' }}>
            Welcome to Bookworm!
          </h1>
          <p className="subtitle-text">Please enter your email</p>

          <input
            className="input"
            type="email"
            placeholder="Email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="login-button">Continue</button>
        </form>
      ) : (
        /* STEP 2 FORM: enter code and new password */
        <form className="form-container" onSubmit={handleSetPassword}>
          <h1 className="logo-text" style={{ marginBottom: '16px' }}>
            Welcome to Bookworm!
          </h1>
          <p className="subtitle-text">Enter your code and a new password</p>

          <input
            className="input"
            type="text"
            placeholder="6-digit code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />

          <input
            className="input"
            type="password"
            placeholder="New password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && <p className="error-text">{error}</p>}

          <button type="submit" className="login-button">Reset Password</button>
        </form>
      )}
    </div>
  );
}