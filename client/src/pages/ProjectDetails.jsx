import React, { useMemo } from 'react';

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

import {
  projectCatalog
} from '../data/projects';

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
  // PROJECT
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
  // PROJECT STATUS
  // ==================================================

  const projectStatus =
    project.status ||
    'NOT_STARTED';


  const isCompleted =
    projectStatus === 'COMPLETED';


  const isInProgress =
    projectStatus === 'IN_PROGRESS';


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
  // MILESTONE STATUS
  // ==================================================

  const getMilestoneStatus = (
    milestone,
    index
  ) => {

    if (
      milestone.status
    ) {
      return milestone.status;
    }


    if (
      isCompleted
    ) {
      return 'COMPLETED';
    }


    if (
      isInProgress &&
      index === 0
    ) {
      return 'IN_PROGRESS';
    }


    if (
      !isInProgress &&
      index === 0
    ) {
      return 'AVAILABLE';
    }


    return 'LOCKED';

  };


  // ==================================================
  // STATUS ICON
  // ==================================================

  const renderMilestoneIcon = (
    status
  ) => {

    if (
      status === 'COMPLETED'
    ) {
      return (
        <BiCheckCircle />
      );
    }


    if (
      status === 'LOCKED'
    ) {
      return (
        <BiLockAlt />
      );
    }


    if (
      status === 'IN_PROGRESS'
    ) {
      return (
        <BiPlayCircle />
      );
    }


    return (
      <BiChevronRight />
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
                      milestone,
                      index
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
                            renderMilestoneIcon(
                              status
                            )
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