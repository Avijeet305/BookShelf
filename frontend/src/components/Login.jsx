import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth } from '../services/api.jsx';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await auth.login({ email, password });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.user.id);
      localStorage.setItem('userName', response.data.user.name);
      localStorage.setItem('userRole', response.data.user.role);
      if (response.data.user.role === 'admin') navigate('/admin', { replace: true });
      else navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-wrapper">
        {/* Left – form */}
        <div className="auth-left">
          <h1 className="auth-title">Hello!</h1>
          <p className="auth-subtitle">Sign in to your account</p>

          {error && <div className="error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <div className="input-icon">✉</div>
              <input type="email" placeholder="E-mail" value={email}
                onChange={e => setEmail(e.target.value)} required />
            </div>

            <div className="input-group">
              <div className="input-icon">🔒</div>
              <input type={showPw ? 'text' : 'password'} placeholder="Password"
                value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" className="eye-btn" onClick={() => setShowPw(!showPw)}>
                {showPw ? '🙈' : '👁'}
              </button>
            </div>

            <div className="input-row">
              <label className="remember">
                <input type="checkbox" /> Remember me
              </label>
              <Link to="/forgot-password" className="forgot-link">Forgot password?</Link>
            </div>

            <button type="submit" className="btn-primary">SIGN IN</button>
          </form>

          <div className="auth-footer">
            Don't have an account? <Link to="/register">Create</Link>
          </div>
        </div>

        {/* Right – decorative */}
        <div className="auth-right">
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
            <h2>Welcome Back!</h2>
            <p>Your personal library awaits. Sign in to manage your books and explore your collection.</p>
            <Link to="/register"><button className="auth-switch-btn">CREATE ACCOUNT</button></Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
