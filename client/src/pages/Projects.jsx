import React, {
  useEffect,
  useMemo,
  useState,
  useCallback
} from 'react';

import {
  BiBookOpen,
  BiChevronRight,
  BiCodeAlt,
  BiSearch,
  BiTimeFive
} from 'react-icons/bi';

import {
  motion
} from 'framer-motion';

import {
  useNavigate
} from 'react-router-dom';

import Button from '../components/Button';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { projectCatalog } from '../data/projects';
import { fetchAllProjectProgress } from '../services/projectApi';

import './Projects.css';


const filters = [
  'All',
  'Frontend',
  'Backend',
  'Full Stack',
  'AI',
  'Beginner',
  'Intermediate',
  'Advanced'
];


const getProjectStatus = (project) => {

  if (project.status === 'COMPLETED') {
    return 'Completed';
  }

  if (project.status === 'IN_PROGRESS') {
    return 'In Progress';
  }

  return 'Not Started';
};


const getActionLabel = (project) => {

  if (project.status === 'COMPLETED') {
    return 'Review Project';
  }

  if (project.status === 'IN_PROGRESS') {
    return 'Continue Project';
  }

  return 'Start Project';
};


const Projects = () => {

  const navigate = useNavigate();

  const [
    activeFilter,
    setActiveFilter
  ] = useState('All');


  const [
    searchTerm,
    setSearchTerm
  ] = useState('');


  // ==================================================
  // REAL PROJECT PROGRESS
  //
  // The catalog (data/projects.js) only holds static content -- title,
  // description, milestones. Per-user status/progress comes from the
  // backend (Project rows) so this list always reflects what the signed-in
  // user has actually done, never a fixed placeholder value.
  // ==================================================

  const [progressBySlug, setProgressBySlug] = useState(null);
  const [progressLoading, setProgressLoading] = useState(true);
  const [progressError, setProgressError] = useState('');

  const loadProgress = useCallback(async () => {
    setProgressLoading(true);
    setProgressError('');

    try {
      const rows = await fetchAllProjectProgress();
      const bySlug = {};
      rows.forEach((row) => {
        if (row.projectSlug) {
          bySlug[row.projectSlug] = row;
        }
      });
      setProgressBySlug(bySlug);
    } catch (error) {
      setProgressError(
        error?.message || 'Unable to load your project progress. Please try again.'
      );
    } finally {
      setProgressLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);


  // ==================================================
  // CATALOG + REAL PROGRESS, MERGED
  // ==================================================

  const projectsWithProgress = useMemo(() => {

    return projectCatalog.map((project) => {
      const progress = progressBySlug?.[project.id];

      return {
        ...project,
        status: progress?.status || 'NOT_STARTED',
        progressPercentage: progress?.progressPercentage ?? 0
      };
    });

  }, [progressBySlug]);


  // ==================================================
  // FILTERED PROJECTS
  // ==================================================

  const filteredProjects = useMemo(() => {

    const normalizedSearch =
      searchTerm
        .trim()
        .toLowerCase();


    return projectsWithProgress.filter(
      (project) => {

        const matchesFilter =
          activeFilter === 'All' ||
          project.category === activeFilter ||
          project.difficulty === activeFilter;


        const searchableText =
          [
            project.title,
            project.description,
            project.category,
            project.difficulty,
            ...project.technologies
          ]
            .join(' ')
            .toLowerCase();


        const matchesSearch =
          !normalizedSearch ||
          searchableText.includes(
            normalizedSearch
          );


        return (
          matchesFilter &&
          matchesSearch
        );

      }
    );

  }, [
    projectsWithProgress,
    activeFilter,
    searchTerm
  ]);


  // ==================================================
  // CONTINUE / START PROJECT
  //
  // The workspace itself starts the project (creates the backend progress
  // row) on first load if needed, so it's always safe to just navigate --
  // this never restarts an in-progress or completed project.
  // ==================================================

  const handleProjectAction = (
    project
  ) => {

    navigate(
      `/projects/${project.id}/workspace`
    );

  };


  // ==================================================
  // VIEW DETAILS
  // ==================================================

  const handleViewDetails = (
    project
  ) => {

    navigate(
      `/projects/${project.id}`
    );

  };


  return (

    <main className="projects-shell container">

      <motion.section
        initial={{
          opacity: 0,
          y: 16
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 0.35
        }}
        className="projects-hero glass-panel"
      >

        <div className="projects-hero-content">

          <span className="projects-eyebrow">
            PROJECT-BASED LEARNING
          </span>


          <h1>
            Build real-world projects
          </h1>


          <p>
            Apply your learning through practical projects
            that turn core concepts into confident,
            portfolio-ready skills.
          </p>


          <span className="projects-count">

            {
              `${projectCatalog.length} guided projects available`
            }

          </span>

        </div>


        {/* SEARCH */}

        <div className="projects-search">

          <BiSearch />

          <input
            type="search"
            placeholder="Search projects"
            value={searchTerm}
            onChange={(event) =>
              setSearchTerm(
                event.target.value
              )
            }
            aria-label="Search projects"
          />

        </div>

      </motion.section>


      {/* ==============================================
          FILTERS
      ============================================== */}

      <section
        className="projects-filters"
        aria-label="Project filters"
      >

        {
          filters.map(
            (filter) => (

              <button
                key={filter}
                type="button"
                className={
                  activeFilter === filter
                    ? 'project-filter active'
                    : 'project-filter'
                }
                onClick={() =>
                  setActiveFilter(filter)
                }
              >
                {filter}
              </button>

            )
          )
        }

      </section>


      {/* ==============================================
          PROJECT LIST
      ============================================== */}

      {
        progressLoading ? (

          <section className="projects-state glass-panel">
            <Loading size="large" label="Loading your projects..." />
          </section>

        ) : progressError ? (

          <section className="projects-state glass-panel">
            <ErrorMessage message={progressError} />
            <Button variant="primary" onClick={loadProgress}>
              Retry
            </Button>
          </section>

        ) : (

          <section
            className="projects-list"
            aria-label="Available projects"
          >

            {
              filteredProjects.length === 0 ? (

                <div className="projects-empty glass-panel">

                  <BiCodeAlt />

                  <h2>
                    No projects found
                  </h2>

                  <p>
                    Try changing your search or filters.
                  </p>

                </div>

              ) : (

                filteredProjects.map(
                  (
                    project,
                    index
                  ) => (

                    <motion.article
                      key={project.id}
                      initial={{
                        opacity: 0,
                        y: 18
                      }}
                      animate={{
                        opacity: 1,
                        y: 0
                      }}
                      transition={{
                        duration: 0.28,
                        delay:
                          Math.min(
                            index * 0.04,
                            0.25
                          )
                      }}
                      className={
                        `project-card glass-panel ${
                          project.featured
                            ? 'featured'
                            : ''
                        }`
                      }
                    >


                      {/* PROJECT VISUAL */}

                      <div
                        className={
                          `project-visual project-visual-${
                            project.accent
                          }`
                        }
                      >

                        <span className="project-brief-label">
                          PROJECT BRIEF
                        </span>


                        <BiCodeAlt />

                      </div>


                      {/* PROJECT CONTENT */}

                      <div className="project-content">


                        {/* META */}

                        <div className="project-meta">

                          <span className="project-pill">
                            {project.category}
                          </span>


                          <span className="project-pill">
                            {project.difficulty}
                          </span>


                          <span className="project-pill project-duration">

                            <BiTimeFive />

                            {`${project.estimatedHours} hours`}

                          </span>

                        </div>


                        {/* TITLE */}

                        <h2>
                          {project.title}
                        </h2>


                        {/* DESCRIPTION */}

                        <p className="project-description">
                          {project.description}
                        </p>


                        {/* TECHNOLOGIES */}

                        <div className="project-technologies">

                          {
                            project.technologies.map(
                              (technology) => (

                                <span
                                  key={technology}
                                  className="technology-pill"
                                >
                                  {technology}
                                </span>

                              )
                            )
                          }

                        </div>


                        {/* STATUS */}

                        <div className="project-progress-header">

                          <span className={`project-status-badge status-${project.status.toLowerCase()}`}>
                            {
                              getProjectStatus(
                                project
                              )
                            }
                          </span>


                          <strong>
                            {
                              `${project.progressPercentage}% complete`
                            }
                          </strong>

                        </div>


                        {/* PROGRESS BAR */}

                        <div
                          className="project-progress-bar"
                          role="progressbar"
                          aria-valuenow={project.progressPercentage}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={
                            `${project.progressPercentage}% complete`
                          }
                        >

                          <motion.span
                            initial={{
                              width: 0
                            }}
                            animate={{
                              width:
                                `${project.progressPercentage}%`
                            }}
                            transition={{
                              duration: 0.55
                            }}
                          />

                        </div>


                        {/* ACTIONS */}

                        <div className="project-actions">

                          <Button
                            variant="primary"
                            icon={BiBookOpen}
                            onClick={() =>
                              handleProjectAction(
                                project
                              )
                            }
                          >
                            {
                              getActionLabel(
                                project
                              )
                            }
                          </Button>


                          <Button
                            variant="secondary"
                            icon={BiChevronRight}
                            iconPosition="right"
                            onClick={() =>
                              handleViewDetails(
                                project
                              )
                            }
                          >
                            View Details
                          </Button>

                        </div>

                      </div>

                    </motion.article>

                  )
                )

              )
            }

          </section>

        )
      }

    </main>

  );

};


export default Projects;
