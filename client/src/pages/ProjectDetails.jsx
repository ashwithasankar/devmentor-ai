import React, {
  useCallback,
  useEffect,
  useMemo,
  useState
} from 'react';

import {
  useNavigate,
  useParams
} from 'react-router-dom';

import {
  motion
} from 'framer-motion';

import {
  BiArrowBack,
  BiBookOpen,
  BiCheckCircle,
  BiChevronRight,
  BiCodeAlt,
  BiLockAlt,
  BiPlayCircle,
  BiTimeFive
} from 'react-icons/bi';

import Button from '../components/Button';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';

import {
  projectCatalog,
  getMilestoneStatus
} from '../data/projects';

import { fetchProjectProgress } from '../services/projectApi';

import './ProjectDetails.css';


const ProjectDetails = () => {

  // ==================================================
  // ROUTER
  // ==================================================

  const navigate = useNavigate();

  const {
    projectId
  } = useParams();


  // ==================================================
  // PROJECT (static catalog content)
  // ==================================================

  const project = useMemo(() => {

    return (
      projectCatalog.find(
        (item) =>
          item.id === projectId
      ) ||
      null
    );

  }, [
    projectId
  ]);


  // ==================================================
  // REAL PROJECT PROGRESS
  // ==================================================

  const [progress, setProgress] = useState(null);
  const [progressLoading, setProgressLoading] = useState(true);
  const [progressError, setProgressError] = useState('');

  const loadProgress = useCallback(async () => {

    if (!project) {
      setProgressLoading(false);
      return;
    }

    setProgressLoading(true);
    setProgressError('');

    try {
      const data = await fetchProjectProgress(project.id);
      setProgress(data);
    } catch (error) {
      setProgressError(
        error?.message || 'Unable to load your project progress. Please try again.'
      );
    } finally {
      setProgressLoading(false);
    }

  }, [project]);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);


  // ==================================================
  // PROJECT NOT FOUND
  // ==================================================

  if (!project) {

    return (
      <main className="project-details-shell container">

        <section className="project-details-not-found glass-panel">

          <BiCodeAlt />

          <h1>
            Project not found
          </h1>

          <p>
            The project you are looking for does not exist.
          </p>

          <Button
            variant="primary"
            icon={BiArrowBack}
            onClick={() =>
              navigate('/projects')
            }
          >
            Back to Projects
          </Button>

        </section>

      </main>
    );
  }


  // ==================================================
  // LOADING / ERROR
  // ==================================================

  if (progressLoading) {
    return (
      <main className="project-details-shell container">
        <section className="project-details-not-found glass-panel">
          <Loading size="large" label="Loading project details..." />
        </section>
      </main>
    );
  }

  if (progressError) {
    return (
      <main className="project-details-shell container">
        <section className="project-details-not-found glass-panel">
          <ErrorMessage message={progressError} />
          <Button variant="primary" icon={BiArrowBack} onClick={loadProgress}>
            Retry
          </Button>
        </section>
      </main>
    );
  }


  // ==================================================
  // PROJECT STATUS (real, from the backend -- NOT_STARTED
  // when the user has never opened this project's workspace)
  // ==================================================

  const projectStatus =
    progress?.status ||
    'NOT_STARTED';


  const isCompleted =
    projectStatus === 'COMPLETED';


  const isInProgress =
    projectStatus === 'IN_PROGRESS';


  const progressPercentage =
    progress?.progressPercentage ?? 0;


  // ==================================================
  // PRIMARY BUTTON LABEL
  // ==================================================

  const actionLabel =
    isCompleted
      ? 'Review Project'
      : isInProgress
        ? 'Continue Project'
        : 'Start Project';


  // ==================================================
  // OPEN WORKSPACE
  // ==================================================

  const handleProjectAction = () => {

    navigate(
      `/projects/${project.id}/workspace`
    );

  };


  // ==================================================
  // PAGE
  // ==================================================

  return (

    <main className="project-details-shell container">

      <motion.article

        initial={{
          opacity: 0,
          y: 14
        }}

        animate={{
          opacity: 1,
          y: 0
        }}

        transition={{
          duration: 0.28
        }}

        className="project-details-page"
      >


        {/* ============================================
            BREADCRUMB
        ============================================ */}

        <nav
          className="project-details-breadcrumb"
          aria-label="Breadcrumb"
        >

          <button
            type="button"
            onClick={() =>
              navigate('/projects')
            }
          >
            Projects
          </button>

          <span>/</span>

          <span
            aria-current="page"
          >
            {project.title}
          </span>

        </nav>


        {/* ============================================
            PROJECT HERO
        ============================================ */}

        <section
          className="project-details-hero glass-panel"
        >

          <div className="project-details-hero-content">


            {/* META */}

            <div className="project-details-meta">

              <span className="project-detail-pill">

                {project.category}

              </span>


              <span className="project-detail-pill">

                {project.difficulty}

              </span>


              <span className="project-detail-pill">

                <BiTimeFive />

                {project.estimatedHours} hours

              </span>


              <span className={`project-detail-pill project-status-badge status-${projectStatus.toLowerCase()}`}>

                {projectStatus.replace('_', ' ')}

              </span>

            </div>


            {/* TITLE */}

            <h1>

              {project.title}

            </h1>


            {/* SUMMARY */}

            <p className="project-details-summary">

              {project.summary ||
                project.description}

            </p>


            {/* TECHNOLOGIES */}

            <div className="project-details-technologies">

              {
                project.technologies?.map(
                  (technology) => (

                    <span
                      key={technology}
                    >

                      {technology}

                    </span>

                  )
                )
              }

            </div>


            {/* PROGRESS (only once the user has actually started) */}

            {
              progress && (

                <div className="project-progress-bar" role="progressbar" aria-valuenow={progressPercentage} aria-valuemin={0} aria-valuemax={100} aria-label={`${progressPercentage}% complete`}>

                  <motion.span
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercentage}%` }}
                    transition={{ duration: 0.55 }}
                  />

                </div>

              )
            }

          </div>


          {/* HERO VISUAL */}

          <div
            className={`project-details-visual project-accent-${project.accent || 'default'}`}
          >

            <span>

              PROJECT BRIEF

            </span>


            <BiCodeAlt />

          </div>

        </section>


        {/* ============================================
            PROJECT BRIEF
        ============================================ */}

        <section
          className="project-details-section glass-panel"
        >

          <div className="project-section-heading">

            <BiBookOpen />

            <h2>
              Project Brief
            </h2>

          </div>


          <p>

            {
              project.projectBrief ||
              project.description
            }

          </p>

        </section>


        {/* ============================================
            LEARNING OUTCOMES
        ============================================ */}

        <section
          className="project-details-section glass-panel"
        >

          <div className="project-section-heading">

            <BiCheckCircle />

            <h2>
              Skills You Will Practice
            </h2>

          </div>


          <ul className="project-learning-outcomes">

            {
              project.learningOutcomes?.map(
                (outcome) => (

                  <li
                    key={outcome}
                  >

                    <BiCheckCircle />

                    <span>

                      {outcome}

                    </span>

                  </li>

                )
              )
            }

          </ul>

        </section>


        {/* ============================================
            REQUIREMENTS
        ============================================ */}

        <section
          className="project-details-section glass-panel"
        >

          <div className="project-section-heading">

            <BiCodeAlt />

            <h2>
              Project Requirements
            </h2>

          </div>


          <div className="project-requirements-grid">

            {
              project.requirements?.map(
                (
                  requirement,
                  index
                ) => (

                  <div
                    className="project-requirement-item"
                    key={`${requirement}-${index}`}
                  >

                    <span>

                      {String(
                        index + 1
                      ).padStart(
                        2,
                        '0'
                      )}

                    </span>


                    <p>

                      {requirement}

                    </p>

                  </div>

                )
              )
            }

          </div>

        </section>


        {/* ============================================
            MILESTONES
        ============================================ */}

        <section
          className="project-details-section glass-panel"
        >

          <div className="project-section-heading">

            <BiChevronRight />

            <h2>
              Project Milestones
            </h2>

          </div>


          <div className="project-milestones">

            {
              project.milestones?.map(
                (
                  milestone,
                  index
                ) => {

                  const status =
                    getMilestoneStatus(
                      project,
                      milestone,
                      progress
                    );


                  return (

                    <motion.div

                      key={
                        milestone.id
                      }

                      initial={{
                        opacity: 0,
                        y: 10
                      }}

                      whileInView={{
                        opacity: 1,
                        y: 0
                      }}

                      viewport={{
                        once: true
                      }}

                      transition={{
                        duration: 0.2,
                        delay:
                          index * 0.04
                      }}

                      className={
                        `project-milestone milestone-${status.toLowerCase()}`
                      }
                    >


                      {/* NUMBER */}

                      <div
                        className="milestone-number"
                      >

                        {
                          milestone.order ||
                          index + 1
                        }

                      </div>


                      {/* CONTENT */}

                      <div
                        className="milestone-content"
                      >

                        <span>

                          MILESTONE{' '}

                          {
                            milestone.order ||
                            index + 1
                          }

                        </span>


                        <h3>

                          {milestone.title}

                        </h3>


                        <p>

                          {
                            milestone.description
                          }

                        </p>

                      </div>


                      {/* STATUS */}

                      <div
                        className="milestone-status"
                      >

                        <span
                          className={
                            `milestone-status-icon status-${status.toLowerCase()}`
                          }
                        >

                          {
                            status === 'COMPLETED' ? <BiCheckCircle /> :
                            status === 'LOCKED' ? <BiLockAlt /> :
                            status === 'IN_PROGRESS' ? <BiPlayCircle /> :
                            <BiChevronRight />
                          }

                        </span>


                        <small>

                          {
                            status.replace(
                              '_',
                              ' '
                            )
                          }

                        </small>

                      </div>

                    </motion.div>

                  );

                }
              )
            }

          </div>

        </section>


        {/* ============================================
            ACTIONS
        ============================================ */}

        <section
          className="project-details-actions"
        >

          <Button
            variant="secondary"
            icon={BiArrowBack}
            onClick={() =>
              navigate('/projects')
            }
          >

            Back to Projects

          </Button>


          <Button
            variant="primary"
            icon={
              isCompleted
                ? BiBookOpen
                : BiChevronRight
            }
            iconPosition="right"
            onClick={
              handleProjectAction
            }
          >

            {actionLabel}

          </Button>

        </section>


      </motion.article>

    </main>

  );

};


export default ProjectDetails;
