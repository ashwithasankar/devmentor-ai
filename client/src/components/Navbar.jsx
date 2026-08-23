import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from './Button';
import './Navbar.css';
import { BiCodeAlt, BiLogOut, BiUser, BiBookOpen, BiLayout } from 'react-icons/bi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    const res = await logout();
    if (res.success) {
      navigate('/login');
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar glass-panel">
      <div className="navbar-container container">
        <Link to="/" className="navbar-logo">
          <BiCodeAlt className="logo-icon" />
          <span>DevMentor <span className="logo-gradient">AI</span></span>
        </Link>

        <div className="navbar-links">
          {user ? (
            <>
              <Link to="/dashboard" className={`nav-link ${isActive('/dashboard') ? 'nav-active' : ''}`}>
                <BiLayout className="nav-icon" />
                <span>Dashboard</span>
              </Link>
              <Link to="/courses" className={`nav-link ${isActive('/courses') ? 'nav-active' : ''}`}>
                <BiBookOpen className="nav-icon" />
                <span>Courses</span>
              </Link>
              <Link to="/projects" className={`nav-link ${isActive('/projects') ? 'nav-active' : ''}`}>
                <BiCodeAlt className="nav-icon" />
                <span>Projects</span>
              </Link>
            </>
          ) : null}
        </div>

        <div className="navbar-auth">
          {user ? (
            <div className="navbar-user-info">
              <Link to="/profile" className="nav-profile-link">
                <BiUser className="profile-avatar-icon" />
                <span className="profile-name">{user.name}</span>
              </Link>
              <Button variant="ghost" size="small" onClick={handleLogout} icon={BiLogOut}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="navbar-auth-buttons">
              <Link to="/login">
                <Button variant="ghost" size="medium">
                  Login
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="medium">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
