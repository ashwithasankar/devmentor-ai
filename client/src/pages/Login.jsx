import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import './Login.css';
import { BiMailSend, BiLockOpenAlt, BiChevronRight, BiLogOutCircle } from 'react-icons/bi';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationError, setValidationError] = useState('');
  
  const { login, error, clearError, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Route target fallback is /dashboard
  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  useEffect(() => {
    // Clear errors on load
    clearError();
    setValidationError('');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    clearError();

    // Basic Validation
    if (!email || !password) {
      setValidationError('Please fill in all fields.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      navigate(redirectTarget, { replace: true });
    }
  };

  return (
    <div className="login-page">
      <div className="bg-grid"></div>
      <div className="bg-radial"></div>

      <div className="login-card-container animate-slide-up">
        <div className="login-card glass-panel">
          <div className="login-header">
            <h2>Welcome Back</h2>
            <p>Sign in to continue your personalized learning journey</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <ErrorMessage message={validationError || error} onClose={() => { setValidationError(''); clearError(); }} />

            <Input
              label="Email Address"
              id="email"
              type="email"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
              icon={BiMailSend}
            />

            <Input
              label="Password"
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              icon={BiLockOpenAlt}
            />

            <div className="form-actions">
              <Button type="submit" variant="primary" fullWidth isLoading={loading} icon={BiChevronRight} iconPosition="right">
                Log In
              </Button>
            </div>
          </form>

          <div className="login-footer">
            <p>
              New to DevMentor AI? <Link to="/register">Create an account</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
