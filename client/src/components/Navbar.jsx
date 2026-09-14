import React, { useState, useRef, useEffect } from 'react';

import {
  Link,
  useNavigate,
  useLocation
} from 'react-router-dom';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

import Button from './Button';

import './Navbar.css';

import {
  BiCodeAlt,
  BiLogOut,
  BiUser,
  BiBookOpen,
  BiLayout
} from 'react-icons/bi';


const Navbar = () => {

  const { user, logout } = useAuth();

  const {
    theme,
    toggleTheme
  } = useTheme();

  const navigate = useNavigate();

  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const navRef = useRef(null);

  const shouldReduceMotion = useReducedMotion();


  // ==================================================
  // CLOSE MOBILE MENU ON OUTSIDE CLICK / ESCAPE
  // ==================================================

  useEffect(() => {

    if (!mobileMenuOpen) {
      return;
    }

    const handleClickOutside = (event) => {
      if (
        navRef.current &&
        !navRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };

  }, [mobileMenuOpen]);


  // ==================================================
  // LOGOUT
  // ==================================================

  const handleLogout = async () => {

    setMobileMenuOpen(false);

    const res = await logout();

    if (res.success) {
      navigate('/login');
    }

  };


  // ==================================================
  // ACTIVE ROUTE
  // ==================================================

  const isActive = (path) => {

    if (path === '/dashboard') {
      return location.pathname === path;
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );

  };


  // ==================================================
  // CLOSE MOBILE MENU
  // ==================================================

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };


  return (

    <nav className="navbar glass-panel" ref={navRef}>

      <div className="navbar-container container">


        {/* LOGO */}

        <Link
          to="/"
          className="navbar-logo"
          onClick={closeMobileMenu}
        >

          <BiCodeAlt className="logo-icon" />

          <span>

            DevMentor{' '}

            <span className="logo-gradient">
              AI
            </span>

          </span>

        </Link>


        {/* DESKTOP NAVIGATION */}

        <div className="navbar-links">

          {user && (

            <>

              <Link
                to="/dashboard"
                className={`nav-link ${
                  isActive('/dashboard')
                    ? 'nav-active'
                    : ''
                }`}
              >

                <BiLayout className="nav-icon" />

                <span>
                  Dashboard
                </span>

              </Link>


              <Link
                to="/courses"
                className={`nav-link ${
                  isActive('/courses')
                    ? 'nav-active'
                    : ''
                }`}
              >

                <BiBookOpen className="nav-icon" />

                <span>
                  Courses
                </span>

              </Link>


              <Link
                to="/projects"
                className={`nav-link ${
                  isActive('/projects')
                    ? 'nav-active'
                    : ''
                }`}
              >

                <BiCodeAlt className="nav-icon" />

                <span>
                  Projects
                </span>

              </Link>

            </>

          )}

        </div>


        {/* RIGHT SIDE */}

        <div className="navbar-right">


          {/* THEME TOGGLE */}

          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
            title={
              theme === 'dark'
                ? 'Switch to light mode'
                : 'Switch to dark mode'
            }
          >

            {theme === 'dark'
              ? '☀'
              : '☾'}

          </button>


          {/* DESKTOP AUTH */}

          <div className="navbar-auth">

            {user ? (

              <div className="navbar-user-info">

                <Link
                  to="/profile"
                  className="nav-profile-link"
                >

                  <BiUser className="profile-avatar-icon" />

                  <span className="profile-name">

                    {user.name}

                  </span>

                </Link>


                <Button
                  variant="ghost"
                  size="small"
                  onClick={handleLogout}
                  icon={BiLogOut}
                >

                  Logout

                </Button>

              </div>

            ) : (

              <div className="navbar-auth-buttons">

                <Link to="/login">

                  <Button
                    variant="ghost"
                    size="medium"
                  >

                    Login

                  </Button>

                </Link>


                <Link to="/register">

                  <Button
                    variant="primary"
                    size="medium"
                  >

                    Get Started

                  </Button>

                </Link>

              </div>

            )}

          </div>


          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={
              mobileMenuOpen
                ? 'Close navigation menu'
                : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            onClick={() =>
              setMobileMenuOpen(
                (current) => !current
              )
            }
          >

            {mobileMenuOpen
              ? '×'
              : '☰'}

          </button>


        </div>

      </div>


      {/* MOBILE NAVIGATION */}

      <AnimatePresence>

        {mobileMenuOpen && (

          <motion.div

            className="mobile-menu"

            initial={{
              opacity: 0,
              y: shouldReduceMotion ? 0 : -12
            }}

            animate={{
              opacity: 1,
              y: 0
            }}

            exit={{
              opacity: 0,
              y: shouldReduceMotion ? 0 : -12
            }}

            transition={{
              duration: shouldReduceMotion ? 0 : 0.2,
              ease: 'easeOut'
            }}

          >

            <div className="mobile-menu-inner container">


              {user ? (

                <>


                  {/* MOBILE NAV LINKS */}

                  <div className="mobile-nav-links">


                    <Link
                      to="/dashboard"
                      onClick={closeMobileMenu}
                      className={`mobile-nav-link ${
                        isActive('/dashboard')
                          ? 'mobile-nav-active'
                          : ''
                      }`}
                    >

                      <BiLayout />

                      <span>
                        Dashboard
                      </span>

                    </Link>


                    <Link
                      to="/courses"
                      onClick={closeMobileMenu}
                      className={`mobile-nav-link ${
                        isActive('/courses')
                          ? 'mobile-nav-active'
                          : ''
                      }`}
                    >

                      <BiBookOpen />

                      <span>
                        Courses
                      </span>

                    </Link>


                    <Link
                      to="/projects"
                      onClick={closeMobileMenu}
                      className={`mobile-nav-link ${
                        isActive('/projects')
                          ? 'mobile-nav-active'
                          : ''
                      }`}
                    >

                      <BiCodeAlt />

                      <span>
                        Projects
                      </span>

                    </Link>


                    <Link
                      to="/profile"
                      onClick={closeMobileMenu}
                      className={`mobile-nav-link ${
                        isActive('/profile')
                          ? 'mobile-nav-active'
                          : ''
                      }`}
                    >

                      <BiUser />

                      <span>
                        Profile
                      </span>

                    </Link>


                  </div>


                  {/* MOBILE USER */}

                  <div className="mobile-user-section">


                    <div className="mobile-user-info">

                      <span className="mobile-user-avatar">

                        <BiUser />

                      </span>


                      <div>

                        <strong>
                          {user.name}
                        </strong>

                        <span>
                          DevMentor Student
                        </span>

                      </div>

                    </div>


                    <Button
                      variant="ghost"
                      size="medium"
                      onClick={handleLogout}
                      icon={BiLogOut}
                    >

                      Logout

                    </Button>


                  </div>


                </>

              ) : (


                /* GUEST MOBILE MENU */

                <div className="mobile-auth-buttons">


                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                  >

                    <Button
                      variant="ghost"
                      size="medium"
                    >

                      Login

                    </Button>

                  </Link>


                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                  >

                    <Button
                      variant="primary"
                      size="medium"
                    >

                      Get Started

                    </Button>

                  </Link>


                </div>

              )}


            </div>

          </motion.div>

        )}

      </AnimatePresence>


    </nav>

  );

};


export default Navbar;