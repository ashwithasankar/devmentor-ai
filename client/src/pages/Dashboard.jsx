import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import api from '../services/api';
import {
  BiChevronRight,
  BiBookAlt,
  BiBot,
  BiBookOpen,
  BiCodeAlt,
  BiFlag,
  BiPlayCircle,
  BiRocket,
  BiErrorCircle,
  BiTargetLock,
  BiTrendingUp,
  BiTrophy
} from 'react-icons/bi';
import './Dashboard.css';

const Dashboard = () => {
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/dashboard');
      setDashboard(response.data?.data || null);
    } catch (err) {
      setError(err.message || 'Unable to load your dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const continueLearning = dashboard?.continueLearning;
  const userName = dashboard?.user?.name || authUser?.name || 'Learner';
  const activityItems = dashboard?.activities || [];
  const currentLessonNumber = continueLearning?.isCompleted
    ? continueLearning.total || 1
    : Math.min((continueLearning?.completed ?? 0) + 1, continueLearning?.total || 1);

  const stats = useMemo(() => {
    const baseStats = [
      {
        label: 'Learning Progress',
        value: `${dashboard?.stats?.learningProgress ?? 0}%`,
        icon: BiTrendingUp,
        tone: 'primary'
      },
      {
        label: 'Current Streak',
        value: `${dashboard?.stats?.currentStreak ?? 0} days`,
        icon: BiFlag,
        tone: 'accent'
      },
      {
        label: 'Problems Solved',
        value: `${dashboard?.stats?.problemsSolved ?? 0}`,
        icon: BiTargetLock,
        tone: 'success'
      },
      {
        label: 'Projects',
        value: `${dashboard?.stats?.projects ?? 0}`,
        icon: BiCodeAlt,
        tone: 'secondary'
      }
    ];

    return baseStats;
  }, [dashboard]);

  const goToCourses = (courseId, topicId) => {
    if (courseId && topicId) {
      navigate(`/courses/${courseId}/topics/${topicId}`);
      return;
    }
    if (courseId) {
      navigate(`/courses/${courseId}`);
      return;
    }
    navigate('/courses');
  };

  const goToMentor = () => {
    const params = new URLSearchParams();

    if (continueLearning?.course?.title) {
      params.set('course', continueLearning.course.title);
    }

    if (continueLearning?.topic?.title) {
      params.set('topic', continueLearning.topic.title);
    }

    navigate(`/mentor${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const quickActions = [
    {
      label: 'Continue',
      description: continueLearning?.topic?.title || 'Explore your next lesson',
      action: () => goToCourses(continueLearning?.course?.id, continueLearning?.topic?.id),
      icon: BiPlayCircle
    },
    {
      label: 'Practice',
      description: 'Solve a coding challenge',
      action: () => goToCourses(continueLearning?.course?.id, continueLearning?.topic?.id),
      icon: BiBookAlt
    },
    {
      label: 'Ask AI',
      description: 'Get mentor guidance',
      action: goToMentor,
      icon: BiBot
    },
    {
      label: 'Projects',
      description: 'Build something real',
      action: () => navigate('/projects'),
      icon: BiRocket
    }
  ];

  if (loading) {
    return (
      <div className="dashboard-shell container">
        <div className="dashboard-loading glass-panel">
          <div className="dashboard-loading-header" />
          <div className="dashboard-loading-grid">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="dashboard-loading-card" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-shell container">
        <div className="dashboard-error glass-panel">
          <BiErrorCircle className="dashboard-error-icon" />
          <h2>Unable to load your dashboard</h2>
          <p>{error}</p>
          <Button variant="primary" size="medium" onClick={fetchDashboard} icon={BiChevronRight} iconPosition="right">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-shell container">
      <header className="dashboard-header glass-panel">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h1>Welcome back, {userName}</h1>
        </div>
        <div className="header-badge">
          <BiTrophy />
          <span>{dashboard?.stats?.learningProgress ?? 0}% completion</span>
        </div>
      </header>

      <section className="dashboard-stats" aria-label="Learning statistics">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <article key={label} className={`dashboard-stat glass-panel ${tone}`}>
            <div className="dashboard-stat-icon-wrap">
              <Icon className="dashboard-stat-icon" />
            </div>
            <div>
              <p className="dashboard-stat-label">{label}</p>
              <h3>{value}</h3>
            </div>
          </article>
        ))}
      </section>

      <section className="dashboard-main-grid">
        <article className="dashboard-card glass-panel continue-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Continue Learning</p>
              <h2>Learning path</h2>
            </div>
            <BiBookOpen className="section-icon" />
          </div>

          {continueLearning?.course ? (
            <>
              <div className="continue-body">
                <div className="continue-meta-row">
                  <span className="pill">{continueLearning.course.title}</span>
                  {continueLearning.topic?.title ? <span className="pill muted">{continueLearning.topic.title}</span> : null}
                </div>

                <div className="continue-item">
                  <h3>{continueLearning.currentItem?.title || continueLearning.topic?.title || 'Current lesson'}</h3>
                  <p>
                    {continueLearning.isCompleted
                      ? 'Course completed'
                      : `${continueLearning.completed} of ${continueLearning.total} completed`}
                  </p>
                </div>

                <div className="progress-block">
                  <div className="progress-meta">
                    <span>{continueLearning.progress}%</span>
                    <span>
                      {continueLearning.isCompleted
                        ? 'Completed'
                        : `Lesson ${currentLessonNumber} of ${continueLearning.total || 1}`}
                    </span>
                  </div>
                  <div className="progress-bar">
                    <span style={{ width: `${continueLearning.progress}%` }} />
                  </div>
                </div>
              </div>

              <div className="card-actions">
                {continueLearning.isCompleted ? (
                  <>
                    <Button type="button" variant="primary" size="medium" onClick={() => goToCourses(continueLearning.course.id)} icon={BiBookOpen} iconPosition="right">
                      Review Course
                    </Button>
                    <Button type="button" variant="secondary" size="medium" onClick={() => navigate(`/courses?course=${continueLearning.course.id}&view=certificate`)} icon={BiTrophy} iconPosition="right">
                      View Certificate
                    </Button>
                  </>
                ) : (
                  <>
                    <Button type="button" variant="primary" size="medium" onClick={() => goToCourses(continueLearning.course.id, continueLearning.topic?.id)} icon={BiChevronRight} iconPosition="right">
                      Continue Lesson
                    </Button>
                    <Button type="button" variant="secondary" size="medium" onClick={() => goToCourses(continueLearning.course.id)} icon={BiBookOpen} iconPosition="right">
                      View Roadmap
                    </Button>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="empty-panel">
              <h3>Start your learning journey</h3>
              <p>Pick a course and begin your first lesson.</p>
              <Button variant="primary" size="medium" onClick={() => navigate('/courses')} icon={BiBookOpen} iconPosition="right">
                Go to Courses
              </Button>
            </div>
          )}
        </article>

        <aside className="dashboard-card glass-panel mentor-card">
          <div className="section-heading">
            <div>
              <p className="eyebrow">AI Mentor</p>
              <h2>AI Mentor</h2>
            </div>
            <BiBot className="section-icon" />
          </div>

          <p className="mentor-copy">
            {continueLearning?.topic?.title
              ? `Continue from ${continueLearning.topic.title} and keep your momentum.`
              : 'Ask for a focused explanation, a challenge breakdown, or a next-step path.'}
          </p>

          <Button type="button" variant="secondary" size="medium" onClick={goToMentor} icon={BiBot} iconPosition="right">
            Open AI Mentor
          </Button>
        </aside>
      </section>

      <section className="quick-actions-section">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Quick Actions</p>
            <h2>Jump back in</h2>
          </div>
        </div>

        <div className="quick-actions-grid">
          {quickActions.map(({ label, description, action, icon: Icon }) => (
            <button key={label} type="button" className="quick-action glass-panel" onClick={action}>
              <span className="quick-action-icon"><Icon /></span>
              <div>
                <strong>{label}</strong>
                <small>{description}</small>
              </div>
              <BiChevronRight className="quick-action-arrow" />
            </button>
          ))}
        </div>
      </section>

      <section className="activity-panel glass-panel">
        <div className="section-heading compact">
          <div>
            <p className="eyebrow">Insights</p>
            <h2>Learning activity</h2>
          </div>
        </div>

        {activityItems.length ? (
          <ul className="activity-list">
            {activityItems.map((item, index) => (
              <li key={`${item.type}-${item.createdAt}-${index}`} className="activity-item">
                <span className="activity-dot" aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  <small>{new Date(item.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</small>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-panel compact-empty">
            <h3>No activity yet</h3>
            <p>Your recent learning milestones will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
