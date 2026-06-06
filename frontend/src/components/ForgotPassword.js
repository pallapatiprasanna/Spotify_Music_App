import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import './Auth.css';

function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: email, 2: verification, 3: new password
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const navigate = useNavigate();

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/forgot-password', { email });
      setGeneratedCode(response.data.code);
      setMessage(`Verification code sent to ${email}`);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send verification code');
    }
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    setError('');

    if (verificationCode === generatedCode) {
      setMessage('Code verified! Please enter your new password.');
      setStep(3);
    } else {
      setError('Invalid verification code. Please try again.');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/auth/reset-password', {
        email,
        newPassword
      });
      alert('✅ Password reset successful!\n\nYou can now log in with your new password.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <div className="logo">
          <img src="/images/logo.svg" alt="Spotify" style={{ width: '131px', height: '40px' }} />
        </div>
        
        <h1 style={{ fontSize: '2rem', marginBottom: '10px', textAlign: 'center', color: '#000' }}>
          Reset your password
        </h1>
        <p style={{ textAlign: 'center', color: '#666', marginBottom: '30px', fontSize: '14px' }}>
          {step === 1 && "Enter your email and we'll send you a verification code"}
          {step === 2 && "Enter the verification code sent to your email"}
          {step === 3 && "Create a new password for your account"}
        </p>

        {/* Step 1: Enter Email */}
        {step === 1 && (
          <form onSubmit={handleSendCode}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
            <button type="submit" className="btn-primary">Send Code</button>
            {error && <div className="error-message">{error}</div>}
            {message && <div className="success-message">{message}</div>}
          </form>
        )}

        {/* Step 2: Verify Code */}
        {step === 2 && (
          <form onSubmit={handleVerifyCode}>
            <div className="form-group">
              <label htmlFor="code">Verification Code</label>
              <input
                type="text"
                id="code"
                name="code"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                placeholder="Enter 6-digit code"
                required
                maxLength="6"
              />
            </div>
            <div style={{ marginBottom: '20px', padding: '12px', background: 'rgba(29, 185, 84, 0.1)', border: '1px solid rgba(29, 185, 84, 0.3)', borderRadius: '8px' }}>
              <p style={{ color: '#1db954', fontSize: '14px', margin: 0 }}>
                📧 Your verification code: <strong>{generatedCode}</strong>
              </p>
              <p style={{ color: '#b3b3b3', fontSize: '12px', margin: '5px 0 0 0' }}>
                (In production, this would be sent via email)
              </p>
            </div>
            <button type="submit" className="btn-primary">Verify Code</button>
            {error && <div className="error-message">{error}</div>}
            {message && <div className="success-message">{message}</div>}
            <div style={{ textAlign: 'center', marginTop: '15px' }}>
              <button 
                type="button"
                onClick={handleSendCode}
                style={{ background: 'none', border: 'none', color: '#1db954', textDecoration: 'underline', cursor: 'pointer', fontSize: '14px' }}
              >
                Resend code
              </button>
            </div>
          </form>
        )}

        {/* Step 3: New Password */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength="6"
              />
            </div>
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                required
                minLength="6"
              />
            </div>
            <button type="submit" className="btn-primary">Reset Password</button>
            {error && <div className="error-message">{error}</div>}
          </form>
        )}

        <div className="auth-footer">
          <p><Link to="/login">← Back to Login</Link></p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
