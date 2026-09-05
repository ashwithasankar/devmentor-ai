import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

import Button from '../components/Button';
import './Home.css';

import {
  BiChevronRight,
  BiBot,
  BiMap,
  BiCodeBlock,
  BiRocket,
  BiCodeAlt
} from 'react-icons/bi';

import heroDeveloper from '../assets/hero-developer.png';

const Home = () => {
  return (
    <div className="home-container">
      {/* Background decorations */}
      <div className="bg-grid"></div>
      <div className="bg-radial"></div>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-grid container">

          {/* Hero Content */}
          <div className="hero-left">

            <motion.h1
              className="hero-title"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 }}
            >
              Learn Smarter. Build Faster.
              <span className="title-gradient">
                {' '}Become Job Ready.
              </span>
            </motion.h1>

            <motion.p
              className="hero-subtitle"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
            >
              Master MERN Stack, JavaScript, Node.js, MongoDB and AI by
              building real-world projects with your own AI mentor.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
            >
              <Link to="/register">
                <Button
                  variant="primary"
                  size="large"
                  icon={BiChevronRight}
                  iconPosition="right"
                >
                  Get Started
                </Button>
              </Link>

              <a
                href="https://github.com/"
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="secondary" size="large">
                  GitHub
                </Button>
              </a>
            </motion.div>

          </div>

          {/* Hero Visual */}
          <motion.div
            className="hero-right"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.35 }}
          >
            <div className="dev-visual glass-panel">

              {/* Developer Image */}
              <div className="visual-screen">
                <img
                  src={heroDeveloper}
                  alt="Developer learning and building projects"
                  className="hero-developer-image"
                />
              </div>

              {/* Floating Tech Badges */}

              <motion.div
                className="tech-badge t-react"
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.2
                }}
              >
                React
              </motion.div>

              <motion.div
                className="tech-badge t-node"
                animate={{ y: [0, -4, 0] }}
                transition={{
                  duration: 4.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.5
                }}
              >
                Node.js
              </motion.div>

              <motion.div
                className="tech-badge t-mongo"
                animate={{ y: [0, -5, 0] }}
                transition={{
                  duration: 4.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.8
                }}
              >
                MongoDB
              </motion.div>

              <motion.div
                className="tech-badge t-js"
                animate={{ y: [0, -3, 0] }}
                transition={{
                  duration: 3.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 1.1
                }}
              >
                JavaScript
              </motion.div>

              <motion.div
                className="tech-badge t-express"
                animate={{ y: [0, -4, 0] }}
                transition={{
                  duration: 4.3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 1.4
                }}
              >
                Express
              </motion.div>

            </div>
          </motion.div>

        </div>
      </section>

      {/* Features Grid */}
      <section className="features-section container">

        <h2 className="section-title">
          The Complete Developer Learning Journey
        </h2>

        <p className="section-subtitle">
          Everything you need to go from absolute beginner to production-ready
          software engineer.
        </p>

        <div className="features-grid">

          <motion.div
            className="feature-card glass-panel"
            whileHover={{
              y: -8,
              borderColor: 'hsl(var(--primary) / 0.3)'
            }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="feature-icon-wrapper p-roadmap">
              <BiMap className="feature-icon" />
            </div>

            <h3>Structured Roadmaps</h3>

            <p>
              Follow clear paths built for modern stacks. Know exactly what to
              learn next with visual modular tracking.
            </p>
          </motion.div>


          <motion.div
            className="feature-card glass-panel"
            whileHover={{
              y: -8,
              borderColor: 'hsl(var(--primary) / 0.3)'
            }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="feature-icon-wrapper p-mentor">
              <BiBot className="feature-icon" />
            </div>

            <h3>Conversational AI Mentor</h3>

            <p>
              Chat with a dedicated tutor. Get explanations, syntax breakdowns,
              and concept reviews tailored to your level.
            </p>
          </motion.div>


          <motion.div
            className="feature-card glass-panel"
            whileHover={{
              y: -8,
              borderColor: 'hsl(var(--primary) / 0.3)'
            }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="feature-icon-wrapper p-practice">
              <BiCodeBlock className="feature-icon" />
            </div>

            <h3>Interactive Practice</h3>

            <p>
              Solve progressive coding challenges. Write code directly in the
              browser and get instant verification feedback.
            </p>
          </motion.div>


          <motion.div
            className="feature-card glass-panel"
            whileHover={{
              y: -8,
              borderColor: 'hsl(var(--primary) / 0.3)'
            }}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <div className="feature-icon-wrapper p-projects">
              <BiRocket className="feature-icon" />
            </div>

            <h3>Full-Dev Sandbox Projects</h3>

            <p>
              Apply your skills in an in-browser code editor with live visual
              previews. Build real projects to showcase.
            </p>
          </motion.div>

        </div>
      </section>

      {/* Footer */}
      <footer className="home-footer">
        <div className="footer-content container">

          <div className="footer-brand">
            <BiCodeAlt className="footer-logo-icon" />

            <span>
              DevMentor{' '}
              <span className="logo-gradient">
                AI
              </span>
            </span>
          </div>

          <p className="footer-copy">
            &copy; {new Date().getFullYear()} DevMentor AI. Built for the
            developers of tomorrow.
          </p>

        </div>
      </footer>

    </div>
  );
};

export default Home;