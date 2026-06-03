import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * ResetPassword is no longer a standalone page.
 * The full 3-step flow (email → OTP → reset) lives in ForgotPassword.jsx.
 * This component just redirects anyone who lands on /reset-password back there.
 */
const ResetPassword = () => {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/forgot-password', { replace: true });
  }, [navigate]);
  return null;
};

export default ResetPassword;
