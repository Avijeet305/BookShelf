import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../services/api.jsx';

const ForgotPassword = () => {
  const [email, setEmail]                   = useState('');
  const [otp, setOtp]                       = useState('');
  const [newPassword, setNewPassword]       = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [step, setStep]                     = useState(1);
  const [message, setMessage]               = useState('');
  const [error, setError]                   = useState('');
  const [loading, setLoading]               = useState(false);
  const [resending, setResending]           = useState(false);

  // 10-minute countdown (600 seconds), only active on step 2
  const [timeLeft, setTimeLeft] = useState(600);
  const timerRef = useRef(null);
  const navigate = useNavigate();

  const startTimer = () => {
    clearInterval(timerRef.current);
    setTimeLeft(600);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timerRef.current); return 0; }
        return t - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (step === 2) startTimer();
    return () => clearInterval(timerRef.current);
  }, [step]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError(''); setMessage(''); setLoading(true);
    try {
      await auth.forgotPassword(email.trim().toLowerCase());
      setMessage('OTP sent to your email.');
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP.');
    } finally { setLoading(false); }
  };

  const handleResendOTP = async () => {
    if (resending) return;
    setError(''); setMessage(''); setResending(true);
    try {
      await auth.forgotPassword(email.trim().toLowerCase());
      setMessage('A new OTP has been sent to your email.');
      setOtp('');
      startTimer();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.');
    } finally { setResending(false); }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    if (timeLeft === 0) { setError('OTP has expired. Please request a new one.'); return; }
    setLoading(true);
    try {
      await auth.verifyOTP({ email: email.trim().toLowerCase(), otp: otp.trim() });
      clearInterval(timerRef.current);
      setMessage('OTP verified successfully.');
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP.');
    } finally { setLoading(false); }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError(''); setMessage('');
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (newPassword.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      await auth.resetPassword({ email: email.trim().toLowerCase(), newPassword });
      setMessage('Password reset! Redirecting to login…');
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password.');
    } finally { setLoading(false); }
  };

  const stepClass = (n) => step > n ? 'done' : step === n ? 'active' : 'pending';
  const lineClass = (n) => step > n ? 'done' : '';

  return (
    <div className="auth-page-wrapper">
      <div className="forgot-wrapper">
        <Link to="/login" className="back-link">← Back to login</Link>
        <h1 className="auth-title">Reset Password</h1>
        <p className="auth-subtitle">We'll send an OTP to your email</p>

        {message && <div className="success">{message}</div>}
        {error   && <div className="error">{error}</div>}

        {/* Step indicators */}
        <div className="step-indicators">
          <div className={`step-dot ${stepClass(1)}`}>1</div>
          <div className={`step-line ${lineClass(1)}`}></div>
          <div className={`step-dot ${stepClass(2)}`}>2</div>
          <div className={`step-line ${lineClass(2)}`}></div>
          <div className={`step-dot ${stepClass(3)}`}>3</div>
        </div>

        {/* Step 1 — Email */}
        {step === 1 && (
          <form onSubmit={handleSendOTP}>
            <div className="input-group">
              <div className="input-icon">✉</div>
              <input type="email" placeholder="Your email address" value={email}
                onChange={e => setEmail(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Sending…' : 'SEND OTP'}
            </button>
          </form>
        )}

        {/* Step 2 — Verify OTP */}
        {step === 2 && (
          <>
            {/* Countdown */}
            <div style={{
              fontSize: '13px', fontWeight: 500, textAlign: 'center',
              padding: '8px 14px', borderRadius: '8px', marginBottom: '16px',
              background: timeLeft < 60 ? 'rgba(224,75,106,0.08)' : 'rgba(90,47,212,0.06)',
              color: timeLeft < 60 ? '#e04b6a' : '#5a2fd4',
              border: `1px solid ${timeLeft < 60 ? 'rgba(224,75,106,0.3)' : 'rgba(90,47,212,0.2)'}`,
            }}>
              {timeLeft > 0
                ? <>⏱ OTP expires in <strong>{formatTime(timeLeft)}</strong></>
                : '⚠️ OTP expired — request a new one'}
            </div>

            <form onSubmit={handleVerifyOTP}>
              <div className="input-group">
                <div className="input-icon">#</div>
                <input
                  type="text" placeholder="Enter 6-digit OTP"
                  value={otp} maxLength={6}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                />
              </div>
              <button type="submit" className="btn-primary"
                disabled={loading || timeLeft === 0}>
                {loading ? 'Verifying…' : 'VERIFY OTP'}
              </button>
            </form>

            <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '13px' }}>
              <span style={{ color: '#7c6fab' }}>Didn't receive it? </span>
              <button onClick={handleResendOTP} disabled={resending}
                style={{ background: 'none', border: 'none', color: '#5a2fd4',
                  fontWeight: 600, cursor: 'pointer', fontSize: '13px', padding: 0 }}>
                {resending ? 'Sending…' : 'Resend OTP'}
              </button>
            </div>
          </>
        )}

        {/* Step 3 — New Password */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <div className="input-group">
              <div className="input-icon">🔒</div>
              <input type="password" placeholder="New Password (min 6 chars)"
                value={newPassword} minLength={6}
                onChange={e => setNewPassword(e.target.value)} required />
            </div>
            <div className="input-group" style={{ marginBottom: '24px' }}>
              <div className="input-icon">🔒</div>
              <input type="password" placeholder="Confirm Password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)} required />
            </div>
            {confirmPassword && confirmPassword !== newPassword && (
              <p style={{ color: '#e04b6a', fontSize: '12px', marginTop: '-18px', marginBottom: '14px' }}>
                Passwords do not match
              </p>
            )}
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Resetting…' : 'RESET PASSWORD'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
