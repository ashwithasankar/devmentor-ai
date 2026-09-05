import React, {
  useMemo,
  useState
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

import './Projects.css';


const projectCatalog = [

  {
    id: 'ai-study-assistant',

    title: 'AI Study Assistant',

    description:
      'Build an AI-powered workspace that turns study notes into focused explanations and revision prompts.',

    summary:
      'Combine a polished React experience with a safe API layer for guided learning.',

    category: 'AI',

    difficulty: 'Advanced',

    technologies: [
      'React',
      'Node.js',
      'MongoDB',
      'Gemini API'
    ],

    estimatedHours: 18,

    status: 'IN_PROGRESS',

    progressPercentage: 40,

    featured: true,

    accent: 'ai'
  },


  {
    id: 'developer-portfolio',

    title: 'Developer Portfolio',

    description:
      'Create a premium personal portfolio to showcase your projects, skills and development experience.',

    summary:
      'Build a responsive portfolio experience with reusable React components.',

    category: 'Frontend',

    difficulty: 'Beginner',

    technologies: [
      'React',
      'CSS',
      'Framer Motion'
    ],

    estimatedHours: 8,

    status: 'NOT_STARTED',

    progressPercentage: 0,

    featured: false,

    accent: 'frontend'
  },


  {
    id: 'task-management-api',

    title: 'Task Management API',

    description:
      'Build a backend API for creating, updating, assigning and tracking tasks.',

    summary:
      'Practice backend architecture, authentication and REST API design.',

    category: 'Backend',

    difficulty: 'Intermediate',

    technologies: [
      'Node.js',
      'Express',
      'MongoDB',
      'JWT'
    ],

    estimatedHours: 12,

    status: 'NOT_STARTED',

    progressPercentage: 0,

    featured: false,

    accent: 'backend'
  },


  {
    id: 'full-stack-job-board',

    title: 'Full Stack Job Board',

    description:
      'Build a complete platform where companies can post jobs and developers can discover opportunities.',

    summary:
      'Combine frontend, backend, authentication and database workflows.',

    category: 'Full Stack',

    difficulty: 'Advanced',

    technologies: [
      'React',
      'Node.js',
      'Express',
      'MongoDB'
    ],

    estimatedHours: 22,

    status: 'NOT_STARTED',

    progressPercentage: 0,

    featured: false,

    accent: 'fullstack'
  },


  {
    id: 'smart-code-reviewer',

    title: 'Smart Code Reviewer',

    description:
      'Create an AI-assisted application that reviews code and provides useful development feedback.',

    summary:
      'Learn how to integrate AI capabilities into a practical developer tool.',

    category: 'AI',

    difficulty: 'Intermediate',

    technologies: [
      'React',
      'Node.js',
      'Gemini API'
    ],

    estimatedHours: 14,

    status: 'NOT_STARTED',

    progressPercentage: 0,

    featured: false,

    accent: 'ai'
  },


  {
    id: 'ecommerce-dashboard',

    title: 'E-Commerce Dashboard',

    description:
      'Build an interactive dashboard for managing products, orders and business insights.',

    summary:
      'Practice reusable UI architecture and dashboard data presentation.',

    category: 'Frontend',

    difficulty: 'Intermediate',

    technologies: [
      'React',
      'Charts',
      'CSS'
    ],

    estimatedHours: 15,

    status: 'NOT_STARTED',

    progressPercentage: 0,

    featured: false,

    accent: 'frontend'
  },


  {
    id: 'authentication-service',

    title: 'Authentication Service',

    description:
      'Create a secure authentication service with registration, login and protected routes.',

    summary:
      'Learn practical authentication architecture for modern web applications.',

    category: 'Backend',

    difficulty: 'Intermediate',

    technologies: [
      'Node.js',
      'Express',
      'JWT',
      'MongoDB'
    ],

    estimatedHours: 10,

    status: 'NOT_STARTED',

    progressPercentage: 0,

    featured: false,

    accent: 'backend'
  },


  {
    id: 'collaborative-workspace',

    title: 'Collaborative Workspace',

    description:
      'Build a full-stack workspace where users can organize and manage collaborative projects.',

    summary:
      'Practice complex application state, backend integration and scalable UI architecture.',

    category: 'Full Stack',

    difficulty: 'Advanced',

    technologies: [
      'React',
      'Node.js',
      'Socket.io',
      'MongoDB'
    ],

    estimatedHours: 24,

    status: 'NOT_STARTED',

    progressPercentage: 0,

    featured: false,

    accent: 'fullstack'
  }

];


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
  // FILTERED PROJECTS
  // ==================================================

  const filteredProjects = useMemo(() => {

    const normalizedSearch =
      searchTerm
        .trim()
        .toLowerCase();


    return projectCatalog.filter(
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
    activeFilter,
    searchTerm
  ]);


  // ==================================================
  // CONTINUE / START PROJECT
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

                      <span>
                        {
                          getProjectStatus(
                            project
                          )
                        }
                      </span>


                      <strong>
                        {
                          project.status ===
                          'NOT_STARTED'
                            ? '0% complete'
                            : `${project.progressPercentage}% complete`
                        }
                      </strong>

                    </div>


                    {/* PROGRESS BAR */}

                    <div
                      className="project-progress-bar"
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

    </main>

  );

};


export default Projects;