import { supabase } from '../supabaseClient'

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './login.css';

export default function setPassword() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleEmail = async (e) => {
        e.preventDefault(); // stops the page from reloading on submit

        if (!email) {
            setError('Please enter your email.');
            return;
        }

        setError('');
        // Backend authentication logic would go here (FOR LATER)

        //send email to user, then get verification code
    };

    const handleSetPassword = async (e) => {
        await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: `${window.location.origin}/setPassword`,
        });
        // show: "Check your email for a reset link"
        supabase.auth.onAuthStateChange((event) => {
            if (event === 'PASSWORD_RECOVERY') setStep(2);
        });

        await supabase.auth.updateUser({ password });
        //once password is reset, go to login page
        navigate('/login')
    }

    return(
        //create new password
        <>
        <div className="page">
            <form className="form-container" onSubmit={handleEmail}>
                <h1 style={{ marginBottom: '16px' }}className="logo-text">Welcome to Bookworm!</h1>
                <p className="subtitle-text">Please enter your email</p>

                <input
                    className="input"
                    type="text"
                    placeholder="Email"
                    autoCapitalize="none"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />

                <button type="submit" className="login-button">
                    Submit Email
                </button>

                <div className="footer-row">
                    <span className="footer-text">Remember password?</span>
                    <button onClick={() => navigate('/signup')} type="button" className="sign-up">Return to login</button>
                </div>

                {error && <p className="error-text">{error}</p>}
            </form>
        </div>

        <div className="page">
            <form className="form-container" onSubmit={handleSetPassword}>
                <h1 style={{ marginBottom: '16px' }}className="logo-text">Welcome to Bookworm!</h1>
                <p className="subtitle-text">Please enter a new password</p>

                <input
                    className="input"
                    type="text"
                    placeholder="Password"
                    autoCapitalize="none"
                    autoComplete="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {error && <p className="error-text">{error}</p>} 
            </form>
        </div>
        </>
    )
}