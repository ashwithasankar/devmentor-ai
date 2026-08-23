import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';
import ErrorMessage from '../components/ErrorMessage';
import './Register.css';
import { BiUserCircle, BiMailSend, BiLockOpenAlt, BiChevronRight } from 'react-icons/bi';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState('');

  const { register, error, clearError, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    clearError();
    setValidationError('');
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    clearError();

    // Basic Input Validations
    if (!name || !email || !password || !confirmPassword) {
      setValidationError('All fields are required.');
      return;
    }

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match.');
      return;
    }

    const res = await register(name, email, password);
    if (res.success) {
      navigate('/dashboard');
    }
  };

  return (
    <div className="register-page">
      <div className="bg-grid"></div>
      <div className="bg-radial"></div>

      <div className="register-card-container animate-slide-up">
        <div className="register-card glass-panel">
          <div className="register-header">
            <h2>Create Account</h2>
            <p>Join DevMentor AI to accelerate your coding skills with AI guidance</p>
          </div>

          <form onSubmit={handleSubmit} className="register-form">
            <ErrorMessage message={validationError || error} onClose={() => { setValidationError(''); clearError(); }} />

            <Input
              label="Full Name"
              id="name"
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
              icon={BiUserCircle}
            />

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
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
              icon={BiLockOpenAlt}
            />

            <Input
              label="Confirm Password"
              id="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              disabled={loading}
              icon={BiLockOpenAlt}
            />

            <div className="form-actions">
              <Button type="submit" variant="primary" fullWidth isLoading={loading} icon={BiChevronRight} iconPosition="right">
                Register
              </Button>
            </div>
          </form>

          <div className="register-footer">
            <p>
              Already have an account? <Link to="/login">Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
