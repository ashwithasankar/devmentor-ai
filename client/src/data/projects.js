// ==================================================
// DEVMENTOR AI - PROJECT DATA
// ==================================================

export const PROJECT_STATUS = {
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED'
};


export const MILESTONE_STATUS = {
  LOCKED: 'LOCKED',
  AVAILABLE: 'AVAILABLE',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED'
};


// ==================================================
// PROJECT CATALOG
// ==================================================

export const projectCatalog = [

  // ==================================================
  // AI STUDY ASSISTANT
  // ==================================================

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

    featured: true,

    accent: 'ai',


    // ==============================================
    // PROJECT BRIEF
    // ==============================================

    projectBrief:
      'Build an AI-powered study assistant that helps students ask questions, understand concepts, and organize their learning. The application should provide a clean chat interface and communicate with an AI service through a backend API.',


    // ==============================================
    // LEARNING OUTCOMES
    // ==============================================

    learningOutcomes: [
      'Build a modern React user interface.',
      'Create reusable React components.',
      'Manage application state.',
      'Connect a frontend to backend APIs.',
      'Integrate an AI service safely.',
      'Handle loading and error states.',
      'Design responsive interfaces.'
    ],


    // ==============================================
    // PROJECT REQUIREMENTS
    // ==============================================

    requirements: [
      'Create a responsive user interface.',
      'Implement a chat experience.',
      'Connect the application to an API.',
      'Display AI responses.',
      'Maintain message history.',
      'Handle API errors.',
      'Ensure the application works on mobile devices.'
    ],


    // ==============================================
    // MILESTONES
    // ==============================================

    milestones: [

      {
        id: 'project-setup',

        order: 1,

        title: 'Project Setup',

        description:
          'Set up the initial project structure and prepare the development environment.',


        instructions: [
          'Create the React application.',
          'Open the project in VS Code.',
          'Review the default project structure.',
          'Create folders for components, pages, and services.',
          'Create the initial application layout.',
          'Run the development server successfully.'
        ],


        requirements: [
          'React application is created successfully.',
          'Development server runs without errors.',
          'Components folder exists.',
          'Pages folder exists.',
          'Services folder exists.',
          'Initial application structure is organized.'
        ],


        hints: [
          'Keep folders organized by responsibility.',
          'Avoid putting all components in one file.',
          'Use clear and meaningful file names.'
        ],


        expectedFiles: [
          'src/components',
          'src/pages',
          'src/services',
          'src/App.jsx'
        ]
      },


      {
        id: 'core-ui',

        order: 2,

        title: 'Core User Interface',

        description:
          'Build the main interface for the AI Study Assistant.',


        instructions: [
          'Create the main application page.',
          'Create a header component.',
          'Create the chat message area.',
          'Create the message input component.',
          'Add send button functionality to the interface.',
          'Style the layout for desktop and mobile.'
        ],


        requirements: [
          'Main page layout exists.',
          'Chat interface is visible.',
          'Message input is available.',
          'Send button is available.',
          'Layout is responsive.',
          'Components are reusable.'
        ],


        hints: [
          'Separate the message list from the input component.',
          'Use Flexbox or CSS Grid for the layout.',
          'Start with static messages before adding API logic.'
        ],


        expectedFiles: [
          'src/components/Header.jsx',
          'src/components/ChatMessage.jsx',
          'src/components/ChatInput.jsx',
          'src/pages/StudyAssistant.jsx'
        ]
      },


      {
        id: 'application-logic',

        order: 3,

        title: 'Application Logic',

        description:
          'Implement message state and basic chat interactions.',


        instructions: [
          'Create state for chat messages.',
          'Capture user input.',
          'Add new user messages to the message list.',
          'Clear the input after sending.',
          'Display messages dynamically.',
          'Prepare message objects for future API responses.'
        ],


        requirements: [
          'User messages are stored in state.',
          'Messages render dynamically.',
          'Input clears after sending.',
          'Each message has a unique identifier.',
          'Message roles can distinguish user and AI messages.'
        ],


        hints: [
          'Use useState for message management.',
          'Store messages as objects instead of plain strings.',
          'Think about the structure needed for API responses later.'
        ],


        expectedFiles: [
          'src/pages/StudyAssistant.jsx',
          'src/components/ChatMessage.jsx',
          'src/components/ChatInput.jsx'
        ]
      },


      {
        id: 'api-integration',

        order: 4,

        title: 'AI API Integration',

        description:
          'Connect the frontend application to a backend API that communicates with an AI service.',


        instructions: [
          'Create a backend API endpoint.',
          'Create a frontend API service.',
          'Send user messages to the backend.',
          'Receive the AI response.',
          'Display the AI response in the chat.',
          'Handle loading states.',
          'Handle API errors safely.'
        ],


        requirements: [
          'Frontend can call the backend API.',
          'User messages are sent successfully.',
          'AI responses are displayed.',
          'Loading state is visible.',
          'Errors are handled gracefully.',
          'Sensitive API keys are not exposed in the frontend.'
        ],


        hints: [
          'Keep API keys in environment variables.',
          'Create a dedicated API service file.',
          'Do not call the AI provider directly from the browser if it exposes secret credentials.'
        ],


        expectedFiles: [
          'src/services/api.js',
          'server/routes/aiRoutes.js',
          'server/controllers/aiController.js'
        ]
      },


      {
        id: 'testing-polish',

        order: 5,

        title: 'Testing and Polish',

        description:
          'Test the application, improve the user experience, and prepare the project for completion.',


        instructions: [
          'Test the application with different messages.',
          'Test loading states.',
          'Test API error scenarios.',
          'Check the mobile layout.',
          'Improve spacing and visual consistency.',
          'Review the project structure.',
          'Fix any remaining issues.'
        ],


        requirements: [
          'Application works correctly.',
          'Errors do not break the interface.',
          'Mobile layout is usable.',
          'Loading feedback is clear.',
          'Code structure is organized.',
          'Project is ready for demonstration.'
        ],


        hints: [
          'Test both successful and failed API requests.',
          'Use browser responsive tools to test mobile layouts.',
          'Review the project as if another developer will maintain it.'
        ],


        expectedFiles: [
          'Updated project files based on testing results'
        ]
      }

    ]
  },


  // ==================================================
  // PERSONAL PORTFOLIO
  // ==================================================

  {
    id: 'personal-portfolio',

    title: 'Personal Portfolio',

    description:
      'Create a responsive developer portfolio that presents your work, skills, and contact details.',

    summary:
      'A polished frontend foundation for your personal brand.',

    category: 'Frontend',

    difficulty: 'Beginner',

    technologies: [
      'React',
      'CSS',
      'Framer Motion'
    ],

    estimatedHours: 8,

    featured: false,

    accent: 'frontend',


    projectBrief:
      'Build a professional developer portfolio that presents your skills, projects, experience, and contact information using a modern responsive interface.',


    learningOutcomes: [
      'Build reusable React components.',
      'Create responsive layouts.',
      'Use CSS for professional styling.',
      'Add subtle animations with Framer Motion.',
      'Structure a frontend application cleanly.'
    ],


    requirements: [
      'Hero section.',
      'About section.',
      'Skills section.',
      'Projects section.',
      'Contact section.',
      'Responsive navigation.'
    ],


    milestones: [
      {
        id: 'portfolio-setup',
        order: 1,
        title: 'Project Setup',
        description: 'Create and organize the portfolio project.',

        instructions: [
          'Create the React project.',
          'Create components and pages folders.',
          'Plan the portfolio sections.',
          'Set up the main application.'
        ],

        requirements: [
          'Project runs successfully.',
          'Folders are organized.',
          'Main application structure exists.'
        ],

        hints: [
          'Plan the sections before styling.',
          'Keep components reusable.'
        ],

        expectedFiles: [
          'src/components',
          'src/pages',
          'src/App.jsx'
        ]
      },

      {
        id: 'portfolio-ui',
        order: 2,
        title: 'Portfolio UI',
        description: 'Build the main portfolio interface.',

        instructions: [
          'Create the navigation.',
          'Create the hero section.',
          'Create the about section.',
          'Create skills and projects sections.'
        ],

        requirements: [
          'All main sections exist.',
          'Navigation works.',
          'Layout is responsive.'
        ],

        hints: [
          'Create separate components for major sections.'
        ],

        expectedFiles: [
          'src/components/Navbar.jsx',
          'src/components/Hero.jsx',
          'src/components/About.jsx',
          'src/components/Projects.jsx'
        ]
      },

      {
        id: 'portfolio-animation',
        order: 3,
        title: 'Animations',
        description: 'Add subtle interactions and animations.',

        instructions: [
          'Install or configure Framer Motion.',
          'Add entrance animations.',
          'Add hover interactions.',
          'Avoid excessive animations.'
        ],

        requirements: [
          'Animations improve the experience.',
          'Page remains performant.',
          'Animations work on mobile.'
        ],

        hints: [
          'Use animation sparingly.'
        ],

        expectedFiles: [
          'Updated React components'
        ]
      },

      {
        id: 'portfolio-responsive',
        order: 4,
        title: 'Responsive Design',
        description: 'Optimize the portfolio for different devices.',

        instructions: [
          'Test desktop layout.',
          'Test tablet layout.',
          'Test mobile layout.',
          'Fix spacing and navigation issues.'
        ],

        requirements: [
          'Mobile layout works.',
          'Content remains readable.',
          'Navigation is usable.'
        ],

        hints: [
          'Use browser responsive testing tools.'
        ],

        expectedFiles: [
          'Updated CSS files'
        ]
      },

      {
        id: 'portfolio-polish',
        order: 5,
        title: 'Final Polish',
        description: 'Review and prepare the portfolio.',

        instructions: [
          'Review all sections.',
          'Check links.',
          'Fix visual issues.',
          'Prepare the project for deployment.'
        ],

        requirements: [
          'Project is polished.',
          'Links work.',
          'Responsive layout works.'
        ],

        hints: [
          'Review the project like a recruiter.'
        ],

        expectedFiles: [
          'Final project files'
        ]
      }
    ]
  }

];


// ==================================================
// PROJECT LOOKUP
// ==================================================

export const getProjectById = (projectId) => {
  return (
    projectCatalog.find(
      (project) =>
        project.id === projectId
    ) || null
  );
};


// ==================================================
// PROJECT PROGRESS STORAGE
// ==================================================

const STORAGE_KEY =
  'devmentor-project-progress';


const isBrowser =
  typeof window !== 'undefined';


// ==================================================
// GET ALL PROJECT PROGRESS
// ==================================================

export const getProjectProgress = () => {

  if (!isBrowser) {
    return {};
  }


  try {

    const storedProgress =
      localStorage.getItem(
        STORAGE_KEY
      );


    if (!storedProgress) {
      return {};
    }


    return JSON.parse(
      storedProgress
    );

  } catch (error) {

    console.error(
      'Failed to load project progress:',
      error
    );

    return {};
  }
};


// ==================================================
// SAVE PROJECT PROGRESS
// ==================================================

export const saveProjectProgress = (
  progressData
) => {

  if (!isBrowser) {
    return;
  }


  try {

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(progressData)
    );

  } catch (error) {

    console.error(
      'Failed to save project progress:',
      error
    );
  }
};


// ==================================================
// GET SINGLE PROJECT PROGRESS
// ==================================================

export const getProjectProgressById = (
  projectId
) => {

  const allProgress =
    getProjectProgress();


  return (
    allProgress[projectId] ||
    null
  );
};


// ==================================================
// START PROJECT
// ==================================================

export const startProject = (
  project
) => {

  const existingProgress =
    getProjectProgressById(
      project.id
    );


  if (existingProgress) {
    return existingProgress;
  }


  const firstMilestone =
    project.milestones?.[0];


  const newProgress = {
    status:
      PROJECT_STATUS.IN_PROGRESS,

    completedMilestones: [],

    currentMilestoneId:
      firstMilestone?.id || null,

    progressPercentage: 0
  };


  const allProgress =
    getProjectProgress();


  allProgress[project.id] =
    newProgress;


  saveProjectProgress(
    allProgress
  );


  return newProgress;
};


// ==================================================
// COMPLETE MILESTONE
// ==================================================

export const completeMilestone = (
  project,
  milestoneId
) => {

  const currentProgress =
    getProjectProgressById(
      project.id
    ) ||
    startProject(project);


  const completedMilestones =
    Array.from(
      new Set([
        ...currentProgress.completedMilestones,
        milestoneId
      ])
    );


  const totalMilestones =
    project.milestones.length;


  const completedCount =
    completedMilestones.length;


  const isProjectCompleted =
    completedCount >=
    totalMilestones;


  const currentMilestoneIndex =
    project.milestones.findIndex(
      (milestone) =>
        milestone.id === milestoneId
    );


  const nextMilestone =
    project.milestones[
      currentMilestoneIndex + 1
    ];


  const progressPercentage =
    Math.round(
      (
        completedCount /
        totalMilestones
      ) * 100
    );


  const updatedProgress = {

    status:
      isProjectCompleted
        ? PROJECT_STATUS.COMPLETED
        : PROJECT_STATUS.IN_PROGRESS,


    completedMilestones,


    currentMilestoneId:
      isProjectCompleted
        ? milestoneId
        : nextMilestone?.id ||
          milestoneId,


    progressPercentage
  };


  const allProgress =
    getProjectProgress();


  allProgress[project.id] =
    updatedProgress;


  saveProjectProgress(
    allProgress
  );


  return updatedProgress;
};


// ==================================================
// GET CURRENT MILESTONE
// ==================================================

export const getCurrentMilestone = (
  project,
  progress
) => {

  if (!project?.milestones?.length) {
    return null;
  }


  const milestoneId =
    progress?.currentMilestoneId;


  return (
    project.milestones.find(
      (milestone) =>
        milestone.id === milestoneId
    ) ||
    project.milestones[0]
  );
};


// ==================================================
// GET MILESTONE STATUS
// ==================================================

export const getMilestoneStatus = (
  project,
  milestone,
  progress
) => {

  const completedMilestones =
    progress?.completedMilestones ||
    [];


  // Completed
  if (
    completedMilestones.includes(
      milestone.id
    )
  ) {
    return MILESTONE_STATUS.COMPLETED;
  }


  const currentMilestoneId =
    progress?.currentMilestoneId;


  // Current milestone
  if (
    milestone.id ===
    currentMilestoneId
  ) {
    return MILESTONE_STATUS.IN_PROGRESS;
  }


  const milestoneIndex =
    project.milestones.findIndex(
      (item) =>
        item.id === milestone.id
    );


  const completedCount =
    completedMilestones.length;


  // Next available milestone
  if (
    milestoneIndex ===
    completedCount
  ) {
    return MILESTONE_STATUS.AVAILABLE;
  }


  return MILESTONE_STATUS.LOCKED;
};