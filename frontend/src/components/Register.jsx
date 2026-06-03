import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../services/api.jsx';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await auth.register({ name, email, password });
      // Do NOT store token — user must log in manually
      setSuccess(true);
      setTimeout(() => navigate('/login', { replace: true }), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-wrapper">
        {/* Decorative side */}
        <div className="auth-right auth-right-reverse">
          <svg className="cloud-deco top-left" viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="80" cy="80" rx="80" ry="55" />
            <ellipse cx="130" cy="65" rx="70" ry="45" />
            <ellipse cx="55" cy="70" rx="55" ry="40" />
          </svg>
          <svg className="cloud-deco bottom-right" viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="70" cy="60" rx="70" ry="50" />
            <ellipse cx="130" cy="75" rx="75" ry="48" />
            <ellipse cx="100" cy="50" rx="60" ry="40" />
          </svg>
          <div className="auth-right-content">
            <h2>Join the Library!</h2>
            <p>Create your free account and start organizing your personal book collection today.</p>
            <Link to="/login"><button className="auth-switch-btn">SIGN IN</button></Link>
          </div>
        </div>

        {/* Form / Success panel */}
        <div className="auth-left">
          {success ? (
            <div style={{ textAlign: 'center', padding: '16px 0' }}>
              {/* Animated green checkmark */}
              <div style={{
                width: '80px', height: '80px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #28a745, #20c997)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 20px',
                boxShadow: '0 4px 20px rgba(40,167,69,0.4)',
                animation: 'popIn 0.4s ease both'
              }}>
                <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                  <polyline
                    points="8,20 17,29 32,12"
                    stroke="#fff"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      strokeDasharray: 50,
                      strokeDashoffset: 50,
                      animation: 'drawCheck 0.5s 0.35s ease forwards'
                    }}
                  />
                </svg>
              </div>

              <h1 className="auth-title" style={{ color: '#28a745', marginBottom: '8px' }}>
                Registration Successful!
              </h1>
              <p className="auth-subtitle" style={{ marginBottom: '4px' }}>
                Welcome aboard, <strong>{name}</strong>! 🎉
              </p>
              <p style={{ fontSize: '13px', color: '#888', marginBottom: '24px' }}>
                Your account has been created. Redirecting to login in 3 seconds...
              </p>

              {/* Progress bar */}
              <div style={{
                width: '100%', height: '5px', background: '#e9ecef',
                borderRadius: '999px', overflow: 'hidden', marginBottom: '20px'
              }}>
                <div style={{
                  height: '100%',
                  background: 'linear-gradient(90deg, #28a745, #20c997)',
                  borderRadius: '999px',
                  animation: 'progressBar 3s linear forwards'
                }} />
              </div>

              <button
                className="btn-primary"
                onClick={() => navigate('/login', { replace: true })}
              >
                Go to Login Now
              </button>
            </div>
          ) : (
            <>
              <h1 className="auth-title">Create Account</h1>
              <p className="auth-subtitle">Fill in your details to get started</p>

              {error && <div className="error">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <div className="input-icon">👤</div>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="input-group">
                  <div className="input-icon">✉</div>
                  <input
                    type="email"
                    placeholder="E-mail"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <div className="input-group">
                  <div className="input-icon">🔒</div>
                  <input
                    type={showPw ? 'text' : 'password'}
                    placeholder="Password (min 6 characters)"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <button type="button" className="eye-btn" onClick={() => setShowPw(!showPw)}>
                    {showPw ? '🙈' : '👁'}
                  </button>
                </div>
                <div className="input-group" style={{ marginBottom: '24px' }}>
                  <div className="input-icon">🔒</div>
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>

                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Creating Account...' : 'CREATE ACCOUNT'}
                </button>
              </form>

              <div className="auth-footer">
                Already have an account? <Link to="/login">Sign in</Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
