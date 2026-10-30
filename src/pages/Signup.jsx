import { supabase } from '../supabaseClient'

import React from 'react';
import { useNavigate } from 'react-router-dom';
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

    const handleSignUp = async (e) => {
        e.preventDefault(); // stops the page from reloading on submit

        if (!username || !password || !firstName || !lastName || !dateOfBirth || !email) {
            setError('Please enter all fields.');
            return;
        }

        //setError('');
        // Backend authentication logic 
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username } }, // the trigger copies this into profiles
        });

        if (error) {
          setError(error.message);
          return;
          }

        setMessage('Check your email to confirm your account.');

        navigate('/home');
    };

    return (
    <div className="page">
      <form className="form-container" onSubmit={handleSignUp}>
        <h1 style={{ marginBottom: '16px' }}className="logo-text">Welcome to Bookworm!</h1>
        <p className="subtitle-text">Please sign up to continue</p>

        
        <input
          className="input"
          type="text"
          placeholder="First Name"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
        />
        <input
          className="input"
          type="text"
          placeholder="Last Name"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
        />
        <input
          className="input"
          type="text"
          placeholder="Username"
          autoCapitalize="none"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className="input"
          type="password"
          placeholder="Password"
          autoCapitalize="none"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <input
          className="input"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="input"
          type="date"
          placeholder="Date of Birth"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
        />

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="login-button">
          Sign Up
        </button>

        <div className="footer-row">
          <span className="footer-text">Have an account?</span>
          <button onClick = {() => navigate('/')} type="button" className="sign-up">Return to Login</button>
        </div>
      </form>
    </div>
  );
}
