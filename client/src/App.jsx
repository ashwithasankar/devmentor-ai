import React from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';

// Components
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import ProjectWorkspace from './pages/ProjectWorkspace';
import Profile from './pages/Profile';
import Mentor from './pages/Mentor';
import TopicLearning from './pages/TopicLearning';
import PracticePlaceholder from './pages/PracticePlaceholder';


const App = () => {
  return (
    <Router>
      <AuthProvider>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            background: 'hsl(var(--background))'
          }}
        >

          <Navbar />

          <main
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column'
            }}
          >

            <Routes>

              {/* =========================================
                  PUBLIC ROUTES
              ========================================= */}

              <Route
                path="/"
                element={<Home />}
              />

              <Route
                path="/login"
                element={<Login />}
              />

              <Route
                path="/register"
                element={<Register />}
              />


              {/* =========================================
                  DASHBOARD
              ========================================= */}

              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />


              {/* =========================================
                  COURSES
              ========================================= */}

              <Route
                path="/courses"
                element={
                  <ProtectedRoute>
                    <Courses />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/courses/:courseId"
                element={
                  <ProtectedRoute>
                    <Courses />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/courses/:courseId/topics/:topicId"
                element={
                  <ProtectedRoute>
                    <TopicLearning />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/courses/:courseId/topics/:topicId/practice"
                element={
                  <ProtectedRoute>
                    <PracticePlaceholder />
                  </ProtectedRoute>
                }
              />


              {/* =========================================
                  PROJECTS
              ========================================= */}

              {/* Projects List */}

              <Route
                path="/projects"
                element={
                  <ProtectedRoute>
                    <Projects />
                  </ProtectedRoute>
                }
              />


              {/* Project Details */}

              <Route
                path="/projects/:projectId"
                element={
                  <ProtectedRoute>
                    <ProjectDetails />
                  </ProtectedRoute>
                }
              />


              {/* Project Workspace */}

              <Route
                path="/projects/:projectId/workspace"
                element={
                  <ProtectedRoute>
                    <ProjectWorkspace />
                  </ProtectedRoute>
                }
              />


              {/* =========================================
                  PROFILE
              ========================================= */}

              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />


              {/* =========================================
                  AI MENTOR
              ========================================= */}

              <Route
                path="/mentor"
                element={
                  <ProtectedRoute>
                    <Mentor />
                  </ProtectedRoute>
                }
              />


              {/* =========================================
                  FALLBACK
              ========================================= */}

              <Route
                path="*"
                element={
                  <Navigate
                    to="/"
                    replace
                  />
                }
              />

            </Routes>

          </main>

        </div>

      </AuthProvider>
    </Router>
  );
};


export default App;