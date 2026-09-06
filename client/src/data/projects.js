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

    status: 'IN_PROGRESS',

    progressPercentage: 40,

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
    id: 'developer-portfolio',

    title: 'Developer Portfolio',

    description:
      'Create a premium personal portfolio to showcase your projects, skills and development experience.',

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

    status: 'NOT_STARTED',

    progressPercentage: 0,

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
  },


  // ==================================================
  // TASK MANAGEMENT API
  // ==================================================

  {
    id: 'task-management-api',
    title: 'Task Management API',
    description: 'Build a backend API for creating, updating, assigning and tracking tasks.',
    summary: 'Practice backend architecture, authentication and REST API design.',
    category: 'Backend',
    difficulty: 'Intermediate',
    technologies: ['Node.js', 'Express', 'MongoDB', 'JWT'],
    estimatedHours: 12,
    status: 'NOT_STARTED',
    progressPercentage: 0,
    featured: false,
    accent: 'backend',

    projectBrief:
      'Build a REST API that lets authenticated users create tasks, assign them, update their status, and track progress across a project.',

    learningOutcomes: [
      'Design a REST API around resources and HTTP verbs.',
      'Model relational-style data in MongoDB with Mongoose or Prisma.',
      'Implement JWT-based authentication and route protection.',
      'Validate request input on the server.',
      'Handle errors consistently across endpoints.'
    ],

    requirements: [
      'Users can register and log in.',
      'Authenticated users can create, read, update and delete tasks.',
      'Tasks can be assigned a status (todo/in-progress/done).',
      'Only the task owner can modify or delete it.',
      'Invalid requests return clear error responses.'
    ],

    milestones: [
      {
        id: 'task-api-setup',
        order: 1,
        title: 'API and Database Setup',
        description: 'Set up the Express server and connect it to MongoDB.',
        instructions: [
          'Initialize a Node.js project and install Express.',
          'Set up environment variables for the database connection.',
          'Connect to MongoDB.',
          'Create a Task model with title, description, status and owner fields.',
          'Add a health-check route.'
        ],
        requirements: [
          'Server starts without errors.',
          'Database connection succeeds.',
          'Task model is defined.'
        ],
        hints: [
          'Keep configuration in a .env file, never commit it.',
          'Test the DB connection before building routes.'
        ],
        expectedFiles: ['server/index.js', 'server/models/Task.js', 'server/config/db.js']
      },
      {
        id: 'task-api-auth',
        order: 2,
        title: 'Authentication',
        description: 'Add registration, login and JWT-protected routes.',
        instructions: [
          'Create a User model with a hashed password.',
          'Implement register and login endpoints.',
          'Issue a JWT on successful login.',
          'Create middleware that verifies the JWT on protected routes.'
        ],
        requirements: [
          'Passwords are hashed, never stored in plain text.',
          'Login returns a valid token.',
          'Protected routes reject requests without a valid token.'
        ],
        hints: [
          'Use bcrypt for password hashing.',
          'Return 401 for missing/invalid tokens, not 500.'
        ],
        expectedFiles: ['server/models/User.js', 'server/controllers/authController.js', 'server/middleware/auth.js']
      },
      {
        id: 'task-api-crud',
        order: 3,
        title: 'Task CRUD Endpoints',
        description: 'Implement the core task management endpoints.',
        instructions: [
          'Create endpoints to create, list, update and delete tasks.',
          'Scope list/update/delete operations to the authenticated user.',
          'Support filtering tasks by status.',
          'Return meaningful HTTP status codes for each outcome.'
        ],
        requirements: [
          'A user cannot see or modify another user\'s tasks.',
          'Status filter works correctly.',
          'Endpoints return correct status codes (200/201/404/403).'
        ],
        hints: [
          'Always check task ownership before allowing update/delete.',
          'Use query parameters for filtering, not new routes per filter.'
        ],
        expectedFiles: ['server/controllers/taskController.js', 'server/routes/taskRoutes.js']
      },
      {
        id: 'task-api-testing',
        order: 4,
        title: 'Validation, Errors and Testing',
        description: 'Harden the API and verify it behaves correctly end to end.',
        instructions: [
          'Add input validation for all write endpoints.',
          'Centralize error handling in one place.',
          'Test the full flow with a REST client (register, login, create task, update, delete).',
          'Document the available endpoints.'
        ],
        requirements: [
          'Invalid input is rejected with a clear message.',
          'Errors never leak stack traces to the client.',
          'The full flow works end to end.'
        ],
        hints: [
          'Use a single error-handling middleware at the end of the middleware chain.',
          'Test both the success path and the failure path for each endpoint.'
        ],
        expectedFiles: ['server/middleware/errorHandler.js', 'README.md']
      }
    ]
  },


  // ==================================================
  // FULL STACK JOB BOARD
  // ==================================================

  {
    id: 'full-stack-job-board',
    title: 'Full Stack Job Board',
    description: 'Build a complete platform where companies can post jobs and developers can discover opportunities.',
    summary: 'Combine frontend, backend, authentication and database workflows.',
    category: 'Full Stack',
    difficulty: 'Advanced',
    technologies: ['React', 'Node.js', 'Express', 'MongoDB'],
    estimatedHours: 22,
    status: 'NOT_STARTED',
    progressPercentage: 0,
    featured: false,
    accent: 'fullstack',

    projectBrief:
      'Build a full-stack job board where companies can post openings and developers can browse, search and apply to jobs, backed by a real API and database.',

    learningOutcomes: [
      'Design a data model with multiple related entities (users, companies, jobs, applications).',
      'Build a searchable, filterable list UI.',
      'Implement role-based access (company vs. applicant).',
      'Connect a React frontend to a Node/Express API end to end.',
      'Handle pagination for large result sets.'
    ],

    requirements: [
      'Companies can post and manage job listings.',
      'Developers can browse and search jobs.',
      'Developers can apply to a job.',
      'Companies can view applicants for their listings.',
      'Listings are paginated.'
    ],

    milestones: [
      {
        id: 'job-board-setup',
        order: 1,
        title: 'Project and Data Model Setup',
        description: 'Scaffold the client/server structure and design the data model.',
        instructions: [
          'Create the client (React) and server (Express) projects.',
          'Design User, Job and Application models.',
          'Set up the MongoDB connection.',
          'Set up the base API route structure.'
        ],
        requirements: [
          'Client and server run independently.',
          'Models reflect the relationships between users, jobs and applications.'
        ],
        hints: [
          'Decide up front whether a user can be both a company and an applicant, or only one role.'
        ],
        expectedFiles: ['client/src/App.jsx', 'server/models/Job.js', 'server/models/Application.js']
      },
      {
        id: 'job-board-api',
        order: 2,
        title: 'Job Listings API',
        description: 'Build the backend for creating and browsing job listings.',
        instructions: [
          'Implement create/update/delete for job listings (company-only).',
          'Implement a public listing endpoint with search and filters.',
          'Add pagination to the listing endpoint.',
          'Protect write operations with authentication.'
        ],
        requirements: [
          'Only authenticated companies can create/edit/delete their own listings.',
          'The public listing endpoint supports search by keyword.',
          'Pagination returns the correct page and total count.'
        ],
        hints: [
          'Use skip/limit or cursor-based pagination consistently.',
          'Keep the public read endpoint separate from the protected write endpoints.'
        ],
        expectedFiles: ['server/controllers/jobController.js', 'server/routes/jobRoutes.js']
      },
      {
        id: 'job-board-frontend',
        order: 3,
        title: 'Frontend: Browse and Apply',
        description: 'Build the developer-facing browsing and application experience.',
        instructions: [
          'Build a job listing page with search and filter controls.',
          'Build a job details page.',
          'Implement an apply flow that submits an Application.',
          'Handle loading and empty states.'
        ],
        requirements: [
          'Search and filters update the visible list.',
          'A logged-in developer can apply to a job.',
          'Empty search results show a clear message, not a blank screen.'
        ],
        hints: [
          'Debounce the search input so it does not fire a request per keystroke.'
        ],
        expectedFiles: ['client/src/pages/Jobs.jsx', 'client/src/pages/JobDetails.jsx']
      },
      {
        id: 'job-board-company-view',
        order: 4,
        title: 'Company Dashboard and Applicants',
        description: 'Let companies manage their listings and review applicants.',
        instructions: [
          'Build a dashboard listing the company\'s own job posts.',
          'Show the list of applicants per job.',
          'Allow editing or closing a listing.',
          'Test the full flow: post a job, apply as a developer, view the applicant as the company.'
        ],
        requirements: [
          'A company only sees its own listings and applicants.',
          'The end-to-end flow (post -> apply -> review) works correctly.'
        ],
        hints: [
          'Reuse the same authorization check pattern from the Job API for the applicants endpoint.'
        ],
        expectedFiles: ['client/src/pages/CompanyDashboard.jsx', 'server/controllers/applicationController.js']
      }
    ]
  },


  // ==================================================
  // SMART CODE REVIEWER
  // ==================================================

  {
    id: 'smart-code-reviewer',
    title: 'Smart Code Reviewer',
    description: 'Create an AI-assisted application that reviews code and provides useful development feedback.',
    summary: 'Learn how to integrate AI capabilities into a practical developer tool.',
    category: 'AI',
    difficulty: 'Intermediate',
    technologies: ['React', 'Node.js', 'Gemini API'],
    estimatedHours: 14,
    status: 'NOT_STARTED',
    progressPercentage: 0,
    featured: false,
    accent: 'ai',

    projectBrief:
      'Build a tool where a user pastes a code snippet and receives AI-generated feedback on bugs, style and possible improvements, via a backend that safely calls the Gemini API.',

    learningOutcomes: [
      'Design a prompt that produces consistent, useful code review feedback.',
      'Keep AI provider credentials on the backend only.',
      'Build a code input and feedback-display UI.',
      'Handle slow/failed AI responses gracefully.'
    ],

    requirements: [
      'User can paste a code snippet and request a review.',
      'The backend calls the AI service, not the browser.',
      'Feedback is displayed in a readable, structured way.',
      'Errors and slow responses do not break the UI.'
    ],

    milestones: [
      {
        id: 'reviewer-setup',
        order: 1,
        title: 'Project Setup',
        description: 'Set up the client and server, and secure the AI credentials.',
        instructions: [
          'Create the React client and Express server.',
          'Store the AI API key in a backend .env file only.',
          'Create a basic backend endpoint that returns a static response.',
          'Confirm the frontend can call the backend.'
        ],
        requirements: [
          'The API key is never present in frontend code or network responses.',
          'The frontend successfully calls the backend endpoint.'
        ],
        hints: [
          'If you can find the key in browser devtools, it is in the wrong place.'
        ],
        expectedFiles: ['server/.env', 'server/routes/reviewRoutes.js', 'client/src/App.jsx']
      },
      {
        id: 'reviewer-ui',
        order: 2,
        title: 'Code Input Interface',
        description: 'Build the interface for submitting code to review.',
        instructions: [
          'Create a code input area (textarea or basic editor).',
          'Add a "Review Code" action.',
          'Show a loading state while waiting for a response.',
          'Reserve a results area for the feedback.'
        ],
        requirements: [
          'User can type or paste code.',
          'Loading state is visible during the request.'
        ],
        hints: [
          'A plain <textarea> is enough; a full code editor is optional polish.'
        ],
        expectedFiles: ['client/src/components/CodeInput.jsx', 'client/src/pages/Reviewer.jsx']
      },
      {
        id: 'reviewer-ai-integration',
        order: 3,
        title: 'AI Review Integration',
        description: 'Connect the backend to the Gemini API and design the review prompt.',
        instructions: [
          'Build a prompt that asks for bugs, style issues and improvement suggestions.',
          'Call the AI service from the backend with the submitted code.',
          'Return the structured feedback to the frontend.',
          'Display the feedback clearly, separated by category.'
        ],
        requirements: [
          'The review reflects the actual submitted code, not a generic response.',
          'Feedback is organized (e.g. bugs / style / suggestions), not one wall of text.'
        ],
        hints: [
          'Ask the model explicitly for a structured format (e.g. sections or a short list) so the response is easy to render.'
        ],
        expectedFiles: ['server/services/reviewService.js', 'server/controllers/reviewController.js']
      },
      {
        id: 'reviewer-error-handling',
        order: 4,
        title: 'Error Handling and Polish',
        description: 'Make the tool resilient to slow or failed AI responses.',
        instructions: [
          'Add a timeout or clear pending state for slow requests.',
          'Handle AI service errors without crashing the UI.',
          'Test with valid code, invalid/empty input, and a simulated API failure.',
          'Polish the layout and feedback readability.'
        ],
        requirements: [
          'Empty submissions are rejected with a clear message.',
          'A failed AI call shows an error message, not a blank screen or crash.'
        ],
        hints: [
          'Simulate a failure by temporarily pointing the request at a bad URL or throwing in the service.'
        ],
        expectedFiles: ['client/src/pages/Reviewer.jsx']
      }
    ]
  },


  // ==================================================
  // E-COMMERCE DASHBOARD
  // ==================================================

  {
    id: 'ecommerce-dashboard',
    title: 'E-Commerce Dashboard',
    description: 'Build an interactive dashboard for managing products, orders and business insights.',
    summary: 'Practice reusable UI architecture and dashboard data presentation.',
    category: 'Frontend',
    difficulty: 'Intermediate',
    technologies: ['React', 'Charts', 'CSS'],
    estimatedHours: 15,
    status: 'NOT_STARTED',
    progressPercentage: 0,
    featured: false,
    accent: 'frontend',

    projectBrief:
      'Build an admin dashboard for an online store: manage products and orders, and visualize sales data with charts.',

    learningOutcomes: [
      'Build reusable table and card components.',
      'Integrate a charting library for data visualization.',
      'Manage more complex, interrelated UI state (filters, sorting, selection).',
      'Design a dashboard layout that scales to more widgets.'
    ],

    requirements: [
      'Product list with add/edit/delete.',
      'Order list with status updates.',
      'At least one chart summarizing sales over time.',
      'Sortable and filterable tables.'
    ],

    milestones: [
      {
        id: 'ecommerce-setup',
        order: 1,
        title: 'Dashboard Shell',
        description: 'Build the dashboard layout and navigation.',
        instructions: [
          'Create the dashboard layout with a sidebar and main content area.',
          'Set up routes for Products, Orders and Overview.',
          'Create placeholder pages for each section.'
        ],
        requirements: [
          'Navigation between sections works.',
          'Layout is responsive.'
        ],
        hints: [
          'Keep the sidebar and layout as their own reusable components.'
        ],
        expectedFiles: ['src/components/DashboardLayout.jsx', 'src/pages/Overview.jsx']
      },
      {
        id: 'ecommerce-products',
        order: 2,
        title: 'Product Management',
        description: 'Build the product list and CRUD interface.',
        instructions: [
          'Display products in a table with sorting.',
          'Add a form to create/edit a product.',
          'Implement delete with a confirmation step.',
          'Add filtering by category or stock status.'
        ],
        requirements: [
          'Table sorting works on at least two columns.',
          'A product can be created, edited and deleted from the UI.'
        ],
        hints: [
          'Keep the product form as a separate reusable component for both create and edit.'
        ],
        expectedFiles: ['src/pages/Products.jsx', 'src/components/ProductForm.jsx']
      },
      {
        id: 'ecommerce-orders',
        order: 3,
        title: 'Order Management',
        description: 'Build the order list and status workflow.',
        instructions: [
          'Display orders with customer, total and status.',
          'Allow updating an order\'s status (e.g. pending -> shipped -> delivered).',
          'Add filtering by status.'
        ],
        requirements: [
          'Status can be updated from the UI.',
          'Filtering by status narrows the visible orders correctly.'
        ],
        hints: [
          'Model status as a fixed set of values, not free text.'
        ],
        expectedFiles: ['src/pages/Orders.jsx']
      },
      {
        id: 'ecommerce-charts',
        order: 4,
        title: 'Sales Overview and Charts',
        description: 'Visualize sales data on the overview page.',
        instructions: [
          'Integrate a charting library.',
          'Show a sales-over-time chart on the Overview page.',
          'Add summary stat cards (total revenue, total orders, etc.).',
          'Verify the dashboard works with an empty data set.'
        ],
        requirements: [
          'Chart renders real data from the product/order state.',
          'Stat cards reflect the current data.',
          'Empty state does not crash the chart.'
        ],
        hints: [
          'Test the empty state early — charting libraries often behave badly with zero data points.'
        ],
        expectedFiles: ['src/pages/Overview.jsx', 'src/components/SalesChart.jsx']
      }
    ]
  },


  // ==================================================
  // AUTHENTICATION SERVICE
  // ==================================================

  {
    id: 'authentication-service',
    title: 'Authentication Service',
    description: 'Create a secure authentication service with registration, login and protected routes.',
    summary: 'Learn practical authentication architecture for modern web applications.',
    category: 'Backend',
    difficulty: 'Intermediate',
    technologies: ['Node.js', 'Express', 'JWT', 'MongoDB'],
    estimatedHours: 10,
    status: 'NOT_STARTED',
    progressPercentage: 0,
    featured: false,
    accent: 'backend',

    projectBrief:
      'Build a standalone authentication service: registration, login, password hashing, JWT issuance, and protected routes — the same pattern used in DevMentor AI itself.',

    learningOutcomes: [
      'Hash and verify passwords safely.',
      'Issue and verify JWTs.',
      'Implement route-protection middleware.',
      'Handle common auth edge cases (duplicate email, wrong password, expired token).'
    ],

    requirements: [
      'Users can register with email/password.',
      'Passwords are hashed before storage.',
      'Users can log in and receive a token.',
      'Protected routes reject unauthenticated requests.',
      'Clear error messages for invalid credentials.'
    ],

    milestones: [
      {
        id: 'auth-service-setup',
        order: 1,
        title: 'Project Setup',
        description: 'Set up the server and User model.',
        instructions: [
          'Initialize the Express project.',
          'Connect to MongoDB.',
          'Create a User model with email, password hash and timestamps.'
        ],
        requirements: [
          'Server starts and connects to the database.',
          'User model is defined with a unique email field.'
        ],
        hints: [
          'Enforce email uniqueness at the database level, not just in application code.'
        ],
        expectedFiles: ['server/index.js', 'server/models/User.js']
      },
      {
        id: 'auth-service-register-login',
        order: 2,
        title: 'Register and Login',
        description: 'Implement the core registration and login endpoints.',
        instructions: [
          'Hash passwords with bcrypt before saving.',
          'Implement the register endpoint with duplicate-email handling.',
          'Implement the login endpoint that verifies the password and issues a JWT.'
        ],
        requirements: [
          'Registering with an existing email returns a clear error, not a crash.',
          'A correct login returns a valid token.',
          'An incorrect password is rejected.'
        ],
        hints: [
          'Never reveal whether it was the email or the password that was wrong — return one generic "invalid credentials" message.'
        ],
        expectedFiles: ['server/controllers/authController.js', 'server/routes/authRoutes.js']
      },
      {
        id: 'auth-service-middleware',
        order: 3,
        title: 'Protected Routes',
        description: 'Add middleware that protects routes using the JWT.',
        instructions: [
          'Create middleware that reads and verifies the JWT.',
          'Attach the authenticated user to the request.',
          'Create a sample protected route (e.g. /me) that only works when logged in.',
          'Return 401 for missing or invalid tokens.'
        ],
        requirements: [
          'The protected route works with a valid token.',
          'The protected route is rejected without a token or with a tampered token.'
        ],
        hints: [
          'Test with an intentionally corrupted token, not just a missing one.'
        ],
        expectedFiles: ['server/middleware/authMiddleware.js']
      },
      {
        id: 'auth-service-edge-cases',
        order: 4,
        title: 'Edge Cases and Testing',
        description: 'Handle expiry, logout and verify the full flow.',
        instructions: [
          'Set a reasonable token expiry.',
          'Implement a logout endpoint (clear cookie or instruct client to discard token).',
          'Test: register, login, access protected route, expire/invalidate token, confirm access is denied.'
        ],
        requirements: [
          'Expired tokens are rejected.',
          'The full flow works end to end.'
        ],
        hints: [
          'You can test expiry quickly by temporarily setting a very short expiresIn value.'
        ],
        expectedFiles: ['server/controllers/authController.js']
      }
    ]
  },


  // ==================================================
  // COLLABORATIVE WORKSPACE
  // ==================================================

  {
    id: 'collaborative-workspace',
    title: 'Collaborative Workspace',
    description: 'Build a full-stack workspace where users can organize and manage collaborative projects.',
    summary: 'Practice complex application state, backend integration and scalable UI architecture.',
    category: 'Full Stack',
    difficulty: 'Advanced',
    technologies: ['React', 'Node.js', 'Socket.io', 'MongoDB'],
    estimatedHours: 24,
    status: 'NOT_STARTED',
    progressPercentage: 0,
    featured: false,
    accent: 'fullstack',

    projectBrief:
      'Build a shared workspace where multiple users can create boards, add tasks, and see each other\'s changes update in real time.',

    learningOutcomes: [
      'Model shared, multi-user data (boards, members, tasks).',
      'Implement real-time updates with WebSockets.',
      'Manage synchronization between server state and multiple connected clients.',
      'Design permissions for shared resources.'
    ],

    requirements: [
      'Users can create a workspace/board and invite members.',
      'Members can add and update tasks on a shared board.',
      'Changes made by one user appear for other connected users in real time.',
      'Only members of a workspace can view or edit it.'
    ],

    milestones: [
      {
        id: 'workspace-setup',
        order: 1,
        title: 'Boards and Membership',
        description: 'Model workspaces/boards and their members.',
        instructions: [
          'Create Board and Membership models.',
          'Implement create-board and invite-member endpoints.',
          'Restrict board access to its members.'
        ],
        requirements: [
          'A board can be created by a user.',
          'Non-members cannot view or edit a board.'
        ],
        hints: [
          'Store membership as its own collection rather than an array on the user, so a board can list its members efficiently.'
        ],
        expectedFiles: ['server/models/Board.js', 'server/models/Membership.js']
      },
      {
        id: 'workspace-tasks',
        order: 2,
        title: 'Shared Tasks',
        description: 'Add tasks within a board, visible to all its members.',
        instructions: [
          'Create a Task model scoped to a board.',
          'Implement create/update/delete for tasks within a board.',
          'Build the board UI showing its tasks.'
        ],
        requirements: [
          'Tasks are correctly scoped to their board.',
          'Any member of the board can see all of its tasks.'
        ],
        hints: [
          'Reuse the membership check from the board endpoints for task endpoints too.'
        ],
        expectedFiles: ['server/models/Task.js', 'client/src/pages/Board.jsx']
      },
      {
        id: 'workspace-realtime',
        order: 3,
        title: 'Real-Time Sync',
        description: 'Broadcast task changes to all connected members of a board in real time.',
        instructions: [
          'Set up a WebSocket server with Socket.io.',
          'Join a room per board on connection.',
          'Emit an update event whenever a task changes.',
          'Update the UI live when an event is received, without requiring a refresh.'
        ],
        requirements: [
          'A change made by one connected user appears for another connected user without a page refresh.',
          'Users only receive updates for boards they are a member of.'
        ],
        hints: [
          'Use one Socket.io room per board ID so updates do not leak across boards.'
        ],
        expectedFiles: ['server/socket.js', 'client/src/hooks/useBoardSocket.js']
      },
      {
        id: 'workspace-polish',
        order: 4,
        title: 'Permissions and Polish',
        description: 'Finalize access control and test the collaborative flow.',
        instructions: [
          'Verify a removed member immediately loses access.',
          'Handle disconnect/reconnect gracefully on the client.',
          'Test with two browser sessions simultaneously editing the same board.',
          'Polish the board UI layout.'
        ],
        requirements: [
          'Removing a member revokes their access.',
          'The two-session real-time test shows both sides updating correctly.'
        ],
        hints: [
          'Open two different browsers (or one normal + one incognito) logged in as two different users to test this properly.'
        ],
        expectedFiles: ['client/src/pages/Board.jsx']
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